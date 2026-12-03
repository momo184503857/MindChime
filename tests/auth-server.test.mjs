import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { createAuthServer, normalizeNextPath } from '../scripts/auth-server.mjs';

function listen(server) {
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve(`http://127.0.0.1:${addr.port}`);
    });
  });
}

function close(server) {
  return new Promise(resolve => server.close(() => resolve()));
}

test('normalizeNextPath rejects external or protocol-relative redirects', () => {
  assert.equal(normalizeNextPath('/courses/ai-intern/'), '/courses/ai-intern/');
  assert.equal(normalizeNextPath('/ai-camp/'), '/ai-camp/');
  assert.equal(normalizeNextPath('https://evil.example/'), '/courses/');
  assert.equal(normalizeNextPath('//evil.example/'), '/courses/');
  assert.equal(normalizeNextPath('/login/?next=/courses/'), '/courses/');
  assert.equal(normalizeNextPath(''), '/courses/');
});

test('auth server handles ddb RSA login, verify caching + singleflight, ai-camp key, and logout', async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 1024,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const rawBase64PublicKey = publicKey
    .replace('-----BEGIN PUBLIC KEY-----', '')
    .replace('-----END PUBLIC KEY-----', '')
    .replace(/\s+/g, '');

  const validTokens = new Map();
  let currentCalls = 0;

  const mockDdb = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const bodyText = Buffer.concat(chunks).toString('utf8');
      if (req.method === 'POST' && req.url === '/api/v1/admin/gf1/account/login/simple') {
        assert.equal(req.headers.client_type, 'web');
        assert.equal(req.headers.client_version, '2.0.0');
        const body = JSON.parse(bodyText);
        const decrypted = crypto
          .privateDecrypt(
            { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
            Buffer.from(body.password, 'base64')
          )
          .toString('utf8');
        if (body.userName === 'momo' && decrypted === 'secret123') {
          const token = 'ddb-token-abc123';
          validTokens.set(token, { id: 42, name: '墨墨' });
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 0, data: { token, accountName: '墨墨' } }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 1001, message: '用户名或密码错误' }));
        }
        return;
      }

      if (req.method === 'POST' && req.url === '/api/v1/admin/gf1/account/mobile/code') {
        const body = JSON.parse(bodyText);
        if (body.mobile === '13800138000') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 0 }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 1002, message: '未查询到可用账户' }));
        }
        return;
      }

      if (req.method === 'POST' && req.url === '/api/v1/admin/gf1/account/login/sms/code') {
        const body = JSON.parse(bodyText);
        if (body.mobile === '13800138000' && body.code === '654321') {
          const token = 'ddb-sms-token-xyz';
          validTokens.set(token, { id: 42, name: '墨墨' });
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 0, data: { token, accountName: '墨墨' } }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 1003, message: '验证码错误' }));
        }
        return;
      }

      if (req.method === 'GET' && req.url === '/api/v1/admin/gf2/account/current') {
        currentCalls += 1;
        try {
          const token = crypto
            .privateDecrypt(
              { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
              Buffer.from(String(req.headers.authorization || ''), 'base64')
            )
            .toString('utf8');
          const account = validTokens.get(token);
          if (!account) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ code: 401, message: 'token expired' }));
            return;
          }
          setTimeout(() => {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ code: 0, data: account }));
          }, 20);
        } catch {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ code: 401, message: 'bad rsa' }));
        }
        return;
      }

      res.writeHead(404).end();
    });
  });

  const ddbUrl = await listen(mockDdb);
  const { server: authServer, verifyCache } = createAuthServer({
    ddbApiBaseUrl: `${ddbUrl}/api/v1/admin`,
    ddbClientType: 'web',
    ddbClientVersion: '2.0.0',
    ddbRsaPublicKey: rawBase64PublicKey,
    cookieSecure: false,
    verifyTtlMs: 60000,
    aiCampDecryptKey: 'camp-secret-key',
  });
  const authUrl = await listen(authServer);

  try {
    // 1. Unauthenticated requests are rejected
    assert.equal((await fetch(`${authUrl}/auth/verify`)).status, 401);
    assert.equal((await fetch(`${authUrl}/auth/me`)).status, 401);
    assert.equal((await fetch(`${authUrl}/auth/ai-camp-key`)).status, 401);

    // 2. Wrong password fails
    const badLogin = await fetch(`${authUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userName: 'momo', password: 'wrong' }),
    });
    assert.equal(badLogin.status, 401);

    // 3. Valid login sets HttpOnly cookie and returns safe next path
    const goodLogin = await fetch(`${authUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userName: 'momo', password: 'secret123', next: '/ai-camp/' }),
    });
    assert.equal(goodLogin.status, 200);
    const cookieHeader = goodLogin.headers.get('set-cookie');
    assert.match(cookieHeader, /mc_ddb_token=ddb-token-abc123/);
    assert.match(cookieHeader, /HttpOnly/);
    const loginBody = await goodLogin.json();
    assert.equal(loginBody.account.name, '墨墨');
    assert.equal(loginBody.next, '/ai-camp/');
    const cookiePair = cookieHeader.split(';')[0];

    // 4. Concurrent /auth/verify after cache clear coalesces into a single upstream call
    verifyCache.clear();
    const results = await Promise.all([
      fetch(`${authUrl}/auth/verify`, { headers: { Cookie: cookiePair } }),
      fetch(`${authUrl}/auth/verify`, { headers: { Cookie: cookiePair } }),
      fetch(`${authUrl}/auth/verify`, { headers: { Cookie: cookiePair } }),
    ]);
    for (const r of results) assert.equal(r.status, 200);
    assert.equal(currentCalls, 1);

    // 5. Authenticated /auth/me and /auth/ai-camp-key succeed
    const me = await (await fetch(`${authUrl}/auth/me`, { headers: { Cookie: cookiePair } })).json();
    assert.equal(me.authenticated, true);
    assert.equal(me.account.name, '墨墨');

    const campKey = await (await fetch(`${authUrl}/auth/ai-camp-key`, { headers: { Cookie: cookiePair } })).json();
    assert.equal(campKey.key, 'camp-secret-key');

    // 6. Logout clears cookie and cache; revoked token returns 401
    const logout = await fetch(`${authUrl}/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookiePair },
    });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);

    validTokens.delete('ddb-token-abc123');
    assert.equal((await fetch(`${authUrl}/auth/verify`, { headers: { Cookie: cookiePair } })).status, 401);

    // 7. SMS code send & SMS login flow
    const badSms = await fetch(`${authUrl}/auth/sms-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: '123' }),
    });
    assert.equal(badSms.status, 400);

    const okSms = await fetch(`${authUrl}/auth/sms-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: '13800138000' }),
    });
    assert.equal(okSms.status, 200);

    const smsLogin = await fetch(`${authUrl}/auth/login-sms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: '13800138000', code: '654321', next: '/courses/' }),
    });
    assert.equal(smsLogin.status, 200);
    const smsCookie = smsLogin.headers.get('set-cookie').split(';')[0];
    assert.match(smsCookie, /mc_ddb_token=ddb-sms-token-xyz/);
    assert.equal((await fetch(`${authUrl}/auth/verify`, { headers: { Cookie: smsCookie } })).status, 200);
  } finally {
    await close(authServer);
    await close(mockDdb);
  }
});
