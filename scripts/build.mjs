import { readdir, readFile, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import { coursePages } from './course-pages.mjs';

const root = process.cwd();
const out = path.join(root, 'dist');
const escape = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const md = new MarkdownIt({ html: false, typographer: true });
const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const play = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="4" width="16" height="12" rx="3"/><path d="m8 7 5 3-5 3Z"/></svg>';
const back = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m10 6-6 6 6 6M4 12h16"/></svg>';
const validUrl = (value) => { const u = new URL(value); if (!['http:', 'https:'].includes(u.protocol)) throw new Error('仅支持 HTTP 链接'); return value; };
const dateLabel = (date) => date.slice(5).replace('-', '.');
const fullDate = (date) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
const kindLabel = { daily: '日报', weekly: '周报' };
const shareIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/></svg>';
const shareButton = (title, url, label = '分享') => `<button type="button" class="share-button" data-share-title="${escape(title)}" data-share-url="${escape(url)}" aria-label="${escape(label)}：${escape(title)}">${shareIcon}<span>分享</span></button>`;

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
  entries.push({ ...meta, body: match[2], slug, news, permalink, href: meta.kind === 'link' ? meta.url : permalink });
}
entries.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

function layout({ title, section = 'articles', body, description = '', detail = false, wide = false }) {
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} · 墨墨手记</title><meta name="description" content="${escape(description || title)}"><meta name="theme-color" content="#f8f7f3"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css"><script src="/assets/site.js" defer></script></head>
<body><a class="skip" href="#main">跳到正文</a><div class="site-shell${wide ? ' learning-shell' : ''}"><header class="site-header"><a class="brand" href="/" aria-label="墨墨手记，首页"><svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M6 5h16v19l-8-4-8 4V5Z"/><path d="M11 10h6m-6 4h6"/></svg><span>墨墨手记</span></a><nav aria-label="主导航"><a href="/"${section === 'articles' ? ' aria-current="page"' : ''}>文章</a><a href="/courses/"${section === 'courses' ? ' aria-current="page"' : ''}>课程</a><a href="/news/"${section === 'news' ? ' aria-current="page"' : ''}>资讯</a></nav></header>
<main id="main" tabindex="-1"${detail ? ' class="detail"' : ''}>${body}</main><footer class="site-footer"><a href="/">墨墨手记</a><span>示例内容</span></footer></div></body></html>`;
}

function listing(news) {
  const list = entries.filter(entry => entry.news === news);
  const years = [...new Set(list.map(entry => entry.date.slice(0, 4)))];
  const items = years.map(year => `<section class="year-group" aria-labelledby="year-${year}"><h2 id="year-${year}" class="year-heading">${year}</h2><div class="entry-list">${list.filter(e => e.date.startsWith(year)).map(e => `<article class="entry${e.kind === 'link' ? ' link-entry' : ''}"><time datetime="${e.date}">${dateLabel(e.date)}</time><div class="entry-content"><div class="entry-title-row"><h3><a href="${escape(e.href)}">${escape(e.title)}${e.kind === 'video' ? `<span class="video-mark" aria-label="视频教程">${play}</span>` : ''}${e.kind === 'link' ? `<span class="external-mark" aria-label="打开原文">${arrow}</span>` : ''}</a></h3>${shareButton(e.title, e.permalink, news ? '分享资讯' : '分享文章')}</div>${e.summary ? `<p>${escape(e.summary)}</p>` : ''}${news ? `<div class="entry-meta">${e.kind === 'link' ? escape(e.source || new URL(e.url).hostname) : kindLabel[e.kind]}</div>` : ''}</div></article>`).join('')}</div></section>`).join('');
  return layout({ title: news ? '资讯' : '文章', section: news ? 'news' : 'articles', body: `<div class="list-heading"><h1>${news ? '资讯' : '文章'}<span class="heading-dot" aria-hidden="true">.</span></h1></div>${items || '<p class="empty">暂时没有内容。</p>'}` });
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
  const toc = headings.length >= 2 ? `<aside class="article-toc"><button class="toc-toggle" type="button" aria-expanded="false" aria-controls="article-toc-links">目录</button><nav id="article-toc-links" aria-label="文章目录"><p class="toc-label">目录</p><ol>${headings.map((h, i) => `<li><a href="#${h.id}"${i === 0 ? ' aria-current="location"' : ''}>${escape(h.text)}</a></li>`).join('')}</ol></nav></aside>` : '';
  const video = entry.kind === 'video' ? `<figure class="video-figure"><video controls playsinline preload="metadata" poster="/assets/video-poster.svg" aria-label="${escape(entry.title)}"><source src="${escape(entry.video)}" type="video/mp4">浏览器不支持视频播放。<a href="${escape(entry.video)}">打开视频</a></video></figure>` : '';
  const linkContent = entry.kind === 'link' ? `${entry.summary ? `<p>${escape(entry.summary)}</p>` : ''}<p><a class="source-link" href="${escape(entry.url)}">查看原文 ${arrow}</a></p>` : '';
  return layout({ title: entry.title, section: entry.news ? 'news' : 'articles', description: entry.summary, detail: true, body: `${toc}<a class="back-link" href="${entry.news ? '/news/' : '/'}">${back}${entry.news ? '资讯' : '文章'}</a><article><header class="article-header"><h1>${escape(entry.title)}</h1><div class="article-meta-row"><div class="article-meta"><time datetime="${entry.date}">${fullDate(entry.date)}</time>${entry.kind === 'link' ? `<span>${escape(entry.source || new URL(entry.url).hostname)}</span>` : ''}${kindLabel[entry.kind] ? `<span>${kindLabel[entry.kind]}</span>` : ''}${entry.kind === 'video' ? `<span class="video-label">${play}视频</span>` : ''}</div>${shareButton(entry.title, entry.permalink, entry.news ? '分享资讯' : '分享文章')}</div></header>${video}<div class="prose">${linkContent}${content}</div></article><div class="article-end"><a href="${entry.news ? '/news/' : '/'}">${back}返回${entry.news ? '资讯' : '文章'}</a></div>` });
}

async function emit(file, html) { const target = path.join(out, file); await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, html); }
const classroomPages = coursePages({ layout, md, escape, play, back, arrow, shareButton });
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(path.join(root, 'public'), out, { recursive: true });
await emit('index.html', listing(false));
await emit('news/index.html', listing(true));
for (const entry of entries) await emit(`${entry.news ? 'news' : 'posts'}/${entry.slug}/index.html`, detail(entry));
for (const page of classroomPages) await emit(page.file, page.html);
await emit('404.html', layout({ title: '页面未找到', body: '<div class="not-found"><h1>页面未找到</h1><a href="/">返回文章</a></div>' }));
console.log(`已生成 ${entries.length + 3 + classroomPages.length} 个页面 → dist/`);
