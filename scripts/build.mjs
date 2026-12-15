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
const userIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" stroke="currentColor" stroke-width="1.7"/><path d="M5.5 19.2c1.4-3.1 4-4.7 6.5-4.7s5.1 1.6 6.5 4.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const themeIcons = '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" stroke-linecap="round"/></svg>';

const themeInitInline = `<script>(function(){try{var t=localStorage.getItem('mindchime-theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}else if(matchMedia('(prefers-color-scheme:dark)').matches){document.documentElement.dataset.theme='dark';}}catch(e){}})();</script>`;

const validUrl = (value) => { const u = new URL(value); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('仅支持 HTTP 链接'); return value; };
const fullNumericDate = (date) => date.replaceAll('-', '.');
const fullDate = (date) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
const kindLabel = { daily: '日报', weekly: '周报' };
const articleCategories = ['Agent 工程', '个人品牌与变现', '心态', '其他'];
const summaryDivider = /^\s*<!--\s*summary\s*-->\s*$/m;
const shareButton = (title, url, label = '分享') => `<button type="button" class="share-button" data-share-title="${escape(title)}" data-share-url="${escape(url)}" aria-label="${escape(label)}：${escape(title)}">${shareIcon}<span>分享</span></button>`;

function splitArticleBody(body) {
  const match = body.match(summaryDivider);
  if (!match) return { originalBody: body.trim(), summaryBody: '' };
  return {
    originalBody: body.slice(0, match.index).trim(),
    summaryBody: body.slice(match.index + match[0].length).trim(),
  };
}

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
    let category = '';
    if (!news) {
      category = meta.category || '其他';
      if (!articleCategories.includes(category)) throw new Error(`${name}: 分类仅支持 ${articleCategories.join(' / ')}`);
    }
    const permalink = `/${news ? 'news' : 'posts'}/${slug}/`;
    if (routes.has(permalink)) throw new Error(`${name}: 链接重复 ${permalink}，请使用不同的 slug`);
    routes.add(permalink);
    const { originalBody, summaryBody } = news ? { originalBody: match[2], summaryBody: '' } : splitArticleBody(match[2]);
    entries.push({ ...meta, category, body: match[2], originalBody, summaryBody, slug, news, permalink });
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

function accountWidgetHtml(compact = false) {
  return `<div class="rail-account${compact ? ' is-compact' : ''}" data-account-widget>
  <a class="account-login-link" href="/login/" data-account-login>
    <span class="account-avatar account-avatar-guest" aria-hidden="true">${userIcon}</span>
    <span class="account-meta"><span class="account-name">登录</span>${compact ? '' : '<span class="account-sub">使用 ddb 账号</span>'}</span>
  </a>
  <div class="account-signed" data-account-signed hidden>
    <span class="account-avatar" data-account-initial aria-hidden="true"></span>
    <span class="account-meta"><span class="account-name" data-account-name></span>${compact ? '' : '<span class="account-sub">已登录</span>'}</span>
    <button type="button" class="account-logout-btn" data-account-logout title="退出登录" aria-label="退出登录">退出</button>
  </div>
</div>`;
}

