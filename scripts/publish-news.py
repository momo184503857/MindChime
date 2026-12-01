import argparse
import fcntl
import json
import os
import re
import shlex
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit


SERVER = 'root@116.62.106.121'
SITE = Path('/srv/momo-journal')
CATEGORIES = {'models', 'subscriptions', 'coding-agents', 'openbot',
              'products', 'industry', 'chips', 'research'}
MAX_BATCH_BYTES = 256 * 1024


def source_key(url):
    if any(char.isspace() or ord(char) < 32 for char in url) or '\\' in url:
        raise ValueError('原文链接含无效字符')
    parts = urlsplit(url)
    if parts.scheme not in {'http', 'https'} or not parts.hostname or parts.username is not None:
        raise ValueError('原文链接须为不含登录信息的 HTTP 或 HTTPS 地址')
    if parts.netloc.endswith(':') or parts.port == 0:
        raise ValueError('原文链接端口无效')
    query = [(key, value) for key, value in parse_qsl(parts.query, keep_blank_values=True)
             if not key.lower().startswith('utm_')]
    return parts._replace(netloc=parts.netloc.lower(), path=parts.path or '/', query=urlencode(query)).geturl()


def read_batch(body):
    if len(body) > MAX_BATCH_BYTES:
        raise ValueError('单批资讯文件不能超过 256 KiB')
    items = json.loads(body)
    if not isinstance(items, list):
        raise ValueError('资讯文件须为 JSON 数组')

    required = {'title': 160, 'summary': 600, 'url': 2048, 'category': 24, 'date': 10}
    batch = []
    for index, item in enumerate(items, 1):
        try:
            if not isinstance(item, dict) or item.keys() != required.keys():
                raise ValueError('只接受 title、summary、url、category、date 五个字段')
            cleaned = {}
            for field, limit in required.items():
                value = item[field]
                if not isinstance(value, str) or not (1 <= len(value.strip()) <= limit):
                    raise ValueError(f'{field} 须为 1 至 {limit} 字符的文本')
                cleaned[field] = value.strip()
                cleaned[field].encode('utf-8')
            if cleaned['category'] not in CATEGORIES:
                raise ValueError('未知的资讯分类')
            if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', cleaned['date']):
                raise ValueError('日期须为 YYYY-MM-DD')
            date.fromisoformat(cleaned['date'])
            source_key(cleaned['url'])
            batch.append(cleaned)
        except ValueError as error:
            raise ValueError(f'第 {index} 条资讯：{error}') from error
    return batch


def merge_feed(feed, batch):
    with feed.with_name('.news.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        previous = json.loads(feed.read_text(encoding='utf-8'))
        items = {source_key(item['url']): item for item in previous}
        before = len(items)
        for item in batch:
            items[source_key(item['url'])] = item
        updated = sorted(items.values(), key=lambda item: (item['date'], item['url']), reverse=True)
        if updated != previous:
            with tempfile.NamedTemporaryFile(dir=feed.parent, prefix='.news-', delete=False) as file:
                temporary = Path(file.name)
                try:
                    file.write((json.dumps(updated, ensure_ascii=False) + '\n').encode('utf-8'))
                    file.flush()
                    os.fsync(file.fileno())
                    os.fchmod(file.fileno(), 0o644)
                    os.replace(temporary, feed)
                finally:
                    temporary.unlink(missing_ok=True)
    return len(updated) - before, len(updated)


def main():
    if sys.argv[1:] == ['--receive']:
        batch = read_batch(sys.stdin.buffer.read(MAX_BATCH_BYTES + 1))
        feed = SITE / 'shared/news.json'
        if (SITE / 'current/news/collected.json').resolve() != feed:
            raise ValueError('线上版本尚未连接资讯数据')
        added, total = merge_feed(feed, batch)
        print(f'已处理 {len(batch)} 条资讯，新增 {added} 条，站内共 {total} 条。')
        return 0

    parser = argparse.ArgumentParser(description='将采集日报中的公开资讯导入 MindChime。')
    parser.add_argument('file', type=Path, help='待导入的 JSON 文件')
    parser.add_argument('--check', action='store_true', help='仅校验内容')
    args = parser.parse_args()
    with args.file.open('rb') as source:
        body = source.read(MAX_BATCH_BYTES + 1)
    batch = read_batch(body)
    if args.check:
        print(f'已校验 {len(batch)} 条资讯。')
        return 0

    program = Path(__file__).read_text(encoding='utf-8')
    ssh = ['ssh', '-i', str(Path.home() / '.ssh/id_ed25519'), '-o', 'IdentitiesOnly=yes',
           '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', '-o', 'StrictHostKeyChecking=yes']
    return subprocess.run([*ssh, SERVER, f'python3 -c {shlex.quote(program)} --receive'], input=body).returncode


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError) as error:
        sys.exit(str(error))
