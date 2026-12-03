const slides = [...document.querySelectorAll('.slide')];
const progress = document.querySelector('[data-deck-progress]');
const counter = document.querySelector('[data-deck-counter]');
let index = Math.max(0, Math.min(slides.length - 1, (Number(location.hash.replace('#', '')) || 1) - 1));

function show(next) {
  index = Math.max(0, Math.min(slides.length - 1, next));
  slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
  if (progress) progress.style.width = `${((index + 1) / slides.length) * 100}%`;
  if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  history.replaceState(null, '', `#${index + 1}`);
}

document.querySelector('[data-deck-prev]')?.addEventListener('click', () => show(index - 1));
document.querySelector('[data-deck-next]')?.addEventListener('click', () => show(index + 1));
document.querySelector('[data-deck-fs]')?.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});

window.addEventListener('keydown', e => {
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(index + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); show(index - 1); }
  else if (e.key === 'Home') show(0);
  else if (e.key === 'End') show(slides.length - 1);
  else if (e.key.toLowerCase() === 'f') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});

show(index);
