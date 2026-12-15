import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createContentId, creationDate } from './content-ids.mjs';
import { loadCourses, saveCourses } from './course-content.mjs';

const [kind, ...titleParts] = process.argv.slice(2);
const courseId = kind === 'lesson' ? titleParts.shift() : null;
const title = titleParts.join(' ').trim();
if (!['article', 'video', 'link', 'daily', 'weekly', 'course', 'lesson'].includes(kind) || !title || /[\r\n]/.test(title) || (kind === 'lesson' && !courseId)) {
  console.error('用法：npm run new -- article|video|link|daily|weekly|course "标题"\n新课时：npm run new -- lesson 课程标识 "课时标题"');
  process.exit(1);
}
const date = creationDate();
await mkdir('content', { recursive: true });

if (kind === 'course' || kind === 'lesson') {
  const file = path.resolve('content/courses.json');
  try { await writeFile(file, '[]\n', { flag: 'wx' }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
  const courses = loadCourses(file);
  if (kind === 'course') {
    const slug = createContentId(new Set(courses.map(course => course.slug)));
    courses.push({ slug, title, draft: true, summary: '', cover: '/assets/video-poster.svg', lessons: [] });
    saveCourses(file, courses);
    console.log(`课程草稿：${file}\n课程标识：${slug}\n发布后链接：/courses/${slug}/`);
  } else {
    const course = courses.find(course => course.slug === courseId);
    if (!course) { console.error(`找不到课程：${courseId}`); process.exit(1); }
    const slug = createContentId(new Set(course.lessons.map(lesson => lesson.slug)));
    course.lessons.push({ slug, title, kind: 'text', draft: true, body: '' });
    saveCourses(file, courses);
    console.log(`课时草稿：${file}\n课时标识：${slug}\n发布后链接：/courses/${course.slug}/${slug}/`);
  }
  process.exit(0);
}

// Also reserve slugs in renamed files, so a new article cannot reuse their URLs.
const used = new Set();
for (const name of (await readdir('content')).filter(name => name.endsWith('.md'))) {
  used.add(name.slice(0, -3));
  const raw = await readFile(path.join('content', name), 'utf8');
  const meta = raw.match(/^---\n([\s\S]*?)\n---/);
  const existing = meta?.[1].match(/^slug:\s*(\S+)\s*$/m);
  if (existing) used.add(existing[1]);
}
let file;
let slug;
for (;;) {
  slug = createContentId(used);
  file = path.resolve('content', `${slug}.md`);
  const isArticle = ['article', 'video'].includes(kind);
  const extra = (isArticle ? 'category: 其他\nsummary: \n' : '') + (kind === 'link' ? 'url: \nsource: \n' : kind === 'video' ? 'video: \n' : '');
  const bodyTemplate = isArticle ? '\n<!-- summary -->\n\n' : '\n';
  try {
    await writeFile(file, `---\nslug: ${slug}\ntitle: ${title}\ndate: ${date}\nkind: ${kind}\ndraft: true\n${extra}---\n${bodyTemplate}`, { flag: 'wx' });
    break;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}
console.log(`草稿：${file}\n发布后链接：/${['link', 'daily', 'weekly'].includes(kind) ? 'news' : 'posts'}/${slug}/`);
