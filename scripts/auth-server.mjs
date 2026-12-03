import http from 'node:http';
import crypto from 'node:crypto';
import path from 'node:path';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MAX_BODY_BYTES = 32 * 1024;
const UPSTREAM_TIMEOUT_MS = 8000;
const DEFAULT_ADMIN_ACCOUNTS = ['15997456995'];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_QUESTION_LEN = 2000;
const MAX_ANSWER_LEN = 10000;

export function parseAdminAccounts(raw) {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/[\s,，]+/)
      : [];
  const cleaned = list.map(v => String(v || '').trim()).filter(Boolean);
  return new Set(cleaned.length ? cleaned : DEFAULT_ADMIN_ACCOUNTS);
}

function defaultQaDataFile() {
  return existsSync(path.resolve('package.json'))
    ? path.resolve('.cache/course-qa.json')
    : path.resolve('course-qa.json');
}

function isAdminAccount(data, adminAccounts, loginId = '') {
  if (!adminAccounts || adminAccounts.size === 0) return false;
  const candidates = [
    loginId,
    data?.mobile,
    data?.phone,
    data?.accountName,
    data?.userName,
    data?.loginName,
    data?.account,
    data?.name,
  ];
  for (const val of candidates) {
    if (val === undefined || val === null) continue;
    const text = String(val).trim();
    if (text && adminAccounts.has(text)) return true;
  }
  return false;
}

