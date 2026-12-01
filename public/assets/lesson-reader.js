const reader = document.querySelector('[data-lesson-reader]');
const mediaPane = reader.querySelector('.lesson-reader-media');
const textPane = reader.querySelector('.lesson-reader-text');
const divider = reader.querySelector('.lesson-reader-divider');
const directory = document.querySelector('[data-lesson-sections]');
const directoryLinks = [...directory.querySelectorAll('nav a')];
const mediaSections = [...mediaPane.querySelectorAll('[data-media-section]')];
const textSections = mediaSections.map(section => document.getElementById(section.dataset.mediaSection));
const panes = [
  { element: mediaPane, sections: mediaSections },
  { element: textPane, sections: textSections },
];
const stacked = matchMedia('(max-width: 799px)');
const setByReader = new Map();
let position = { section: 0, fraction: 0 };
const textEnd = document.createElement('div');
textEnd.setAttribute('aria-hidden', 'true');
textPane.append(textEnd);

function sectionTop(element, section) {
  const top = element.getBoundingClientRect().top + element.clientTop - element.scrollTop;
  const inset = parseFloat(getComputedStyle(element).scrollPaddingTop) || 0;
  return section.getBoundingClientRect().top - top - inset;
}

function allowLastTextSectionToAlign() {
  const lastTop = sectionTop(textPane, textSections.at(-1));
  const naturalHeight = textPane.scrollHeight - textEnd.offsetHeight;
  const needed = Math.max(0, Math.ceil(lastTop + textPane.clientHeight - naturalHeight));
  textEnd.style.height = `${needed}px`;
}

function stops({ element, sections }) {
  const maxScroll = element.scrollHeight - element.clientHeight;
  const starts = sections.slice(1).map(section =>
    Math.min(maxScroll, Math.max(0, sectionTop(element, section))));
  return [0, ...starts, maxScroll];
}

function movePane(pane) {
  const offsets = stops(pane);
  const start = offsets[position.section];
  const end = offsets[position.section + 1];
  const target = start + (end - start) * position.fraction;
  if (Math.abs(pane.element.scrollTop - target) < 1) return;
  pane.element.scrollTop = target;
  setByReader.set(pane, pane.element.scrollTop);
}

function markSection() {
  directoryLinks.forEach((link, index) => {
    if (index === position.section) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

// Match the reading position within each section, since images and text have different heights.
for (const [index, pane] of panes.entries()) {
  pane.element.addEventListener('scroll', () => {
    const offset = pane.element.scrollTop;
    const expected = setByReader.get(pane);
    setByReader.delete(pane);
    if (expected !== undefined && Math.abs(expected - offset) < 1) return;

    const offsets = stops(pane);
    const section = offsets.slice(0, -1).findLastIndex(start => start <= offset + 2);
    const length = offsets[section + 1] - offsets[section];
    const fraction = length > 0 ? Math.max(0, Math.min(1, (offset - offsets[section]) / length)) : 0;
    position = { section, fraction };
    movePane(panes[1 - index]);
    markSection();
  }, { passive: true });
}

function openSection(hash) {
  const section = directoryLinks.findIndex(link => link.hash === hash);
  if (section < 0) return;
  position = { section, fraction: 0 };
  panes.forEach(movePane);
  markSection();
}

directoryLinks.forEach(link => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  openSection(link.hash);
}));
addEventListener('hashchange', () => openSection(location.hash || directoryLinks[0].hash));
allowLastTextSectionToAlign();
openSection(location.hash);
markSection();

const observer = new ResizeObserver(() => {
  allowLastTextSectionToAlign();
  panes.forEach(movePane);
});
panes.forEach(pane => observer.observe(pane.element));
const practice = textPane.querySelector('.practice-lesson');
if (practice) observer.observe(practice);

const minimum = Number(divider.getAttribute('aria-valuemin'));
const maximum = Number(divider.getAttribute('aria-valuemax'));
let mediaSize = Number(divider.getAttribute('aria-valuenow'));

function resizeMedia(percent) {
  mediaSize = Math.max(minimum, Math.min(maximum, Math.round(percent)));
  reader.style.setProperty('--reader-media-size', `${mediaSize}%`);
  divider.setAttribute('aria-valuenow', String(mediaSize));
  divider.setAttribute('aria-valuetext', `图片和视频占 ${mediaSize}%`);
}

function orientDivider() {
  divider.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
}
stacked.addEventListener('change', orientDivider);
orientDivider();

divider.addEventListener('keydown', event => {
  const backward = stacked.matches ? 'ArrowUp' : 'ArrowLeft';
  const forward = stacked.matches ? 'ArrowDown' : 'ArrowRight';
  const sizes = { [backward]: mediaSize - 5, [forward]: mediaSize + 5, Home: minimum, End: maximum };
  if (!Object.hasOwn(sizes, event.key)) return;
  event.preventDefault();
  resizeMedia(sizes[event.key]);
});

divider.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault();
  divider.focus({ preventScroll: true });
  divider.setPointerCapture(event.pointerId);
  reader.classList.add('lesson-reader-resizing');
});

divider.addEventListener('pointermove', event => {
  if (!divider.hasPointerCapture(event.pointerId)) return;
  const bounds = reader.getBoundingClientRect();
  const offset = stacked.matches ? event.clientY - bounds.top : event.clientX - bounds.left;
  const size = stacked.matches ? bounds.height : bounds.width;
  if (size > 0) resizeMedia(offset / size * 100);
});

divider.addEventListener('lostpointercapture', () => {
  reader.classList.remove('lesson-reader-resizing');
});
