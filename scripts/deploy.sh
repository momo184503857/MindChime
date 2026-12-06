#!/usr/bin/env bash
set -euo pipefail

task_host=${1:-}
task_mode=${2:-}
if [[ ! "$task_host" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]] || [[ -n "$task_mode" && "$task_mode" != --news-only ]] || [[ $# -gt 2 ]]; then
  echo '用法：npm run deploy -- 服务器IP或域名 [--news-only]' >&2
  exit 1
fi
task_key=${DEPLOY_SSH_KEY:-"$HOME/.ssh/id_ed25519"}
task_ssh=(-i "$task_key" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new)
task_release="$(date -u +%Y%m%dT%H%M%SZ)-$(openssl rand -hex 3)"
task_base=/srv/momo-journal
task_baseline=''

if [[ "$task_mode" == --news-only ]]; then
  npm run build -- --news-only
  task_baseline=$(ssh "${task_ssh[@]}" "root@$task_host" bash -s -- "$task_release" <<'REMOTE'
set -euo pipefail
task_base=/srv/momo-journal
task_baseline=$(readlink "$task_base/current")
test -f "$task_baseline/index.html"
mkdir "$task_base/releases/$1"
cp -a "$task_baseline/." "$task_base/releases/$1/"
printf '%s\n' "$task_baseline"
REMOTE
  )
  COPYFILE_DISABLE=1 tar --no-xattrs -C .cache/news-release -czf - news/index.html assets/news-feed.js assets/news-feed.css |
    ssh "${task_ssh[@]}" "root@$task_host" "tar --no-same-owner --unlink-first -xzf - -C '$task_base/releases/$task_release'"
else
  npm run build
  ssh "${task_ssh[@]}" "root@$task_host" "mkdir -p '$task_base/releases/$task_release'"
  COPYFILE_DISABLE=1 tar --no-xattrs -C dist -czf - . | ssh "${task_ssh[@]}" "root@$task_host" "tar --no-same-owner -xzf - -C '$task_base/releases/$task_release'"
fi

ssh "${task_ssh[@]}" "root@$task_host" bash -s -- "$task_release" "${task_baseline:--}" <<'REMOTE'
set -euo pipefail
task_base=/srv/momo-journal
task_release="$task_base/releases/$1"
exec 8>"$task_base/.deploy.lock"
flock -x 8
task_previous=$(readlink "$task_base/current" || true)
if [[ "$2" != - && "$2" != "$task_previous" ]]; then
  echo '线上版本在发布期间发生变化，请重新运行资讯页发布命令。' >&2
  exit 1
fi
test -f "$task_release/index.html"
chmod -R a+rX "$task_release"
install -d -m 0755 "$task_base/shared"
(
  flock -x 9
  if [[ ! -e "$task_base/shared/news.json" ]]; then
    umask 022
    printf '[]\n' > "$task_base/shared/news.json"
  fi
) 9>"$task_base/shared/.news.lock"
ln -sfn "$task_base/shared/news.json" "$task_release/news/collected.json"
if [[ -d "$task_base/shared/ai-camp-data" && -d "$task_release/ai-camp" ]]; then
  ln -sfn "$task_base/shared/ai-camp-data" "$task_release/ai-camp/data"
fi
ln -s "$task_release" "$task_base/.current-$1"
mv -Tf "$task_base/.current-$1" "$task_base/current"
task_curl=(curl -fsS --max-time 10 --resolve mindchime.cn:443:127.0.0.1)
if ! "${task_curl[@]}" https://mindchime.cn/ | grep -F '墨墨手记' >/dev/null ||
   ! "${task_curl[@]}" https://mindchime.cn/news/ | grep -F '/assets/news-feed.js' >/dev/null ||
   ! "${task_curl[@]}" https://mindchime.cn/news/collected.json | grep -E '^\[' >/dev/null; then
  if [ -n "$task_previous" ]; then
    ln -s "$task_previous" "$task_base/.rollback-$1"
    mv -Tf "$task_base/.rollback-$1" "$task_base/current"
  else
    rm "$task_base/current"
  fi
  echo '发布检查失败，已恢复原版本。' >&2
  exit 1
fi
if [ -n "$task_previous" ]; then ln -sfn "$task_previous" "$task_base/previous"; fi
printf 'Active release: %s\n' "$task_release"
REMOTE

printf 'Deployed: https://mindchime.cn/\n'
