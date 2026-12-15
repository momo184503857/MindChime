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

/* ---------- Homepage Article Filter Tabs (Category + Kind) ---------- */
const articleGrid = document.querySelector('[data-article-grid]');
if (articleGrid) {
  const kindFilters = document.querySelector('[data-article-filters]');
  const categoryFilters = document.querySelector('[data-article-category-filters]');
  const kindButtons = kindFilters ? [...kindFilters.querySelectorAll('[data-filter]')] : [];
  const categoryButtons = categoryFilters ? [...categoryFilters.querySelectorAll('[data-category]')] : [];
  const cards = [...articleGrid.querySelectorAll('[data-article-kind]')];
  const countBadge = document.querySelector('[data-article-count]');
  const emptyState = document.querySelector('[data-article-empty]');

  let activeKind = 'all';
  let activeCategory = 'all';

  if (categoryButtons.length) {
    const initialCategory = new URLSearchParams(location.search).get('category');
    if (initialCategory && categoryButtons.some(btn => btn.dataset.category === initialCategory)) {
      activeCategory = initialCategory;
    }
  }

  function applyArticleFilters(syncUrl = false) {
    let visible = 0;
    kindButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === activeKind)));
    categoryButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.category === activeCategory)));

    const kindMatchedCounts = new Map();
    let kindTotal = 0;
    cards.forEach(card => {
      const kindMatch = activeKind === 'all' || card.dataset.articleKind === activeKind;
      if (kindMatch) {
        kindTotal += 1;
        const cat = card.dataset.articleCategory || '其他';
        kindMatchedCounts.set(cat, (kindMatchedCounts.get(cat) || 0) + 1);
      }
      const categoryMatch = activeCategory === 'all' || card.dataset.articleCategory === activeCategory;
      const show = kindMatch && categoryMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });

    categoryButtons.forEach(btn => {
      const badge = btn.querySelector('.cat-count');
      if (!badge) return;
      const cat = btn.dataset.category;
      badge.textContent = String(cat === 'all' ? kindTotal : (kindMatchedCounts.get(cat) || 0));
    });

    if (countBadge) countBadge.textContent = String(visible);
    if (emptyState) emptyState.hidden = visible > 0;

    if (syncUrl && categoryButtons.length) {
      const url = new URL(location.href);
      if (activeCategory === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', activeCategory);
      history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }

  kindButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeKind = button.dataset.filter;
      applyArticleFilters(false);
    });
  });

  categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      applyArticleFilters(true);
    });
  });

  applyArticleFilters(false);
}

/* ---------- Article Detail Dual-Pane (Desktop) & Tab Switcher (Mobile) ---------- */
const articleSplit = document.querySelector('[data-article-split]');
const articlePaneTabs = document.querySelector('[data-article-pane-tabs]');
if (articleSplit && articlePaneTabs) {
  const tabs = [...articlePaneTabs.querySelectorAll('[data-pane-tab]')];
  const panels = [...articleSplit.querySelectorAll('[data-pane-panel]')];
  const mobileToc = document.querySelector('.article-toc');
  const splitQuery = matchMedia('(min-width: 1180px)');
  let activePane = 'original';

  function syncArticlePanes() {
    const isDesktopSplit = splitQuery.matches;
    tabs.forEach(tab => {
      const selected = tab.dataset.paneTab === activePane;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(panel => {
      panel.hidden = isDesktopSplit ? false : panel.dataset.panePanel !== activePane;
    });
    if (mobileToc) {
      mobileToc.hidden = !isDesktopSplit && activePane !== 'original';
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activePane = tab.dataset.paneTab;
      syncArticlePanes();
    });
    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      activePane = next.dataset.paneTab;
      syncArticlePanes();
      next.focus();
    });
  });

  splitQuery.addEventListener('change', syncArticlePanes);
  syncArticlePanes();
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


