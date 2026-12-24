const slides = [...document.querySelectorAll('.slide')];
const progress = document.querySelector('[data-deck-progress]');
const counter = document.querySelector('[data-deck-counter]');
let index = Math.max(0, Math.min(slides.length - 1, (Number(location.hash.replace('#', '')) || 1) - 1));

function applyReveal(slide, step) {
  const host = slide?.querySelector('[data-reveal-total]');
  if (!host) return;
  const total = Number(host.dataset.revealTotal || 1);
  const clamped = Math.max(1, Math.min(total, step));
  host.dataset.revealCurrent = String(clamped);
  host.querySelectorAll('[data-reveal-step]').forEach(el => {
    const need = Number(el.dataset.revealStep || 1);
    el.classList.toggle('is-pending', need > clamped);
  });
  host.querySelectorAll('[data-reveal-dot]').forEach(dot => {
    const d = Number(dot.dataset.revealDot || 1);
    dot.classList.toggle('is-on', d <= clamped);
  });
}

function show(next, revealAtEnd = false) {
  index = Math.max(0, Math.min(slides.length - 1, next));
  slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
  const host = slides[index]?.querySelector('[data-reveal-total]');
  if (host) {
    const total = Number(host.dataset.revealTotal || 1);
    applyReveal(slides[index], revealAtEnd ? total : 1);
  }
  if (progress) progress.style.width = `${((index + 1) / slides.length) * 100}%`;
  if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  history.replaceState(null, '', `#${index + 1}`);
}

function stepForward() {
  const host = slides[index]?.querySelector('[data-reveal-total]');
  if (host) {
    const cur = Number(host.dataset.revealCurrent || 1);
    const total = Number(host.dataset.revealTotal || 1);
    if (cur < total) {
      applyReveal(slides[index], cur + 1);
      return;
    }
  }
  show(index + 1, false);
}

function stepBackward() {
  const host = slides[index]?.querySelector('[data-reveal-total]');
  if (host) {
    const cur = Number(host.dataset.revealCurrent || 1);
    if (cur > 1) {
      applyReveal(slides[index], cur - 1);
      return;
    }
  }
  show(index - 1, true);
}

document.querySelector('[data-deck-prev]')?.addEventListener('click', stepBackward);
document.querySelector('[data-deck-next]')?.addEventListener('click', stepForward);
document.querySelector('[data-deck-fs]')?.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});

window.addEventListener('keydown', e => {
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); stepForward(); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); stepBackward(); }
  else if (e.key === 'Home') show(0, false);
  else if (e.key === 'End') show(slides.length - 1, true);
  else if (e.key.toLowerCase() === 'f') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});

window.addEventListener('hashchange', () => {
  const target = (Number(location.hash.replace('#', '')) || 1) - 1;
  if (target !== index) show(target, false);
});

show(index, false);
