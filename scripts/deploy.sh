#!/usr/bin/env bash
set -euo pipefail

task_host=${1:-}
if [[ ! "$task_host" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]; then
  echo '用法：npm run deploy -- 服务器IP或域名' >&2
  exit 1
fi
task_key=${DEPLOY_SSH_KEY:-"$HOME/.ssh/id_ed25519"}
task_ssh=(-i "$task_key" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new)
task_release="$(date -u +%Y%m%dT%H%M%SZ)-$(openssl rand -hex 3)"
task_base=/srv/momo-journal

npm run build
ssh "${task_ssh[@]}" "root@$task_host" "mkdir -p '$task_base/releases/$task_release'"
COPYFILE_DISABLE=1 tar --no-xattrs -C dist -czf - . | ssh "${task_ssh[@]}" "root@$task_host" "tar --no-same-owner -xzf - -C '$task_base/releases/$task_release'"

ssh "${task_ssh[@]}" "root@$task_host" bash -s -- "$task_release" <<'REMOTE'
set -euo pipefail
task_base=/srv/momo-journal
task_release="$task_base/releases/$1"
test -f "$task_release/index.html"
chmod -R a+rX "$task_release"
task_previous=$(readlink "$task_base/current" || true)
ln -s "$task_release" "$task_base/.current-$1"
mv -Tf "$task_base/.current-$1" "$task_base/current"
if ! curl -fsS --max-time 10 http://127.0.0.1/ | grep -q '墨墨手记'; then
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

printf 'Deployed: http://%s/\n' "$task_host"
