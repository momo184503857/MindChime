import { createElement } from 'react';
import { week1Slides } from '../ai-intern-week1-slides.mjs';
import { week2Slides } from '../ai-intern-week2-slides.mjs';
import { week3Slides } from '../ai-intern-week3-slides.mjs';
import { week4Slides } from '../ai-intern-week4-slides.mjs';

function InternDiagram({ cards, flow }) {
  return createElement('div', { className: flow ? 'diagram-stack' : 'diagram-metrics' }, cards.map(([title, detail], index) => {
    const last = index === cards.length - 1;
    return createElement('div', { key: title },
      createElement('div', { className: last ? 'diagram-card diagram-emphasis' : 'diagram-card' },
        createElement('h4', null, title),
        createElement('span', { className: 'diagram-label' }, detail),
      ),
      flow && !last ? createElement('span', { className: 'diagram-arrow', 'aria-hidden': true }, '↓') : null,
    );
  }));
}

function renderRichNodes(text = '') {
  const parts = String(text).split(/(==[^=]+==)/g);
  return parts.map((part, i) =>
    part.startsWith('==') && part.endsWith('==')
      ? createElement('span', { key: i, className: 'ppt-sync-hl', style: { display: 'inline', color: '#e60000', fontWeight: 900 } }, part.slice(2, -2))
      : part,
  );
}

