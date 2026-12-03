import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { finishWorkLessonDiagrams } from './finish-work-lessons.mjs';
import { aiInternDiagrams } from './ai-intern.mjs';

const clickExample = { views: 1000, clicks: 40 };
const styleBDaily = [
  { day: '7/21', visitors: 4941, buyers: 9 },
  { day: '7/22', visitors: 3578, buyers: 4 },
  { day: '7/23', visitors: 14731, buyers: 11 },
  { day: '7/24', visitors: 3518, buyers: 4 },
  { day: '7/25', visitors: 2230, buyers: 6 },
  { day: '7/26', visitors: 2434, buyers: 10 },
  { day: '7/27', visitors: 2737, buyers: 10 },
];
const styleB = {
  name: 'B',
  visitors: styleBDaily.reduce((total, row) => total + row.visitors, 0),
  buyers: styleBDaily.reduce((total, row) => total + row.buyers, 0),
};
const styleSamples = [
  { name: 'A', visitors: 28083, buyers: 104 },
  styleB,
  { name: 'C', visitors: 20177, buyers: 19 },
  { name: 'D', visitors: 8120, buyers: 39 },
];
const reviewRule = { minVisitors: 20000, maxBuyerShare: 0.002 };
const numberFormat = new Intl.NumberFormat('en-US');
const clickRateFormat = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const number = value => numberFormat.format(value);
const percent = (fraction, digits) => `${(fraction * 100).toFixed(digits)}%`;
const buyerShare = style => style.buyers / style.visitors;
const needsReview = style => style.visitors >= reviewRule.minVisitors && buyerShare(style) < reviewRule.maxBuyerShare;

function Metric({ label, value, accent = false }) {
  return createElement('div', { className: accent ? 'diagram-card diagram-emphasis' : 'diagram-card' },
    createElement('span', { className: 'diagram-label' }, label),
    createElement('strong', null, value),
  );
}

function ClickRateDiagram() {
  const { clicks, views } = clickExample;
  const rate = clicks / views;
  const marked = Math.round(rate * 100);
  return createElement('div', { className: 'diagram-stack' },
    createElement('div', { className: 'diagram-metrics' },
      createElement(Metric, { label: '商品展示', value: number(views) + ' 次' }),
      createElement(Metric, { label: '商品点击', value: number(clicks) + ' 次', accent: true }),
    ),
    createElement('div', { className: 'diagram-card diagram-rate-card' },
      createElement('div', { className: 'diagram-dot-grid', 'aria-hidden': true },
        Array.from({ length: 100 }, (_, index) =>
          createElement('span', { key: index, className: index < marked ? 'diagram-dot-filled' : undefined })),
      ),
      createElement('div', null,
        createElement('strong', null, number(clicks) + ' ÷ ' + number(views) + ' = ' + clickRateFormat.format(rate)),
        createElement('div', { className: 'diagram-label' }, '每 100 次展示约点开 ' + marked + ' 次'),
      ),
    ),
  );
}

function StyleScreeningDiagram() {
  const maxVisitors = Math.ceil(Math.max(reviewRule.minVisitors, ...styleSamples.map(style => style.visitors)) / 10000) * 10000;
  const shareTick = 0.002;
  const tickCount = Math.ceil(Math.max(reviewRule.maxBuyerShare, ...styleSamples.map(buyerShare)) / shareTick);
  const maxShare = tickCount * shareTick;
  const x = visitors => visitors / maxVisitors * 100 + '%';
  const y = share => (1 - share / maxShare) * 100 + '%';
  const cutoffX = x(reviewRule.minVisitors);
  const cutoffY = y(reviewRule.maxBuyerShare);
  const reviewed = styleSamples.filter(needsReview).map(row => row.name).join('、');
  const shareTicks = Array.from({ length: tickCount + 1 }, (_, index) => index * shareTick);

  return createElement('div', { className: 'diagram-stack' },
    createElement('div', { className: 'diagram-chart-window' },
      createElement('div', { className: 'diagram-chart' },
        createElement('div', { className: 'diagram-axis-title' }, '支付买家 ÷ 访客'),
        createElement('div', { className: 'diagram-y-axis' },
          shareTicks.map(share => createElement('span', { key: share, style: { top: y(share) } }, percent(share, 1))),
        ),
        createElement('div', { className: 'diagram-plot', style: { '--cutoff-x': cutoffX, '--cutoff-y': cutoffY } },
          createElement('span', { className: 'diagram-priority-area', 'aria-hidden': true }),
          shareTicks.slice(1, -1).map(share => createElement('span', {
            key: share, className: 'diagram-plot-grid', style: { top: y(share) }, 'aria-hidden': true,
          })),
          createElement('span', { className: 'diagram-cutoff-x', 'aria-hidden': true }),
          createElement('span', { className: 'diagram-cutoff-y', 'aria-hidden': true }),
          styleSamples.map(style => createElement('span', {
            className: needsReview(style) ? 'diagram-point diagram-point-priority' : 'diagram-point',
            key: style.name,
            style: { left: x(style.visitors), top: y(buyerShare(style)) },
          }, style.name)),
        ),
        createElement('div', { className: 'diagram-x-axis' },
          createElement('span', { style: { left: 0 } }, '0'),
          createElement('span', { style: { left: cutoffX } }, reviewRule.minVisitors / 10000 + ' 万'),
          createElement('span', { style: { left: '100%' } }, maxVisitors / 10000 + ' 万'),
        ),
        createElement('div', { className: 'diagram-axis-title diagram-axis-right' }, '访客合计'),
      ),
    ),
    createElement('div', { className: 'diagram-card diagram-emphasis' },
      createElement('strong', null, '优先复核 ' + reviewed),
      createElement('span', { className: 'diagram-label' }, '访客 ≥ ' + reviewRule.minVisitors / 10000 + ' 万，买家占比 < ' + percent(reviewRule.maxBuyerShare, 2)),
    ),
  );
}

