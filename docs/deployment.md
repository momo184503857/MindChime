# 服务器部署

- 部署日期：2026-11-17（北京时间）。
- 正式地址为 [mindchime.cn](https://mindchime.cn/)。阿里云 DNS 的 `@` 和 `www` A 记录均指向 `116.62.106.121`。
- HTTP、旧 IP 地址的 HTTP 入口和 `www` 域名均跳转到正式地址，保留路径和查询参数。
- 系统：Ubuntu 24.04 LTS，Nginx 静态托管；服务已配置开机启动。
- ECS 安全组 `mindchime-https` 仅关联 MindChime 实例，允许公网 IPv4 访问 TCP 443。原安全组继续提供 TCP 80 等访问规则。
- SSH：root，默认端口 22；使用本机 `~/.ssh/id_ed25519`，私钥未上传服务器或放入网站。
- 网站配置：`/etc/nginx/sites-available/momo-journal.conf`，对应仓库 `ops/nginx.conf`。
- HTTPS 使用覆盖主域名和 `www` 的 Let's Encrypt 证书。Certbot 通过 `/var/www/letsencrypt` 完成 HTTP 验证，`certbot.timer` 定期检查续期，续期后由 `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx` 重载 Nginx。
- 发布目录：`/srv/momo-journal/releases/`；`current` 指向当前版本，第二次成功发布起 `previous` 指向上一版本。
- 首次版本：`20261117T135319Z-3bfb88`。目录标记使用 UTC 时间。

## 更新内容

在本地修改内容后运行：

```sh
npm run deploy -- 116.62.106.121
```

脚本需要目标服务器已经安装 Nginx 并应用 `ops/nginx.conf`。默认读取本机 `~/.ssh/id_ed25519`，也可通过 `DEPLOY_SSH_KEY` 指定其他本机私钥。脚本只上传 `dist/` 中的公开静态文件，不上传内容源文件、开发依赖或密钥。

每次发布创建独立目录，再原子切换 `current`。脚本通过服务器回环地址以正式域名校验 HTTPS 和首页内容，检查失败时恢复原指向。已发布目录保留，不自动清理。

如只改了采集资讯页面，可用 `npm run deploy -- 116.62.106.121 --news-only`。它以当前线上版本为基础，替换 `/news/` 首页及专用样式和脚本，再检查首页和资讯数据后完成切换。

日常导入使用 `python3 scripts/publish-news.py /path/to/news-batch.json`。脚本用现有部署 SSH 密钥更新 `/srv/momo-journal/shared/news.json`，线上 `/news/collected.json` 指向这个文件。发布新站点版本会复用资讯数据。导入格式见 [README 的采集资讯章节](../README.md#采集资讯)。

若需回退，核对 `previous` 后，将 `current` 原子切回该目录即可；静态站无需重启 Nginx。

## 课程鉴权服务（ddb 账号登录）

- 文章（`/`、`/posts/`）与资讯（`/news/`）保持公开，无需登录。
- 课程（`/courses/`、`/assets/courses/`、`/assets/course-decks/`、`/assets/course-media/`）及隐藏直链页 `/ai-camp/`（`noindex, nofollow`）均由 Nginx `auth_request` 拦截，未登录时跳转独立登录页 `/login/?next=...`（支持 ddb 账号密码与手机验证码登录）。
- `/ai-camp/` 已改为 ddb 登录态访问，数据托管在服务器 `/srv/momo-journal/shared/ai-camp-data/`（由 `deploy.sh` 自动软链至 `$release/ai-camp/data`，不将明文课件提交到 Git）。
- 鉴权后端为 `scripts/auth-server.mjs`，监听 `127.0.0.1:4180`，通过 `ops/mindchime-auth.service` 常驻运行（Ubuntu 24.04 `nodejs` v18.19.1）；配置存放于服务器 `/etc/mindchime-auth.env`（`chmod 600`，参考仓库 `.env.auth.example`，严禁提交真实值到 Git）。

## 首次检查

- SSH 密钥登录成功。
- 本地 5 项内容链接测试与静态构建通过。
- Nginx 配置检查通过，公网首页 HTTP 200。

页面跳转、媒体和公网分享链接另外通过真实浏览器检查；网站目前为示例内容预览。
