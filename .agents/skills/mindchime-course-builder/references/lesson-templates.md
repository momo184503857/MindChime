# MindChime 课程网页与 PPT 模板参考

## 1. 幻灯片单一数据源结构（`scripts/<course>-<lesson>-slides.mjs`）

```js
export const lessonSlides = [
  {
    section: 'overview',          // 必须与 courses.json 的 section.id 一致
    kind: 'cover',                // 可选：'cover'（深色封面/答疑）| 'demo'（讲师演示高亮）
    eyebrow: 'WEEK 01 · 主修课（50 分钟分享 + 10 分钟答疑）',
    time: '00:00 – 05:00',
    title: '主标题',
    lead: '副标题或导语',
    quote: '核心金句（可选）',
    list: ['要点 1', '要点 2'],   // 可选
    cards: [                      // 可选，tone 支持 'green' | 'yellow' | 'red'
      { tone: 'green', title: '卡片标题', body: '卡片正文' },
    ],
    steps: [                      // 可选，适合 4 步路线/四要素
      { num: '01 · 标签', title: '步骤标题', body: '步骤说明' },
    ],
    compare: {                    // 可选，左右反/正对比
      bad: { title: '❌ 错误做法', lines: ['问题 1', '问题 2'] },
      good: { title: '✅ 推荐做法', lines: ['亮点 1', '亮点 2'] },
    },
    table: {                      // 可选，二维对照表
      headers: ['列 1', '列 2', '列 3'],
      rows: [['值 1', '值 2', '值 3']],
    },
    code: '目录树或文本范例（可选）',
    note: '底部讲师提示（可选）',
  },
];
```

## 2. `content/courses.json` 课时注册片段

```json
{
  "slug": "week1-onboard",
  "title": "第 1 周 · 招人入职：给 AI 实习生建工位，派第一件真活",
  "kind": "html",
  "htmlFile": "ai-intern/week1-onboard.html",
  "ppt": "/assets/course-decks/ai-intern/week1-onboard.html",
  "audio": "",
  "sections": [
    {
      "id": "overview",
      "title": "开场与 4 周全景",
      "media": [{ "file": "ai-intern/overview-diagram.html", "diagram": "ai-intern/overview" }]
    }
  ]
}
```

## 3. 右栏三 Tab HTML 骨架（`content/course-lessons/<course>/<lesson>.html`）

```html
<div class="practice-lesson finish-work-intro prose" data-lesson-tabs>
  <div class="lesson-tabs-nav" role="tablist" aria-label="课时内容切换">
    <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-speech" aria-controls="tab-panel-speech" aria-selected="true" data-tab-target="speech">发言稿</button>
    <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-transcript" aria-controls="tab-panel-transcript" aria-selected="false" data-tab-target="transcript">录音稿</button>
    <button type="button" class="lesson-tab-btn" role="tab" id="tab-btn-summary" aria-controls="tab-panel-summary" aria-selected="false" data-tab-target="summary">总结</button>
  </div>

  <!-- Tab 1：发言稿（包含与左侧目录对应的 section#id） -->
  <div id="tab-panel-speech" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-speech" data-tab-panel="speech">
    <section id="overview" aria-labelledby="overview-heading">
      <span class="ai-intern-time">⏱ 00:00 – 05:00 · 对应 PPT P01–P03</span>
      <h2 id="overview-heading">0. 开场</h2>
      <div class="speech-card">
        <div class="speech-card-meta"><span>P01 封面</span><span>破冰导入 · 1 分钟</span></div>
        <p><strong>开场白：</strong>「……」</p>
        <div class="speech-cue">💡 <strong>现场互动：</strong>……</div>
      </div>
    </section>
  </div>

  <!-- Tab 2：录音稿（上传 MP3 与时间戳后替换） -->
  <div id="tab-panel-transcript" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-transcript" data-tab-panel="transcript" hidden>
    <figure class="lesson-audio">
      <figcaption>课堂现场录音</figcaption>
      <audio controls preload="metadata" src="/assets/course-media/ai-intern/week1-onboard.mp3"></audio>
    </figure>
    <ul class="transcript-list">
      <li class="transcript-item">
        <button type="button" class="transcript-ts" data-seek="0">00:00</button>
        <div>现场逐字稿内容……</div>
      </li>
    </ul>
  </div>

  <!-- Tab 3：总结（速查 + 模板生成器 + 打卡清单） -->
  <div id="tab-panel-summary" class="lesson-tab-panel" role="tabpanel" aria-labelledby="tab-btn-summary" data-tab-panel="summary" hidden>
    <div class="ai-intern-callout"><p><strong>一句话带走：</strong>……</p></div>
  </div>
</div>
<script type="module" src="/assets/ai-intern-practice.js"></script>
```

## 4. 关键基础设施文件索引

- 独立 16:9 PPT 样式与交互：`public/assets/course-decks/ai-intern/deck.css`、`deck.js`
- 独立 PPT 构建脚本：`scripts/build-ai-intern-decks.mjs`
- 中间栏 16:9 PPT 渲染组件：`scripts/course-diagrams/ai-intern.mjs`（由 `scripts/course-diagrams/finish-work.mjs` 统一导出）
- 三栏页面组装与顶部录音去重：`scripts/course-pages.mjs`
- 全屏 16:9 Lightbox、Tab 切换、时间戳跳转与模板生成器：`public/assets/ai-intern-practice.js`
- 16:9 `cqi` 等比缩放与 Tab 样式：`public/assets/style.css`
