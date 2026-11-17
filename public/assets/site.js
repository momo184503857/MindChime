document.querySelectorAll('.prose pre').forEach(pre => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  button.textContent = '复制';
  button.setAttribute('aria-label', '复制代码');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code').textContent);
      button.textContent = '已复制';
    } catch { button.textContent = '请选中复制'; }
    setTimeout(() => { button.textContent = '复制'; }, 2000);
  });
  pre.append(button);
});

const toc = document.querySelector('.article-toc');
if (toc) {
  const toggle = toc.querySelector('.toc-toggle');
  const links = [...toc.querySelectorAll('nav a')];
  const headings = links.map(link => document.getElementById(link.hash.slice(1)));
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true')));
  links.forEach(link => link.addEventListener('click', close));
  document.addEventListener('click', event => { if (!toc.contains(event.target)) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { close(); toggle.focus(); }
  });
  let queued = false;
  const update = () => {
    let index = 0;
    headings.forEach((heading, i) => { if (heading.getBoundingClientRect().top <= 140) index = i; });
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) index = headings.length - 1;
    links.forEach((link, i) => { if (i === index) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    queued = false;
  };
  addEventListener('scroll', () => { if (!queued) { requestAnimationFrame(update); queued = true; } }, { passive: true });
  addEventListener('resize', update);
  update();
}

const lessonMenu = document.querySelector('.lesson-menu');
if (lessonMenu) {
  const desktop = matchMedia('(min-width: 900px)');
  const resizeMenu = () => { lessonMenu.open = desktop.matches; };
  desktop.addEventListener('change', resizeMenu);
  resizeMenu();
}

let shareToast;
let toastTimer;
function announceShare(message) {
  if (!shareToast) {
    shareToast = document.createElement('div');
    shareToast.className = 'share-toast';
    shareToast.setAttribute('role', 'status');
    document.body.append(shareToast);
  }
  clearTimeout(toastTimer);
  shareToast.textContent = message;
  shareToast.classList.add('visible');
  toastTimer = setTimeout(() => shareToast.classList.remove('visible'), 2200);
}

function showShareLink(url, trigger) {
  const dialog = document.createElement('dialog');
  dialog.className = 'share-dialog';
  dialog.innerHTML = '<form method="dialog"><div class="share-dialog-header"><label for="share-link-field">分享链接</label><button type="submit" aria-label="关闭分享窗口">关闭</button></div><input id="share-link-field" type="url" readonly aria-label="分享链接"></form>';
  const input = dialog.querySelector('input');
  input.value = url;
  document.body.append(dialog);
  dialog.addEventListener('close', () => { dialog.remove(); trigger.focus(); });
  dialog.showModal();
  input.focus();
  input.select();
}

document.querySelectorAll('[data-share-url]').forEach(button => {
  button.addEventListener('click', async () => {
    const url = new URL(button.dataset.shareUrl, location.origin).href;
    const title = button.dataset.shareTitle;
    button.disabled = true;
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title, url });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        announceShare('链接已复制');
      } catch {
        showShareLink(url, button);
      }
    } finally {
      button.disabled = false;
    }
  });
});
