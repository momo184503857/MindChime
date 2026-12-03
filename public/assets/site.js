/* ---------- Theme Switcher (System default + Manual persistence) ---------- */
(() => {
  const storageKey = 'mindchime-theme';
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const toggle = document.querySelector('[data-theme-toggle]');
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return darkQuery.matches ? 'dark' : 'light';
  }

  function syncThemeUI(theme) {
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#ffffff');
    if (toggle) {
      const label = theme === 'dark' ? '切换到浅色模式' : '切换到深色模式';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
      toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  syncThemeUI(currentTheme());

  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(storageKey, next); } catch {}
      syncThemeUI(next);
    });
  }

  darkQuery.addEventListener('change', event => {
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {}
    const next = event.matches ? 'dark' : 'light';
    root.dataset.theme = next;
    syncThemeUI(next);
  });
})();

/* ---------- Reading Progress Bar ---------- */
const progressBar = document.querySelector('[data-reading-progress]');
if (progressBar) {
  let progressQueued = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    const ratio = scrollable > 0 ? Math.max(0, Math.min(1, scrollY / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    progressQueued = false;
  };
  addEventListener('scroll', () => {
    if (!progressQueued) {
      requestAnimationFrame(updateProgress);
      progressQueued = true;
    }
  }, { passive: true });
  addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
}

/* ---------- Homepage Article Filter Tabs ---------- */
const articleFilters = document.querySelector('[data-article-filters]');
const articleGrid = document.querySelector('[data-article-grid]');
if (articleFilters && articleGrid) {
  const buttons = [...articleFilters.querySelectorAll('[data-filter]')];
  const cards = [...articleGrid.querySelectorAll('[data-article-kind]')];
  const countBadge = document.querySelector('[data-article-count]');

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      let visible = 0;
      buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.articleKind === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (countBadge) countBadge.textContent = String(visible);
    });
  });
}

/* ---------- Code Block Copy Button ---------- */
document.querySelectorAll('.prose pre').forEach(pre => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-button';
  button.textContent = '复制';
  button.setAttribute('aria-label', pre.dataset.copyLabel || '复制代码');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code').textContent);
      button.textContent = '已复制';
      button.classList.add('copied');
    } catch {
      button.textContent = '请选中复制';
    }
    setTimeout(() => {
      button.textContent = '复制';
      button.classList.remove('copied');
    }, 2000);
  });
  pre.append(button);
});

/* ---------- Section Scroll Spy ---------- */
function trackSectionLinks(menu) {
  const sections = [...menu.querySelectorAll('nav a[href^="#"]')]
    .map(link => ({ link, heading: document.getElementById(link.hash.slice(1)) }))
    .filter(section => section.heading);
  if (!sections.length) return;
  let queued = false;
  const update = () => {
    let index = 0;
    sections.forEach(({ heading }, i) => { if (heading.getBoundingClientRect().top <= 140) index = i; });
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) index = sections.length - 1;
    sections.forEach(({ link }, i) => { if (i === index) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    queued = false;
  };
  addEventListener('scroll', () => { if (!queued) { requestAnimationFrame(update); queued = true; } }, { passive: true });
  addEventListener('resize', update);
  update();
}

const toc = document.querySelector('.article-toc');
if (toc) {
  const toggle = toc.querySelector('.toc-toggle');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true')));
  toc.querySelectorAll('nav a').forEach(link => link.addEventListener('click', close));
  document.addEventListener('click', event => { if (!toc.contains(event.target)) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { close(); toggle.focus(); }
  });
  trackSectionLinks(toc);
}

/* ---------- Lesson Sidebar & Switcher ---------- */
const lessonMenu = document.querySelector('details.lesson-menu');
if (lessonMenu) {
  const hasSections = lessonMenu.hasAttribute('data-lesson-sections');
  const linkedReader = Boolean(document.querySelector('[data-lesson-reader]'));
  const desktop = matchMedia(linkedReader ? '(min-width: 800px)' : hasSections ? '(min-width: 760px)' : '(min-width: 960px)');
  const resizeMenu = () => { lessonMenu.open = desktop.matches; };
  desktop.addEventListener('change', resizeMenu);
  resizeMenu();
  if (hasSections && !linkedReader) {
    trackSectionLinks(lessonMenu);
    lessonMenu.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
      if (!desktop.matches) lessonMenu.open = false;
    }));
  }
}

const lessonSwitchButton = document.querySelector('[data-open-lesson-switcher]');
if (lessonSwitchButton) {
  const dialog = document.getElementById(lessonSwitchButton.getAttribute('aria-controls'));
  lessonSwitchButton.hidden = false;
  lessonSwitchButton.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => lessonSwitchButton.focus());
}

