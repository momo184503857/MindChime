import { readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createContentId } from './content-ids.mjs';

const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const missingSlug = value => value === undefined || value === null || value === '';

export function saveCourses(file, courses) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, JSON.stringify(courses, null, 2) + '\n', { flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    try { unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
}

function reserveSlugs(items, label) {
  const used = new Set();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`${label}资料必须是对象`);
    if (missingSlug(item.slug)) continue;
    if (!validSlug(item.slug) || used.has(item.slug)) throw new Error(`${label}标识重复或格式无效：${item.slug}`);
    used.add(item.slug);
  }
  return used;
}

// Assign missing IDs once and persist them in the content, never derive IDs from titles or positions.
export function loadCourses(file) {
  const courses = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(courses)) throw new Error('课程资料必须是列表');
  const courseIds = reserveSlugs(courses, '课程');
  let changed = false;
  for (const course of courses) {
    if (typeof course.title !== 'string' || !course.title.trim() || !Array.isArray(course.lessons)) throw new Error(`课程资料不完整：${course.title || course.slug || ''}`);
    const lessonIds = reserveSlugs(course.lessons, '课时');
    if (missingSlug(course.slug)) { course.slug = createContentId(courseIds); changed = true; }
    for (const lesson of course.lessons) {
      if (typeof lesson.title !== 'string' || !lesson.title.trim() || !['video', 'image', 'text', 'html'].includes(lesson.kind)) throw new Error(`课时资料不完整：${course.slug}/${lesson.title || ''}`);
      if (lesson.kind === 'html' && !lesson.htmlFile && !lesson.deckFile && !/^\/assets\/[a-z0-9/-]+\.html$/.test(lesson.interactive || '')) throw new Error(`课时缺少交互课件：${course.slug}/${lesson.title}`);
      if (missingSlug(lesson.slug)) { lesson.slug = createContentId(lessonIds); changed = true; }
    }
    if (course.draft !== true && !course.lessons.some(lesson => lesson.draft !== true)) throw new Error(`课程没有已发布课时：${course.slug}，请添加课时或设为草稿`);
  }
  if (changed) saveCourses(file, courses);
  return courses;
}
