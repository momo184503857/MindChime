export const week3Slides = [
  // ==================== 01 别自己建，让 AI 总结成 skills（00:00 – 14:00 · P01–P07） ====================
  {
    section: 'sop-folder',
    kind: 'cover',
    eyebrow: 'WEEK 03 · 开场',
    time: '00:00 – 01:00',
    title: '养一个 AI 实习生 · 第 3 课',
    lead: '带教立规矩：给 AI 喂规矩或带它跑通一次，让它自己总结成 skills。',
  },
  {
    section: 'sop-folder',
    eyebrow: '01 让 AI 总结成 skills · 温故知新',
    time: '01:00 – 02:30',
    title: '前两周解决了「住哪」和「拿数」，今天专攻中间的「处理（f）」',
    steps: [
      { num: 'WEEK 01 · 工位', title: '住哪 + 基本规矩', body: '建好 1+4 文件夹和 AGENTS.md，学会四要素派活。' },
      { num: 'WEEK 02 · 输入（x）', title: '把真数据喂给它', body: '本地路径、Kimi 控浏览器、直连腾讯文档/工具。' },
      { num: 'WEEK 03 · 处理（f）', title: '让 AI 沉淀 skills', body: '给它规矩或带它做熟一件事，让它自己总结成可复用的 skills。' },
    ],
  },
  {
    section: 'sop-folder',
    eyebrow: '01 让 AI 总结成 skills · 痛点直击',
    time: '02:30 – 04:30',
    title: '为什么上周总觉得 AI「记不住规矩、老自由发挥」？',
    compare: {
      bad: {
        title: '❌ 每次开新窗口口头重教',
        lines: [
          '• 每次干活都要重新贴一大段要求和步骤',
          '• 少说一句，AI 就按网上通用套路瞎发挥',
          '• 上周刚改过的口径，这周新对话全忘了',
        ],
      },
      good: {
        title: '✅ 让 AI 总结成固定 skills',
        lines: [
          '• 规矩和步骤由 AI 自己存进固定文件，不用每次啰嗦',
          '• 换谁来用、开几个新窗口，标准完全一致',
          '• 越改越准，经验留在文件夹里不会丢',
        ],
      },
    },
  },
  {
    section: 'sop-folder',
    kind: 'cover',
    eyebrow: '01 让 AI 总结成 skills · 现场摸底',
    time: '04:30 – 05:30',
    title: '哪套流程或规矩你给同事或 AI 重复讲过 3 遍以上？',
    lead: '比如周报统计口径、选款淘汰线、或者某类话术不能写？心里想一条。',
  },
  {
    section: 'sop-folder',
    eyebrow: '01 让 AI 总结成 skills · 统一概念',
    time: '05:30 – 07:30',
    title: '不用背一堆词：人叫 SOP，AI 叫 skills，本质是同一套东西',
    quote: '平时给真人同事看的执行流程大家叫 SOP，给 AI 实习生用的执行流程叫 skills——今天统一叫 skills，别拆两套东西折腾。',
  },
  {
    section: 'sop-folder',
    eyebrow: '01 让 AI 总结成 skills · 核心纠偏',
    time: '07:30 – 10:30',
    title: '做 skills 不是让人去建文件夹手写，而是让 AI 自己总结',
    compare: {
      bad: {
        title: '❌ 误区：人自己建目录、填表手写',
        lines: [
          '• 人自己建文件夹、啃英文格式',
          '• 对着空白文档硬憋每一步',
          '• 漏掉细节，AI 根本不按它跑',
        ],
      },
      good: {
        title: '✅ 正确做法：人负责教，AI 自己总结',
        lines: [
          '• 人只管喂规矩，或带它跑通 1 次',
          '• 一句话让 AI 自己总结存好',
          '• 人只看对不对，不对就让它改',
        ],
      },
    },
  },
  {
    section: 'sop-folder',
    eyebrow: '01 让 AI 总结成 skills · 两条零门槛路径',
    time: '10:30 – 14:00',
    title: '把工作变成 skills，实战就这两条零门槛路',
    cards: [
      {
        tone: 'green',
        title: '路径 A：手头有现成规矩 / 文档',
        body: '直接把现成的业务规矩、表格模板或口头要求发给 WorkBuddy，让它自己总结成 skill 存好。',
      },
      {
        tone: 'yellow',
        title: '路径 B：没文档，但你会做',
        body: '像带真人一样带它跑通 1 次真实任务（不对就指出来改），跑顺后让它把刚才的做法总结成 skill。',
      },
    ],
  },

  // ==================== 02 怎么教它才不瞎发挥（14:00 – 26:00 · P08–P12） ====================
  {
    section: 'sop-audit',
    kind: 'cover',
    eyebrow: '02 教规矩防瞎猜',
    time: '14:00 – 15:00',
    title: '教它干活和总结之前，先立一条保命规矩',
    lead: '不知道就说不知道，拿不准就问人，绝对不能自己瞎编。',
  },
  {
    section: 'sop-audit',
    eyebrow: '02 教规矩防瞎猜 · 核心对比',
    time: '15:00 – 18:00',
    title: '加上「拿不准就单列问人」，不让 AI 替你瞎拍板',
    compare: {
      bad: {
        title: '❌ 不提醒边界（AI 爱硬凑答案）',
        lines: [
          '• 表格里缺了个数字，AI 自己估一个填上去',
          '• 规矩没写到的边缘情况，自己编理由淘汰',
          '• 表面看全干完了，其实悄悄藏着错',
        ],
      },
      good: {
        title: '✅ 说清「拿不准就标待确认」',
        lines: [
          '• 缺字段、没写到的情况，统一标成「待确认」',
          '• 正常部分 AI 直接干完，有疑问的集中列给你',
          '• 你只用花 2 分钟看「待确认」，又快又放心',
        ],
      },
    },
  },
  {
    section: 'sop-audit',
    kind: 'demo',
    eyebrow: '02 教规矩防瞎猜 · 🎬 现场真跑 Demo 1',
    time: '18:00 – 23:30',
    title: '现场演示：把业务规矩喂给 WorkBuddy，让它按规矩筛表并标出待确认项',
    code: `这是我们最新的《选款标准》。
帮我按这个标准筛一下本周的商品表：
- 符合淘汰条件的标明原因
- 缺数据或拿不准的地方标「待确认」问我，不要自己猜`,
    note: '双兜底：① 右栏「资料区」一键复制整段指令；② 若网络或模型响应超 15 秒，切课前录屏看完整输出表。',
  },
  {
    section: 'sop-audit',
    kind: 'cover',
    eyebrow: '02 教规矩防瞎猜 · 现场猜一猜',
    time: '23:30 – 24:30',
    title: '如果两条业务规矩不小心写打架了，AI 该怎么选？',
    lead: '是让它自己挑一条？还是停下来放进「待确认」问你？停 5 秒想想。',
  },
  {
    section: 'sop-audit',
    eyebrow: '02 教规矩防瞎猜 · 黄金原则',
    time: '24:30 – 26:00',
    title: '遇到冲突和空白，AI 唯一正确的动作是「举手问人」',
    quote: '好实习生从不替你拍板：资料没写的、规矩打架的，一律标「待确认」交给人定夺，你拍完板顺手让它补进 skill。',
  },

  // ==================== 03 一句话让 AI 自己总结成 skill（26:00 – 40:00 · P13–P17） ====================
  {
    section: 'build-skill',
    kind: 'cover',
    eyebrow: '03 AI 自动总结成 skill',
    time: '26:00 – 27:00',
    title: '活跑通了，接下来：一句话让 AI 自己总结成 skill',
    lead: '不用懂格式、不用自己建目录，AI 自己把刚才的做法打包存好。',
  },
  {
    section: 'build-skill',
    eyebrow: '03 AI 自动总结成 skill · 呼应第 1 课三标准',
    time: '27:00 – 29:30',
    title: '呼应第 1 课「挑活三标准」：满足这 3 条，才值得让 AI 存成 skill',
    cards: [
      { tone: 'green', title: '1. 规则明确', body: '流程和判断标准能说清楚（最好已经带它跑通 1 次）。' },
      { tone: 'yellow', title: '2. 高频重复', body: '每周或每天都要干，一次性临时活别存。' },
      { tone: 'green', title: '3. 可验收', body: '出哪张表、怎么算做对，一眼能核对清楚。' },
    ],
  },
  {
    section: 'build-skill',
    eyebrow: '03 AI 自动总结成 skill · AI 会记下什么',
    time: '29:30 – 32:00',
    title: '你发一句话，AI 会自动帮你记下这 4 件事',
    steps: [
      { num: '01 · 什么时候用', title: '干哪件活', body: '每周一帮你干哪件事（如整理周报）。' },
      { num: '02 · 每次换什么', title: '先问日期和文件', body: '每次干活前，主动问你这次的新数据。' },
      { num: '03 · 怎么干活', title: '步骤和标准', body: '先去哪拿数、按什么标准筛、输出到哪。' },
      { num: '04 · 什么时候停', title: '报错或拿不准', body: '登录失效立刻停，缺数标「待确认」问你。' },
    ],
  },
  {
    section: 'build-skill',
    kind: 'demo',
    eyebrow: '03 AI 自动总结成 skill · 🎬 现场真跑 Demo 2',
    time: '32:00 – 37:00',
    title: '现场演示：就在刚才跑通的窗口里，一句话让 WorkBuddy 自己总结成 skill',
    code: `我们刚才这套做法效果不错，你帮我总结存成一个 skill，安装到我这个 Agent 里，以后我每周都要用。
每次干活前先问我这次的日期和文件就行，写完用大白话告诉我你记了哪些步骤，以及我以后怎么调用这个 skill。`,
    note: '双兜底：① 右栏「资料区」可直接复制（含路径 A 喂文档版 & 路径 B 带跑版）；② 超时切课前跑好的成品对照讲解。',
  },
  {
    section: 'build-skill',
    eyebrow: '03 AI 自动总结成 skill · 人只审 3 件事',
    time: '37:00 – 39:00',
    title: 'AI 总结完后，人不用改格式，只核对这 3 件事',
    list: [
      '==怎么叫它==：确认已装进当前 Agent，且告诉你以后怎么调用',
      '==每次现问==：日期和文件有没有改成“每次先问我”',
      '==规矩没漏==：核心标准和「拿不准标待确认」有没有写进去',
    ],
  },
  {
    section: 'build-skill',
    kind: 'cover',
    eyebrow: '03 AI 自动总结成 skill · 现场互动',
    time: '39:00 – 40:00',
    title: '如果 AI 总结完有一步不对，你会怎么改？',
    lead: '自己打开文件改？还是直接发一句话让它改？想 3 秒。',
  },

  // ==================== 04 换材料复跑验证与小作业（40:00 – 60:00 · P18–P23） ====================
  {
    section: 'rerun-skill',
    kind: 'cover',
    eyebrow: '04 复跑与验收',
    time: '40:00 – 40:30',
    title: 'AI 总结完不算完，新开窗口换组材料跑通才算定型',
    lead: '在老窗口顺手跑通不算数，新开一个空白窗口还能一叫就对，才叫真沉淀。',
  },
  {
    section: 'rerun-skill',
    eyebrow: '04 复跑与验收 · 新手复跑三步',
    time: '40:30 – 43:30',
    title: '新开窗口换新数据复跑，就干这 3 件事',
    steps: [
      { num: 'STEP 01', title: '直接调用', body: '新开一个窗口，按刚才 AI 告诉你的方式直接叫它干活（把新文件或新日期发给它）。' },
      { num: 'STEP 02', title: '看结果对不对', body: '不用管中间怎么跑的，就按你平时的眼光看一眼最终结果对不对、顺不顺手。' },
      { num: 'STEP 03', title: '有问题就让 AI 改', body: '发现哪里不对或漏了细节，直接说「把这条改进 skill 里」，让它自己改好。' },
    ],
  },
  {
    section: 'rerun-skill',
    eyebrow: '04 复跑与验收 · 3 周串联回顾',
    time: '43:30 – 45:30',
    title: '到这里，你的 AI 实习生已经能独立干整块业务活了',
    table: {
      headers: ['课程进度', '人做什么', '留在电脑里的资产'],
      rows: [
        ['第 1 周 · 招人入职', '建工位、说清四要素派活', '1+4 工位文件夹 + AGENTS.md'],
        ['第 2 周 · 喂真数据', '接通路径、浏览器或腾讯文档', '本地路径 + Kimi 扩展 + 腾讯文档 MCP'],
        ['第 3 周 · 带教立规矩', '喂规矩或带跑 1 次，让 AI 自己总结', 'AI 自己总结并装好的 skills'],
      ],
    },
  },
  {
    section: 'rerun-skill',
    eyebrow: '04 复跑与验收 · 3 条保命铁律',
    time: '45:30 – 47:00',
    title: '第 3 周散场只记这 3 条铁律',
    cards: [
      { tone: 'green', title: '1. 人教规矩，AI 写 skill', body: '别自己对着空白文件手写，喂现成文档或带跑 1 次后让 AI 总结。' },
      { tone: 'yellow', title: '2. 拿不准就问人，别瞎猜', body: '缺数据或规矩没写到的，一律标「待确认」交给人定夺。' },
      { tone: 'red', title: '3. 新窗口换数据复跑', body: 'AI 总结完必须新开窗口换新数据跑 1 次，跑偏了直接让 AI 自己改。' },
    ],
  },
  {
    section: 'rerun-skill',
    eyebrow: '04 课后 15 分钟小作业',
    time: '47:00 – 50:00',
    title: '回去 15 分钟最小行动：喂规矩或带跑 1 次，让 AI 自己存成 skill',
    steps: [
      { num: 'STEP 01 · 5 分钟', title: '选 1 件常做的活', body: '要么拿 1 份现成业务规矩，要么找第 2 周刚跑顺的对话窗口。' },
      { num: 'STEP 02 · 5 分钟', title: '发指令让 AI 自己总结', body: '发资料区指令让 AI 自己存成 skill，你扫一眼清单。' },
      { num: 'STEP 03 · 5 分钟', title: '新开窗口换数据复跑', body: '新开窗口换个日期或文件让它按这个 skill 跑 1 次，不用重讲规矩就通关！' },
    ],
  },
  {
    section: 'rerun-skill',
    kind: 'cover',
    eyebrow: '04 现场答疑 · Q&A',
    time: '50:00 – 60:00',
    title: '现场答疑时间（10 分钟）',
    lead: '关于怎么给 AI 喂规矩、怎么让它自己改 skill、或你的活适不适合存成 skill，随便问。',
  },
];