function createQaStore(filePath) {
  let writeQueue = Promise.resolve();

  function loadAll() {
    if (!filePath || !existsSync(filePath)) return [];
    try {
      const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
      return Array.isArray(parsed?.items) ? parsed.items : Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAll(items) {
    if (!filePath) return;
    mkdirSync(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
    try {
      writeFileSync(tempPath, JSON.stringify({ version: 1, items }, null, 2) + '\n', { flag: 'wx' });
      renameSync(tempPath, filePath);
    } finally {
      try {
        unlinkSync(tempPath);
      } catch (err) {
        if (err.code !== 'ENOENT') throw err;
      }
    }
  }

  function mutate(fn) {
    const next = writeQueue.then(() => {
      const items = loadAll();
      const result = fn(items);
      saveAll(items);
      return result;
    });
    writeQueue = next.catch(() => {});
    return next;
  }

  return {
    list(courseSlug, lessonSlug) {
      return loadAll().filter(
        item => item && item.courseSlug === courseSlug && item.lessonSlug === lessonSlug
      );
    },
    create({ courseSlug, lessonSlug, source, question, answer, authorName, authorId }) {
      return mutate(items => {
        const now = new Date().toISOString();
        const trimmedAnswer = String(answer || '').trim();
        const entry = {
          id: `qa_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          courseSlug,
          lessonSlug,
          source: source === 'admin' ? 'admin' : 'user',
          question: String(question || '').trim(),
          answer: trimmedAnswer,
          authorName: String(authorName || '已登录用户').trim(),
          authorId: authorId ?? null,
          answeredBy: trimmedAnswer ? String(authorName || '讲师').trim() : '',
          createdAt: now,
          answeredAt: trimmedAnswer ? now : null,
          updatedAt: now,
        };
        items.push(entry);
        return entry;
      });
    },
    updateAnswer(id, { answer, question, answeredBy }) {
      return mutate(items => {
        const item = items.find(entry => entry && entry.id === id);
        if (!item) return null;
        const now = new Date().toISOString();
        if (typeof question === 'string' && question.trim()) {
          item.question = question.trim();
        }
        const trimmedAnswer = String(answer ?? '').trim();
        item.answer = trimmedAnswer;
        item.answeredBy = trimmedAnswer ? String(answeredBy || '讲师').trim() : '';
        item.answeredAt = trimmedAnswer ? now : null;
        item.updatedAt = now;
        return item;
      });
    },
    remove(id) {
      return mutate(items => {
        const idx = items.findIndex(entry => entry && entry.id === id);
        if (idx === -1) return false;
        items.splice(idx, 1);
        return true;
      });
    },
  };
}

export function normalizePublicKey(rawKey = '') {
  const trimmed = String(rawKey).trim().replace(/\\n/g, '\n');
  if (!trimmed) throw new Error('缺少 DDB_RSA_PUBLIC_KEY 配置');
  if (trimmed.includes('BEGIN PUBLIC KEY')) return trimmed;
  const clean = trimmed.replace(/\s+/g, '');
  const lines = clean.match(/.{1,64}/g) || [clean];
  return `-----BEGIN PUBLIC KEY-----\n${lines.join('\n')}\n-----END PUBLIC KEY-----`;
}

export function encryptRsa(value, publicKeyPem) {
  return crypto
    .publicEncrypt(
      { key: publicKeyPem, padding: crypto.constants.RSA_PKCS1_PADDING },
      Buffer.from(String(value), 'utf8')
    )
    .toString('base64');
}

export function normalizeNextPath(raw) {
  if (typeof raw !== 'string') return '/courses/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || /^\/\\/.test(trimmed)) {
    return '/courses/';
  }
  if (trimmed === '/login' || trimmed.startsWith('/login/')) return '/courses/';
  return trimmed;
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function buildCookie(name, value, { maxAge, secure }) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (typeof maxAge === 'number') parts.push(`Max-Age=${maxAge}`);
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('请求体过大'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('请求格式不正确'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

export function loadConfigFromEnv(env = process.env) {
  const baseUrl = String(env.DDB_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const clientType = String(env.DDB_CLIENT_TYPE || 'web').trim();
  const clientVersion = String(env.DDB_CLIENT_VERSION || '').trim();
  const rsaPublicKey = normalizePublicKey(env.DDB_RSA_PUBLIC_KEY || '');
  if (!baseUrl) throw new Error('缺少 DDB_API_BASE_URL 配置');
  if (!clientVersion) throw new Error('缺少 DDB_CLIENT_VERSION 配置');

  return {
    host: String(env.AUTH_HOST || '127.0.0.1').trim(),
    port: Number(env.AUTH_PORT || 4180),
    ddbApiBaseUrl: baseUrl,
    ddbClientType: clientType,
    ddbClientVersion: clientVersion,
    ddbRsaPublicKey: rsaPublicKey,
    cookieName: String(env.AUTH_COOKIE_NAME || 'mc_ddb_token').trim(),
    cookieSecure: String(env.AUTH_COOKIE_SECURE ?? 'true').toLowerCase() !== 'false',
    cookieMaxAge: Number(env.AUTH_COOKIE_MAX_AGE || 86400),
    verifyTtlMs: Number(env.AUTH_VERIFY_TTL_MS || 60000),
    aiCampDecryptKey: String(env.AI_CAMP_DECRYPT_KEY || '').trim(),
    adminAccounts: parseAdminAccounts(env.AUTH_ADMIN_ACCOUNTS),
    qaDataFile: String(env.COURSE_QA_DATA_FILE || '').trim() || defaultQaDataFile(),
  };
}

export function createAuthServer(rawConfig) {
  const config = {
    ddbClientType: 'web',
    cookieName: 'mc_ddb_token',
    cookieSecure: true,
    cookieMaxAge: 86400,
    verifyTtlMs: 60000,
    aiCampDecryptKey: '',
    ...rawConfig,
    ddbApiBaseUrl: String(rawConfig.ddbApiBaseUrl || '').trim().replace(/\/+$/, ''),
    ddbRsaPublicKey: normalizePublicKey(rawConfig.ddbRsaPublicKey),
    adminAccounts: parseAdminAccounts(rawConfig.adminAccounts),
    qaDataFile: rawConfig.qaDataFile || defaultQaDataFile(),
  };

  const qaStore = createQaStore(config.qaDataFile);
  // token -> { account: { id, name, isAdmin }, expiresAt: number }
  const verifyCache = new Map();
  // token -> loginId (userName / mobile submitted during login, fallback for admin check)
  const tokenLoginIds = new Map();
  // token -> Promise<{ ok: boolean, account?: { id, name, isAdmin } }>
  const inflight = new Map();

  function pruneCache(now) {
    if (verifyCache.size >= 256) {
      for (const [token, entry] of verifyCache) {
        if (entry.expiresAt <= now) verifyCache.delete(token);
      }
    }
    if (tokenLoginIds.size >= 512) {
      for (const [token, entry] of tokenLoginIds) {
        if (entry.expiresAt <= now) tokenLoginIds.delete(token);
      }
    }
  }

  function rememberLoginId(token, loginId) {
    if (!token || !loginId) return;
    tokenLoginIds.set(token, {
      loginId: String(loginId).trim(),
      expiresAt: Date.now() + Math.max(config.cookieMaxAge * 1000, config.verifyTtlMs),
    });
  }

  function getRememberedLoginId(token) {
    const entry = tokenLoginIds.get(token);
    if (!entry) return '';
    if (entry.expiresAt <= Date.now()) {
      tokenLoginIds.delete(token);
      return '';
    }
    return entry.loginId;
  }

  function ddbHeaders(token = '') {
    return {
      'Content-Type': 'application/json',
      client_type: config.ddbClientType,
      client_version: config.ddbClientVersion,
      client_id: crypto.randomUUID(),
      request_time: String(Date.now()),
      authorization: token ? encryptRsa(token, config.ddbRsaPublicKey) : '',
    };
  }

  async function verifyToken(token) {
    if (!token || typeof token !== 'string' || token.length > 256) {
      return { ok: false };
    }
    const now = Date.now();
    const cached = verifyCache.get(token);
    if (cached && cached.expiresAt > now) {
      return { ok: true, account: cached.account };
    }
    if (inflight.has(token)) {
      return inflight.get(token);
    }

    const promise = (async () => {
      try {
        const res = await fetch(`${config.ddbApiBaseUrl}/gf2/account/current`, {
          method: 'GET',
          headers: ddbHeaders(token),
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        });
        if (!res.ok) {
          verifyCache.delete(token);
          return { ok: false };
        }
        const json = await res.json().catch(() => null);
        if (!json || Number(json.code) !== 0 || !json.data) {
          verifyCache.delete(token);
          return { ok: false };
        }
        const rememberedLoginId = getRememberedLoginId(token);
        const account = {
          id: json.data.id ?? null,
          name: json.data.name || json.data.accountName || json.data.userName || '已登录用户',
          isAdmin: isAdminAccount(json.data, config.adminAccounts, rememberedLoginId),
        };
        pruneCache(Date.now());
        verifyCache.set(token, { account, expiresAt: Date.now() + config.verifyTtlMs });
        return { ok: true, account };
      } catch {
        return { ok: false };
      } finally {
        inflight.delete(token);
      }
    })();

    inflight.set(token, promise);
    return promise;
  }

  async function loginWithDdb(userName, password) {
    const encryptedPassword = encryptRsa(password, config.ddbRsaPublicKey);
    const res = await fetch(`${config.ddbApiBaseUrl}/gf1/account/login/simple`, {
      method: 'POST',
      headers: ddbHeaders(''),
      body: JSON.stringify({ userName, password: encryptedPassword }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || Number(json.code) !== 0 || !json.data?.token) {
      const msg = (json && json.message) || '账号或密码不正确';
      return { ok: false, status: 401, message: msg };
    }
    const token = String(json.data.token);
    rememberLoginId(token, userName);
    const account = {
      id: json.data.id ?? null,
      name: json.data.accountName || userName,
      isAdmin: isAdminAccount(json.data, config.adminAccounts, userName),
    };
    pruneCache(Date.now());
    verifyCache.set(token, { account, expiresAt: Date.now() + config.verifyTtlMs });
    return { ok: true, token, account };
  }

  async function sendSmsCodeWithDdb(mobile) {
    const res = await fetch(`${config.ddbApiBaseUrl}/gf1/account/mobile/code`, {
      method: 'POST',
      headers: ddbHeaders(''),
      body: JSON.stringify({ mobile }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || Number(json.code) !== 0) {
      const msg = (json && json.message) || '发送验证码失败，请确认手机号已注册';
      return { ok: false, status: 400, message: msg };
    }
    return { ok: true };
  }

  async function loginWithDdbSms(mobile, code) {
    const res = await fetch(`${config.ddbApiBaseUrl}/gf1/account/login/sms/code`, {
      method: 'POST',
      headers: ddbHeaders(''),
      body: JSON.stringify({ mobile, code }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || Number(json.code) !== 0 || !json.data?.token) {
      const msg = (json && json.message) || '验证码不正确或已失效';
      return { ok: false, status: 401, message: msg };
    }
    const token = String(json.data.token);
    rememberLoginId(token, mobile);
    const account = {
      id: json.data.id ?? null,
      name: json.data.accountName || mobile,
      isAdmin: isAdminAccount(json.data, config.adminAccounts, mobile),
    };
    pruneCache(Date.now());
    verifyCache.set(token, { account, expiresAt: Date.now() + config.verifyTtlMs });
    return { ok: true, token, account };
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = url.pathname;
      const cookies = parseCookies(req.headers.cookie);
      const token = cookies[config.cookieName] || '';

      if (req.method === 'GET' && pathname === '/auth/health') {
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'GET' && pathname === '/auth/verify') {
        const result = await verifyToken(token);
        if (!result.ok) {
          res.writeHead(401, { 'Cache-Control': 'no-store' });
          res.end();
          return;
        }
        res.writeHead(200, {
          'Cache-Control': 'no-store',
          'X-Auth-User': encodeURIComponent(result.account.name),
        });
        res.end();
        return;
      }

      if (req.method === 'GET' && pathname === '/auth/me') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { authenticated: false });
          return;
        }
        sendJson(res, 200, { authenticated: true, account: result.account });
        return;
      }

      if (req.method === 'GET' && pathname === '/auth/ai-camp-key') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { error: '请先登录' });
          return;
        }
        if (!config.aiCampDecryptKey) {
          sendJson(res, 503, { error: '课程密钥尚未配置' });
          return;
        }
        sendJson(res, 200, { key: config.aiCampDecryptKey, account: result.account });
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/login') {
        const body = await readJsonBody(req);
        const userName = typeof body.userName === 'string' ? body.userName.trim() : '';
        const password = typeof body.password === 'string' ? body.password : '';
        const next = normalizeNextPath(body.next);
        if (!userName || !password) {
          sendJson(res, 400, { error: '请输入账号和密码' });
          return;
        }
        let result;
        try {
          result = await loginWithDdb(userName, password);
        } catch {
          sendJson(res, 502, { error: '账号服务暂时不可用，请稍后再试' });
          return;
        }
        if (!result.ok) {
          sendJson(res, result.status || 401, { error: result.message });
          return;
        }
        sendJson(
          res,
          200,
          { authenticated: true, account: result.account, next },
          {
            'Set-Cookie': buildCookie(config.cookieName, result.token, {
              maxAge: config.cookieMaxAge,
              secure: config.cookieSecure,
            }),
          }
        );
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/sms-code') {
        const body = await readJsonBody(req);
        const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
        if (!/^1\d{10}$/.test(mobile)) {
          sendJson(res, 400, { error: '请输入正确的 11 位手机号' });
          return;
        }
        let result;
        try {
          result = await sendSmsCodeWithDdb(mobile);
        } catch {
          sendJson(res, 502, { error: '验证码服务暂时不可用，请稍后再试' });
          return;
        }
        if (!result.ok) {
          sendJson(res, result.status || 400, { error: result.message });
          return;
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/login-sms') {
        const body = await readJsonBody(req);
        const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
        const code = typeof body.code === 'string' ? body.code.trim() : '';
        const next = normalizeNextPath(body.next);
        if (!/^1\d{10}$/.test(mobile) || !code) {
          sendJson(res, 400, { error: '请输入手机号和验证码' });
          return;
        }
        let result;
        try {
          result = await loginWithDdbSms(mobile, code);
        } catch {
          sendJson(res, 502, { error: '账号服务暂时不可用，请稍后再试' });
          return;
        }
        if (!result.ok) {
          sendJson(res, result.status || 401, { error: result.message });
          return;
        }
        sendJson(
          res,
          200,
          { authenticated: true, account: result.account, next },
          {
            'Set-Cookie': buildCookie(config.cookieName, result.token, {
              maxAge: config.cookieMaxAge,
              secure: config.cookieSecure,
            }),
          }
        );
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/logout') {
        if (token) {
          verifyCache.delete(token);
          tokenLoginIds.delete(token);
        }
        sendJson(
          res,
          200,
          { ok: true },
          {
            'Set-Cookie': buildCookie(config.cookieName, '', {
              maxAge: 0,
              secure: config.cookieSecure,
            }),
          }
        );
        return;
      }

      if (req.method === 'GET' && pathname === '/auth/course-qa') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { error: '请先登录' });
          return;
        }
        const courseSlug = String(url.searchParams.get('course') || '').trim();
        const lessonSlug = String(url.searchParams.get('lesson') || '').trim();
        if (!SLUG_RE.test(courseSlug) || !SLUG_RE.test(lessonSlug)) {
          sendJson(res, 400, { error: '课程或课时标识无效' });
          return;
        }
        const items = qaStore.list(courseSlug, lessonSlug);
        sendJson(res, 200, {
          items,
          viewer: {
            name: result.account.name,
            isAdmin: Boolean(result.account.isAdmin),
          },
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/course-qa') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { error: '请先登录' });
          return;
        }
        const body = await readJsonBody(req);
        const courseSlug = String(body.courseSlug || '').trim();
        const lessonSlug = String(body.lessonSlug || '').trim();
        const question = String(body.question || '').trim();
        const rawAnswer = String(body.answer || '').trim();
        if (!SLUG_RE.test(courseSlug) || !SLUG_RE.test(lessonSlug)) {
          sendJson(res, 400, { error: '课程或课时标识无效' });
          return;
        }
        if (!question) {
          sendJson(res, 400, { error: '请输入问题内容' });
          return;
        }
        if (question.length > MAX_QUESTION_LEN) {
          sendJson(res, 400, { error: `问题内容不能超过 ${MAX_QUESTION_LEN} 字` });
          return;
        }
        const isAdmin = Boolean(result.account.isAdmin);
        const requestedSource = body.source === 'user' ? 'user' : 'admin';
        const source = isAdmin ? requestedSource : 'user';
        const answer = isAdmin ? rawAnswer : '';
        if (answer.length > MAX_ANSWER_LEN) {
          sendJson(res, 400, { error: `答案内容不能超过 ${MAX_ANSWER_LEN} 字` });
          return;
        }
        const item = await qaStore.create({
          courseSlug,
          lessonSlug,
          source,
          question,
          answer,
          authorName: result.account.name,
          authorId: result.account.id,
        });
        sendJson(res, 201, { item });
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/course-qa/answer') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { error: '请先登录' });
          return;
        }
        if (!result.account.isAdmin) {
          sendJson(res, 403, { error: '仅管理员可填写或修改答案' });
          return;
        }
        const body = await readJsonBody(req);
        const id = String(body.id || '').trim();
        const answer = typeof body.answer === 'string' ? body.answer.trim() : '';
        const question = typeof body.question === 'string' ? body.question.trim() : undefined;
        if (!id) {
          sendJson(res, 400, { error: '缺少问题编号' });
          return;
        }
        if (question !== undefined && question.length > MAX_QUESTION_LEN) {
          sendJson(res, 400, { error: `问题内容不能超过 ${MAX_QUESTION_LEN} 字` });
          return;
        }
        if (answer.length > MAX_ANSWER_LEN) {
          sendJson(res, 400, { error: `答案内容不能超过 ${MAX_ANSWER_LEN} 字` });
          return;
        }
        const item = await qaStore.updateAnswer(id, {
          answer,
          question,
          answeredBy: result.account.name,
        });
        if (!item) {
          sendJson(res, 404, { error: '未找到对应问题' });
          return;
        }
        sendJson(res, 200, { item });
        return;
      }

      if (req.method === 'POST' && pathname === '/auth/course-qa/delete') {
        const result = await verifyToken(token);
        if (!result.ok) {
          sendJson(res, 401, { error: '请先登录' });
          return;
        }
        if (!result.account.isAdmin) {
          sendJson(res, 403, { error: '仅管理员可删除问题' });
          return;
        }
        const body = await readJsonBody(req);
        const id = String(body.id || '').trim();
        if (!id) {
          sendJson(res, 400, { error: '缺少问题编号' });
          return;
        }
        const removed = await qaStore.remove(id);
        if (!removed) {
          sendJson(res, 404, { error: '未找到对应问题' });
          return;
        }
        sendJson(res, 200, { ok: true });
        return;
      }

      sendJson(res, 404, { error: 'Not Found' });
    } catch (err) {
      const status = err?.statusCode || 500;
      sendJson(res, status, { error: status >= 500 ? '服务内部错误' : err.message });
    }
  });

  return { server, verifyCache };
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  const config = loadConfigFromEnv(process.env);
  const { server } = createAuthServer(config);
  server.listen(config.port, config.host, () => {
    console.log(`MindChime auth server listening on http://${config.host}:${config.port}`);
  });
}
