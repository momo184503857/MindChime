export const week4Slides = [
  // ==================== 01 开场与 4 周收官全景（00:00 – 03:00 · P01–P03） ====================
  {
    section: 'week4-intro',
    kind: 'cover',
    eyebrow: 'WEEK 04 · 毕业收官课',
    time: '00:00 – 00:30',
    title: '养一个 AI 实习生 · 第 4 课',
    lead: '输出交互网页 · 定时值班 · 分享给同事',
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
      { num: 'WEEK 04 · 输出 y', title: '做出彩并转正', body: '交互网页 + 定时跑 + 分享同事' },
    ],
  },
  {
    section: 'week4-intro',
    eyebrow: '01 开场与收官全景',
    time: '01:45 – 03:00',
    title: '今天带走 3 件立刻能用上的本事',
    list: [
      '给参考网站截图 + 表格，让 AI 照着做成单页交互网页',
      '在 WorkBuddy「定时任务」菜单给熟活定闹钟',
      '收到同事 skill 压缩包，3 步排掉报错坑',
    ],
  },

  // ==================== 02 补齐输出 y：把丑表格做成交互网页（03:00 – 17:00 · P04–P09） ====================
  {
    section: 'output-upgrade',
    eyebrow: '02 补齐输出 y',
    time: '03:00 – 05:00',
    title: '算得再准，甩出一张密密麻麻的原表也没人爱看',
    compare: {
      bad: {
        title: '❌ 直接发原始选款表',
        lines: [
          '• 二三十列挤一起，抓不到重点',
          '• 想按类目看，对方得自己筛选',
        ],
      },
      good: {
        title: '✅ 单页交互网页',
        lines: [
          '• 顶部亮核心数字，3 秒看懂',
          '• 自带筛选搜索，双击浏览器即看',
        ],
      },
    },
  },
  {
    section: 'output-upgrade',
    eyebrow: '02 补齐输出 y',
    time: '05:00 – 07:00',
    title: '不用懂代码：单页 HTML 网页 = 会动的高级文档',
    cards: [
      { tone: 'green', title: '1. 只有一个文件', body: '像发 Excel 一样发同事，双击浏览器直接打开。' },
      { tone: 'green', title: '2. 自带筛选搜索', body: '能点、能排序、能高亮，不用装额外软件。' },
      { tone: 'yellow', title: '3. 不用费劲写排版', body: '发张好看网站的截图，AI 直接照着做成同款。' },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '02 补齐输出 y',
    time: '07:00 – 09:30',
    title: '做网页别硬憋提示词：给一张参考网站截图，让 AI 照着做',
    steps: [
      { num: 'STEP 01', title: '截一张参考图', body: '找个顺眼的网站或看板截屏，直接甩给 AI 看风格。' },
      { num: 'STEP 02', title: '截图 + 表格一起喂', body: '让 AI 照着参考图排版，把表格做成单页交互网页。' },
      { num: 'STEP 03', title: '微调 + 补进 skill', body: '哪块不顺眼用 PDCA 局部改，满意后写进 skill。' },
    ],
  },
  {
    section: 'output-upgrade',
    kind: 'demo',
    eyebrow: '02 补齐输出 y · 演示 1',
    time: '09:30 – 14:30',
    title: '现场演示：参考网站截图 + 选款表，让 AI 照着做成看板',
    code: `【第 1 步 · 拖入「参考网站截图」+「选款结果表」】
照着我发的这张参考网站截图的排版和视觉风格，
读取 03_成品输出/ 选款结果表，做成一个单页交互网页：
1. 顶部汇总核心数字（优先候选 / 待确认 / 已淘汰）
2. 支持按「类目」「状态」筛选，默认按近 7 天销量排序
3. 存成单个网页文件，不要改原表

【第 2 步 · 按需局部微调】
顶部数字放大、加款号搜索框，满意后补进选款 skill。`,
  },
  {
    section: 'output-upgrade',
    eyebrow: '02 补齐输出 y',
    time: '14:30 – 15:45',
    title: '不止选款：常见表格都能 3 分钟变交互网页',
    cards: [
      { tone: 'green', title: '运营 / 销售', body: '选款看板、活动复盘、销量红黑榜。' },
      { tone: 'green', title: '客服 / 行政', body: '客诉分类看板、值班排班速查页。' },
      { tone: 'green', title: '财务 / 综合', body: '异常费用汇总、项目进度追踪表。' },
    ],
  },
  {
    section: 'output-upgrade',
    eyebrow: '02 补齐输出 y',
    time: '15:45 – 17:00',
    title: '发给别人前，守住 2 条安全红线',
    cards: [
      { tone: 'red', title: '🔴 敏感数据绝不传公开网址', body: '含底价、客户隐私或内部数据，严禁传免费建站/公开网址。' },
      { tone: 'green', title: '🟢 内部直接发单个网页文件', body: '发同事或内部群，双击即看，安全省事。' },
    ],
  },

  // ==================== 03 转正定时值班：定闹钟与停机红线（17:00 – 30:30 · P10–P15） ====================
  {
    section: 'schedule-guard',
    kind: 'cover',
    eyebrow: '03 转正定时值班',
    time: '17:00 – 18:00',
    title: '第 2 块：让跑稳的 skill 转正，到点自己干活',
  },
  {
    section: 'schedule-guard',
    eyebrow: '03 转正定时值班',
    time: '18:00 – 20:00',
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
    eyebrow: '03 转正定时值班',
    time: '20:00 – 22:00',
    title: '打开 WorkBuddy「定时任务」菜单，填清 3 项',
    steps: [
      { num: '01 · 选时间', title: '执行周期', body: '如每个工作日 11:00 / 每周一 09:00。' },
      { num: '02 · 填指令', title: '要干的活', body: '点名调用哪个 skill 或查什么数据。' },
      { num: '03 · 加红线', title: '归档与报错', body: '按日期另存 + 出错立刻停机提醒。' },
    ],
  },
  {
    section: 'schedule-guard',
    kind: 'demo',
    eyebrow: '03 转正定时值班 · 演示 2',
    time: '22:00 – 26:00',
    title: '现场演示：点开「定时任务」菜单，配好查公司菜单',
    code: `任务名称：工作日定时查公司菜单
执行时间：每个工作日 11:00
执行指令：
用腾讯文档查今天的公司菜单，整理成简短清单发给我；
若菜单未更新或授权失效，直接提醒我，严禁拿昨天凑数。`,
  },
  {
    section: 'schedule-guard',
    eyebrow: '03 转正定时值班',
    time: '26:00 – 28:30',
    title: '防「悄悄算错还报成功」，立死 2 条红线',
    cards: [
      { tone: 'red', title: '🛑 硬伤立刻停机喊人', body: '登录失效、漏读整页、缺文件 → 马上停机报原因，绝不硬凑。' },
      { tone: 'yellow', title: '⚠️ 每次按日期另存', body: '统一带日期存入 03_成品输出/，绝不覆盖旧版。' },
    ],
  },
  {
    section: 'schedule-guard',
    eyebrow: '03 转正定时值班',
    time: '28:30 – 30:30',
    title: '开定时前，守住 3 个运行前提',
    list: [
      '==电脑开机在线==：到点时电脑别休眠、WorkBuddy 保持开启',
      '==登录态保活==：抖动巴等后台登录过期时，按提醒重登',
      '==前 3 次抽查==：刚转正先抽查 3 次，稳了再彻底放手',
    ],
  },

  // ==================== 04 分享 skills 给同事：先安装、测调用、查路径（30:30 – 42:30 · P16–P20） ====================
  {
    section: 'team-share',
    kind: 'cover',
    eyebrow: '04 分享 skills 给同事',
    time: '30:30 – 31:30',
    title: '第 3 块：一人养熟，打包分享给同事',
  },
  {
    section: 'team-share',
    eyebrow: '04 分享 skills 给同事',
    time: '31:30 – 33:45',
    title: '同事收到压缩包跑不通，90% 栽在这 2 个坑',
    cards: [
      { tone: 'red', title: '🔴 坑 1 · 装错了位置', body: '随手放桌面或自己乱解压，没装进 WorkBuddy，喊它没反应。' },
      { tone: 'red', title: '🔴 坑 2 · 路径和人名写死了', body: '还留着原主人的目录路径和姓名，换台电脑一跑报错。' },
    ],
  },
  {
    section: 'team-share',
    eyebrow: '04 分享 skills 给同事',
    time: '33:45 – 36:00',
    title: '收到同事发来的 skill 压缩包，必做 3 步',
    steps: [
      { num: 'STEP 01', title: '拖包安装', body: '压缩包拖进 WorkBuddy 让它装好。' },
      { num: 'STEP 02', title: '测调用', body: '新开空白窗口喊一声，确认认得出。' },
      { num: 'STEP 03', title: '查改路径', body: '扫出旧路径与姓名，全换成你的。' },
    ],
  },
  {
    section: 'team-share',
    kind: 'demo',
    eyebrow: '04 分享 skills 给同事 · 演示 3',
    time: '36:00 – 40:45',
    title: '现场演示：拖入 skill 压缩包，两步走完排坑',
    code: `【当前窗口 · 拖入压缩包，安装并扫坑】
这是同事发的 skill 压缩包（已拖入），请帮我安装好。
扫出里面写死的原主人路径、表位置和姓名，问我替换。

【新开空白窗口 · 测调用核对路径】
调用「选款 skill」，先别跑，告诉我从哪读数、存到哪，
我确认无误你再开始。`,
  },
  {
    section: 'team-share',
    eyebrow: '04 分享 skills 给同事',
    time: '40:45 – 42:30',
    title: '打包发同事前顺手做 2 件事，对方 5 分钟跑通',
    cards: [
      { tone: 'green', title: '1. 打包前先去个人化', body: '清掉私人路径、姓名与敏感数据，标成待替换。' },
      { tone: 'green', title: '2. 附两行使用说明', body: '写清怎么调用、提前准备哪张表。' },
    ],
  },

  // ==================== 05 4 课总复盘、结课作业与选修目录（42:30 – 60:00 · P21–P27） ====================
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
        ['第 4 周 · 输出 y', '交互网页 + 定时 + 分享', '网页 + 定时任务 + 共享包'],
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
        body: '所有活 = 输入 x → 处理 f → 输出 y。接好真数据、存好 skills、做出漂亮结果。',
      },
      {
        tone: 'green',
        title: '心法 2 · PDCA 迭代循环',
        body: '别指望一次完美：派活 → 跑完 → 核对 → 精准改。第 1 周改结果、第 3 周改 skill、第 4 周改网页。',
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
      { num: 'STEP 04 · 放大用', title: '网页 / 定时 / 分享', body: '表格变网页、跑稳 2 次设定时、压缩包共享。' },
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
      '==跑稳 2 次再定时，硬伤即停机==：按日期另存，绝不悄悄算错',
      '==敏感数据绝不传公开网址==：内部发单文件网页，发压缩包先去个人化',
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 结课小作业',
    time: '47:30 – 48:45',
    title: '结课 15 分钟小作业：三选一打卡',
    steps: [
      { num: '选项 1', title: '做交互网页', body: '参考网站截图 + 手头 Excel 照着做，截图发群。' },
      { num: '选项 2', title: '菜单设定时', body: '配工作日 11 点查菜单并加红线。' },
      { num: '选项 3', title: '互发压缩包', body: '走完安装 → 测调用 → 改路径。' },
    ],
  },
  {
    section: 'week4-wrap-up',
    eyebrow: '05 进阶选修目录',
    time: '48:45 – 50:00',
    title: '主修毕业后：3 门进阶选修已备好',
    cards: [
      { tone: 'green', title: '发个链接就能看', body: '单页网页变可分享网址，讲清公网与内网边界。' },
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
