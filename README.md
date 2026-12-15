# 墨墨手记

个人文章、课程与资讯站。文章和课程由静态构建发布，采集资讯可以独立导入。

## 本地预览

```sh
npm install
npm run dev
```

打开 http://127.0.0.1:4173 。修改 `content/`、`public/` 或生成脚本后会自动重新生成，刷新浏览器查看。

## 发布内容

新建一篇草稿，自动产生独立链接：

```sh
npm run new -- article "文章标题"
```

生成的文件位于 `content/`。写好正文后将 `draft: true` 改成 `draft: false` 再构建发布。`slug` 是固定的网址标识，修改标题、日期或文件名时保留它即可。

也可以自己添加 `.md` 文件：

```markdown
---
slug: my-first-article
title: 文章标题
date: 2026-11-17
kind: article
category: Agent 工程
summary: 可选摘要
---

正文（原文）写在这里。

<!-- summary -->

总结要点写在这里。
```

`kind` 支持 `article`（文章）、`video`（视频教程）、`link`（单条外链）、`daily`（日报）、`weekly`（周报）。
文章（`article` / `video`）支持 `category` 分类，允许值为 `Agent 工程`、`个人品牌与变现`、`心态`、`其他`（省略时默认归入 `其他`）；正文使用 `<!-- summary -->` 分隔「原文」与「总结」两块（桌面端左右双栏展示，移动端自动切换为 Tab）。
草稿加 `draft: true`。外链加 `url: https://...` 和可选 `source`。视频教程加 `video: /assets/文件名.mp4`，文件放入 `public/assets/`。视频海报目前使用公共演示图。

```sh
npm run build
```

将生成的 `dist/` 部署到任意支持静态文件的托管服务。上面的文章地址是 `/posts/my-first-article/`。资讯为 `/news/固定标识/`，课程为 `/courses/课程标识/`，具体课时为 `/courses/课程标识/课时标识/`。

省略 `slug` 时兼容使用文件名。已有示例已经补上固定标识，旧链接继续可用。标题可以相同，但同一栏目内链接标识不可重复；构建会检查文章、资讯、课程和课时的重复地址。

公网地址为 [mindchime.cn](https://mindchime.cn/)。设计范围见 [首版约定](docs/site-spec.md)，服务器信息见 [部署说明](docs/deployment.md)。

## 采集资讯

资讯按日期从新到旧分组。顶部可按下表筛选分类，也可搜索标题和摘要。桌面左侧时间轴或手机上的日期菜单可进一步筛选日期。每条展示标题、日期、分类和摘要，标题链接到原文。此前的 Markdown 资讯仍可通过原有的站内链接访问。

日常采集或历史回填使用同一份 JSON 数组格式。每条记录包含 `title`、`summary`、`url`、`category` 和 `date`，其中 `date` 为北京时间下的事件日期（`YYYY-MM-DD`），`url` 为具体的官方原文链接。

| `category` | 网页分类 |
| --- | --- |
| `models` | 新模型 |
| `products` | 产品与工具 |
| `coding-agents` | AI 编程 Agent |
| `subscriptions` | 订阅会员 |
| `openbot` | OpenBot 更新 |
| `industry` | 行业与资本 |
| `chips` | 算力与芯片 |
| `research` | 研究与安全 |

```sh
python3 scripts/publish-news.py --check /path/to/news-batch.json
python3 scripts/publish-news.py /path/to/news-batch.json
```

导入会校验整批数据，按原文链接合并，忽略 `utm_*` 参数并保留定位文章的锚点。已有原文的记录会更新，重跑同一批数据不会重复添加。只有经过核实、可公开的标题、摘要和官方链接可以导入。

## 课程

`content/courses.json` 维护课程与课时，支持视频、图文、文字课和 HTML 交互课件。素材放在 `public/assets/courses/`。每个课时生成独立地址，课程链接始终进入当前第一课。

已发布课程设置 `unlisted: true` 后会从课程列表隐藏，原地址仍可访问。

HTML 课时用 `htmlFile` 引用 `content/course-lessons/` 下的网页正文，用 `deckFile` 引用 `content/course-decks/` 下的幻灯片，或用 `interactive` 引用一份独立的 HTML 课件。整课讲稿可用 `bodyFile` 引用 `content/course-scripts/` 下的 Markdown。换成视频时，保留课时标识并将 `kind` 改为 `video`，再添加 `video` 和 `poster`。

用 `PORT=4174 npm run dev -- --draft-courses` 在本地审阅草稿课程中已经备好的课时。审阅构建输出到 `.cache/draft-course-preview/`，常规构建和部署使用 `dist/`。

新建课程和课时：

```sh
npm run new -- course "课程标题"
npm run new -- lesson 课程标识 "课时标题"
```

命令会打印生成的标识与链接，并把草稿写入 `content/courses.json`。课时默认是文字课，可按内容改成 `video` 或 `image` 并添加媒体。写好后将课程和需要发布的课时的 `draft` 改为 `false`，再构建发布；草稿课时不会出现在课程目录中。

文章、资讯、课程和课时的新标识统一为 **创建日期（北京时间）＋8 位随机码**：

| 内容 | 链接 |
| --- | --- |
| 文章 | `/posts/20261117-a3f82c91/` |
| 资讯 | `/news/20261117-b6e92d10/` |
| 课程 | `/courses/20261117-c7a34f52/` |
| 课时 | `/courses/20261117-c7a34f52/20261117-d8b45e63/` |

标识与标题、展示序号无关。课程或课时缺少 `slug` 时，构建会自动生成并保存回内容文件；以后构建会复用该值。改标题、插入课时、重排课程或课时都不会改变已有链接。请将生成的 `slug` 随内容一起保留。旧示例中的英文标识继续有效，不会被替换。

桌面文章目录悬浮在左侧，手机用左下角目录按钮展开。课程桌面有左侧课时栏，手机可展开课程目录。

## 分享

分享按钮使用当前网站的域名与对应内容路径。浏览器支持系统分享时打开系统面板，否则复制链接；无法自动复制时提供可选中的链接。

单条外链资讯拥有包含点评的站内分享页，原文仍可直接访问。课程的分享按钮分享整门课程，不会分享课程列表或误指向其他课。

本地预览的 `127.0.0.1` 链接只能本机访问。公网网站的分享按钮使用正式 HTTPS 地址，浏览器无法自动复制时会显示可手动复制的链接。

## 部署更新

```sh
npm run deploy -- 116.62.106.121
```

命令构建静态页面后，通过本机 SSH 密钥上传到已配置好的服务器；原子切换版本，保留上个版本以便回退。服务器配置与首部署结果见 [部署说明](docs/deployment.md)。

## 验证

`npm test` 验证内容标识自动生成、持久保存、重命名与排序后的链接稳定性、草稿排除及重复链接检查；`npm run build` 生成静态页面。