/* ---------- Site Auth (standalone login page & bottom-left account widget) ---------- */
(() => {
  const safeNext = raw => {
    if (typeof raw !== 'string') return '/courses/';
    const t = raw.trim();
    if (!t.startsWith('/') || t.startsWith('//') || /^\/\\/.test(t)) return '/courses/';
    if (t === '/login' || t.startsWith('/login/')) return '/courses/';
    return t;
  };

  const loginForm = document.getElementById('ddb-login-form');
  const smsForm = document.getElementById('ddb-sms-form');
  if (loginForm || smsForm) {
    const rawNext = new URLSearchParams(location.search).get('next');
    const nextPath = rawNext ? safeNext(rawNext) : '/';

    fetch('/auth/me', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data && data.authenticated) location.replace(nextPath);
      })
      .catch(() => {});

    const tabs = [...document.querySelectorAll('[data-login-tab]')];
    const panels = [...document.querySelectorAll('[data-login-panel]')];
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.loginTab;
        tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
        panels.forEach(panel => {
          const active = panel.dataset.loginPanel === mode;
          panel.hidden = !active;
          if (active) {
            const firstInput = panel.querySelector('input');
            if (firstInput) firstInput.focus();
          }
        });
      });
    });

    if (loginForm) {
      const userInput = document.getElementById('ddb-username');
      const passInput = document.getElementById('ddb-password');
      const errEl = loginForm.querySelector('[data-login-error]');
      const submitBtn = loginForm.querySelector('[data-login-submit]');

      const showErr = msg => {
        if (!errEl) return;
        errEl.textContent = msg;
        errEl.hidden = false;
      };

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
            submitBtn.textContent = '登录';
          }
        }
      });
    }

    if (smsForm) {
      const mobileInput = document.getElementById('ddb-mobile');
      const codeInput = document.getElementById('ddb-sms-code');
      const sendBtn = smsForm.querySelector('[data-sms-send]');
      const tipEl = smsForm.querySelector('[data-sms-tip]');
      const errEl = smsForm.querySelector('[data-sms-error]');
      const submitBtn = smsForm.querySelector('[data-sms-submit]');
      let countdownTimer = null;

      const showErr = msg => {
        if (tipEl) tipEl.hidden = true;
        if (!errEl) return;
        errEl.textContent = msg;
        errEl.hidden = false;
      };

      const showTip = msg => {
        if (errEl) errEl.hidden = true;
        if (!tipEl) return;
        tipEl.textContent = msg;
        tipEl.hidden = false;
      };

      if (sendBtn) {
        sendBtn.addEventListener('click', async () => {
          if (errEl) errEl.hidden = true;
          if (tipEl) tipEl.hidden = true;
          const mobile = (mobileInput?.value || '').trim();
          if (!/^1\d{10}$/.test(mobile)) {
            showErr('请输入正确的 11 位手机号');
            if (mobileInput) mobileInput.focus();
            return;
          }
          sendBtn.disabled = true;
          sendBtn.textContent = '发送中…';
          try {
            const res = await fetch('/auth/sms-code', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ mobile }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
              showErr(data.error || '发送验证码失败');
              sendBtn.disabled = false;
              sendBtn.textContent = '获取验证码';
              return;
            }
            showTip('验证码已发送，请注意查收短信');
            if (codeInput) codeInput.focus();
            let remain = 60;
            sendBtn.textContent = `${remain}s 后重发`;
            clearInterval(countdownTimer);
            countdownTimer = setInterval(() => {
              remain -= 1;
              if (remain <= 0) {
                clearInterval(countdownTimer);
                sendBtn.disabled = false;
                sendBtn.textContent = '重新获取';
              } else {
                sendBtn.textContent = `${remain}s 后重发`;
              }
            }, 1000);
          } catch {
            showErr('网络异常，请稍后再试');
            sendBtn.disabled = false;
            sendBtn.textContent = '获取验证码';
          }
        });
      }

      smsForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (errEl) errEl.hidden = true;
        const mobile = (mobileInput?.value || '').trim();
        const code = (codeInput?.value || '').trim();
        if (!/^1\d{10}$/.test(mobile) || !code) {
          showErr('请输入手机号和验证码');
          return;
        }
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = '登录中…';
        }
        try {
          const res = await fetch('/auth/login-sms', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mobile, code, next: nextPath }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.authenticated) {
            showErr(data.error || '验证码不正确或已失效');
            if (codeInput) codeInput.select();
            return;
          }
          location.replace(safeNext(data.next || nextPath));
        } catch {
          showErr('网络异常，请稍后再试');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '验证码登录';
          }
        }
      });
    }
  }

  const widgets = [...document.querySelectorAll('[data-account-widget]')];
  if (widgets.length > 0) {
    const currentReturn = `${location.pathname}${location.search}`;
    const loginHref = `/login/?next=${encodeURIComponent(currentReturn)}`;
    widgets.forEach(widget => {
      const loginLink = widget.querySelector('[data-account-login]');
      if (loginLink) loginLink.setAttribute('href', loginHref);
    });

    const setGuestState = () => {
      widgets.forEach(widget => {
        const loginLink = widget.querySelector('[data-account-login]');
        const signed = widget.querySelector('[data-account-signed]');
        if (loginLink) loginLink.hidden = false;
        if (signed) signed.hidden = true;
      });
    };

    fetch('/auth/me', { credentials: 'same-origin' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.authenticated) return;
        const name = (data.account?.name || '已登录').trim();
        const initial = name.slice(0, 1).toUpperCase();
        widgets.forEach(widget => {
          const loginLink = widget.querySelector('[data-account-login]');
          const signed = widget.querySelector('[data-account-signed]');
          const initialEl = widget.querySelector('[data-account-initial]');
          const nameEl = widget.querySelector('[data-account-name]');
          const logoutBtn = widget.querySelector('[data-account-logout]');
          if (initialEl) initialEl.textContent = initial;
          if (nameEl) nameEl.textContent = name;
          if (loginLink) loginLink.hidden = true;
          if (signed) signed.hidden = false;
          if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
              logoutBtn.disabled = true;
              try {
                await fetch('/auth/logout', { method: 'POST', credentials: 'same-origin' });
              } finally {
                if (location.pathname.startsWith('/courses') || location.pathname.startsWith('/ai-camp')) {
                  location.replace(loginHref);
                } else {
                  logoutBtn.disabled = false;
                  setGuestState();
                }
              }
            });
          }
        });
      })
      .catch(() => {});
  }
})();