function SlideSyncDiagram({ slides, totalSlides }) {
  return createElement('div', { className: 'ppt-sync-stack', 'data-ppt-sync-group': 'true' }, slides.map((slide) => {
    const idx = slide._index;
    const cls = [
      'ppt-sync-slide',
      slide.kind === 'cover' ? 'is-cover' : '',
      slide.kind === 'demo' ? 'is-demo' : '',
    ].filter(Boolean).join(' ');
    const children = [];
    if (slide.eyebrow || slide.time) {
      children.push(createElement('div', { key: 'head', className: 'ppt-sync-head' },
        createElement('span', { className: 'ppt-sync-eyebrow' }, slide.eyebrow || ''),
        slide.time ? createElement('span', { className: 'ppt-sync-time' }, `⏱ ${slide.time}`) : null,
      ));
    }
    const bodyChildren = [];
    bodyChildren.push(createElement('h4', { key: 'title', className: 'ppt-sync-title' }, slide.title));
    if (slide.lead) {
      bodyChildren.push(createElement('p', { key: 'lead', className: 'ppt-sync-lead' }, slide.lead));
    }
    if (slide.quote) {
      bodyChildren.push(createElement('blockquote', { key: 'quote', className: 'ppt-sync-quote' }, slide.quote));
    }
    if (slide.list) {
      bodyChildren.push(createElement('ul', { key: 'list', className: 'ppt-sync-list' },
        slide.list.map((item, i) => createElement('li', { key: i }, renderRichNodes(item))),
      ));
    }
    if (slide.cards) {
      bodyChildren.push(createElement('div', { key: 'cards', className: 'ppt-sync-cards' },
        slide.cards.map((c, i) => createElement('div', { key: i, className: `ppt-sync-card ${c.tone || ''}` },
          createElement('strong', null, renderRichNodes(c.title)),
          createElement('p', null, renderRichNodes(c.body)),
        )),
      ));
    }
    if (slide.steps) {
      bodyChildren.push(createElement('div', { key: 'steps', className: 'ppt-sync-steps' },
        slide.steps.map((st, i) => createElement('div', { key: i, className: 'ppt-sync-step' },
          createElement('span', { className: 'ppt-sync-step-num' }, st.num),
          createElement('strong', null, st.title),
          createElement('p', null, st.body),
        )),
      ));
    }
    if (slide.compare) {
      bodyChildren.push(createElement('div', { key: 'compare', className: 'ppt-sync-compare' },
        createElement('div', { className: 'ppt-sync-compare-box is-bad' },
          createElement('strong', null, slide.compare.bad.title),
          slide.compare.bad.lines.map((l, i) => createElement('p', { key: i }, l)),
        ),
        createElement('div', { className: 'ppt-sync-compare-box is-good' },
          createElement('strong', null, slide.compare.good.title),
          slide.compare.good.lines.map((l, i) => createElement('p', { key: i }, l)),
        ),
      ));
    }
    if (slide.table) {
      bodyChildren.push(createElement('div', { key: 'table', className: 'ppt-sync-table-wrap' },
        createElement('table', { className: 'ppt-sync-table' },
          createElement('thead', null,
            createElement('tr', null, slide.table.headers.map((h, i) => createElement('th', { key: i }, h))),
          ),
          createElement('tbody', null,
            slide.table.rows.map((r, ri) => createElement('tr', { key: ri },
              r.map((c, ci) => createElement('td', { key: ci }, c)),
            )),
          ),
        ),
      ));
    }
    if (slide.code) {
      bodyChildren.push(createElement('pre', { key: 'code', className: 'ppt-sync-code' }, createElement('code', null, slide.code)));
    }
    if (slide.systemFlow) {
      const sf = slide.systemFlow;
      const pipeItems = [];
      sf.nodes.forEach((n, i) => {
        if (i > 0) {
          pipeItems.push(createElement('div', { key: `a-${i}`, className: 'ppt-sysflow-arrow', 'data-reveal-step': String(n.step) }, '→'));
        }
        pipeItems.push(createElement('div', { key: `n-${i}`, className: `ppt-sysflow-node is-${n.tone}`, 'data-reveal-step': String(n.step) },
          createElement('div', { className: 'ppt-sysflow-sym' }, n.sym),
          createElement('div', { className: 'ppt-sysflow-wk' }, n.week),
          createElement('div', { className: 'ppt-sysflow-name' }, n.title),
          n.tag ? createElement('div', { className: 'ppt-sysflow-tag' }, n.tag) : null,
        ));
      });
      bodyChildren.push(createElement('div', { key: 'sysflow', className: 'ppt-sysflow', 'data-reveal-total': '4', 'data-reveal-current': '4' },
        createElement('div', { className: 'ppt-sysflow-shell', 'data-reveal-step': '1' },
          createElement('div', { className: 'ppt-sysflow-base' },
            createElement('span', { className: 'ppt-sysflow-base-badge' }, sf.base.badge),
            createElement('span', { className: 'ppt-sysflow-base-title' }, sf.base.title),
          ),
          createElement('div', { className: 'ppt-sysflow-pipe' }, pipeItems),
          createElement('div', { className: 'ppt-sysflow-loop', 'data-reveal-step': '4' },
            createElement('span', { className: 'ppt-sysflow-loop-line', 'aria-hidden': true }),
            createElement('span', { className: 'ppt-sysflow-loop-pill' }, sf.loop),
          ),
        ),
        createElement('div', { className: 'ppt-sysflow-dots', 'aria-hidden': true },
          [1, 2, 3, 4].map(d => createElement('span', { key: d, 'data-reveal-dot': String(d), className: 'is-on' })),
        ),
      ));
    }
    if (slide.image) {
      bodyChildren.push(createElement('figure', { key: 'image', className: 'ppt-sync-figure' },
        createElement('img', { src: slide.image.src, alt: slide.image.alt || slide.title, loading: 'lazy' }),
      ));
    }
    if (slide.links?.length) {
      bodyChildren.push(createElement('div', { key: 'links', className: 'ppt-sync-links' },
        slide.links.map((l, i) => createElement('a', {
          key: i,
          className: `ppt-sync-link${l.primary ? ' is-primary' : ''}`,
          href: l.href,
          target: '_blank',
          rel: 'noopener noreferrer',
        }, l.label)),
      ));
    }
    if (slide.note) {
      bodyChildren.push(createElement('div', { key: 'note', className: 'ppt-sync-note' }, slide.note));
    }
    children.push(createElement('div', { key: 'body', className: 'ppt-sync-body' }, bodyChildren));
    children.push(createElement('div', { key: 'foot', className: 'ppt-sync-foot' },
      createElement('span', null, `P${String(idx + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`),
      createElement('span', { className: 'ppt-sync-expand-hint' }, '点击全屏放大 ⤢'),
    ));
    return createElement('div', { key: idx, className: 'ppt-sync-frame' },
      createElement('article', {
        className: cls,
        'data-ppt-slide': String(idx),
        role: 'button',
        tabIndex: 0,
        'aria-label': `第 ${idx + 1} 页 PPT：${slide.title}，点击全屏放大`,
      }, children),
    );
  }));
}

const indexedWeek1Slides = week1Slides.map((s, i) => ({ ...s, _index: i }));

