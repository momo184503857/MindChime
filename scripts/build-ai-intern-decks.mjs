import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { week1Slides } from './ai-intern-week1-slides.mjs';

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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
    title: '发门禁配软件：连腾讯文档与邮箱，安全操作「抖动巴」',
    lessonHref: '/courses/ai-intern/week2-tools-doubar/',
    slides: [
      { kind: 'cover', eyebrow: 'WEEK 02 · 主修课（1 小时）', title: '发门禁配软件', lead: '连腾讯文档与邮箱，安全操作公司核心后台「抖动巴」' },
      { eyebrow: '本周升级', title: '让实习生走出本地文件夹', cards: [
        { title: '腾讯文档', body: '直接读部门在线表/文档，整理汇总后写新表或草稿，告别反复下载上传。' },
        { title: '工作邮箱', body: '按主题/时间读取邮件与附件，提取待办并把回复存进草稿箱。' },
        { title: '「抖动巴」业务后台', body: '操作浏览器按步骤筛选、查数、翻页与导出，替你干完最枯燥的机械活。' },
      ] },
      { kind: 'demo', eyebrow: '🎬 讲师实操演示（15 分钟）', title: '现场演示：连腾讯文档 / 邮箱 + 查「抖动巴」', list: [
        '演示 1：读取腾讯文档在线表，自动汇总异常项生成本地草稿',
        '演示 2：带实习生进入「抖动巴」查数、翻页、导出并核对总条数',
        '重点观察：如何要求实习生先报范围、再执行、最后留痕汇报',
      ] },
      { eyebrow: '防坑指南', title: '后台操作防坑三检查', cards: [
        { title: '1. 查条件', body: '日期区间、部门/店铺筛选有没有选错。' },
        { title: '2. 查翻页', body: '列表一共几页？实际读了几页？严防只读第 1 页！' },
        { title: '3. 查总数', body: '页面显示总条数与导出/整理行数是否一致。' },
      ] },
      { eyebrow: '安全红线', title: '主管必守的三道门禁红线', cards: [
        { tone: 'green', title: '🟢 放手自动做', body: '只读查数、导出下载、本地生成新表、写回复草稿。' },
        { tone: 'yellow', title: '🟡 先停下来问我', body: '修改多人共享腾讯文档、发送正式邮件、改后台配置。' },
        { tone: 'red', title: '🔴 严禁自动做', body: '删除正式数据、审批付款、直接上架或对外发布。' },
      ] },
      { eyebrow: '课后带教作业', title: '本周课后打卡 + 下周预告', list: [
        '在「腾讯文档 / 邮箱 / 抖动巴」中挑 1 个最常用的工具，跑通一次只读采集与整理',
        '记下这周实习生「不按你心意发挥、需要你反复提醒」的 2–3 条规矩',
        '下周预告：把这些规矩写成「岗位 SOP」，再固化成一键复用的 Skill！',
      ] },
    ],
  },
  {
    file: 'week3-sop-skill.html',
    courseTitle: '养一个 AI 实习生 · 主修第 3 周',
    title: '带教立规矩：把你的经验写成 SOP，沉淀成 Skill',
    lessonHref: '/courses/ai-intern/week3-sop-skill/',
    slides: [
      { kind: 'cover', eyebrow: 'WEEK 03 · 主修课（1 小时）', title: '带教立规矩', lead: '把你的经验写成岗位 SOP，把跑顺的动作沉淀成 Skill' },
      { eyebrow: '直击痛点', title: '为什么上周总觉得 AI「记不住规矩」？', quote: '换真人实习生也一样——你只口头说过一次，下周他照样忘。核心解法：立书面 SOP（管标准），存标准 Skill（管步骤）。' },
      { eyebrow: '岗位 SOP', title: '不叫「知识库」，就建「SOP 文件夹」', list: [
        '一份好用的 SOP 只要 1 页纸：适用范围 + 编号规则 + 禁止红线',
        '历史过期的活动规则标「已归档」，防止实习生错用旧规矩',
        '硬要求：每条判断必须写明「依据 SOP 第几条」，没写的列为待确认',
      ] },
      { eyebrow: '标准动作包', title: '把跑顺的多步流程存成 Skill', cards: [
        { title: '什么活值得存？', body: '经常重复 + 亲手跑通过 1 次 + 规则稳定 + 结果好验收。' },
        { title: 'SKILL.md 写什么？', body: '可变参数（日期/小组）+ 固定步骤 + 停止条件 + 验收方式。' },
      ] },
      { kind: 'demo', eyebrow: '🎬 讲师实操演示（15 分钟）', title: '现场演示：挂 SOP 审核 + 写 Skill 换数据复跑', list: [
        '1. 用 SOP 审核一份真实材料，演示每条结论自动带出条款出处',
        '2. 把第 2 周的「查工具 + 按 SOP 汇总」写进 SKILL.md',
        '3. 换一组新数据/新日期复跑，验证只需改参数就能稳定出结果',
      ] },
      { eyebrow: '课后带教作业', title: '本周课后打卡', list: [
        '用网页课件里的模板，写出 1 份本岗位 1 页纸 SOP 放进 SOP/ 目录',
        '把前两周跑顺的任务固化成 1 份 SKILL.md，换新数据复跑验证 1 次',
      ] },
    ],
  },
  {
    file: 'week4-autopilot.html',
    courseTitle: '养一个 AI 实习生 · 主修第 4 周',
    title: '转正值班：串成闭环、定时跑，再复制给团队',
    lessonHref: '/courses/ai-intern/week4-autopilot/',
    slides: [
      { kind: 'cover', eyebrow: 'WEEK 04 · 主修课（1 小时）', title: '转正值班', lead: '串成端到端闭环、定好异常红线，再把实习生复制给全组' },
      { eyebrow: '三周合体', title: '一条完整的端到端闭环', cards: [
        { title: '采集层（第 2 周）', body: '从抖动巴 / 邮箱 / 腾讯文档拿到最新原始数据。' },
        { title: '大脑层（第 3 周）', body: '调用岗位 SOP 与 Skill 完成清洗、判断与校验。' },
        { title: '交付层（第 1 周）', body: '输出成品或草稿，并给主管发简短交接摘要。' },
      ] },
      { eyebrow: '异常红线', title: '定时值班最怕「悄悄算错还提示成功」', cards: [
        { tone: 'red', title: '🛑 必须停下来报警', body: '抖动巴登录失效 / 漏读整页 / 后台页面或业务规则改版。' },
        { tone: 'yellow', title: '⚠️ 可出待补齐草稿', body: '仅少数条目缺非核心字段，保留原记录并高亮标「待补齐」。' },
      ] },
      { kind: 'demo', eyebrow: '🎬 讲师实操演示（15 分钟）', title: '现场演示：闭环跑通 + 异常演练 + 团队打包复制', list: [
        '演示 1：端到端跑通一次周度任务，查看归档目录与交接记录',
        '演示 2：模拟登录失效与漏页时的熔断报警',
        '演示 3：把 SOP/ + SKILL.md 打包发给组员，10 分钟复用',
      ] },
      { eyebrow: '主管复制法', title: '一人养熟，全组提效', list: [
        '主管负责把关 SOP 与 Skill，打包脱敏后发给组员',
        '组员解压打开 WorkBuddy，只需替换自己的姓名/小组参数即可开工',
        '业务规矩变了，主管改一版 SOP 同步全组，所有人的实习生一起升级',
      ] },
      { eyebrow: '进阶视野（5 分钟彩蛋）', title: '下一步：带一队专职 AI 实习生', cards: [
        { title: '采集实习生', body: '专职进后台和工具拿数，核对页数与条数。' },
        { title: '整理实习生', body: '专职按 SOP 和 Skill 清洗分析、写初稿。' },
        { title: '质检实习生', body: '独立对照原件专门挑错，不自己查自己。' },
      ] },
      { eyebrow: '结课毕业', title: '结课作业与选修推荐', list: [
        '为本部门挑 1 项每周例行工作，填写《例行值班卡》并手动跑通 2 次再开定时',
        '按需选学 5 节选修课：提示词优化 / 交互网页汇报 / 零代码部署 / 定时进阶 / 引擎搬家',
      ] },
    ],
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
  if (slide.list) parts.push(`<ul class="slide-list">${slide.list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`);
  if (slide.cards) {
    parts.push(`<div class="slide-cards">${slide.cards.map(c => `<div class="slide-card ${c.tone || ''}"><h3>${esc(c.title)}</h3><p>${esc(c.body).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>`);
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
