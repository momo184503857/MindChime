import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadCourses } from './course-content.mjs';
import { renderCourseDiagram } from './course-diagrams/finish-work.mjs';

const themeInitInline = `<script>(function(){try{var t=localStorage.getItem('mindchime-theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}else if(matchMedia('(prefers-color-scheme:dark)').matches){document.documentElement.dataset.theme='dark';}}catch(e){}})();</script>`;
const chevronPairIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 9 4-4 4 4M8 15l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function readLessonFile(folder, file, extension) {
  if (typeof file !== 'string' || !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.[a-z]+$/.test(file) || path.extname(file) !== extension) {
    throw new Error(`课时文件路径无效：${file}`);
  }
  return readFileSync(path.resolve('content', folder, file), 'utf8');
}

function renderSlideDeck(file) {
  const slides = readLessonFile('course-decks', file, '.html');
  return `<div class="lesson-deck" data-slide-deck>
    <div class="lesson-deck-controls" hidden>
      <button type="button" data-previous-slide>上一页</button>
      <select aria-label="选择课件页"></select>
      <button type="button" data-next-slide>下一页</button>
      <button type="button" data-reading-mode aria-pressed="false">阅读模式</button>
    </div>
    ${slides}
    <span class="visually-hidden" role="status"></span>
  </div>`;
}

function renderInteractive(lesson, escape) {
  if (lesson.htmlFile) return readLessonFile('course-lessons', lesson.htmlFile, '.html');
  if (lesson.deckFile) return renderSlideDeck(lesson.deckFile);
  const src = escape(lesson.interactive);
  return `<div class="lesson-interactive">
    <a class="lesson-interactive-open" href="${src}" target="_blank" rel="noopener">在新窗口打开课件</a>
    <iframe src="${src}" title="${escape(lesson.title)}" allow="clipboard-write"></iframe>
  </div>`;
}