/* ---------- Slide Deck Controls ---------- */
const slideDeck = document.querySelector('[data-slide-deck]');
if (slideDeck) {
  const controls = slideDeck.querySelector('.lesson-deck-controls');
  const pages = [...slideDeck.querySelectorAll('.lesson-slide')];
  const select = controls.querySelector('select');
  const previous = controls.querySelector('[data-previous-slide]');
  const next = controls.querySelector('[data-next-slide]');
  const readingMode = controls.querySelector('[data-reading-mode]');
  const status = slideDeck.querySelector('[role="status"]');
  const canvasWidth = parseFloat(pages[0].querySelector('.lesson-slide-canvas').style.width);
  let current = 0;

  function showPage(index) {
    const scrolledPastStart = slideDeck.getBoundingClientRect().top < 0;
    pages[current].hidden = true;
    pages[index].hidden = false;
    current = index;
    select.value = String(index);
    previous.disabled = index === 0;
    next.disabled = index === pages.length - 1;
    status.textContent = `第 ${index + 1} 页，共 ${pages.length} 页`;
    if (!controls.hidden && scrolledPastStart) slideDeck.scrollIntoView({ block: 'start' });
  }

  function setReadingMode(enabled) {
    slideDeck.dataset.mode = enabled ? 'reading' : 'slides';
    readingMode.setAttribute('aria-pressed', String(enabled));
  }

  pages.forEach((page, index) => {
    page.hidden = index !== 0;
    select.add(new Option(`${index + 1} / ${pages.length} · ${page.dataset.slideTitle}`, index));
  });
  const compact = matchMedia('(max-width: 600px)');
  setReadingMode(compact.matches);
  compact.addEventListener('change', event => setReadingMode(event.matches));
  new ResizeObserver(([measurement]) => {
    slideDeck.style.setProperty('--slide-scale', measurement.contentRect.width / canvasWidth);
  }).observe(slideDeck);
  showPage(0);
  controls.hidden = false;
  previous.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  select.addEventListener('change', () => showPage(Number(select.value)));
  readingMode.addEventListener('click', () => setReadingMode(slideDeck.dataset.mode !== 'reading'));
  slideDeck.addEventListener('keydown', event => {
    if (!event.target.matches('.lesson-slide-stage') || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const index = current + (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0);
    if (index === current || index < 0 || index >= pages.length) return;
    event.preventDefault();
    showPage(index);
    pages[index].querySelector('.lesson-slide-stage').focus({ preventScroll: true });
  });
}

/* ---------- Share Button & Dialog ---------- */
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
  button.addEventListener('click', async event => {
    event.stopPropagation();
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
        announceShare('链接已复制到剪贴板');
      } catch {
        showShareLink(url, button);
      }
    } finally {
      button.disabled = false;
    }
  });
});


/* ---------- Course Auth (ddb login & course header status) ---------- */
(() => {
  const safeNext = raw => {
    if (typeof raw !== 'string') return '/courses/';
    const t = raw.trim();
    if (!t.startsWith('/') || t.startsWith('//') || /^\/\\/.test(t)) return '/courses/';
    if (t === '/login' || t.startsWith('/login/')) return '/courses/';
    return t;
  };

  const loginForm = document.getElementById('ddb-login-form');
  if (loginForm) {
    const userInput = document.getElementById('ddb-username');
    const passInput = document.getElementById('ddb-password');
    const errEl = loginForm.querySelector('[data-login-error]');
    const submitBtn = loginForm.querySelector('[data-login-submit]');
    const nextPath = safeNext(new URLSearchParams(location.search).get('next'));

    const showErr = msg => {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
    };

    fetch('/auth/me', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data && data.authenticated) location.replace(nextPath);
      })
      .catch(() => {});

    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (errEl) errEl.hidden = true;
      const userName = (userInput?.value || '').trim();
      const password = passInput?.value || '';
      if (!userName || !password) {
        showErr('请输入账号和密码');
        return;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '登录中…';
      }
      try {
        const res = await fetch('/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userName, password, next: nextPath }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.authenticated) {
          showErr(data.error || '账号或密码不正确');
          if (passInput) passInput.select();
          return;
        }
        location.replace(safeNext(data.next || nextPath));
      } catch {
        showErr('网络异常，请稍后再试');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '登录进入课程';
        }
      }
    });
  }

  const authBars = document.querySelectorAll('[data-course-auth]');
  if (authBars.length > 0) {
    fetch('/auth/me', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.authenticated) return;
        const name = data.account?.name || '已登录';
        authBars.forEach(bar => {
          const nameEl = bar.querySelector('[data-course-auth-name]');
          if (nameEl) nameEl.textContent = name;
          bar.hidden = false;
          const logoutBtn = bar.querySelector('[data-course-logout]');
          if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
              logoutBtn.disabled = true;
              try {
                await fetch('/auth/logout', { method: 'POST', credentials: 'same-origin' });
              } finally {
                location.replace(`/login/?next=${encodeURIComponent(location.pathname + location.search)}`);
              }
            });
          }
        });
      })
      .catch(() => {});
  }
})();
