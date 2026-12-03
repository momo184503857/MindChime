# Agent Guidelines

## 范围与提速原则

- 仓库：`/Users/momo/code/momo/MindChime`（**个人项目**，非公司工作项目）。项目为「墨墨手记 / 思鸣」（`mindchime.cn`），是墨墨的个人文章、课程与资讯站：文章与资讯公开静态发布，课程（`/courses/`）通过本机轻量 Node 鉴权服务（`scripts/auth-server.mjs`）+ Nginx `auth_request` 接入 ddb 账号登录（支持账号密码与手机验证码），隐藏页 `/ai-camp/` 保持原有的独立密码门禁直链访问，无自建用户库或评论系统。
- **小任务直通（默认）**：明确的单点改动（改文章/课程文案、调样式、修清晰小 Bug、改动 1~3 个文件）直接看代码或内容实现并验证，**不要**去翻 `momoEcho` 里的全量规范或总览。
- **按需查字典**：下方「按需参考」表格均非强制必读，仅在拿不准站点边界、新建/重构三栏交互课程、批量导入资讯、或执行生产部署/回滚时，才读取对应的那一篇。
- 规范冲突时，**一律以本文件及 `momoEcho` 中 `20_个人项目/` 下的 MindChime 规则为准**。

## 常驻底线

- **只改当前需求，不动已发布旧内容与旧链接**：保留未涉及的文章、课程、交互、样式与构建逻辑；文章、资讯、课程、课时的固定 `slug`（含旧英文标识及 `YYYYMMDD-8位随机码`）一经生成必须保留，**严禁**随意修改、重排导致链接变化或删除已发布旧课（如 `20261119-c51824d5`）。
- **公网内容与脱敏底线**：本项目是公开静态站（`https://mindchime.cn/`），严禁写入或提交 `.env*`、SSH 私钥、公司内网地址、账号凭证、敏感业务数据或未经核实的资讯；草稿必须标记 `draft: true`（常规构建自动排除）。
- **高风险操作与发布授权**：依赖增删升级、删除/大范围移动目录、修改 Nginx 配置（`ops/nginx.conf`）或部署脚本（`scripts/deploy.sh`），须先说明影响并获同意。公网部署（`npm run deploy -- 116.62.106.121`）与线上资讯导入（`python3 scripts/publish-news.py`）须在用户明确要求发布时执行，发布前先完成本地测试与构建。**禁止混淆服务器**：本项目服务器为 `root@116.62.106.121`，切勿与 MomoSpace（`117.72.191.187`）或公司 Doubar 服务器混淆。
- **`momoEcho` 个人项目文档同步**：凡变更 MindChime 的站点边界、内容结构、课程规范或部署流程时，除更新本仓库 `README.md` 与 `docs/` 外，同步核对并更新 `/Users/momo/code/momo/momoEcho/20_个人项目/` 下的 MindChime 档案、SOP 与规则（严格归属 `20_个人项目/`，不放进 `10_工作/`）。
- **保护本机环境与无关改动**：`dist/`、`.cache/`、`.env*` 保持不提交；不误停或干扰本机其他项目服务。

## 高频开发、内容与提交（内联）

- **核心目录**：
  - `content/`：Markdown 文章/资讯（`kind` 支持 `article` / `video` / `link` / `daily` / `weekly`）、`courses.json`（课程与课时定义）、`course-lessons/`（HTML 课件正文）、`course-decks/`、`course-scripts/`、`course-media/`、`news-import/`。
  - `scripts/`：静态构建（`build.mjs`、`course-pages.mjs`、`course-content.mjs`、`content-ids.mjs`）、本地预览（`preview.mjs`）、新建内容（`new-content.mjs`）、课程幻灯片与图表脚本、线上资讯导入（`publish-news.py`）、原子部署（`deploy.sh`）。
  - `public/`：静态资源与课程素材（`public/assets/`）；`docs/`：站点规格与部署文档；`tests/`：自动化测试（`content-links.test.mjs`）；`dist/`：构建输出目录。
- **高频命令**：
  - 本地预览：`npm run dev`（`http://127.0.0.1:4173`）；草稿课程审阅：`PORT=4174 npm run dev -- --draft-courses`（输出至 `.cache/draft-course-preview/`）。
  - 新建内容：`npm run new -- article "文章标题"`、`npm run new -- course "课程标题"`、`npm run new -- lesson 课程标识 "课时标题"`。
  - 采集资讯导入：`python3 scripts/publish-news.py --check <json>` 校验后执行 `python3 scripts/publish-news.py <json>`。
  - 验证必跑：改完看 `git diff`，执行 `npm test` 与 `npm run build`（如修改 AI 实习生课程幻灯片，先执行 `node scripts/build-ai-intern-decks.mjs`）。
  - 生产部署（用户明确要求时）：`npm run deploy -- 116.62.106.121`（仅改资讯页可加 `--news-only`）。
- **Git 提交约定**：
  - 完成改动及验证后，可按当前任务节点在当前分支执行 `commit`；`push` 须用户明确指令。
  - 提交格式：`类型(可选范围): 简短中文说明`，空一行后写简短正文：
    - `背景：` 为什么改
    - `改动：` 改了什么
    - `验证：` 实际检查及结果（未验证/阻塞如实写）
  - 汇报 commit 时在回复开头标明分支、提交号及是否已 `push`。

## 按需参考（仅在对应场景查阅）

| 什么时候需要看 | 文档入口 |
| --- | --- |
| 仓库基础约定、内容格式、采集资讯与分享机制 | [README](README.md) · [首版规格](docs/site-spec.md) |
| 项目定位、档案与跨库入口（个人项目） | [MindChime 项目档案](/Users/momo/code/momo/momoEcho/20_个人项目/01_事实知识/MindChime.md) |
| 内容规范、目录结构、构建与测试细则 | [内容与开发规范](/Users/momo/code/momo/momoEcho/20_个人项目/04_标准与规则/MindChime/content-and-dev.md) |
| 生产发布、资讯导入、HTTPS 与回滚排障 | [生产部署 SOP](/Users/momo/code/momo/momoEcho/20_个人项目/03_SOP流程/MindChime/deployment.md) · [部署说明](docs/deployment.md) |
| 个人项目全局定位与个人偏好 | [个人项目索引](/Users/momo/code/momo/momoEcho/20_个人项目/项目索引.md) · [个人画像](/Users/momo/code/momo/momoEcho/00_个人/个人画像.md) |

## Skills

本项目专用技能位于 `.agents/skills/`；全局发布技能位于 `~/.agents/skills/`，按场景使用：

| 技能 | 用途与入口 |
| --- | --- |
| `mindchime-course-builder` | [规划、制作、升级与部署「三栏交互课程网页 + 16:9 投屏 PPT」](.agents/skills/mindchime-course-builder/SKILL.md) |
| `mindchime-publish-post` | 用户明确要求将帖子/链接/文字整理并发布到 `mindchime.cn` 时使用（全局技能） |
