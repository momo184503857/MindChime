const WORKBENCH_DEMO_URL = 'https://mindchime.cn/ops-1225/';
const WEEK4_0_URL = 'https://workbuddy.link/p/eg7sOZv9lB7NDPEbzFsXn5?shareId=86c4b792-d353-4f0c-abf7-a5511e674ca5&ext2=copy_link';
const WEEK4_1_URL = 'https://workbuddy.link/p/YF5Pblbd6gkPgq44CIMuJO?shareId=f5ecfa71-6ac3-4595-b984-6b2e1f5ce60f&ext2=copy_link';
const WEEK4_2_URL = 'https://workbuddy.link/p/BAABFT8ds9MpBivbjbVTzN?shareId=935bbc00-f663-47e3-96c0-0842376176e9&ext2=copy_link';
const WEEK4_3_URL = 'https://workbuddy.link/p/lwPzWvdVUOgGsW6rXmZUgV?shareId=593c95b3-aa22-4813-b86a-fc8ebf4f1b18&ext2=copy_link';

export const week4Slides = [
  // ==================== 01 开场与 4 周收官全景（00:00 – 03:00 · P01–P03） ====================
  {
    section: 'week4-intro',
    kind: 'cover',
    eyebrow: 'WEEK 04 · 毕业收官课',
    time: '00:00 – 00:30',
    title: '养一个 AI 实习生 · 第 4 课',
    lead: '定时值班 · 分享同事 · 做专属工作台',
  },
  {
    section: 'week4-intro',
    eyebrow: '01 开场与收官全景',
    time: '00:30 – 01:45',
    title: '凑齐 y = f(x) 最后一块拼图，今天正式转正',
    steps: [
      { num: 'WEEK 01 · 工位', title: '搭工位与规矩', body: '1+4 目录 + AGENTS.md' },
      { num: 'WEEK 02 · 输入 x', title: '喂进真数据', body: '本地路径 / 浏览器 / 腾讯文档' },
      { num: 'WEEK 03 · 处理 f', title: '做法存成 skills', body: 'AI 总结 + 固化脚本' },
      { num: 'WEEK 04 · 输出 y', title: '转正并做出彩', body: '定时跑 + 分享同事 + 专属工作台' },
    ],
  },
  {
    section: 'week4-intro',
    eyebrow: '01 开场与收官全景',
    time: '01:45 – 03:00',
    title: '今天带走 3 件立刻能用上的本事',
    list: [
      'WorkBuddy「定时任务」5 步定闹钟，遇到改版让 AI 自己修到底',
      '收到同事发来的 skill，2 步完成「安装改路径 → 重开测调用」',
      '小红书 / 抖音搜工作台截张图，4 句话把项目做成专属工作台',
    ],
  },

  // ==================== 02 转正定时值班：5 步定闹钟与改版自修（03:00 – 15:30 · P04–P09） ====================
  {
    section: 'schedule-guard',
    kind: 'cover',
    eyebrow: '02 转正定时值班',
    time: '03:00 – 04:00',
    title: '第 1 块：让跑稳的 skill 转正，到点自己干活',
  },
  {
    section: 'schedule-guard',
    eyebrow: '02 转正定时值班',
    time: '04:00 – 06:00',
    title: '先手动跑稳 2 次，再开定时任务',
    compare: {
      bad: {
        title: '❌ 刚写完就开定时',
        lines: [
          '• 规则没磨顺，每天准点吐错表',
          '• 悄悄算错一整周，回头还得返工',
        ],
      },
      good: {
        title: '✅ 手动跑稳 2 次再转正',
        lines: [
          '• 按 PDCA 换两组真数据跑通',
          '• 固定计算已固化成脚本',
        ],
      },
    },
  },
  {
    section: 'schedule-guard',
    eyebrow: '02 转正定时值班 · 操作步骤',
    time: '06:00 – 08:30',
    title: 'WorkBuddy「新建定时任务」5 步照抄（重点盯 ②③④）',
    image: {
      src: '/assets/courses/ai-intern/week4-schedule-steps.png',
      alt: 'WorkBuddy 定时任务操作截图：左侧点「定时任务」入口，再点「新建定时任务」照抄 5 步（①填名字 ②选中skills ③选AI实习生文件夹 ④开启允许完全访问 ⑤设时间）',
    },
  },
  {
    section: 'schedule-guard',
    kind: 'demo',
    eyebrow: '02 转正定时值班 · 演示 1',
    time: '08:30 – 11:30',
    title: '现场演示：5 步配好「每日唯品选款」定时任务',
    code: `① 任务名称：每日唯品选款（填个好认的名字即可）
② 选中 skills：务必点选 [ops-vip-pick]，后面简写「帮我选款」
③ 选文件夹：左下角选回你的工位文件夹（如「AI实习生」）
④ 开启权限：切到「允许完全访问」（不然无人值守会卡住）
⑤ 时间设置：重复 每天 / 时间 07:30 / 有效期 长期有效 → 点确定`,
  },
  {
    section: 'schedule-guard',
    eyebrow: '02 转正定时值班',
    time: '11:30 – 13:15',
    title: '开定时前，守住 3 个运行前提',
    list: [
      '==电脑开机在线==：到点时电脑别休眠、WorkBuddy 保持开启',
      '==登录态保活==：抖动巴等后台登录过期时，按提醒重登',
      '==前 3 次抽查==：刚转正先抽查 3 次，稳了再彻底放手',
    ],
  },
  {
    section: 'schedule-guard',
    kind: 'demo',
    eyebrow: '02 转正定时值班 · 真实维护案例',
    time: '13:15 – 15:30',
    title: '后台改版导致 skill 报错？3 句大白话让 AI 自己修到底',
    code: `① 定位改版：这个页面修改了，你修复一下 skills 的脚本
② 修到跑通：再次修复这个 skills，遇到问题你先解决，直到流程全部完成，不要直接来报错
③ 固化脚本：把以上内容固化成 skills 里面的脚本`,
    links: [
      { label: '查看 week4-0：修改skills（实战跑通 121 款）↗', href: WEEK4_0_URL, primary: true },
    ],
  },

  // ==================== 03 分享 skills 给同事：安装改路径与新窗测调用（15:30 – 26:30 · P10–P14） ====================
  {
    section: 'team-share',
    kind: 'cover',
    eyebrow: '03 分享 skills 给同事',
    time: '15:30 – 16:30',
    title: '第 2 块：一人养熟，打包分享给同事',
  },
  {
    section: 'team-share',
    eyebrow: '03 分享 skills 给同事',
    time: '16:30 – 18:30',
    title: '同事收到 skill 跑不通，90% 栽在这 2 个坑',
    cards: [
      { tone: 'red', title: '🔴 坑 1 · 装错了位置', body: '随手放桌面或下载目录，没装进本项目让 WorkBuddy 加载，喊它没反应。' },
      { tone: 'red', title: '🔴 坑 2 · 路径和人名写死了', body: '还留着原主人的电脑路径和姓名，换台电脑找不到文件夹，一跑报错。' },
    ],
  },
  {
    section: 'team-share',
    eyebrow: '03 分享 skills 给同事',
    time: '18:30 – 20:30',
    title: '收到同事发来的 skill，必做这 2 步',
    steps: [
      { num: 'STEP 01', title: '安装并改成本项目路径', body: '交给 WorkBuddy 装进本项目、适配加载，并把里面的旧路径全改成你的。' },
      { num: 'STEP 02', title: '重开窗口测调用', body: '重新打开项目或新开空白窗口，直接发真任务试跑 1 次验收。' },
    ],
  },
  {
    section: 'team-share',
    kind: 'demo',
    eyebrow: '03 分享 skills 给同事 · 演示 2',
    time: '20:30 – 24:45',
    title: '现场演示：2 步装好「女装详情页 skill」并丢图出 9 张成品',
    code: `【第 1 步 · 安装并改路径（当前窗口）】
这是一个 skills：【拖入文件夹或压缩包】；帮我安装到本项目里面。
要求：1、skills 放在本项目  2、本软件可以加载  3、有文件路径请改成本项目路径

【第 2 步 · 重开窗口测调用（发 1 张商品图试跑）】
直接丢 1 张商品图 → 回复「C」选详情页 → 审完回复「确认出图」→ 交付 9 张图！`,
    links: [
      { label: '查看 week4-1：安装skills ↗', href: WEEK4_1_URL, primary: true },
      { label: '查看 week4-2：使用skills（丢图出图）↗', href: WEEK4_2_URL },
    ],
  },
  {
    section: 'team-share',
    eyebrow: '03 分享 skills 给同事',
    time: '24:45 – 26:30',
    title: '打包发同事前顺手做 2 件事，对方 5 分钟跑通',
    cards: [
      { tone: 'green', title: '1. 打包前先去个人化', body: '清掉私人路径、姓名与敏感数据，标成待替换。' },
      { tone: 'green', title: '2. 附两行使用说明', body: '写清怎么调用、提前准备哪张表或哪张图。' },
    ],
  },

  // ==================== 04 补齐输出 y：把项目做成专属工作台（26:30 – 42:30 · P15–P23） ====================
  {
    section: 'output-upgrade',
    eyebrow: '04 压轴补齐输出 y · 专属工作台',
    time: '26:30 – 28:00',
    title: '第 3 块：资料散在文件夹里没人爱看，做成专属工作台',
    compare: {
      bad: {
        title: '❌ 散落的表格与文件夹',
        lines: [
          '• 选款表、文案、报告散在十几个文件里',
          '• 同事要查数据，得翻半天表自己筛选',
        ],
      },
      good: {
        title: '✅ 专属业务工作台',
        lines: [
          '• 选款、文案、业务资料、skills 全聚一屏',
          '• 局域网输入密码即看，跑完 skill 自动更新',
        ],
      },
    },
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 专属工作台',
    time: '28:00 – 29:30',
    title: '不用懂代码：专属工作台 = 把整套业务装进一个网页里',
    cards: [
      { tone: 'green', title: '1. 一屏装下全项目', body: '选款看板、过款复核、文案库、技能中心全在一起。' },
      { tone: 'green', title: '2. 同局域网输密码就能看', body: '同组电脑和手机浏览器直接打开，不用装软件。' },
      { tone: 'yellow', title: '3. 搜张参考截图照着做', body: '小红书 / 抖音搜「AI 电商工作台」，挑喜欢的截图直接用。' },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 找参考图',
    time: '29:30 – 31:15',
    title: '去小红书 / 抖音搜「电商工作台」或「AI 电商工作台」，不同风格随便挑',
    image: {
      src: '/assets/courses/ai-intern/week4-workbench-styles.jpg',
      alt: '4 种不同风格的工作台参考图：清爽深绿看板风、商务科技蓝大盘风、极简列表筛选风、轻快手绘治愈店铺风',
    },
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 视觉对比',
    time: '31:15 – 33:00',
    title: '给一张参考截图，WorkBuddy 直接做出同款可操作工作台',
    image: {
      src: '/assets/courses/ai-intern/week4-workbench-compare.jpg',
      alt: '左图 UI 参考截图对比右图 WorkBuddy 实跑生成的 AI 电商运营工作台首页',
    },
    links: [
      { label: '打开在线工作台演示（mindchime.cn/ops-1225）↗', href: WORKBENCH_DEMO_URL, primary: true },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 成品实景',
    time: '33:00 – 34:45',
    title: '点进「唯品选款」：告别丑表格，79 款带图筛选排序',
    image: {
      src: '/assets/courses/ai-intern/week4-workbench-select.jpg',
      alt: 'AI 电商运营工作台唯品选款页实景：带模特主图、类目筛选、7日销量排序与退货率待确认标记',
    },
    links: [
      { label: '在线体验工作台 ↗', href: WORKBENCH_DEMO_URL, primary: true },
      { label: '查看 week4-3：制作工作台 ↗', href: WEEK4_3_URL },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 专属工作台',
    time: '34:45 – 36:30',
    title: '真实实战：4 句大白话，从 0 做出可共享工作台',
    steps: [
      { num: '第 1 句', title: '给参考图做雏形', body: '发参考网站截图，把项目内容整理成工作台。' },
      { num: '第 2 句', title: '开局域网 + 加密码', body: '支持同局域网其他电脑访问，加上账号密码。' },
      { num: '第 3 句', title: '打通 skills 自动同步', body: '所有 skills 跑完自动把最新数据同步进工作台。' },
      { num: '第 4 句', title: 'PDCA 一句话修 Bug', body: '试用发现菜单点不动，直接指出来让 AI 秒修。' },
    ],
  },
  {
    section: 'output-upgrade',
    kind: 'demo',
    eyebrow: '04 补齐输出 y · 演示 3',
    time: '36:30 – 40:00',
    title: '现场演示：4 句大白话做出「AI 运营工作台」',
    code: `① 做雏形：帮我把项目里面的内容全部整理成一个工作台，UI参考截图：【拖入截图】
② 能共享：修改工作台架构，让同局域网下其他电脑也能访问，加上账号密码
③ 自动更：本项目制作的 skills，运行完之后，要自动把数据同步到工作台里面
④ 修毛病：左边的菜单只有第一个可以点击，修复一下这个 bug`,
    links: [
      { label: '打开在线工作台演示 ↗', href: WORKBENCH_DEMO_URL, primary: true },
      { label: '查看 week4-3：制作工作台 ↗', href: WEEK4_3_URL },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 专属工作台',
    time: '40:00 – 41:15',
    title: '不止运营：各岗位都能把自己的项目做成专属工作台',
    cards: [
      { tone: 'green', title: '运营 / 销售', body: '选款看板 + 过款复核 + 种草文案 + 技能成果中心。' },
      { tone: 'green', title: '客服 / 行政', body: '客诉汇总看板 + 话术模板 + 排班与活动速查。' },
      { tone: 'green', title: '财务 / 综合', body: '异常费用汇总 + 历史报告归档 + 团队进度看板。' },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '04 补齐输出 y · 专属工作台',
    time: '41:15 – 42:30',
    title: '工作台给同事看之前，守住 2 条安全红线',
    cards: [
      { tone: 'red', title: '🔴 敏感数据限局域网、必设强密码', body: '含底价、库存或内部业务的工作台，严禁传公开网址，切勿用弱密码。' },
      { tone: 'green', title: '🟢 同组内网共享、随时可启停', body: '电脑开机双击启动即可访问，不暴露外网，安全可控。' },
    ],
  },

  // ==================== 05 4 课总复盘、结课作业与选修目录（42:30 – 60:00 · P24–P30） ====================
  {
    section: 'week4-wrap-up',
    eyebrow: '05 4 课总复盘（1/4）',
    time: '42:30 – 43:45',
    title: '一张表看完 4 节课：从建工位到正式转正',
    table: {
      headers: ['课程进度', '搞定什么', '电脑里的硬资产'],
      rows: [
        ['第 1 周 · 入职', '搭工位 + 四要素 + PDCA', '1+4 目录 + AGENTS.md'],
        ['第 2 周 · 输入 x', '路径 / 浏览器 / 腾讯文档', '3 条真数据通道'],
        ['第 3 周 · 处理 f', '教规矩，总结成 skills', '跑顺并固化脚本的 skills'],
        ['第 4 周 · 输出 y', '定时 + 分享 + 工作台', '定时任务 + 共享包 + 工作台'],
      ],
    },
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 4 课总复盘（2/4）',
    time: '43:45 – 45:00',
    title: '4 节课贯通到底的 2 套心法，换什么工具都管用',
    cards: [
      {
        tone: 'green',
        title: '心法 1 · 函数思维 y = f(x)',
        body: '所有活 = 输入 x → 处理 f → 输出 y。接好真数据、存好 skills、做出专属工作台。',
      },
      {
        tone: 'green',
        title: '心法 2 · PDCA 迭代循环',
        body: '别指望一次完美：派活 → 跑完 → 核对 → 精准改。第 1 周改结果、第 3 周改 skill、第 4 周修脚本与工作台。',
      },
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 4 课总复盘（3/4）',
    time: '45:00 – 46:15',
    title: '以后遇到任何新活想交给 AI，照这 4 步套',
    steps: [
      { num: 'STEP 01 · 挑对活', title: '看挑活三标准', body: '规则明确 + 高频重复 + 可验收，先挑绿灯区。' },
      { num: 'STEP 02 · 喂真数', title: '选对拿数通道', body: '大表给路径、网页用 Kimi、在线表连腾讯文档。' },
      { num: 'STEP 03 · 存 skills', title: 'AI 总结固化脚本', body: '先反问再跑通，让 AI 总结并新窗复跑。' },
      { num: 'STEP 04 · 放大用', title: '定时 / 分享 / 工作台', body: '跑稳 2 次设定时、2 步共享同事、项目变工作台。' },
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 4 课总复盘（4/4）',
    time: '46:15 – 47:30',
    title: '4 节课攒下的 4 条保命红线',
    list: [
      '==不改原表，缺数标待确认==：原始资料只读，拿不准绝不瞎编',
      '==后台只看不乱点提交==：查数下载交给 AI，改删发布一律人手点',
      '==跑稳 2 次再定时，电脑不休眠==：开完全访问、改版让 AI 修到底并固化脚本',
      '==敏感数据绝不传公开网址==：工作台限局域网设强密码，发压缩包先去个人化',
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 结课小作业',
    time: '47:30 – 48:45',
    title: '结课 15 分钟小作业：三选一打卡',
    steps: [
      { num: '选项 1', title: '菜单设定时', body: '5 步配好每天定时跑 skill 或查菜单。' },
      { num: '选项 2', title: '互发 skill 试跑', body: '走完「安装改路径 → 重开测调用」2 步。' },
      { num: '选项 3', title: '做专属工作台', body: '小红书 / 抖音搜工作台截张图 + 项目资料照着做。' },
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 进阶选修目录',
    time: '48:45 – 50:00',
    title: '主修毕业后：3 门进阶选修已备好',
    cards: [
      { tone: 'green', title: '发个链接就能看', body: '把工作台或单页看板变成网址，讲清公网与内网边界。' },
      { tone: 'yellow', title: '定时执行进阶', body: '补跑防重、运行日期与数据日期分离、日志归档。' },
      { tone: 'green', title: '实习生搬家指南', body: '换电脑或换工具时，5 分钟带走工位与 skills。' },
    ],
  },
  {
    section: 'week4-wrap-up',
    kind: 'cover',
    eyebrow: '05 现场答疑 · Q&A',
    time: '50:00 – 60:00',
    title: '结课答疑（10 分钟）',
  },
];
