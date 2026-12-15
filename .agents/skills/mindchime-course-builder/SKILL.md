---
name: mindchime-course-builder
description: >-
  在 MindChime（墨墨手记）静态站中规划、制作、升级和部署「三栏交互课程网页 + 16:9 投屏 PPT」。
  当用户要求新建一门课程、扩容/重做某一节课时、把课时改成「左目录 / 中 16:9 可全屏 PPT / 右发言稿·录音稿·总结三 Tab」结构、
  给课时上传课后 MP3 与时间戳录音稿、或构建并部署课程到 mindchime.cn 时使用本技能。
---

# MindChime 课程网页与 PPT 制作流程

本技能固化了 MindChime 站点制作高质量实战课的标准工作流：用**单一数据源**同时驱动「16:9 独立投屏 PPT」与「网页三栏交互课件（左目录 / 中 16:9 点击全屏 PPT / 右发言稿·录音稿·总结三 Tab）」，并保证不破坏站点已有旧课程。

需要具体数据结构、HTML 骨架和时间戳录音稿模板时，按需查阅 [lesson-templates.md](./references/lesson-templates.md)。

## 核心原则

1. **不动旧课**：新增或重构课程时使用新 `slug`，严禁修改或删除已发布的旧课程（如 `20261119-c51824d5`）。
2. **单一数据源（Single Source of Truth）**：每节重点课的幻灯片数据统一放在 `scripts/<course>-<lesson>-slides.mjs`，由 PPT 构建脚本和网页中间栏 `SlideSyncDiagram` 共同读取，确保网页 PPT 与投屏 PPT 100% 一致。
3. **三栏标准布局**：
   - **左栏**：课程切换器与本课章节目录（由 `content/courses.json` 的 `sections` 驱动）。
   - **中栏**：16:9 横版网页 PPT（`aspect-ratio: 16/9` + `container-type: inline-size` + `cqi` 等比缩放），点击任意一页弹出全屏 16:9 演示层（支持 `←`/`→`/`Space`/`F`/`Esc`）。
   - **右栏**：通过 `data-lesson-tabs` 切分 **发言稿（默认） / 录音稿 / 总结** 三个 Tab。
4. **全员友好与脱敏**：面向公司全员分享时，避免「主管/小组长」等易引发一线同事距离感的称呼；业务系统名称可保留，但严禁写入真实内网地址、账号凭证或敏感业务数据。
5. **投屏大字号**：独立 16:9 PPT（`deck.css`）保持大屏可读字号（正文列表 21–31px、卡片正文 18–25px、表格 16–22px），60 分钟分享默认按 **50 分钟讲解与实操演示（约 20–23 页）+ 10 分钟答疑** 配比。

## 标准制作流程

### 1. 需求对齐与大纲确认（新建或大改课程时）
- 明确受众基线、单节时长（如 50 分钟讲课与演示 + 10 分钟答疑）、授课形式（线下讲课演示 + 课后发网页课件）及称呼/脱敏禁忌。
- 先输出按分钟拆分的章节与 PPT 页数规划，经用户确认后再落代码。

### 2. 编写单一幻灯片数据源
- 在 `scripts/` 下创建或更新 `scripts/<course>-<lesson>-slides.mjs`，导出幻灯片数组。
- 每页必须标注所属章节 `section`（与 `courses.json` 的 `sections[].id` 和右栏发言稿的 `<section id="...">` 保持一致）以及时间段 `time`。
- 支持的幻灯片组件字段：`kind`（`cover`/`demo`）、`eyebrow`、`time`、`title`、`lead`、`quote`、`list`、`cards`、`steps`、`compare`、`table`、`code`、`note`。字段格式见 [lesson-templates.md](./references/lesson-templates.md)。

### 3. 接入独立 PPT 与中间栏 16:9 同步 PPT
- **独立投屏 PPT**：在 `scripts/build-ai-intern-decks.mjs`（或对应课程 deck 构建脚本）中引入该 slides 数组，生成到 `public/assets/course-decks/<course>/<lesson>.html`。
- **中间栏 16:9 网页 PPT**：在 `scripts/course-diagrams/ai-intern.mjs`（并在 `scripts/course-diagrams/finish-work.mjs` 汇总注册）中引入同一份 slides 数组，使用 `SlideSyncDiagram` 按 `section` 分组注册为 `<course>/<section-id>`。
- **目录与媒体绑定**：在 `content/courses.json` 中为该课时配置 `htmlFile`、`ppt`、`audio` 以及完整的 `sections`（每个 `section.id` 对应 `media: [{ file: "<course>/<id>-diagram.html", diagram: "<course>/<id>" }]`）。

### 4. 编写右栏三 Tab 课件（`content/course-lessons/<course>/<lesson>.html`）
根容器使用 `<div class="practice-lesson finish-work-intro prose" data-lesson-tabs>`（含 `data-lesson-tabs` 时，`scripts/course-pages.mjs` 会自动隐藏顶部重复的录音占位条），末尾引入 `<script type="module" src="/assets/ai-intern-practice.js"></script>`：
- **Tab 1 · 发言稿（`data-tab-panel="speech"`，默认显示）**：
  - 按 `sections[].id` 组织 `<section id="...">`，保证点击左栏目录可精准定位并联动中间栏 PPT。
  - 每节用 `.speech-card` 给出结构化口播建议：对应 PPT 页码、时长、开场/过渡句、互动停顿、现场实操演示的逐步骤台词与 `.speech-cue` 控场提示。
- **Tab 2 · 录音稿（`data-tab-panel="transcript"`）**：
  - 未录制前放置 `.lesson-audio-slot` 与 `.transcript-placeholder` 占位。
  - 课后收到用户发来的 MP3 与时间戳逐字稿后：
    1. 将 MP3 放入 `public/assets/course-media/<course>/<lesson>.mp3`；
    2. 在录音稿 Tab 顶部替换为 `<audio controls preload="metadata" src="/assets/course-media/<course>/<lesson>.mp3"></audio>`；
    3. 用 `.transcript-list` + `<button type="button" class="transcript-ts" data-seek="秒数">MM:SS</button>` 填入逐字稿，`ai-intern-practice.js` 已内置点击跳转播放。
- **Tab 3 · 总结（`data-tab-panel="summary"`）**：
  - 放一句话核心总结、速查卡片/避坑表、交互式模板生成器（`data-intern-template`）以及课后勾选打卡清单（`.practice-checklist`）。

### 5. 本地构建与测试验收（必跑）
每次修改后必须依次执行：

```sh
node scripts/build-ai-intern-decks.mjs
npm run build
npm test
```

检查要点：
- PPT 生成脚本、站点构建和 `tests/*.test.mjs` 全部退出码为 0；
- 如面向全员，用 `grep` 检查本课 slides 与 HTML 中是否残留「主管」「小组长」等禁用词；
- 本地预览地址：`http://127.0.0.1:4173/courses/<course>/<lesson>/` 与 `http://127.0.0.1:4173/assets/course-decks/<course>/<lesson>.html`。

### 6. 部署上线（仅在用户明确要求部署时执行）
执行仓库内置原子发布脚本并核验公网返回 `200 OK`：

```sh
npm run deploy -- 116.62.106.121
curl -fsSI https://mindchime.cn/courses/<course>/<lesson>/ | head -n 3
curl -fsSI https://mindchime.cn/assets/course-decks/<course>/<lesson>.html | head -n 3
```
