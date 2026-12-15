export const week2Slides = [
  // ==================== 01 开场与路线图（00:00 – 05:00 · P01–P05） ====================
  {
    section: 'intro',
    kind: 'cover',
    eyebrow: 'WEEK 02 · 开场',
    time: '00:00 – 00:30',
    title: '养一个 AI 实习生 · 第 2 课',
    lead: '把真数据喂给它：几乎不讲大道理，全程看真操作。',
  },
  {
    section: 'intro',
    eyebrow: '01 开场与路线图 · 温故函数心法',
    time: '00:30 – 01:30',
    title: '先回顾万能公式：所有工作都是「输入 → 处理 → 输出」',
    lead: '就像数学里的函数 y = f(x)：微波炉（冷饭→加热→热饭）、榨汁机（苹果→榨汁→果汁）——今天专攻第一步「输入（x）」。',
    steps: [
      { num: 'INPUT · 输入（x）', title: '我们给它什么（今天重点）', body: '原始表格、网页后台数据、腾讯文档、平台数据。' },
      { num: 'PROCESS · 处理（f）', title: '中间怎么加工', body: '业务规矩、SOP、处理逻辑（对应 02_方法与SOP/）。' },
      { num: 'OUTPUT · 输出（y）', title: '最后得到什么', body: '整理好的新表、报告、结论（对应 03_成品输出/）。' },
    ],
  },
  {
    section: 'intro',
    eyebrow: '01 开场与路线图 · 痛点直击',
    time: '01:30 – 02:30',
    title: '工位搭好了，最劝退的其实是“手动搬数据”',
    compare: {
      bad: {
        title: '❌ 现在的卡点',
        lines: [
          '• 数据散在抖动巴、腾讯文档、本地表格里',
          '• 每次干活先导表、复制、截五六张长图',
          '• 光倒腾数据就花 10 分钟，实习生慢慢吃灰',
        ],
      },
      good: {
        title: '✅ 今天的目标',
        lines: [
          '• 学会把 3 类真数据顺顺当当喂给 WorkBuddy',
          '• 省掉复制粘贴和天天重复点网页',
          '• 回去 15 分钟连上公司的腾讯文档',
        ],
      },
    },
  },
  {
    section: 'intro',
    eyebrow: '01 开场与路线图 · 3 条路线',
    time: '02:00 – 03:00',
    title: '把真数据喂给 WorkBuddy，实战就这 3 条路',
    steps: [
      { num: '路线 01', title: '本地文件', body: '最稳零配置：下好表格，直接把文件路径给它。' },
      { num: '路线 02', title: '浏览器控制', body: '省掉手动点：装个小插件，让它自己进网页拿。' },
      { num: '路线 03', title: '直连软件 / 命令行', body: '连网页都不开：直接连腾讯文档或业务平台取数。' },
    ],
  },
  {
    section: 'intro',
    kind: 'cover',
    eyebrow: '01 开场与路线图 · 现场摸底',
    time: '03:00 – 04:00',
    title: '你每天最烦从哪导出数据？',
    lead: '抖动巴后台？腾讯文档？还是各种本地 Excel？举手看看。',
  },

  // ==================== 02 本地文件（04:00 – 12:00 · P05–P09） ====================
  {
    section: 'local-file',
    kind: 'cover',
    eyebrow: '02 路线一 · 本地文件',
    time: '04:00 – 04:30',
    title: '第 1 条路：本地文件',
    lead: '不用装任何插件，先把最稳的一招用对。',
  },
  {
    section: 'local-file',
    eyebrow: '02 路线一 · 避坑对比',
    time: '04:30 – 06:30',
    title: '喂表格尽量给文件路径，别直接复制粘贴或截图',
    compare: {
      bad: {
        title: '❌ 最常见的踩坑写法',
        lines: [
          '• 打开 Excel 全选复制，直接粘贴进对话框',
          '• 或者把长表格截成五六张图发给 AI',
          '• 结果：数据被截断、列全串行、算出来的数不敢用',
        ],
      },
      good: {
        title: '✅ 更懒也更准的正确姿势',
        lines: [
          '• 直接把电脑里的“文件路径”告诉 WorkBuddy',
          '• 路径 = 文件的门牌号，它自己上门读完整原表',
          '• 一行不漏、不丢格式、算得又快又准',
        ],
      },
    },
  },
  {
    section: 'local-file',
    eyebrow: '02 路线一 · 两步上手',
    time: '06:30 – 07:30',
    title: '把路径给 WorkBuddy，就两步动作',
    steps: [
      { num: 'STEP 01', title: '下载到固定目录', body: '从抖动巴导出表，放进第 1 课建好的 01_原始资料/ 目录。' },
      { num: 'STEP 02', title: '拖入或复制路径', body: '把文件直接拖进 WorkBuddy 输入框，或右键“复制文件地址”粘进去。' },
    ],
  },
  {
    section: 'local-file',
    kind: 'demo',
    eyebrow: '02 路线一 · 🎥 45 秒实录演示',
    time: '07:30 – 10:30',
    title: '抖动巴导出表 → 给路径 30 秒出近 7 天销量趋势',
    code: `读取这个本地文件：<抖动巴「唯品商品综合分析」导出表路径>

帮我分析近 7 天的款式销量趋势：
1. 列出近 7 天销量上升最快和下滑最明显的 Top 5 款式
2. 给出简要结论，标出需要重点盯的异常款`,
    note: '采用课前录好的 45 秒加速录屏（剪掉等待时间）展示完整过程，不占现场真跑额度；提示词见右栏「资料区」。',
  },
  {
    section: 'local-file',
    eyebrow: '02 路线一 · 适用边界',
    time: '10:30 – 12:00',
    title: '一次性分析、大表格、现成文件，直接给路径最稳',
    list: [
      '偶尔做一次的分析，没必要大费周章配插件',
      '表格行数多、字段复杂，需要读完整原表精确计算',
      '同事或外部发来的现成 Excel / CSV / PDF',
    ],
  },

  // ==================== 03 浏览器控制（12:00 – 27:30 · P10–P16） ====================
  {
    section: 'browser-control',
    kind: 'cover',
    eyebrow: '03 路线二 · 浏览器控制',
    time: '12:00 – 13:30',
    title: '第 2 条路：浏览器控制',
    lead: '刚才那张抖动巴表格，能不能连“手动下载”都省掉？',
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 大白话秒懂',
    time: '13:00 – 14:00',
    title: 'Kimi 扩展（原 kimi-webbridge）就是给 WorkBuddy 装“手和眼睛”',
    cards: [
      { tone: 'green', title: '接管你已登录的浏览器', body: '直接复用你登好的抖动巴账号，不用重新输密码和验证码。' },
      { tone: 'green', title: '看得见、点得了', body: '自己找菜单、进页面、点下载表格，顺手接着做分析。' },
      { tone: 'yellow', title: '专治没接口的网页后台', body: '只要是人能在浏览器里打开的网页，它就能去拿数。' },
    ],
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 安装步骤 1/3',
    time: '14:00 – 14:40',
    title: '装 Kimi 扩展（1/3）：打开官网，点红框手动安装',
    lead: '官网：https://www.kimi.ai/products/kimi-browser-extension',
    image: {
      src: '/assets/courses/ai-intern/kimi-ext-step1-site.png',
      alt: 'Kimi 浏览器扩展官网截图：点击红框处 Can\'t reach the store? Install manually',
    },
    note: '步骤 1–2：打开官网 → 点击红框处「Can\'t reach the store? Install manually」。',
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 安装步骤 2/3',
    time: '14:40 – 15:20',
    title: '装 Kimi 扩展（2/3）：点击红框下载，装进自己的浏览器',
    image: {
      src: '/assets/courses/ai-intern/kimi-ext-step2-download.png',
      alt: 'Kimi 浏览器扩展手动安装截图：点击红框处 Click to download 下载',
    },
    note: '步骤 3–4：点红框「Click to download」下载 → 装进自己的浏览器（各浏览器方式略有不同，课上以 Chrome 演示）。',
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 安装步骤 3/3',
    time: '15:20 – 16:00',
    title: '装 Kimi 扩展（3/3）：打开设置点「去连接」，确认「已连接」',
    code: '请使用以下命令帮我安装并配置 Kimi 浏览器扩展：curl -fsSL https://cdn.kimi.com/webbridge/install.sh | bash',
    image: {
      src: '/assets/courses/ai-intern/kimi-ext-step3-connect.png',
      alt: 'Kimi 扩展设置页截图：点击红框处去连接，将内容发给 Agent',
    },
    note: '步骤 5–7：打开 Kimi 扩展点「设置」→ 点红框「去连接」把上面这句话发给 WorkBuddy → 回来确认显示「已连接」。',
  },
  {
    section: 'browser-control',
    kind: 'demo',
    eyebrow: '03 路线二 · 🎬 现场真跑 Demo 1',
    time: '16:00 – 20:30',
    title: '手离鼠标：WorkBuddy 自己进抖动巴拿数看近 7 天趋势',
    code: `用 kimi-webbridge 打开浏览器里的抖动巴，
进入「唯品商品综合分析」页面，下载表格，
然后分析近 7 天的款式销量趋势，列出涨跌最明显的款式。`,
    note: '双兜底：① 提示词一键复制不盲打；② 已备同场景完整录屏，若抖动巴加载慢/登录失效/等待超 15 秒，立刻切录屏无缝口播。',
  },
  {
    section: 'browser-control',
    kind: 'cover',
    eyebrow: '03 路线二 · 停顿猜坑',
    time: '20:30 – 22:00',
    title: '看着很爽，但这种操作最容易在哪翻车？',
    lead: '停 5 秒猜猜看——我前两天自己用的时候刚踩过一个真实大坑。',
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 真实踩坑复盘',
    time: '22:00 – 24:00',
    title: '重启电脑插件一掉，WorkBuddy 会自己“乱换浏览器”',
    compare: {
      bad: {
        title: '❌ 亲身翻车现场',
        lines: [
          '• 重启电脑后，kimi-webbridge 后台服务断了',
          '• 再让它进抖动巴，它自己偷偷换了别的工具',
          '• 弹了个没登录的陌生浏览器，直接抓瞎报错',
        ],
      },
      good: {
        title: '✅ 根因与治法',
        lines: [
          '• 不是它笨，是太“机灵”自己乱换路',
          '• 缺一句死规矩：只准用这一个插件和浏览器',
          '• 解法就在第 1 课：写进 AGENTS.md！',
        ],
      },
    },
  },
  {
    section: 'browser-control',
    kind: 'demo',
    eyebrow: '03 路线二 · 联动第 1 课根治',
    time: '24:00 – 26:00',
    title: '把规矩写死进 AGENTS.md，一次根治跑偏',
    code: `## 浏览器操作硬规矩
1. 所有浏览器操作必须使用 kimi-webbridge，禁止切换或改用其他浏览器工具。
2. 如果检测到未安装或未启动 kimi-webbridge，先安装/启动后再执行。
3. 浏览器固定只使用同一个指定浏览器，禁止另开其他浏览器。`,
    note: '这就是第 1 课 AGENTS.md 的真正威力：踩一次坑，写三行字进员工手册，以后永不复发。',
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 安全红线',
    time: '26:00 – 27:00',
    title: '进业务后台守住一条线：让它看和下，别让它乱点提交',
    cards: [
      { tone: 'green', title: '🟢 放心交给它干', body: '打开页面、按条件筛选查数、下载导出表格、本地做统计分析。' },
      { tone: 'red', title: '🔴 一律自己亲手点', body: '改价格、删数据、点审核通过、提交发布——核对完人手确认。' },
    ],
  },
  {
    section: 'browser-control',
    eyebrow: '03 路线二 · 注意事项',
    time: '27:00 – 28:00',
    title: '关于 kimi-webbridge 的 2 条新手注意事项',
    cards: [
      {
        tone: 'red',
        title: '1. 新手不要碰 ==敏感数据==',
        body: '比如修改投流、改价、上下架商品——前期只推荐做查询动作，熟练之后再去操作自己的业务后台。',
      },
      {
        tone: 'red',
        title: '2. 不建议直接操作 ==强风控平台==',
        body: '强风控指网站不允许别人爬它的数据，比如生意参谋、小红书、淘宝网，新手不要直接拿去跑。',
      },
    ],
  },

  // ==================== 04 直连软件取数（27:30 – 42:00 · P17–P22） ====================
  {
    section: 'mcp-cli',
    kind: 'cover',
    eyebrow: '04 路线三 · 直连软件取数',
    time: '27:30 – 28:30',
    title: '第 3 条路：直接连上软件取数',
    lead: '连浏览器窗口都不用弹出来，后台直接伸手拿最新数据。',
  },
  {
    section: 'mcp-cli',
    eyebrow: '04 路线三 · 大白话秒懂',
    time: '28:30 – 30:30',
    title: '给软件插上“官方插座”，WorkBuddy 不用开网页就能直读',
    compare: {
      bad: {
        title: '❌ 没直连前的日常',
        lines: [
          '• 翻群找腾讯文档链接，点开浏览器加载',
          '• 手动复制表格或导出文件，再喂给 AI',
          '• 文档一更新，整套动作又得重来一遍',
        ],
      },
      good: {
        title: '✅ 接上直连通道（MCP / CLI）',
        lines: [
          '• 软件留好标准“插座”，WorkBuddy 插上就能读',
          '• 授权一次，以后直接问一句话就行',
          '• 后台直读最新内容，几秒出结果',
        ],
      },
    },
  },
  {
    section: 'mcp-cli',
    kind: 'demo',
    eyebrow: '04 路线三 · 🎬 现场真跑 Demo 2',
    time: '30:30 – 35:00',
    title: 'WorkBuddy 直连腾讯文档，10 秒查「公司菜单」',
    code: `帮我用腾讯文档查一下今天的公司菜单，告诉我中午有什么菜。`,
    note: '全员都有权限的刚需场景（排班表、进度表、周报同理）。双兜底：① 话术一键复制；② 若网络/授权超时，切提前跑通记录或录屏。',
  },
  {
    section: 'mcp-cli',
    eyebrow: '04 路线三 · 三步配通',
    time: '35:00 – 37:30',
    title: '配一次用一辈子：接入腾讯文档就 3 步',
    steps: [
      { num: 'STEP 01', title: '打开 MCP 配置', body: '在 WorkBuddy 里找到 MCP 设置入口，按资料区指引添加腾讯文档。' },
      { num: 'STEP 02', title: '扫码授权一次', body: '用自己的公司账号扫码登录腾讯文档，给它只读查看权限。' },
      { num: 'STEP 03', title: '问菜单验证通不通', body: '直接问一句“今天公司菜单吃什么”，答上来就彻底通了。' },
    ],
  },
  {
    section: 'mcp-cli',
    eyebrow: '04 路线三 · 拓展案例（弹性）',
    time: '37:30 – 40:30',
    title: '同一条路拓展：装好抖音工具，让 WorkBuddy 替你拉数',
    compare: {
      bad: {
        title: '❌ 手动在网页翻抖音数据',
        lines: [
          '• 一页一页点开看，复制粘贴整理',
          '• 拉几十条数据动辄花半小时',
          '• 换个时间段又得重头翻一遍',
        ],
      },
      good: {
        title: '✅ 装好抖音 CLI 让 WorkBuddy 替你敲',
        lines: [
          '• 你只说人话，完全不用自己背命令',
          '• WorkBuddy 后台直接拉回完整结构化数据',
          '• 和连腾讯文档一样，都是“直连拿数”',
        ],
      },
    },
  },
  {
    section: 'mcp-cli',
    kind: 'cover',
    eyebrow: '04 路线三 · 对号入座',
    time: '40:30 – 42:00',
    title: '停 5 秒想想你手头最烦的那份数据',
    lead: '它适合走「本地文件」「浏览器控制」还是「直接连软件」？',
  },

  // ==================== 05 选型速查与小作业（42:00 – 60:00 · P23–P26） ====================
  {
    section: 'wrap-up',
    eyebrow: '05 选型速查 · 一张表选路',
    time: '42:00 – 44:00',
    title: '遇到数据别纠结，按这张表选路就行',
    table: {
      headers: ['给数据方式', '核心动作', '最适合什么场景', '上手门槛'],
      rows: [
        ['本地文件', '下载后把文件路径给 WorkBuddy', '一次性分析、大表格、现成文件', '零门槛'],
        ['浏览器控制', 'kimi-webbridge 进网页', '没接口的网页后台（如抖动巴）', '装一次插件'],
        ['直连软件 / 工具', '配一次 MCP 或装现成工具', '腾讯文档、抖音等高频在线数据', '配一次授权'],
      ],
    },
  },
  {
    section: 'wrap-up',
    eyebrow: '05 选型速查 · 三条铁律',
    time: '44:00 – 46:30',
    title: '带走 3 条保命铁律，少踩 80% 的坑',
    cards: [
      { tone: 'green', title: '1. 文件给路径', body: '大表格别复制粘贴、别截长图，直接把电脑里的路径给 WorkBuddy。' },
      { tone: 'yellow', title: '2. 规矩写进 AGENTS.md', body: '锁死必须用 kimi-webbridge 和固定浏览器，重启电脑不跑偏。' },
      { tone: 'red', title: '3. 后台只看不乱点', body: '查数、下载交给 AI，修改、删除、提交一律人手核对后点。' },
    ],
  },
  {
    section: 'wrap-up',
    eyebrow: '05 课后 15 分钟小作业',
    time: '46:30 – 49:30',
    title: '回去 15 分钟就干这一件事：连腾讯文档查公司菜单',
    steps: [
      { num: 'STEP 01 · 5–8 分钟', title: '连上腾讯文档 MCP', body: '照着课程资料区指引，在 WorkBuddy 里扫码授权一次腾讯文档。' },
      { num: 'STEP 02 · 2 分钟', title: '问一句今天吃什么', body: '发一句：「帮我用腾讯文档查一下今天/本周的公司菜单」。' },
      { num: 'STEP 03 · 1 分钟', title: '截图发群打卡', body: '把 WorkBuddy 返回的公司菜单截张图发群里，明天中午直接用上！' },
    ],
  },
  {
    section: 'wrap-up',
    kind: 'cover',
    eyebrow: '05 现场答疑 · Q&A',
    time: '49:30 – 60:00',
    title: '现场答疑时间（10 分钟）',
    lead: '关于本地路径、kimi-webbridge、腾讯文档直连或你自己岗位的数据，随便问。',
  },
];