const week1SectionMeta = [
  ['overview', '开场与 4 周全景（PPT P01–P03）'],
  ['mindset', '先吃一颗定心丸（PPT P04–P06）'],
  ['inventory', '红黄绿三区挑活法（PPT P07–P09）'],
  ['workstation', '给实习生建工位（PPT P10–P12）'],
  ['first-task', '派第一件真活与现场演示（PPT P13–P17）'],
  ['verify', '3 步验收法、避坑与答疑（PPT P18–P21）'],
];

const week1SyncedDiagrams = Object.fromEntries(
  week1SectionMeta.map(([sectionId, title]) => {
    const slides = indexedWeek1Slides.filter(s => s.section === sectionId);
    return [
      `ai-intern/${sectionId}`,
      {
        Component: SlideSyncDiagram,
        title,
        description: slides.map(s => s.title).join('；'),
        props: { slides, totalSlides: indexedWeek1Slides.length },
      },
    ];
  }),
);

const indexedWeek2Slides = week2Slides.map((s, i) => ({ ...s, _index: i }));

const week2SectionMeta = [
  ['intro', '开场与 3 条路线图（PPT P01–P05）'],
  ['local-file', '路线一：本地文件给路径（PPT P06–P10）'],
  ['browser-control', '路线二：Kimi 扩展安装、实操与防坑（PPT P11–P21）'],
  ['mcp-cli', '路线三：直接连上软件取数（PPT P22–P27）'],
  ['wrap-up', '选型速查、铁律与查公司菜单作业（PPT P28–P31）'],
];

const week2SyncedDiagrams = Object.fromEntries(
  week2SectionMeta.map(([sectionId, title]) => {
    const slides = indexedWeek2Slides.filter(s => s.section === sectionId);
    return [
      `ai-intern/${sectionId}`,
      {
        Component: SlideSyncDiagram,
        title,
        description: slides.map(s => s.title).join('；'),
        props: { slides, totalSlides: indexedWeek2Slides.length },
      },
    ];
  }),
);

const indexedWeek3Slides = week3Slides.map((s, i) => ({ ...s, _index: i }));

const week3SectionMeta = [
  ['sop-folder', '1. 别自己建，让 AI 总结成 skills（PPT P01–P07）'],
  ['sop-audit', '2. 怎么教它才不瞎发挥（PPT P08–P11）'],
  ['build-skill', '3. 一句话让 AI 自己总结成 skill（PPT P12–P17）'],
  ['rerun-skill', '4. 换材料复跑验证与小作业（PPT P18–P25）'],
];

const week3SyncedDiagrams = Object.fromEntries(
  week3SectionMeta.map(([sectionId, title]) => {
    const slides = indexedWeek3Slides.filter(s => s.section === sectionId);
    return [
      `ai-intern/${sectionId}`,
      {
        Component: SlideSyncDiagram,
        title,
        description: slides.map(s => s.title).join('；'),
        props: { slides, totalSlides: indexedWeek3Slides.length },
      },
    ];
  }),
);

const indexedWeek4Slides = week4Slides.map((s, i) => ({ ...s, _index: i }));

const week4SectionMeta = [
  ['week4-intro', '1. 开场与 4 周收官全景（PPT P01–P03）'],
  ['schedule-guard', '2. 转正定时值班：5 步定闹钟与改版自修（PPT P04–P09）'],
  ['team-share', '3. 分享 skills 给同事：安装改路径与新窗测调用（PPT P10–P14）'],
  ['output-upgrade', '4. 补齐输出 y：把项目做成专属工作台（PPT P15–P23）'],
  ['week4-wrap-up', '5. 4 课总复盘与选修目录（PPT P24–P27）'],
];

const week4SyncedDiagrams = Object.fromEntries(
  week4SectionMeta.map(([sectionId, title]) => {
    const slides = indexedWeek4Slides.filter(s => s.section === sectionId);
    return [
      `ai-intern/${sectionId}`,
      {
        Component: SlideSyncDiagram,
        title,
        description: slides.map(s => s.title).join('；'),
        props: { slides, totalSlides: indexedWeek4Slides.length },
      },
    ];
  }),
);

