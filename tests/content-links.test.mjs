import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { loadCourses, saveCourses } from '../scripts/course-content.mjs';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const generatedId = /^\d{8}-[a-f0-9]{8}$/;

function workspace(t) {
  const root = mkdtempSync(path.join(tmpdir(), 'journal-link-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const folder of ['content', 'public']) cpSync(path.join(projectRoot, folder), path.join(root, folder), { recursive: true });
  const file = path.join(root, 'content/courses.json');
  const command = (script, ...args) => spawnSync(process.execPath, [path.join(projectRoot, 'scripts', script), ...args], { cwd: root, encoding: 'utf8' });
  const build = (success = true) => {
    const result = command('build.mjs');
    assert.equal(result.status === 0, success, result.stderr);
    return result;
  };
  return { root, file, command, build, read: () => JSON.parse(readFileSync(file, 'utf8')) };
}

test('new courses and lessons get persisted, distinct IDs even with identical titles', t => {
  const w = workspace(t);
  for (let i = 0; i < 2; i++) assert.equal(w.command('new-content.mjs', 'course', '同名课程').status, 0);
  let created = w.read().filter(course => course.title === '同名课程');
  assert.equal(created.length, 2);
  assert.notEqual(created[0].slug, created[1].slug);
  created.forEach(course => { assert.match(course.slug, generatedId); assert.equal(course.draft, true); });
  for (let i = 0; i < 2; i++) assert.equal(w.command('new-content.mjs', 'lesson', created[0].slug, '同名课时').status, 0);
  created = w.read().filter(course => course.title === '同名课程');
  const lessons = created[0].lessons;
  assert.notEqual(lessons[0].slug, lessons[1].slug);
  lessons.forEach(lesson => { assert.match(lesson.slug, generatedId); assert.equal(lesson.draft, true); });
  w.build();
  assert.equal(existsSync(path.join(w.root, 'dist/courses', created[0].slug)), false);
  const courses = w.read();
  const published = courses.find(course => course.slug === created[0].slug);
  published.draft = false;
  published.lessons[0].draft = false;
  saveCourses(w.file, courses);
  w.build();
  assert.ok(existsSync(path.join(w.root, 'dist/courses', published.slug, published.lessons[0].slug, 'index.html')));
  assert.equal(existsSync(path.join(w.root, 'dist/courses', published.slug, published.lessons[1].slug)), false);
});

test('missing IDs are assigned once; renaming, insertion and reordering preserve every existing URL', t => {
  const w = workspace(t);
  const courses = w.read();
  delete courses[0].slug;
  delete courses[0].lessons[0].slug;
  delete courses[0].unlisted;
  saveCourses(w.file, courses);
  w.build();
  const assigned = w.read();
  const course = assigned[0];
  assert.match(course.slug, generatedId);
  assert.match(course.lessons[0].slug, generatedId);
  assert.equal(course.lessons[1].slug, 'article-structure');
  const routes = assigned.filter(item => item.draft !== true).flatMap(item => [
    `${item.slug}/index.html`,
    ...item.lessons.filter(lesson => lesson.draft !== true).map(lesson => `${item.slug}/${lesson.slug}/index.html`),
  ]);
  const stableLesson = course.lessons[0].slug;
  const firstWritten = readFileSync(w.file, 'utf8');
  w.build();
  assert.equal(readFileSync(w.file, 'utf8'), firstWritten);
  course.title = '修改后的课程标题';
  course.lessons[0].title = '修改后的课时标题';
  course.lessons.reverse();
  course.lessons.unshift({ title: '后来插入的课时', kind: 'text', body: '新课时内容' });
  assigned.reverse();
  saveCourses(w.file, assigned);
  w.build();
  for (const route of routes) assert.ok(existsSync(path.join(w.root, 'dist/courses', route)), route);
  const changed = loadCourses(w.file).find(item => item.slug === course.slug);
  assert.match(changed.lessons[0].slug, generatedId);
  assert.equal(changed.lessons.at(-1).slug, stableLesson);
  const lessonHtml = readFileSync(path.join(w.root, 'dist/courses', course.slug, stableLesson, 'index.html'), 'utf8');
  assert.ok(lessonHtml.includes('修改后的课时标题'));
  assert.ok(lessonHtml.includes(`data-share-url="/courses/${course.slug}/"`));
  const entry = readFileSync(path.join(w.root, 'dist/courses', course.slug, 'index.html'), 'utf8');
  assert.ok(entry.includes(`/courses/${course.slug}/${changed.lessons[0].slug}/`));
  const list = readFileSync(path.join(w.root, 'dist/courses/index.html'), 'utf8');
  assert.ok(list.includes(`href="/courses/${course.slug}/" class="course-card-link"`));
});

test('draft course preview keeps electives off the main path and stays out of the public build', t => {
  const w = workspace(t);
  const courses = w.read();
  const [course] = courses;
  delete course.unlisted;
  const [lesson, unfinished, elective] = course.lessons;
  course.draft = true;
  lesson.kind = 'html';
  lesson.htmlFile = 'review-sample.html';
  lesson.sections = [{
    id: 'sample', title: '示例小节',
    media: [{ file: 'test/ask.html', diagram: 'finish-work/ask' }],
  }];
  unfinished.draft = true;
  elective.elective = true;
  course.lessons = [elective, unfinished, lesson];
  const html = '<section id="sample"><details><summary>揭晓示例</summary><p>答案</p></details></section>';
  const content = path.join(w.root, 'content/course-lessons');
  mkdirSync(content, { recursive: true });
  writeFileSync(path.join(content, lesson.htmlFile), html);
  saveCourses(w.file, courses);

  w.build();
  const publicCourse = path.join(w.root, 'dist/courses', course.slug);
  assert.equal(existsSync(publicCourse), false);
  const result = w.command('build.mjs', '--draft-courses');
  assert.equal(result.status, 0, result.stderr);
  const preview = path.join(w.root, '.cache/draft-course-preview/courses', course.slug);
  const main = readFileSync(path.join(preview, lesson.slug, 'index.html'), 'utf8');
  assert.ok(main.includes(html));
  assert.ok(main.includes('本课目录<span>1 小节</span>'));
  const list = readFileSync(path.join(w.root, '.cache/draft-course-preview/courses/index.html'), 'utf8');
  assert.ok(list.includes('1 主课 · 1 选修'));
  assert.ok(main.includes('<a href="/courses/" class="next-lesson">'));
  assert.ok(main.includes('class="course-diagram"'));
  assert.ok(main.includes('href="/assets/course-media/test/ask.html"'));
  const diagram = path.join(w.root, '.cache/draft-course-preview/assets/course-media/test/ask.html');
  assert.match(readFileSync(diagram, 'utf8'), /<strong>40 ÷ 1,000 = 4%<\/strong>/);
  assert.equal(existsSync(path.join(w.root, 'dist/assets/course-media/test/ask.html')), false);
  assert.ok(existsSync(path.join(preview, elective.slug, 'index.html')));
  const entry = readFileSync(path.join(preview, 'index.html'), 'utf8');
  assert.ok(entry.includes(`url=/courses/${course.slug}/${lesson.slug}/`));
  assert.equal(existsSync(path.join(preview, unfinished.slug)), false);
  assert.equal(existsSync(publicCourse), false);
});

test('legacy URLs are preserved and duplicate IDs fail before replacing the last build', t => {
  const w = workspace(t);
  w.build();
  const legacy = path.join(w.root, 'dist/courses/markdown-writing/first-draft/index.html');
  assert.ok(existsSync(legacy));
  const snapshot = readFileSync(legacy, 'utf8');
  const list = readFileSync(path.join(w.root, 'dist/courses/index.html'), 'utf8');
  assert.ok(!list.includes('href="/courses/markdown-writing/"'));
  const courses = w.read();
  courses[1].slug = courses[0].slug;
  saveCourses(w.file, courses);
  assert.match(w.build(false).stderr, /课程标识重复/);
  assert.equal(readFileSync(legacy, 'utf8'), snapshot);
  courses[1].slug = 'local-notes';
  courses[0].lessons[1].slug = courses[0].lessons[0].slug;
  saveCourses(w.file, courses);
  assert.match(w.build(false).stderr, /课时标识重复/);
  assert.equal(readFileSync(legacy, 'utf8'), snapshot);
});

test('unknown course cannot receive lessons, and published courses require published lessons', t => {
  const w = workspace(t);
  const snapshot = readFileSync(w.file, 'utf8');
  assert.notEqual(w.command('new-content.mjs', 'lesson', 'missing-course', '课时').status, 0);
  assert.equal(readFileSync(w.file, 'utf8'), snapshot);
  const courses = w.read();
  courses[0].lessons.forEach(lesson => { lesson.draft = true; });
  saveCourses(w.file, courses);
  assert.match(w.build(false).stderr, /没有已发布课时/);
});

test('article and news creation share the same ID format and remain drafts', t => {
  const w = workspace(t);
  const ids = [];
  for (const kind of ['article', 'link']) {
    const result = w.command('new-content.mjs', kind, '相同标题');
    assert.equal(result.status, 0, result.stderr);
    const route = result.stdout.match(/发布后链接：(\/(?:posts|news)\/([^/]+)\/)/);
    assert.ok(route);
    assert.match(route[2], generatedId);
    ids.push(route[2]);
    const content = readFileSync(path.join(w.root, 'content', `${route[2]}.md`), 'utf8');
    assert.ok(content.includes(`slug: ${route[2]}`));
    assert.ok(content.includes('draft: true'));
    if (kind === 'article') {
      assert.ok(content.includes('category: 其他'));
      assert.ok(content.includes('<!-- summary -->'));
    }
  }
  assert.notEqual(ids[0], ids[1]);
  w.build();
});

test('articles render categories on index and split original/summary panes on detail', t => {
  const w = workspace(t);
  w.build();
  const home = readFileSync(path.join(w.root, 'dist/index.html'), 'utf8');
  for (const cat of ['Agent 工程', '个人品牌与变现', '心态', '其他']) {
    assert.ok(home.includes(`data-category="${cat}"`), `missing category tab: ${cat}`);
  }
  assert.ok(home.includes('data-article-category="Agent 工程"'));

  const detail = readFileSync(path.join(w.root, 'dist/posts/20261206-803722b9/index.html'), 'utf8');
  assert.ok(detail.includes('data-article-pane-tabs'));
  assert.ok(detail.includes('data-pane-panel="original"'));
  assert.ok(detail.includes('data-pane-panel="summary"'));
  assert.ok(detail.includes('个人品牌与变现'));
  assert.ok(detail.includes('核心结论'));

  writeFileSync(
    path.join(w.root, 'content/invalid-category.md'),
    '---\nslug: invalid-category\ntitle: 非法分类测试\ndate: 2026-12-07\nkind: article\ncategory: 未定义分类\n---\n正文\n',
  );
  assert.match(w.build(false).stderr, /分类仅支持/);
});
