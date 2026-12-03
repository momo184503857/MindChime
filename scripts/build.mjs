import { readdir, readFile, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import { coursePages } from './course-pages.mjs';

const root = process.cwd();
const newsOnly = process.argv.includes('--news-only');
const previewDraftCourses = process.argv.includes('--draft-courses');
const out = path.join(root, newsOnly ? '.cache/news-release' : previewDraftCourses ? '.cache/draft-course-preview' : 'dist');
const siteName = '思鸣（墨墨手记）';
const escape = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const md = new MarkdownIt({ html: false, typographer: true });

const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrowRight = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const play = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="2.5"/><path d="m8.2 7.2 4.8 2.8-4.8 2.8Z" fill="currentColor" stroke="none"/></svg>';
const back = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m10 6-6 6 6 6M4 12h16" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const shareIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15V4m-4 4 4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const searchIcon = '<svg class="news-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>';
const brandMarkSvg = '<svg class="rail-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="2.8" fill="var(--accent)"/></svg>';
const themeIcons = '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" stroke-linecap="round"/></svg>';

const themeInitInline = `<script>(function(){try{var t=localStorage.getItem('mindchime-theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}else if(matchMedia('(prefers-color-scheme:dark)').matches){document.documentElement.dataset.theme='dark';}}catch(e){}})();</script>`;

const validUrl = (value) => { const u = new URL(value); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('仅支持 HTTP 链接'); return value; };
const fullNumericDate = (date) => date.replaceAll('-', '.');
const fullDate = (date) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
const kindLabel = { daily: '日报', weekly: '周报' };
const shareButton = (title, url, label = '分享') => `<button type="button" class="share-button" data-share-title="${escape(title)}" data-share-url="${escape(url)}" aria-label="${escape(label)}：${escape(title)}">${shareIcon}<span>分享</span></button>`;

if (newsOnly) {
  await emitNews();
  await mkdir(path.join(out, 'assets'), { recursive: true });
  for (const file of ['news-feed.js', 'news-feed.css']) {
    await cp(path.join(root, 'public', 'assets', file), path.join(out, 'assets', file));
  }
  console.log(`已生成资讯页 → ${path.relative(root, out)}/`);
} else {
  await buildSite();
}

async function buildSite() {
  const entries = [];
  const routes = new Set();
  for (const name of (await readdir(path.join(root, 'content'))).filter(name => name.endsWith('.md'))) {
    const raw = await readFile(path.join(root, 'content', name), 'utf8');
    const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) throw new Error(`${name}: 缺少发布信息`);
    const meta = Object.fromEntries(match[1].split('\n').filter(Boolean).map(line => {
      const split = line.indexOf(':');
      if (split < 1) throw new Error(`${name}: 无效的发布信息`);
      return [line.slice(0, split).trim(), line.slice(split + 1).trim()];
    }));
    if (meta.draft === 'true') continue;
    if (!meta.title || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || !['article', 'video', 'link', 'daily', 'weekly'].includes(meta.kind)) throw new Error(`${name}: 标题、日期或类型不正确`);
    const slug = meta.slug || name.replace(/\.md$/, '');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${name}: slug 使用小写英文、数字和连字符`);
    if (meta.kind === 'link') validUrl(meta.url);
    if (meta.kind === 'video' && !/^\/assets\/[a-z0-9./-]+$/.test(meta.video || '')) throw new Error(`${name}: 视频需指定 /assets/ 内的文件`);
    const news = ['link', 'daily', 'weekly'].includes(meta.kind);
    const permalink = `/${news ? 'news' : 'posts'}/${slug}/`;
    if (routes.has(permalink)) throw new Error(`${name}: 链接重复 ${permalink}，请使用不同的 slug`);
    routes.add(permalink);
    entries.push({ ...meta, body: match[2], slug, news, permalink });
  }
  entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

  const { pages: classroomPages, assets: courseAssets } = coursePages({ layout, md, escape, play, back, arrow, shareButton, previewDraftCourses });
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  await cp(path.join(root, 'public'), out, { recursive: true });
  for (const [file, asset] of courseAssets) {
    if (asset.html) {
      await emit(file, asset.html);
    } else {
      const target = path.join(out, file);
      await mkdir(path.dirname(target), { recursive: true });
      await cp(asset.source, target);
    }
  }
  await emit('index.html', homePage(entries.filter(entry => !entry.news)));
  await emitNews();
  await emit('login/index.html', loginPage());
  for (const entry of entries) await emit(`${entry.news ? 'news' : 'posts'}/${entry.slug}/index.html`, detail(entry));
  for (const page of classroomPages) await emit(page.file, page.html);
  await emit('404.html', layout({
    title: '页面未找到',
    body: `<div class="not-found"><h1>页面未找到</h1><p>你要访问的内容可能已移动或不存在。</p><a class="text-cta" href="/">返回首页 ${arrowRight}</a></div>`,
  }));
  console.log(`已生成 ${entries.length + 4 + classroomPages.length} 个页面 → ${path.relative(root, out)}/`);
}

function layout({
  title,
  section = 'articles',
  body,
  description = '',
  detail = false,
  wide = false,
  newsFeed = false,
  railExtra = '',
  studioCourse = '',
  studioActions = '',
}) {
  const head = `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · ${siteName}</title><meta name="description" content="${escape(description || title)}"><meta name="theme-color" content="#ffffff">${themeInitInline}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css?v=5"><script src="/assets/site.js?v=5" defer></script>${newsFeed ? '<link rel="stylesheet" href="/assets/news-feed.css?v=8"><script src="/assets/news-feed.js?v=7" defer></script>' : ''}</head>`;

  if (wide) {
    return `${head}
<body><a class="skip" href="#main">跳到正文</a><div class="studio-frame"><header class="studio-bar"><div class="studio-crumb"><a class="studio-home" href="/" aria-label="${siteName}，首页">${brandMarkSvg}<span>思鸣</span></a><span class="sep" aria-hidden="true">/</span><a href="/courses/">课程</a>${studioCourse ? `<span class="sep sep-course" aria-hidden="true">/</span><span class="studio-course-name">${escape(studioCourse)}</span>` : ''}</div><div class="studio-tools">${studioActions}<button type="button" class="theme-switch" data-theme-toggle aria-label="切换浅色或深色模式" title="切换浅色或深色模式">${themeIcons}</button></div></header><main id="main" tabindex="-1" class="studio-main">${body}</main></div></body></html>`;
  }

  return `${head}
<body><a class="skip" href="#main">跳到正文</a>${detail ? '<div class="reading-progress" aria-hidden="true"><div class="reading-progress-bar" data-reading-progress></div></div>' : ''}<div class="app-frame"><aside class="side-rail"><a class="rail-brand" href="/" aria-label="${siteName}，首页">${brandMarkSvg}<span class="rail-brand-text"><span class="rail-name">思鸣</span><span class="rail-sub">墨墨手记</span></span></a><nav class="rail-nav" aria-label="主导航"><a href="/"${section === 'articles' ? ' aria-current="page"' : ''}>文章</a><a href="/courses/"${section === 'courses' ? ' aria-current="page"' : ''}>课程</a><a href="/news/"${section === 'news' ? ' aria-current="page"' : ''}>资讯</a></nav>${railExtra}<footer class="rail-foot"><button type="button" class="theme-switch" data-theme-toggle aria-label="切换浅色或深色模式" title="切换浅色或深色模式">${themeIcons}<span class="label-dark">深色模式</span><span class="label-light">浅色模式</span></button><a class="rail-icp" href="https://beian.miit.gov.cn/" rel="noopener">鄂ICP备2026052799号-2</a></footer></aside><main id="main" tabindex="-1" class="canvas"><div class="canvas-inner${detail ? ' is-detail' : ''}">${body}<div class="mobile-foot"><span>${siteName}</span><a href="https://beian.miit.gov.cn/" rel="noopener">鄂ICP备2026052799号-2</a></div></div></main></div></body></html>`;
}

function homePage(articles) {
  const hasVideo = articles.some(e => e.kind === 'video');

  const opening = `<header class="opening">
    <h1>有所思，有所鸣<span class="dot">.</span></h1>
    <p class="opening-sub">写作、工具与 AI 实战手记。</p>
  </header>`;

  const filterControls = hasVideo ? `<div class="quiet-filters" role="group" aria-label="按类型筛选文章" data-article-filters>
    <button type="button" class="quiet-filter" data-filter="all" aria-pressed="true">全部</button>
    <button type="button" class="quiet-filter" data-filter="article" aria-pressed="false">图文</button>
    <button type="button" class="quiet-filter" data-filter="video" aria-pressed="false">视频</button>
  </div>` : '';

  const rows = articles.map(e => `<article class="index-row" data-article-kind="${escape(e.kind)}">
    <time class="index-date" datetime="${e.date}">${fullNumericDate(e.date)}</time>
    <div class="index-body">
      <h3 class="index-title"><a href="${escape(e.permalink)}">${escape(e.title)}${e.kind === 'video' ? `<span class="video-dot" aria-label="视频教程">${play}</span>` : ''}</a></h3>
      ${e.summary ? `<p class="index-summary">${escape(e.summary)}</p>` : ''}
    </div>
    <div class="index-end">
      ${shareButton(e.title, e.permalink, '分享文章')}
      <svg class="index-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
  </article>`).join('');

  const articleBand = `<section class="band" aria-labelledby="articles-heading">
    <div class="band-head">
      <h2 class="band-label" id="articles-heading">文章</h2>
      ${filterControls}
    </div>
    ${rows ? `<div class="index-list" data-article-grid>${rows}</div>` : '<p class="empty">暂时没有内容。</p>'}
  </section>`;

  return layout({
    title: '文章',
    description: '思鸣（墨墨手记）· 有所思，有所鸣。写作、工具与 AI 实战手记。',
    body: opening + articleBand,
  });
}

async function emitNews() {
  await emit('news/index.html', layout({
    title: '资讯',
    section: 'news',
    description: 'AI 模型、产品工具与行业动态。',
    newsFeed: true,
    body: `<header class="page-head"><h1>资讯</h1><p>持续整理新模型、AI 编程工具与行业动态。</p></header>
<div class="news-controls">
  <form class="news-search" role="search" aria-labelledby="news-search-label" hidden>
    <label id="news-search-label" for="news-query">搜索资讯</label>
    <div class="news-search-field">${searchIcon}<input id="news-query" type="search" placeholder="搜索标题或摘要" autocomplete="off"><button type="button" class="news-search-clear" hidden>清除</button></div>
  </form>
  <nav class="news-categories" aria-label="资讯分类" hidden></nav>
</div>
<div class="news-layout">
  <aside class="news-timeline" aria-label="资讯时间轴" hidden>
    <div class="news-date-list"><h2>时间轴</h2></div>
    <div class="news-date-picker"><label for="news-date">日期</label><select id="news-date"></select></div>
  </aside>
  <div class="news-results"><p class="news-status" role="status"></p><div class="news-feed"></div></div>
</div>
<noscript><p class="news-status">请启用 JavaScript 查看资讯。</p></noscript>`,
  }));
  await emit('news/collected.json', '[]\n');
}

function detail(entry) {
  const tokens = md.parse(entry.body, {});
  const headings = [];
  tokens.forEach((token, index) => {
    if (token.type === 'heading_open' && token.tag === 'h2') {
      const id = `section-${headings.length + 1}`;
      token.attrSet('id', id);
      headings.push({ id, text: tokens[index + 1].content });
    }
  });
  const content = md.renderer.render(tokens, md.options, {});
  const toc = headings.length >= 2 ? `<div class="rail-toc article-toc"><button class="toc-toggle" type="button" aria-expanded="false" aria-controls="article-toc-links">目录</button><nav id="article-toc-links" aria-label="文章目录"><p class="toc-label">目录</p><ol>${headings.map((h, i) => `<li><a href="#${h.id}"${i === 0 ? ' aria-current="location"' : ''}>${escape(h.text)}</a></li>`).join('')}</ol></nav></div>` : '';
  const video = entry.kind === 'video' ? `<figure class="video-figure"><video controls playsinline preload="metadata" poster="/assets/video-poster.svg" aria-label="${escape(entry.title)}"><source src="${escape(entry.video)}" type="video/mp4">浏览器不支持视频播放。<a href="${escape(entry.video)}">打开视频</a></video></figure>` : '';
  const linkContent = entry.kind === 'link' ? `${entry.summary ? `<p>${escape(entry.summary)}</p>` : ''}<p><a class="source-link" href="${escape(entry.url)}" rel="noopener">查看原文 ${arrow}</a></p>` : '';
  const lead = entry.kind !== 'link' && entry.summary ? `<p class="article-lead">${escape(entry.summary)}</p>` : '';

  return layout({
    title: entry.title,
    section: entry.news ? 'news' : 'articles',
    description: entry.summary,
    detail: true,
    railExtra: toc,
    body: `<div class="detail-top"><a class="back-link" href="${entry.news ? '/news/' : '/'}">${back}${entry.news ? '资讯' : '文章'}</a>${shareButton(entry.title, entry.permalink, entry.news ? '分享资讯' : '分享文章')}</div><article><header class="article-header"><h1>${escape(entry.title)}</h1>${lead}<div class="article-meta"><time datetime="${entry.date}">${fullDate(entry.date)}</time>${entry.kind === 'link' ? `<span>${escape(entry.source || new URL(entry.url).hostname)}</span>` : ''}${kindLabel[entry.kind] ? `<span>${kindLabel[entry.kind]}</span>` : ''}${entry.kind === 'video' ? `<span class="video-label">${play}视频</span>` : ''}</div></header>${video}<div class="prose">${linkContent}${content}</div></article><div class="article-end"><a href="${entry.news ? '/news/' : '/'}">${back}返回${entry.news ? '资讯' : '文章'}</a>${shareButton(entry.title, entry.permalink, entry.news ? '分享资讯' : '分享文章')}</div>`,
  });
}

function loginPage() {
  return layout({
    title: '课程登录',
    section: 'courses',
    description: '使用账号登录查看课程内容；文章与资讯无需登录即可阅读。',
    body: `<section class="auth-shell">
      <div class="auth-card">
        <p class="auth-eyebrow">课程专区</p>
        <h1>登录以查看课程</h1>
        <p class="auth-lead">请使用 ddb 账号密码登录；站内文章与资讯保持公开，无需登录。</p>
        <form id="ddb-login-form" class="auth-form" novalidate>
          <div class="auth-field">
            <label for="ddb-username">账号</label>
            <input id="ddb-username" name="userName" type="text" autocomplete="username" placeholder="请输入 ddb 账号" required autofocus>
          </div>
          <div class="auth-field">
            <label for="ddb-password">密码</label>
            <input id="ddb-password" name="password" type="password" autocomplete="current-password" placeholder="请输入密码" required>
          </div>
          <p class="auth-error" data-login-error role="alert" hidden></p>
          <button type="submit" class="auth-submit" data-login-submit>登录进入课程</button>
        </form>
        <div class="auth-foot">
          <a href="/">返回文章列表</a>
          <a href="/news/">浏览公开资讯</a>
        </div>
      </div>
    </section>`,
  });
}

async function emit(file, html) { const target = path.join(out, file); await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, html); }