function SourceVerificationDiagram() {
  const peak = styleBDaily.reduce((highest, row) => row.visitors > highest.visitors ? row : highest);
  return createElement('div', { className: 'diagram-stack' },
    createElement('div', { className: 'diagram-card' },
      createElement('h4', null, '款 B 的 7 天访客数'),
      createElement('div', { className: 'diagram-chart-window' },
        createElement('div', { className: 'diagram-bars', 'aria-hidden': true },
          styleBDaily.map(row => createElement('div', { className: 'diagram-bar-column', key: row.day },
            createElement('span', {
              className: row === peak ? 'diagram-bar diagram-bar-peak' : 'diagram-bar',
              style: { '--bar-size': row.visitors / peak.visitors * 100 + '%' },
            }),
            createElement('span', null, row.day),
          )),
        ),
      ),
      createElement('span', { className: 'diagram-label' }, peak.day + ' 访客最多，共 ' + number(peak.visitors)),
    ),
    createElement('div', { className: 'diagram-metrics' },
      createElement(Metric, { label: '访客合计', value: number(styleB.visitors) }),
      createElement(Metric, { label: '支付买家合计', value: number(styleB.buyers) }),
    ),
    createElement('div', { className: 'diagram-card diagram-emphasis' },
      createElement('strong', null, number(styleB.buyers) + ' ÷ ' + number(styleB.visitors) + ' ≈ ' + percent(buyerShare(styleB), 2)),
      createElement('span', { className: 'diagram-label' }, (buyerShare(styleB) < reviewRule.maxBuyerShare ? '低于 ' : '达到 ') + percent(reviewRule.maxBuyerShare, 2)),
    ),
  );
}

function FlowStep({ title, last = false, children }) {
  return createElement('div', { className: 'diagram-flow-step' },
    createElement('div', { className: last ? 'diagram-card diagram-emphasis' : 'diagram-card' },
      createElement('h4', null, title),
      children,
    ),
    last ? null : createElement('span', { className: 'diagram-arrow', 'aria-hidden': true }, '↓'),
  );
}

function FileClassificationDiagram() {
  return createElement('div', { className: 'diagram-stack' },
    createElement(FlowStep, { title: '六个混在一起的文件' },
      createElement('div', { className: 'diagram-tags' },
        ['JPG', 'XLSX', 'PDF', 'PNG', 'CSV', 'TXT'].map(extension => createElement('span', { key: extension }, extension)),
      ),
    ),
    createElement(FlowStep, { title: '按类型归类' },
      createElement('div', { className: 'diagram-tags' },
        ['图片', '表格', '文档'].map(category => createElement('span', { key: category }, category)),
      ),
    ),
    createElement(FlowStep, { title: '生成文件分类清单', last: true },
      createElement('span', { className: 'diagram-label' }, '6 条文件名和分类 · .txt'),
    ),
  );
}

function PracticeCardDiagram() {
  const steps = [
    ['选一件常做的事', '整理下载文件夹'],
    ['想好要什么成品', '一张文件分类清单'],
    ['拿到手，自己查一遍', '核对数量，看看有没有漏项'],
  ];
  return createElement('div', { className: 'diagram-stack' },
    steps.map(([title, example], index) => createElement(FlowStep, { key: title, title, last: index === steps.length - 1 },
      createElement('span', { className: 'diagram-label' }, example),
    )),
  );
}

const diagrams = {
  ...finishWorkLessonDiagrams,
  ...aiInternDiagrams,
  'finish-work/ask': {
    Component: ClickRateDiagram, title: '从展示到点击',
    description: '用点击次数除以展示次数，算出商品点击率。',
  },
  'finish-work/analyze': {
    Component: StyleScreeningDiagram, title: '四款商品，哪些值得先看？',
    description: '四款商品的散点图。横轴是访客合计，纵轴是支付买家与访客的比值。右下方是优先复核区。',
  },
  'finish-work/verify': {
    Component: SourceVerificationDiagram, title: `款 B 的 ${percent(buyerShare(styleB), 2)} 怎么来的？`,
    description: '款 B 的七天访客趋势和支付买家合计，以及用两列合计计算出的比值。',
  },
  'finish-work/execute': {
    Component: FileClassificationDiagram, title: '从散乱文件到一份清单',
    description: '先按类型归类，再生成文件分类清单。',
  },
  'finish-work/practice': {
    Component: PracticeCardDiagram, title: '给自己的工作做张练习卡',
    description: '选任务、定成品、查漏项。',
  },
};

export function renderCourseDiagram(name) {
  if (!Object.hasOwn(diagrams, name)) throw new Error(`找不到课件结构图：${name}`);
  const { Component, title, description, props } = diagrams[name];
  const markup = renderToStaticMarkup(createElement('div', { className: 'course-diagram', 'aria-label': description },
    createElement('h3', null, title),
    createElement(Component, props),
  ));
  return { markup, title };
}