const entries = {
  // Electives
  'e1-four-questions': ['派活不返工：任务四问', true, [
    ['1. 要做什么', '一句话说清目标和阅读对象'],
    ['2. 资料在哪', '指明具体文件、表格或聊天记录'],
    ['3. 不能错哪', '口径、格式、禁止编造、待确认项如何处理'],
    ['4. 交付什么', '字数、列结构、保存位置'],
  ]],
  'e1-ask-first': ['需求没想清楚？先让实习生反问 3 个问题', false, [
    ['直接说「你看着办」', 'AI 猜错方向，产出大段废话，来回返工 5 轮'],
    ['先让它问 3 个问题', '30 秒对齐对象、用途和格式，第一版就接近成品'],
  ]],
  'e1-feedback': ['给初稿提修改意见的三句法', true, [
    ['哪里不对', '明确指出具体段落或问题（别只说「改好一点」）'],
    ['希望改成怎样', '给出目标字数、结构或语气'],
    ['如何自检', '要求改完后对照原件核对关键负责人与时间'],
  ]],
  'e2-why-html': ['为什么用单页交互网页替代死 PPT？', false, [
    ['传统表格 / PPT', '手机看不清、数据不能筛选、排版耗掉 2 小时'],
    ['AI 生成单页 HTML', '5 分钟成型，自带图表与筛选，手机电脑直接打开'],
  ]],
  'e2-templates': ['主管最高频的 3 类办公网页', false, [
    ['数据复盘看板', '核心指标卡 + 趋势图 + 可筛选明细表'],
    ['周会汇报单页', '结论置顶 + 风险红黄绿灯 + 下周行动清单'],
    ['部门小工具', '排班计算器、报价核对器、SOP 速查页'],
  ]],
  'e2-polish': ['两轮微调把网页改精致', true, [
    ['第 1 轮 · 搭骨架', '给真实数据 + 目标读者，先出完整信息结构'],
    ['第 2 轮 · 调视觉', '指定风格（如清爽白底商务风）、突出重点数字、适配手机'],
  ]],
  'e3-deploy-paths': ['从本地 HTML 到发进群里的网址', true, [
    ['准备单文件', '确认本地 index.html 双击打开正常、无缺失图片'],
    ['零代码托管', '上传到静态托管平台或公司内部站点目录'],
    ['生成链接分享', '手机实测打开速度与排版，再发进工作群'],
  ]],
  'e3-security': ['发链接前的 3 条安全底线', false, [
    ['公开链接', '严禁包含客户隐私、账号密码、未脱敏财务与底价数据'],
    ['内部敏感看板', '走公司内网部署或加访问密码，用完及时下线'],
  ]],
  'e4-decouple-dates': ['定时任务进阶：运行日期 ≠ 数据日期', false, [
    ['运行日期', '任务实际触发的那天（如周一 09:00）'],
    ['数据日期', '要统计的业务区间（如上周一至周日），补跑时保持不变'],
  ]],
  'e4-idempotent': ['补跑防重与日志归档闭环', true, [
    ['按周期归档', '输出路径固定含「数据周期 + 负责人」，避免互相覆盖'],
    ['幂等防重复', '同一周期已有正式结果时，重跑只提示已存在，不重复发通知'],
    ['交接日志', '每次记录时间、状态、异常项和版本号，换人也能接手'],
  ]],
  'e5-portable-assets': ['纯文本资产搬家法：工具会变，资产永远是你的', true, [
    ['1. 工位目录结构', '输入 / SOP / Skills / 产出 四个纯本地文件夹'],
    ['2. SOP 文档', '全部用纯文本 Markdown 写，不锁在任何平台数据库里'],
    ['3. SKILL.md', '通用指令与步骤说明，任何支持文件的 Agent 都能直接读'],
  ]],
  'e5-engines': ['同一套实习生资产，5 分钟切到其他引擎', false, [
    ['WorkBuddy → Claude / Cursor', '直接打开同一个本地文件夹，把入职档案与 SKILL.md 设为项目规则'],
    ['WorkBuddy → OpenClaw / Kimi', '导入同套 SOP 与 Skill 提示词，重新绑定对应工具权限即可开工'],
  ]],
};

export const aiInternDiagrams = {
  ...week1SyncedDiagrams,
  ...week2SyncedDiagrams,
  ...week3SyncedDiagrams,
  ...week4SyncedDiagrams,
  ...Object.fromEntries(
    Object.entries(entries).map(([name, [title, flow, cards]]) => [
      `ai-intern/${name}`,
      {
        Component: InternDiagram,
        title,
        description: cards.map(([heading, detail]) => `${heading}：${detail}`).join(' '),
        props: { cards, flow },
      },
    ]),
  ),
};