function renderLessonMedia(sections, assets, escape) {
  return sections.map(section => {
    const figures = (section.media || []).map(item => {
      const file = item.file;
      if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.[a-z]+$/.test(file || '') ||
          !(item.diagram ? file.endsWith('.html') : /\.(?:svg|webp|png|jpg|mp4)$/.test(file))) {
        throw new Error(`课件媒体路径无效：${file}`);
      }
      const target = `assets/course-media/${file}`;
      let asset = assets.get(target);
      if (!asset) {
        if (item.diagram) {
          asset = renderCourseDiagram(item.diagram);
          asset.html = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(asset.title)}</title>${themeInitInline}<link rel="stylesheet" href="/assets/style.css?v=4"></head><body><main class="diagram-preview">${asset.markup}</main></body></html>`;
        } else {
          const source = path.resolve('content/course-media', file);
          if (!statSync(source).isFile()) throw new Error(`课件媒体必须是文件：${file}`);
          asset = { source };
        }
        assets.set(target, asset);
      }
      if (item.diagram) return `<figure>${asset.markup}<figcaption class="diagram-caption"><a href="/${target}" target="_blank" rel="noopener" aria-label="查看大图：${escape(asset.title)}">查看大图</a></figcaption></figure>`;
      const { alt, width, height } = item;
      const content = file.endsWith('.mp4')
        ? `<video controls playsinline preload="metadata" src="/${target}" aria-label="${escape(alt)}"></video>`
        : `<a class="lesson-visual-open" href="/${target}" target="_blank" rel="noopener" title="查看大图"><img src="/${target}" alt="${escape(alt)}" width="${escape(width)}" height="${escape(height)}" decoding="async"></a>`;
      return `<figure>${content}</figure>`;
    }).join('');
    return `<section class="lesson-reader-visual" data-media-section="${escape(section.id)}">
      <h2>${escape(section.title)}</h2>${figures}
    </section>`;
  }).join('');
}

function renderMaterialsPanel(lesson, escape) {
  const materials = Array.isArray(lesson.materials) ? lesson.materials : [];
  if (!materials.length) {
    return `<div id="tab-panel-materials" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-materials" data-tab-panel="materials" hidden>
      <div class="lesson-materials-empty">
        <p class="lesson-materials-title">资料区</p>
        <p class="lesson-materials-desc">暂无课件或补充资料，后续上传的文件与扩展内容将展示在这里。</p>
      </div>
    </div>`;
  }
  const items = materials.map(item => {
    const title = escape(item.title || item.file || '课件资料');
    const desc = item.description ? `<p>${escape(item.description)}</p>` : '';
    const link = item.url
      ? `<a class="lesson-material-link" href="${escape(item.url)}" target="_blank" rel="noopener">查看 / 下载</a>`
      : '';
    return `<li class="lesson-material-item"><div><strong>${title}</strong>${desc}</div>${link}</li>`;
  }).join('');
  return `<div id="tab-panel-materials" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-materials" data-tab-panel="materials" hidden>
    <ul class="lesson-materials-list">${items}</ul>
  </div>`;
}

function renderQaPanel(course, lesson, escape) {
  const presetQa = Array.isArray(lesson.qa)
    ? lesson.qa
        .filter(item => item && typeof item.question === 'string' && item.question.trim())
        .map((item, idx) => ({
          id: `static_${idx}`,
          source: 'admin',
          static: true,
          question: item.question.trim(),
          answer: typeof item.answer === 'string' ? item.answer.trim() : '',
          authorName: item.authorName || '讲师整理',
        }))
    : [];
  const safeJson = JSON.stringify(presetQa).replace(/</g, '\\u003c');
  return `<div id="tab-panel-qa" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-qa" data-tab-panel="qa" hidden>
    <div class="lesson-qa" data-lesson-qa data-course-slug="${escape(course.slug)}" data-lesson-slug="${escape(lesson.slug)}">
      <script type="application/json" data-static-qa>${safeJson}</script>
      <div class="lesson-qa-loading">正在加载问答区…</div>
    </div>
  </div>`;
}

function injectExtraLessonTabs(html, { materialsPanel, qaPanel }) {
  let output = html;
  const extraButtons = [];
  if (!output.includes('data-tab-target="materials"')) {
    extraButtons.push('<button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-materials" aria-controls="tab-panel-materials" aria-selected="false" data-tab-target="materials">资料区</button>');
  }
  if (!output.includes('data-tab-target="qa"')) {
    extraButtons.push('<button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-qa" aria-controls="tab-panel-qa" aria-selected="false" data-tab-target="qa">问题</button>');
  }
  if (extraButtons.length) {
    output = output.replace(
      /(<div\s+class="lesson-tabs-nav"[^>]*>[\s\S]*?)(<\/div>)/,
      (_, start, end) => `${start}\n    ${extraButtons.join('\n    ')}\n  ${end}`
    );
  }
  const extraPanels = [];
  if (!output.includes('data-tab-panel="materials"')) extraPanels.push(materialsPanel);
  if (!output.includes('data-tab-panel="qa"')) extraPanels.push(qaPanel);
  if (extraPanels.length) {
    const scriptIndex = output.search(/<script\b/i);
    const head = scriptIndex === -1 ? output : output.slice(0, scriptIndex);
    const tail = scriptIndex === -1 ? '' : output.slice(scriptIndex);
    const closeIdx = head.lastIndexOf('</div>');
    if (closeIdx !== -1) {
      output = `${head.slice(0, closeIdx)}\n  ${extraPanels.join('\n  ')}\n${head.slice(closeIdx)}${tail}`;
    } else {
      output = `${head}\n${extraPanels.join('\n')}\n${tail}`;
    }
  }
  return output;
}

function wrapWithLessonTabs({ speechContent, audioBlock, materialsPanel, qaPanel }) {
  const transcriptBody = audioBlock || `<div class="lesson-audio-slot">
    <strong>课堂现场录音（MP3）</strong>
    <span>线下分享录制完成后，将上传 MP3 音频与带时间戳的现场逐字稿至此。</span>
  </div>`;
  return `<div class="lesson-tabs-shell" data-lesson-tabs>
    <div class="lesson-tabs-nav" role="tablist" aria-label="课时内容切换">
      <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-speech" aria-controls="tab-panel-speech" aria-selected="true" data-tab-target="speech">发言稿</button>
      <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-transcript" aria-controls="tab-panel-transcript" aria-selected="false" data-tab-target="transcript">录音稿</button>
      <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-summary" aria-controls="tab-panel-summary" aria-selected="false" data-tab-target="summary">总结</button>
      <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-materials" aria-controls="tab-panel-materials" aria-selected="false" data-tab-target="materials">资料区</button>
      <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-qa" aria-controls="tab-panel-qa" aria-selected="false" data-tab-target="qa">问题</button>
    </div>
    <div id="tab-panel-speech" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-speech" data-tab-panel="speech">
      ${speechContent}
    </div>
    <div id="tab-panel-transcript" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-transcript" data-tab-panel="transcript" hidden>
      ${transcriptBody}
    </div>
    <div id="tab-panel-summary" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-summary" data-tab-panel="summary" hidden>
      <div class="lesson-materials-empty">
        <p class="lesson-materials-title">本课总结</p>
        <p class="lesson-materials-desc">本课总结整理中，敬请期待。</p>
      </div>
    </div>
    ${materialsPanel}
    ${qaPanel}
  </div>`;
}

export function coursePages({ layout, md, escape, play, back, arrow, shareButton, previewDraftCourses }) {
  const courses = loadCourses(path.resolve('content/courses.json'))
    .filter(course => previewDraftCourses || course.draft !== true)
    .map(course => ({ ...course, lessons: course.lessons.filter(lesson => lesson.draft !== true) }))
    .filter(course => course.lessons.length > 0);
  const labels = { video: '视频', image: '图文', text: '文字', html: '交互课件' };
  const lessonUrl = (course, lesson) => `/courses/${course.slug}/${lesson.slug}/`;
  const lessonCount = course => {
    const electives = course.lessons.filter(lesson => lesson.elective === true).length;
    return electives ? `${course.lessons.length - electives} 主课 · ${electives} 选修` : `${course.lessons.length} 课`;
  };
  const pages = [];
  const assets = new Map();
  const listedCourses = courses.filter(course => course.unlisted !== true);

  const cards = listedCourses.map((course, index) => `<article class="course-card">
    <a href="/courses/${course.slug}/" class="course-card-link">
      <div class="course-card-top">
        <div class="course-card-heading"><span class="course-number">0${index + 1}</span><h2>${escape(course.title)}</h2></div>
      </div>
      <p>${escape(course.summary)}</p>
      <div class="course-cover"><img src="${escape(course.cover)}" alt="" width="720" height="300"></div>
      <div class="course-card-bottom">
        <span>${lessonCount(course)}</span>
        <span class="course-open">开始学习 ${arrow}</span>
      </div>
    </a>
    ${shareButton(course.title, `/courses/${course.slug}/`, '分享课程')}
  </article>`).join('');

  pages.push({
    file: 'courses/index.html',
    html: layout({
      title: '课程',
      section: 'courses',
      description: '交互式实战课，登录后即可学习。',
      body: `<header class="page-head"><h1>课程</h1><p>面向真实工作流的交互式实战课，使用 ddb 账号登录后学习。</p></header><div class="course-list">${cards || '<p class="empty">暂时没有课程。</p>'}</div>`,
    }),
  });

  for (const course of courses) {
    const mainLessons = course.lessons.filter(lesson => lesson.elective !== true);
    const electives = course.lessons.filter(lesson => lesson.elective === true);
    const entry = lessonUrl(course, mainLessons[0] || electives[0]);
    course.lessons.forEach(lesson => {
      for (const file of lesson.downloads || []) {
        if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*\.(?:xlsx|zip)$/.test(file)) throw new Error(`练习文件路径无效：${file}`);
        const source = path.resolve('content/course-media', file);
        if (!statSync(source).isFile()) throw new Error(`练习材料必须是文件：${file}`);
        assets.set(`assets/course-media/${file}`, { source });
      }
      const sequence = lesson.elective === true ? electives : mainLessons;
      const index = sequence.indexOf(lesson);
      const menuGroup = lessons => `<ol>${lessons.map((item, itemIndex) => `<li><a href="${lessonUrl(course, item)}"${lesson === item ? ' aria-current="page"' : ''}><span class="lesson-number">${String(itemIndex + 1).padStart(2, '0')}</span><span class="lesson-menu-text">${escape(item.title)}<span class="lesson-menu-kind">${labels[item.kind]}${item.duration ? ` · ${item.duration}` : ''}</span></span>${item.kind === 'video' ? play : ''}</a></li>`).join('')}</ol>`;
      const menu = menuGroup(mainLessons) + (electives.length ? `<h3 class="lesson-menu-group">选修</h3>${menuGroup(electives)}` : '');
      const sections = lesson.sections || [];
      const hasSections = sections.length > 0;
      const hasMedia = sections.some(section => section.media?.length);
      const sectionLinks = sections.map((section, position) => `<li><a href="#${escape(section.id)}"><span class="lesson-number">${String(position + 1).padStart(2, '0')}</span><span class="lesson-menu-text">${escape(section.title)}</span></a></li>`).join('');
      const sidebar = hasSections
        ? `<details class="lesson-menu" data-lesson-sections open><summary>本课目录<span>${sections.length} 小节</span></summary><nav aria-label="本课目录"><ol>${sectionLinks}</ol></nav></details>`
        : `<details class="lesson-menu" open><summary>课程目录<span>${lessonCount(course)}</span></summary><nav aria-label="课程目录">${menu}</nav></details>`;
      const canSwitch = hasSections && course.lessons.length > 1;
      const trackLabel = lesson.elective === true ? '选修' : '主课';
      const stepLabel = `${trackLabel} ${String(index + 1).padStart(2, '0')} / ${String(sequence.length).padStart(2, '0')}`;
      const switchTrigger = canSwitch ? `<button type="button" class="lesson-current-switcher" data-open-lesson-switcher aria-haspopup="dialog" aria-controls="lesson-switcher" aria-label="切换课时，当前为 ${escape(stepLabel)}：${escape(lesson.title)}" hidden>
        <span class="lesson-switcher-meta"><span class="lesson-switcher-index">${escape(stepLabel)}</span><span class="lesson-switcher-hint">切换课时</span></span>
        <span class="lesson-switcher-row"><span class="lesson-switcher-name">${escape(lesson.title)}</span>${chevronPairIcon}</span>
      </button>` : '';
      const switcher = canSwitch ? `<dialog id="lesson-switcher" class="lesson-switcher" aria-labelledby="lesson-switcher-title">
        <div class="lesson-switcher-panel">
          <div class="lesson-switcher-header">
            <h2 id="lesson-switcher-title">切换课时</h2>
            <form method="dialog"><button type="submit" class="lesson-switch-close" autofocus>关闭</button></form>
          </div>
          <div class="lesson-menu"><nav aria-label="可切换课时">
            ${mainLessons.length && electives.length ? '<h3 class="lesson-menu-group">主课</h3>' : ''}
            ${menu}
          </nav></div>
        </div>
      </dialog>` : '';
      const images = lesson.images || [];
      const media = lesson.kind === 'video' ?
        `<figure class="lesson-video"><video controls playsinline preload="metadata" poster="${escape(lesson.poster)}" aria-label="${escape(lesson.title)}"><source src="${escape(lesson.video)}" type="video/mp4"><a href="${escape(lesson.video)}">打开视频</a></video></figure>` :
        lesson.kind === 'html' ? renderInteractive(lesson, escape) :
        images.map(image => `<figure class="lesson-image"><img src="${escape(image.src)}" alt="${escape(image.alt)}" width="1200" height="760"></figure>`).join('');
      const body = lesson.bodyFile ? readLessonFile('course-scripts', lesson.bodyFile, '.md') : lesson.body || '';
      const bodyLink = lesson.bodyFile && body ? `<a class="lesson-script-link" href="#lesson-script">${escape(lesson.bodyLabel || '阅读讲稿')}</a>` : '';
      const pptLink = lesson.ppt ? `<a class="lesson-script-link" href="${escape(lesson.ppt)}" target="_blank" rel="noopener">打开讲课 PPT</a>` : '';
      const headerLinks = [pptLink, bodyLink].filter(Boolean).join('');
      const hasBuiltinTabs = typeof media === 'string' && media.includes('data-lesson-tabs');
      const audioBlock = !hasBuiltinTabs && typeof lesson.audio === 'string'
        ? (lesson.audio
          ? `<figure class="lesson-audio"><figcaption>课堂录音</figcaption><audio controls preload="metadata" src="${escape(lesson.audio)}"></audio></figure>`
          : `<div class="lesson-audio-slot"><strong>课堂录音</strong><span>线下课录制完成后将上传至此，支持边听回放边对照实操</span></div>`)
        : '';
      const prose = body ? `<div class="prose lesson-prose"${bodyLink ? ' id="lesson-script" tabindex="-1"' : ''}>${md.render(body)}</div>` : '';
      const materialsPanel = renderMaterialsPanel(lesson, escape);
      const qaPanel = renderQaPanel(course, lesson, escape);
      const tabbedContent = hasBuiltinTabs
        ? `${injectExtraLessonTabs(media, { materialsPanel, qaPanel })}${prose}`
        : wrapWithLessonTabs({ speechContent: `${media}${prose}`, audioBlock, materialsPanel, qaPanel });
      const previous = index > 0 ? `<a href="${lessonUrl(course, sequence[index - 1])}" class="previous-lesson">${back}<span><small>上一课</small>${escape(sequence[index - 1].title)}</span></a>` : '<span></span>';
      const next = index < sequence.length - 1 ? `<a href="${lessonUrl(course, sequence[index + 1])}" class="next-lesson"><span><small>下一课</small>${escape(sequence[index + 1].title)}</span>${arrow}</a>` : `<a href="/courses/" class="next-lesson"><span><small>已完成</small>全部课程</span>${arrow}</a>`;
      const textPanel = `<article class="lesson-content${hasMedia ? ' lesson-reader-panel lesson-reader-text' : ''}"${hasMedia ? ' id="lesson-reader-text" tabindex="0" aria-label="课时正文"' : ''}>
        <header class="lesson-header"><div class="lesson-eyebrow"><span>${String(index + 1).padStart(2, '0')} / ${String(sequence.length).padStart(2, '0')}</span>${lesson.elective === true ? '<span>选修</span>' : ''}<span>${labels[lesson.kind]}</span></div><h1>${escape(lesson.title)}</h1>${headerLinks ? `<div class="lesson-header-actions">${headerLinks}</div>` : ''}</header>
        ${tabbedContent}<nav class="lesson-pagination" aria-label="课时切换">${previous}${next}</nav>
      </article>`;
      const mediaShare = 52;
      const reader = hasMedia ? `<div class="lesson-reader" data-lesson-reader style="--reader-media-size:${mediaShare}%">
        <div class="lesson-reader-panel lesson-reader-media" id="lesson-reader-media" role="region" aria-label="课件图片和视频" tabindex="0">
          ${renderLessonMedia(sections, assets, escape)}
        </div>
        <div class="lesson-reader-divider" role="separator" tabindex="0" aria-label="调整图片和正文的比例" aria-controls="lesson-reader-media lesson-reader-text" aria-orientation="vertical" aria-valuemin="30" aria-valuemax="70" aria-valuenow="${mediaShare}" aria-valuetext="图片和视频占 ${mediaShare}%"></div>
        ${textPanel}
      </div><script type="module" src="/assets/lesson-reader.js"></script>` : textPanel;
      pages.push({ file: `courses/${course.slug}/${lesson.slug}/index.html`, html: layout({
        title: `${lesson.title} · ${course.title}`,
        section: 'courses',
        wide: true,
        studioCourse: course.title,
        studioActions: shareButton(course.title, `/courses/${course.slug}/`, '分享课程'),
        body: `<div class="classroom${hasSections ? ' classroom-lesson-sections' : ''}${hasMedia ? ' classroom-with-media' : ''}">
          <aside class="lesson-sidebar"><div class="lesson-sidebar-head"><h2>${escape(course.title)}</h2>${switchTrigger}</div>${sidebar}</aside>
          ${reader}
        </div>
        ${switcher}<script type="module" src="/assets/lesson-tabs-qa.js"></script>`,
      }) });
    });
    pages.push({ file: `courses/${course.slug}/index.html`, html: `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0;url=${entry}"><title>${escape(course.title)}</title></head><body><a href="${entry}">进入课程</a></body></html>` });
  }
  return { pages, assets, listedCourses: listedCourses.map(course => ({ ...course, lessonCountText: lessonCount(course) })) };
}