function layout({
  title,
  section = 'articles',
  body,
  description = '',
  detail = false,
  articleSplit = false,
  wide = false,
  newsFeed = false,
  railExtra = '',
  studioCourse = '',
  studioActions = '',
}) {
  const head = `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · ${siteName}</title><meta name="description" content="${escape(description || title)}"><meta name="theme-color" content="#ffffff">${themeInitInline}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css?v=9"><script src="/assets/site.js?v=7" defer></script>${newsFeed ? '<link rel="stylesheet" href="/assets/news-feed.css?v=8"><script src="/assets/news-feed.js?v=7" defer></script>' : ''}</head>`;

  if (wide) {
    return `${head}
<body><a class="skip" href="#main">跳到正文</a><div class="studio-frame"><header class="studio-bar"><div class="studio-crumb"><a class="studio-home" href="/" aria-label="${siteName}，首页">${brandMarkSvg}<span>思鸣</span></a><span class="sep" aria-hidden="true">/</span><a href="/courses/">课程</a>${studioCourse ? `<span class="sep sep-course" aria-hidden="true">/</span><span class="studio-course-name">${escape(studioCourse)}</span>` : ''}</div><div class="studio-tools">${accountWidgetHtml(true)}${studioActions}<button type="button" class="theme-switch" data-theme-toggle aria-label="切换浅色或深色模式" title="切换浅色或深色模式">${themeIcons}</button></div></header><main id="main" tabindex="-1" class="studio-main">${body}</main></div></body></html>`;
  }

  return `${head}
<body><a class="skip" href="#main">跳到正文</a>${detail ? '<div class="reading-progress" aria-hidden="true"><div class="reading-progress-bar" data-reading-progress></div></div>' : ''}<div class="app-frame"><aside class="side-rail"><a class="rail-brand" href="/" aria-label="${siteName}，首页">${brandMarkSvg}<span class="rail-brand-text"><span class="rail-name">思鸣</span><span class="rail-sub">墨墨手记</span></span></a><nav class="rail-nav" aria-label="主导航"><a href="/"${section === 'articles' ? ' aria-current="page"' : ''}>文章</a><a href="/courses/"${section === 'courses' ? ' aria-current="page"' : ''}>课程</a><a href="/news/"${section === 'news' ? ' aria-current="page"' : ''}>资讯</a></nav>${railExtra}<footer class="rail-foot">${accountWidgetHtml(false)}<button type="button" class="theme-switch" data-theme-toggle aria-label="切换浅色或深色模式" title="切换浅色或深色模式">${themeIcons}<span class="label-dark">深色模式</span><span class="label-light">浅色模式</span></button><a class="rail-icp" href="https://beian.miit.gov.cn/" rel="noopener">鄂ICP备2026052799号-2</a></footer></aside><main id="main" tabindex="-1" class="canvas${articleSplit ? ' is-article-split-canvas' : ''}"><div class="canvas-inner${detail ? ' is-detail' : ''}${articleSplit ? ' is-article-split' : ''}">${body}<div class="mobile-foot"><span>${siteName}</span><a href="https://beian.miit.gov.cn/" rel="noopener">鄂ICP备2026052799号-2</a></div></div></main></div></body></html>`;
}

