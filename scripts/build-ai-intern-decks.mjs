import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { week1Slides } from './ai-intern-week1-slides.mjs';
import { week2Slides } from './ai-intern-week2-slides.mjs';
import { week3Slides } from './ai-intern-week3-slides.mjs';
import { week4Slides } from './ai-intern-week4-slides.mjs';

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const renderRich = (s = '') => esc(s).replace(/==([^=]+)==/g, '<strong class="slide-hl" style="color:#e60000;font-weight:900;">$1</strong>');

const decks = [
  {
    file: 'week1-onboard.html',
    courseTitle: '养一个 AI 实习生 · 主修第 1 周',
    title: '招人入职：给 AI 实习生建工位，派第一件真活',
    lessonHref: '/courses/ai-intern/week1-onboard/',
    slides: week1Slides,
  },
  {
    file: 'week2-tools-doubar.html',
    courseTitle: '养一个 AI 实习生 · 主修第 2 周',
    title: '把数据喂给它：本地文件、浏览器控制与 MCP/CLI',
    lessonHref: '/courses/ai-intern/week2-tools-doubar/',
    slides: week2Slides,
  },
  {
    file: 'week3-sop-skill.html',
    courseTitle: '养一个 AI 实习生 · 主修第 3 周',
    title: '带教立规矩：让 AI 把你的做法沉淀成 skills',
    lessonHref: '/courses/ai-intern/week3-sop-skill/',
    slides: week3Slides,
  },
  {
    file: 'week4-autopilot.html',
    courseTitle: '养一个 AI 实习生 · 主修第 4 周',
    title: '做出彩与转正值班：定时跑、分享同事与做工作台',
    lessonHref: '/courses/ai-intern/week4-autopilot/',
    slides: week4Slides,
  },
  {
    file: 'elective-prompt.html',
    courseTitle: '养一个 AI 实习生 · 选修 1',
    title: '怎么把话说到位：提示词优化与高情商派活',
    lessonHref: '/courses/ai-intern/elective-prompt/',
    slides: [
      { kind: 'cover', eyebrow: 'ELECTIVE 01 · 随身手册', title: '怎么把话说到位', lead: '提示词优化与高情商派活（第 1 周后即可随时翻阅）' },
      { eyebrow: '第一招', title: '任务四问：派活不返工', list: [
        '1. 要做什么？（目标 + 给谁看）',
        '2. 资料在哪？（明确文件名或原文）',
        '3. 不能错哪？（红线、禁止编造、待确认怎么标）',
        '4. 交付什么？（字数、分段、表格列）',
      ] },
      { eyebrow: '第二招', title: '没想清楚？先让实习生反问 3 个问题', quote: '别说「你看着办」。告诉它：「先不要出完整稿，先问我 3 个最影响结果的问题，必要时给我选项。」' },
      { eyebrow: '第三招', title: '给初稿提修改意见的三句法', cards: [
        { title: '1. 哪里不对', body: '指出具体段落或毛病，别只说「再改好一点」。' },
        { title: '2. 改成怎样', body: '给明确字数、结构或语气标准。' },
        { title: '3. 如何自检', body: '要求改完后对照原件核对负责人与时间。' },
      ] },
    ],
  },
  {
    file: 'elective-webpage.html',
    courseTitle: '养一个 AI 实习生 · 选修 2',
    title: '告别丑表格与死 PPT：让实习生做出好看的交互网页',
    lessonHref: '/courses/ai-intern/elective-webpage/',
    slides: [
      { kind: 'cover', eyebrow: 'ELECTIVE 02 · 视觉汇报升级', title: '告别丑表格与死 PPT', lead: '5 分钟让 AI 实习生做出可筛选、高颜值的单页交互网页' },
      { eyebrow: '为什么换网页', title: '单页 HTML 汇报的 3 个优势', cards: [
        { title: '5 分钟出稿', body: '直接吃进 Excel 数据，省掉 2 小时调 PPT 排版。' },
        { title: '能点能筛选', body: '领导想看某个小组或只看异常项，点一下立刻过滤。' },
        { title: '双击即看', body: '单个 index.html 文件，手机电脑打开都清晰。' },
      ] },
      { kind: 'demo', eyebrow: '🎬 讲师实操演示', title: '两轮口令做出高颜值看板', list: [
        '第 1 轮：给真实数据 + 目标读者 + 核心模块，搭出骨架',
        '第 2 轮：发视觉微调口令（极简白底商务风 + 突出 3 个核心数字 + 适配手机）',
      ] },
    ],
  },
  {
    file: 'elective-deploy.html',
    courseTitle: '养一个 AI 实习生 · 选修 3',
    title: '发个链接就能看：零代码网站部署指南',
    lessonHref: '/courses/ai-intern/elective-deploy/',
    slides: [
      { kind: 'cover', eyebrow: 'ELECTIVE 03 · 零代码上线', title: '发个链接就能看', lead: '把做好的单页汇报和部门小工具变成可分享网址' },
      { eyebrow: '3 条发布路径', title: '按数据敏感度选部署方式', cards: [
        { tone: 'green', title: '公司内网目录（推荐）', body: '内部经营数据、复盘看板走内网或加密码，安全合规。' },
        { tone: 'yellow', title: '静态托管一键拖拽', body: '公开展示页、纯前端小工具，拖进托管平台 10 秒出链接。' },
        { title: '直接发单文件 HTML', body: '临时给 2–3 位同事看，直接发文件最快。' },
      ] },
      { eyebrow: '安全底线', title: '公网链接发布前必查 3 件事', list: [
        '全文扫描：严禁包含客户隐私、底价成本、内部账号与后台网址',
        '手机端实测打开速度、图表和表格滑动',
        '临时汇报页用完及时下线归档',
      ] },
    ],
  },
  {
    file: 'elective-schedule-pro.html',
    courseTitle: '养一个 AI 实习生 · 选修 4',
    title: '定时执行进阶：无人值守、防重跑与多渠道提醒',
    lessonHref: '/courses/ai-intern/elective-schedule-pro/',
    slides: [
      { kind: 'cover', eyebrow: 'ELECTIVE 04 · 稳定自动化', title: '定时执行进阶', lead: '日期解耦、补跑防重与运行日志归档' },
      { eyebrow: '第一原则', title: '运行日期 ≠ 数据日期', quote: '别写死「今天往前推 7 天」。把触发时间和统计区间拆开，周三补跑周一的任务也能算出分毫不差的结果。' },
      { eyebrow: '三条铁律', title: '让无人值守不翻车', list: [
        '按「任务名 / 数据周期」归档，绝不覆盖上周成果',
        '幂等防重：同一周期已有正式结果时，重跑不重复往群里刷屏发通知',
        '每次运行追加一行「运行记录.md」，换人也能秒看懂状态',
      ] },
    ],
  },
  {
    file: 'elective-migrate.html',
    courseTitle: '养一个 AI 实习生 · 选修 5',
    title: '实习生搬家指南：从 WorkBuddy 迁移到其他执行引擎',
    lessonHref: '/courses/ai-intern/elective-migrate/',
    slides: [
      { kind: 'cover', eyebrow: 'ELECTIVE 05 · 平台无关资产', title: '实习生搬家指南', lead: '工具会变，你的 SOP 与 Skill 资产永远属于你' },
      { eyebrow: '核心秘诀', title: '纯文本资产搬家法', list: [
        '入职档案.md：对应任意引擎的 System Prompt / 项目规则',
        'SOP/ 文件夹：纯 Markdown 文档，不锁在任何平台数据库',
        'skills/*/SKILL.md：开放通用格式，5 分钟拎包入住新引擎',
      ] },
      { eyebrow: '主流引擎对照', title: 'WorkBuddy → 其他桌面 / 通用 Agent', cards: [
        { title: 'Claude / Cursor', body: '直接打开同一本地文件夹，入职档案复制到 CLAUDE.md / Rules，SKILL.md 原生兼容。' },
        { title: 'OpenClaw / Kimi', body: '导入同套入职档案、SOP 与 Skill，重新绑定外部工具与通知通道即可开工。' },
      ] },
    ],
  },
];

