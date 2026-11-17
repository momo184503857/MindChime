import path from 'node:path';
import { loadCourses } from './course-content.mjs';

export function coursePages({ layout, md, escape, play, back, arrow, shareButton }) {
  const courses = loadCourses(path.resolve('content/courses.json'))
    .filter(course => course.draft !== true)
    .map(course => ({ ...course, lessons: course.lessons.filter(lesson => lesson.draft !== true) }));
  const labels = { video: '视频', image: '图文', text: '文字' };
  const lessonUrl = (course, lesson) => `/courses/${course.slug}/${lesson.slug}/`;
  const pages = [];
  const cards = courses.map((course, index) => `<article class="course-card"><a href="/courses/${course.slug}/" class="course-card-link"><div class="course-cover"><img src="${escape(course.cover)}" alt="" width="720" height="450"></div><div class="course-card-content"><span class="course-number">0${index + 1}</span><h2>${escape(course.title)}</h2><p>${escape(course.summary)}</p><div class="course-card-bottom"><span>${course.lessons.length} 课</span><span class="course-open">开始学习 ${arrow}</span></div></div></a>${shareButton(course.title, `/courses/${course.slug}/`, '分享课程')}</article>`).join('');
  pages.push({ file: 'courses/index.html', html: layout({ title: '课程', section: 'courses', body: `<div class="list-heading"><h1>课程<span class="heading-dot" aria-hidden="true">.</span></h1></div><div class="course-list">${cards || '<p class="empty">暂时没有课程。</p>'}</div>` }) });

  for (const course of courses) {
    course.lessons.forEach((lesson, index) => {
      const menu = course.lessons.map((item, itemIndex) => `<li><a href="${lessonUrl(course, item)}"${index === itemIndex ? ' aria-current="page"' : ''}><span class="lesson-number">${String(itemIndex + 1).padStart(2, '0')}</span><span class="lesson-menu-text">${escape(item.title)}<span class="lesson-menu-kind">${labels[item.kind]}${item.duration ? ` · ${item.duration}` : ''}</span></span>${item.kind === 'video' ? play : ''}</a></li>`).join('');
      const media = lesson.kind === 'video' ? `<figure class="lesson-video"><video controls playsinline preload="metadata" poster="${escape(lesson.poster)}" aria-label="${escape(lesson.title)}"><source src="${escape(lesson.video)}" type="video/mp4"><a href="${escape(lesson.video)}">打开视频</a></video></figure>` : (lesson.images || []).map(image => `<figure class="lesson-image"><img src="${escape(image.src)}" alt="${escape(image.alt)}" width="1200" height="760"></figure>`).join('');
      const previous = index > 0 ? `<a href="${lessonUrl(course, course.lessons[index - 1])}" class="previous-lesson">${back}<span><small>上一课</small>${escape(course.lessons[index - 1].title)}</span></a>` : '<span></span>';
      const next = index < course.lessons.length - 1 ? `<a href="${lessonUrl(course, course.lessons[index + 1])}" class="next-lesson"><span><small>下一课</small>${escape(course.lessons[index + 1].title)}</span>${arrow}</a>` : `<a href="/courses/" class="next-lesson"><span>全部课程</span>${arrow}</a>`;
      pages.push({ file: `courses/${course.slug}/${lesson.slug}/index.html`, html: layout({
        title: `${lesson.title} · ${course.title}`, section: 'courses', wide: true,
        body: `<div class="classroom-top"><a class="back-link" href="/courses/">${back}课程</a>${shareButton(course.title, `/courses/${course.slug}/`, '分享课程')}</div><div class="classroom"><aside class="lesson-sidebar"><h2>${escape(course.title)}</h2><details class="lesson-menu" open><summary>课程目录<span>${course.lessons.length} 课</span></summary><nav aria-label="课程目录"><ol>${menu}</ol></nav></details></aside><article class="lesson-content"><header class="lesson-header"><div class="lesson-eyebrow"><span>${String(index + 1).padStart(2, '0')} / ${String(course.lessons.length).padStart(2, '0')}</span><span>${labels[lesson.kind]}</span></div><h1>${escape(lesson.title)}</h1></header>${media}<div class="prose lesson-prose">${md.render(lesson.body)}</div><nav class="lesson-pagination" aria-label="课时切换">${previous}${next}</nav></article></div>`,
      }) });
    });
    pages.push({ file: `courses/${course.slug}/index.html`, html: `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0;url=${lessonUrl(course, course.lessons[0])}"><title>${escape(course.title)}</title></head><body><a href="${lessonUrl(course, course.lessons[0])}">进入课程</a></body></html>` });
  }
  return pages;
}