function homePage(articles) {
  const hasVideo = articles.some(e => e.kind === 'video');
  const categoryCounts = new Map(articleCategories.map(cat => [cat, 0]));
  for (const e of articles) categoryCounts.set(e.category, (categoryCounts.get(e.category) || 0) + 1);

  const opening = `<header class="opening">
    <h1>有所思，有所鸣<span class="dot">.</span></h1>
    <p class="opening-sub">写作、工具与 AI 实战手记。</p>
  </header>`;

  const filterControls = hasVideo ? `<div class="quiet-filters" role="group" aria-label="按类型筛选文章" data-article-filters>
    <button type="button" class="quiet-filter" data-filter="all" aria-pressed="true">全部</button>
    <button type="button" class="quiet-filter" data-filter="article" aria-pressed="false">图文</button>
    <button type="button" class="quiet-filter" data-filter="video" aria-pressed="false">视频</button>
  </div>` : '';

  const categoryControls = `<nav class="article-categories" aria-label="按分类筛选文章" data-article-category-filters>
    <button type="button" class="article-cat-tab" data-category="all" aria-pressed="true">全部<span class="cat-count">${articles.length}</span></button>
    ${articleCategories.map(cat => `<button type="button" class="article-cat-tab" data-category="${escape(cat)}" aria-pressed="false">${escape(cat)}<span class="cat-count">${categoryCounts.get(cat) || 0}</span></button>`).join('')}
  </nav>`;

  const rows = articles.map(e => `<article class="index-row" data-article-kind="${escape(e.kind)}" data-article-category="${escape(e.category)}">
    <time class="index-date" datetime="${e.date}">${fullNumericDate(e.date)}</time>
    <div class="index-body">
      <h3 class="index-title"><a href="${escape(e.permalink)}">${escape(e.title)}${e.kind === 'video' ? `<span class="video-dot" aria-label="视频教程">${play}</span>` : ''}</a></h3>
      ${e.summary ? `<p class="index-summary">${escape(e.summary)}</p>` : ''}
      <div class="index-meta"><span class="index-category">${escape(e.category)}</span></div>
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
    ${categoryControls}
    ${rows ? `<div class="index-list" data-article-grid>${rows}</div><p class="empty article-filter-empty" data-article-empty hidden>当前分类下暂时没有文章。</p>` : '<p class="empty">暂时没有内容。</p>'}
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
  const sourceBody = entry.news ? entry.body : entry.originalBody;
  const tokens = md.parse(sourceBody, {});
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

  if (entry.news) {
    return layout({
      title: entry.title,
      section: 'news',
      description: entry.summary,
      detail: true,
      railExtra: toc,
      body: `<div class="detail-top"><a class="back-link" href="/news/">${back}资讯</a>${shareButton(entry.title, entry.permalink, '分享资讯')}</div><article><header class="article-header"><h1>${escape(entry.title)}</h1>${lead}<div class="article-meta"><time datetime="${entry.date}">${fullDate(entry.date)}</time>${entry.kind === 'link' ? `<span>${escape(entry.source || new URL(entry.url).hostname)}</span>` : ''}${kindLabel[entry.kind] ? `<span>${kindLabel[entry.kind]}</span>` : ''}</div></header><div class="prose">${linkContent}${content}</div></article><div class="article-end"><a href="/news/">${back}返回资讯</a>${shareButton(entry.title, entry.permalink, '分享资讯')}</div>`,
    });
  }

  const summaryHtml = entry.summaryBody
    ? md.render(entry.summaryBody)
    : entry.summary
      ? `<p>${escape(entry.summary)}</p>`
      : '<p class="article-summary-empty">本文暂未补充总结。</p>';
  const categoryMeta = `<a class="article-category-link" href="/?category=${encodeURIComponent(entry.category)}">${escape(entry.category)}</a>`;

  return layout({
    title: entry.title,
    section: 'articles',
    description: entry.summary,
    detail: true,
    articleSplit: true,
    railExtra: toc,
    body: `<div class="detail-top"><a class="back-link" href="/">${back}文章</a>${shareButton(entry.title, entry.permalink, '分享文章')}</div><article><header class="article-header"><h1>${escape(entry.title)}</h1>${lead}<div class="article-meta"><time datetime="${entry.date}">${fullDate(entry.date)}</time>${categoryMeta}${entry.kind === 'video' ? `<span class="video-label">${play}视频</span>` : ''}</div></header><div class="article-pane-tabs" role="tablist" aria-label="文章内容切换" data-article-pane-tabs><button type="button" class="article-pane-tab" role="tab" id="tab-original" aria-controls="panel-original" aria-selected="true" data-pane-tab="original">原文</button><button type="button" class="article-pane-tab" role="tab" id="tab-summary" aria-controls="panel-summary" aria-selected="false" data-pane-tab="summary">总结</button></div><div class="article-split" data-article-split><section class="article-pane article-original-pane" id="panel-original" aria-labelledby="pane-heading-original" data-pane-panel="original"><div class="article-pane-head"><span class="article-pane-index" aria-hidden="true">01</span><h2 class="article-pane-label" id="pane-heading-original">原文</h2></div>${video}<div class="prose">${content}</div></section><aside class="article-pane article-summary-pane" id="panel-summary" aria-labelledby="pane-heading-summary" data-pane-panel="summary"><div class="article-summary-card"><div class="article-pane-head"><span class="article-pane-index" aria-hidden="true">02</span><h2 class="article-pane-label" id="pane-heading-summary">总结</h2></div><div class="prose article-summary-prose">${summaryHtml}</div></div></aside></div></article><div class="article-end"><a href="/">${back}返回文章</a>${shareButton(entry.title, entry.permalink, '分享文章')}</div>`,
  });
}

function loginPage() {
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>登录 · ${siteName}</title><meta name="description" content="使用 ddb 账号登录思鸣；支持密码与手机验证码登录。"><meta name="theme-color" content="#ffffff">${themeInitInline}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css?v=9"><script src="/assets/site.js?v=7" defer></script></head>
<body class="login-page">
  <header class="login-topbar">
    <a class="login-brand" href="/" aria-label="${siteName}，首页">${brandMarkSvg}<span class="rail-brand-text"><span class="rail-name">思鸣</span><span class="rail-sub">墨墨手记</span></span></a>
    <button type="button" class="theme-switch" data-theme-toggle aria-label="切换浅色或深色模式" title="切换浅色或深色模式">${themeIcons}<span class="label-dark">深色模式</span><span class="label-light">浅色模式</span></button>
  </header>
  <main id="main" class="auth-shell">
    <div class="auth-card">
      <p class="auth-eyebrow">账号登录</p>
      <h1>登录思鸣</h1>
      <p class="auth-lead">使用 ddb 账号登录以访问课程内容；文章与资讯保持公开，无需登录。</p>
      <div class="auth-tabs" role="tablist" aria-label="登录方式">
        <button type="button" class="auth-tab" role="tab" aria-selected="true" data-login-tab="password">账号密码</button>
        <button type="button" class="auth-tab" role="tab" aria-selected="false" data-login-tab="sms">手机验证码</button>
      </div>
      <form id="ddb-login-form" class="auth-form" data-login-panel="password" novalidate>
        <div class="auth-field">
          <label for="ddb-username">账号</label>
          <input id="ddb-username" name="userName" type="text" autocomplete="username" placeholder="请输入 ddb 账号" required autofocus>
        </div>
        <div class="auth-field">
          <label for="ddb-password">密码</label>
          <input id="ddb-password" name="password" type="password" autocomplete="current-password" placeholder="请输入密码" required>
        </div>
        <p class="auth-error" data-login-error role="alert" hidden></p>
        <button type="submit" class="auth-submit" data-login-submit>登录</button>
      </form>
      <form id="ddb-sms-form" class="auth-form" data-login-panel="sms" hidden novalidate>
        <div class="auth-field">
          <label for="ddb-mobile">手机号</label>
          <input id="ddb-mobile" name="mobile" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="请输入 11 位手机号" required>
        </div>
        <div class="auth-field">
          <label for="ddb-sms-code">验证码</label>
          <div class="auth-code-row">
            <input id="ddb-sms-code" name="code" type="text" inputmode="numeric" maxlength="8" autocomplete="one-time-code" placeholder="请输入短信验证码" required>
            <button type="button" class="auth-code-btn" data-sms-send>获取验证码</button>
          </div>
        </div>
        <p class="auth-tip" data-sms-tip role="status" hidden></p>
        <p class="auth-error" data-sms-error role="alert" hidden></p>
        <button type="submit" class="auth-submit" data-sms-submit>验证码登录</button>
      </form>
      <div class="auth-foot">
        <a href="/">返回文章列表</a>
        <a href="/news/">浏览公开资讯</a>
      </div>
    </div>
  </main>
  <footer class="login-footer">
    <a class="rail-icp" href="https://beian.miit.gov.cn/" rel="noopener">鄂ICP备2026052799号-2</a>
  </footer>
</body></html>`;
}

async function emit(file, html) { const target = path.join(out, file); await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, html); }