function renderSlide(slide, idx, total, courseTitle) {
  const cls = ['slide', slide.kind === 'cover' ? 'is-cover' : '', slide.kind === 'demo' ? 'is-demo' : ''].filter(Boolean).join(' ');
  const parts = [];
  if (slide.eyebrow || slide.time) {
    parts.push(`<div class="slide-head-row">${slide.eyebrow ? `<div class="slide-eyebrow">${esc(slide.eyebrow)}</div>` : '<div></div>'}${slide.time ? `<div class="slide-time">⏱ ${esc(slide.time)}</div>` : ''}</div>`);
  }
  if (slide.kind === 'cover') {
    parts.push(`<h1>${esc(slide.title)}</h1>`);
    if (slide.lead) parts.push(`<p class="slide-lead">${esc(slide.lead)}</p>`);
  } else {
    parts.push(`<h2>${esc(slide.title)}</h2>`);
    if (slide.lead) parts.push(`<p class="slide-lead">${esc(slide.lead)}</p>`);
  }
  if (slide.quote) parts.push(`<div class="slide-quote">${esc(slide.quote)}</div>`);
  if (slide.list) parts.push(`<ul class="slide-list">${slide.list.map(i => `<li>${renderRich(i)}</li>`).join('')}</ul>`);
  if (slide.cards) {
    parts.push(`<div class="slide-cards">${slide.cards.map(c => `<div class="slide-card ${c.tone || ''}"><h3>${renderRich(c.title)}</h3><p>${renderRich(c.body).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>`);
  }
  if (slide.steps) {
    parts.push(`<div class="slide-steps">${slide.steps.map(st => `<div class="slide-step"><div class="slide-step-num">${esc(st.num)}</div><h3>${esc(st.title)}</h3><p>${esc(st.body)}</p></div>`).join('')}</div>`);
  }
  if (slide.compare) {
    parts.push(`<div class="slide-compare">
      <div class="slide-compare-box is-bad"><h3>${esc(slide.compare.bad.title)}</h3>${slide.compare.bad.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
      <div class="slide-compare-box is-good"><h3>${esc(slide.compare.good.title)}</h3>${slide.compare.good.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    </div>`);
  }
  if (slide.table) {
    const thead = `<thead><tr>${slide.table.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>`;
    const tbody = `<tbody>${slide.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
    parts.push(`<table class="slide-table">${thead}${tbody}</table>`);
  }
  if (slide.code) {
    parts.push(`<pre class="slide-code"><code>${esc(slide.code)}</code></pre>`);
  }
  if (slide.systemFlow) {
    const sf = slide.systemFlow;
    const arrowSvg = `<svg class="sysflow-arrow-svg" viewBox="0 0 56 36" aria-hidden="true"><path d="M4 18 H42" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M33 8 L46 18 L33 28" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const nodesHtml = sf.nodes.map((n, i) => {
      const arrow = i > 0 ? `<div class="sysflow-arrow" data-reveal-step="${n.step}">${arrowSvg}</div>` : '';
      return `${arrow}<div class="sysflow-node is-${esc(n.tone)}" data-reveal-step="${n.step}">
        <div class="sysflow-sym">${esc(n.sym)}</div>
        <div class="sysflow-wk">${esc(n.week)}</div>
        <div class="sysflow-name">${esc(n.title)}</div>
        ${n.tag ? `<div class="sysflow-tag">${esc(n.tag)}</div>` : ''}
      </div>`;
    }).join('');
    parts.push(`<div class="sysflow" data-reveal-total="4" data-reveal-current="1">
      <div class="sysflow-shell" data-reveal-step="1">
        <div class="sysflow-base">
          <span class="sysflow-base-badge">${esc(sf.base.badge)}</span>
          <span class="sysflow-base-title">${esc(sf.base.title)}</span>
        </div>
        <div class="sysflow-pipe">${nodesHtml}</div>
        <div class="sysflow-loop" data-reveal-step="4">
          <svg class="sysflow-loop-svg" viewBox="0 0 1200 58" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1020 4 L1020 30 Q1020 44 1004 44 L196 44 Q180 44 180 30 L180 10" fill="none" stroke="#d97706" stroke-width="3.5" stroke-dasharray="10 7"/>
            <path d="M168 22 L180 6 L192 22" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="sysflow-loop-pill">${esc(sf.loop)}</span>
        </div>
      </div>
      <div class="sysflow-dots" aria-hidden="true">
        <span data-reveal-dot="1"></span><span data-reveal-dot="2"></span><span data-reveal-dot="3"></span><span data-reveal-dot="4"></span>
      </div>
    </div>`);
  }
  if (slide.image) {
    parts.push(`<figure class="slide-figure"><img src="${esc(slide.image.src)}" alt="${esc(slide.image.alt || slide.title)}" loading="lazy"></figure>`);
  }
  if (slide.links?.length) {
    parts.push(`<div class="slide-links">${slide.links.map(l => `<a class="slide-link-btn${l.primary ? ' is-primary' : ''}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join('')}</div>`);
  }
  if (slide.note) {
    parts.push(`<div class="slide-note"><strong>讲师提示：</strong>${esc(slide.note)}</div>`);
  }
  return `<section class="${cls}">
    <div class="slide-main">${parts.join('\n')}</div>
    <footer class="slide-foot"><span>${esc(courseTitle)}</span><span>${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span></footer>
  </section>`;
}

const outDir = path.resolve('public/assets/course-decks/ai-intern');
mkdirSync(outDir, { recursive: true });

for (const deck of decks) {
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(deck.title)} · PPT 演示稿</title>
  <link rel="stylesheet" href="./deck.css">
</head>
<body>
  <main class="deck">
    ${deck.slides.map((s, i) => renderSlide(s, i, deck.slides.length, deck.courseTitle)).join('\n')}
  </main>
  <div class="deck-hud" aria-label="演示控制">
    <a href="${esc(deck.lessonHref)}">返回课件</a>
    <button type="button" data-deck-prev>上一页</button>
    <button type="button" data-deck-counter disabled>01 / ${String(deck.slides.length).padStart(2, '0')}</button>
    <button type="button" data-deck-next>下一页</button>
    <button type="button" data-deck-fs>全屏 (F)</button>
  </div>
  <div class="deck-progress" data-deck-progress></div>
  <script type="module" src="./deck.js"></script>
</body>
</html>
`;
  writeFileSync(path.join(outDir, deck.file), html, 'utf8');
}
console.log(`已生成 ${decks.length} 套 PPT 演示稿 → ${path.relative(process.cwd(), outDir)}/`);
