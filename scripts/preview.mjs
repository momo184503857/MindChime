import http from 'node:http';
import path from 'node:path';
import { readFile, stat, watch } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const previewDraftCourses = process.argv.includes('--draft-courses');
const root = path.resolve(previewDraftCourses ? '.cache/draft-course-preview' : 'dist');
const port = Number(process.env.PORT || 4173);
const buildArgs = previewDraftCourses ? ['scripts/build.mjs', '--draft-courses'] : ['scripts/build.mjs'];
const build = () => spawnSync(process.execPath, buildArgs, { stdio: 'inherit' }).status === 0;
if (!build()) process.exit(1);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
http.createServer(async (req, res) => {
  try {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    let target = file;
    if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
    const data = await readFile(target);
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const headers = { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
    if (range) {
      const start = Number(range[1]); const end = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${data.length}` }).end(); return; }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Content-Length': end - start + 1 });
      res.end(data.subarray(start, end + 1));
    } else { res.writeHead(200, { ...headers, 'Content-Length': data.length }); res.end(data); }
  } catch { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(await readFile(path.join(root, '404.html'))); }
}).listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}`));
let timer;
for (const folder of ['content', 'public', 'scripts']) {
  (async () => { for await (const _ of watch(folder, { recursive: true })) { clearTimeout(timer); timer = setTimeout(build, 150); } })().catch(console.error);
}
