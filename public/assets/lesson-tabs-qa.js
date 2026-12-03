// Shared Right-Panel Tabs (发言稿 / 录音稿 / 总结 / 资料区 / 问题) & Course Q&A Module

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 1. Bind Tabs for all lessons (idempotent)
for (const tabRoot of document.querySelectorAll('[data-lesson-tabs]')) {
  if (tabRoot.dataset.tabsBound === '1') continue;
  tabRoot.dataset.tabsBound = '1';

  const buttons = [...tabRoot.querySelectorAll('[data-tab-target]')];
  const panels = [...tabRoot.querySelectorAll('[data-tab-panel]')];

  function activateTab(name, { scrollIntoView = false } = {}) {
    buttons.forEach(btn => {
      const active = btn.dataset.tabTarget === name;
      btn.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.tabPanel !== name;
    });
    if (scrollIntoView) {
      const scroller = tabRoot.closest('.lesson-reader-panel');
      if (scroller) {
        const delta = tabRoot.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        if (delta < 0) {
          scroller.scrollTo({ top: Math.max(0, scroller.scrollTop + delta), behavior: 'auto' });
        }
      }
    }
    if (name === 'qa') {
      const qaRoot = tabRoot.querySelector('[data-lesson-qa]');
      if (qaRoot && typeof qaRoot._ensureLoaded === 'function') {
        qaRoot._ensureLoaded();
      }
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tabTarget, { scrollIntoView: true }));
  });

  // Clicking left sidebar anchor link switches to the tab containing that section
  document.querySelectorAll('.lesson-sidebar a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      const hostPanel = target?.closest('[data-tab-panel]');
      if (hostPanel && hostPanel.hidden) {
        activateTab(hostPanel.dataset.tabPanel);
      }
    });
  });

  // Timestamp jump for audio transcript when MP3 is uploaded
  const audio = tabRoot.querySelector('audio');
  tabRoot.querySelectorAll('[data-seek]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!audio) return;
      const sec = Number(btn.dataset.seek || 0);
      if (!Number.isNaN(sec)) {
        audio.currentTime = sec;
        audio.play().catch(() => {});
      }
    });
  });
}

// 2. Course Q&A Interactive Module
function initQaRoot(root) {
  const courseSlug = root.dataset.courseSlug || '';
  const lessonSlug = root.dataset.lessonSlug || '';
  const staticScript = root.querySelector('script[data-static-qa]');
  let staticItems = [];
  if (staticScript) {
    try {
      const parsed = JSON.parse(staticScript.textContent || '[]');
      if (Array.isArray(parsed)) staticItems = parsed;
    } catch {
      staticItems = [];
    }
  }

  const state = {
    loaded: false,
    loading: false,
    offline: false,
    unauthenticated: false,
    error: '',
    viewer: { name: '', isAdmin: false },
    items: [],
    showAdminCreate: false,
    editingId: null,
    submitting: false,
  };

  function updateTabBadge() {
    const tabBtn = document.getElementById('tab-btn-qa');
    if (!tabBtn) return;
    const total = staticItems.length + state.items.length;
    const pendingCount = state.items.filter(i => i.source === 'user' && !i.answer).length;
    if (state.viewer.isAdmin && pendingCount > 0) {
      tabBtn.textContent = `问题 (${pendingCount}待答)`;
    } else if (total > 0) {
      tabBtn.textContent = `问题 (${total})`;
    } else {
      tabBtn.textContent = '问题';
    }
  }

  async function fetchQa() {
    if (!courseSlug || !lessonSlug || state.loading) return;
    state.loading = true;
    state.error = '';
    try {
      const url = `/auth/course-qa?course=${encodeURIComponent(courseSlug)}&lesson=${encodeURIComponent(lessonSlug)}`;
      const res = await fetch(url, { credentials: 'same-origin' });
      if (res.status === 401) {
        state.unauthenticated = true;
        state.offline = false;
        state.items = [];
      } else if (!res.ok) {
        state.offline = res.status === 404 || res.status >= 500;
        if (!state.offline) {
          const data = await res.json().catch(() => null);
          state.error = data?.error || '加载问答失败';
        }
      } else {
        const data = await res.json();
        state.unauthenticated = false;
        state.offline = false;
        state.items = Array.isArray(data.items) ? data.items : [];
        state.viewer = {
          name: data.viewer?.name || '',
          isAdmin: Boolean(data.viewer?.isAdmin),
        };
      }
    } catch {
      state.offline = true;
    } finally {
      state.loaded = true;
      state.loading = false;
      updateTabBadge();
      render();
    }
  }

  function renderAdminCard(item) {
    const isEditing = state.editingId === item.id;
    const canManage = state.viewer.isAdmin && !item.static;
    if (isEditing) {
      return `<article class="qa-card qa-card-official" data-qa-id="${escapeHtml(item.id)}">
        <form class="qa-inline-form" data-qa-edit-form="${escapeHtml(item.id)}">
          <label class="qa-field">
            <span>问题</span>
            <textarea name="question" rows="2" required maxlength="2000">${escapeHtml(item.question)}</textarea>
          </label>
          <label class="qa-field">
            <span>答案</span>
            <textarea name="answer" rows="4" maxlength="10000" placeholder="填写讲师答案…">${escapeHtml(item.answer || '')}</textarea>
          </label>
          <div class="qa-form-actions">
            <button type="submit" class="qa-btn qa-btn-primary" ${state.submitting ? 'disabled' : ''}>保存修改</button>
            <button type="button" class="qa-btn" data-qa-cancel-edit>取消</button>
          </div>
        </form>
      </article>`;
    }
    return `<article class="qa-card qa-card-official" data-qa-id="${escapeHtml(item.id)}">
      <div class="qa-question-row">
        <span class="qa-badge qa-badge-q">Q</span>
        <div class="qa-question-text">${escapeHtml(item.question)}</div>
      </div>
      ${item.answer
        ? `<div class="qa-answer-row"><span class="qa-badge qa-badge-a">A</span><div class="qa-answer-text">${escapeHtml(item.answer)}</div></div>`
        : '<p class="qa-pending-hint">答案整理中…</p>'}
      <div class="qa-meta-row">
        <span>${escapeHtml(item.authorName || '讲师整理')}${item.updatedAt ? ` · ${escapeHtml(formatTime(item.updatedAt))}` : ''}</span>
        ${canManage ? `<span class="qa-card-actions">
          <button type="button" class="qa-link-btn" data-qa-edit="${escapeHtml(item.id)}">编辑</button>
          <button type="button" class="qa-link-btn qa-link-danger" data-qa-delete="${escapeHtml(item.id)}">删除</button>
        </span>` : ''}
      </div>
    </article>`;
  }

  function renderUserCard(item) {
    const isEditing = state.editingId === item.id;
    const answered = Boolean(item.answer && item.answer.trim());
    return `<article class="qa-card qa-card-user ${answered ? 'is-answered' : 'is-pending'}" data-qa-id="${escapeHtml(item.id)}">
      <div class="qa-question-row">
        <span class="qa-badge qa-badge-q">问</span>
        <div class="qa-question-text">${escapeHtml(item.question)}</div>
      </div>
      <div class="qa-meta-row">
        <span>${escapeHtml(item.authorName || '学员')}${item.createdAt ? ` · ${escapeHtml(formatTime(item.createdAt))}` : ''}</span>
        <span class="qa-status ${answered ? 'is-answered' : 'is-pending'}">${answered ? '已回答' : '待回答'}</span>
      </div>
      ${isEditing ? `<form class="qa-inline-form" data-qa-answer-form="${escapeHtml(item.id)}">
        <label class="qa-field">
          <span>讲师回答</span>
          <textarea name="answer" rows="4" required maxlength="10000" placeholder="写下你的解答…">${escapeHtml(item.answer || '')}</textarea>
        </label>
        <div class="qa-form-actions">
          <button type="submit" class="qa-btn qa-btn-primary" ${state.submitting ? 'disabled' : ''}>保存答案</button>
          <button type="button" class="qa-btn" data-qa-cancel-edit>取消</button>
        </div>
      </form>` : (answered
        ? `<div class="qa-answer-row"><span class="qa-badge qa-badge-a">答</span><div class="qa-answer-body"><div class="qa-answer-text">${escapeHtml(item.answer)}</div><div class="qa-answer-meta">${escapeHtml(item.answeredBy || '讲师')}${item.answeredAt ? ` 回复于 ${escapeHtml(formatTime(item.answeredAt))}` : ''}</div></div></div>`
        : '<p class="qa-pending-hint">等待讲师回答…</p>')}
      ${state.viewer.isAdmin && !isEditing ? `<div class="qa-admin-bar">
        <button type="button" class="qa-btn qa-btn-small" data-qa-edit="${escapeHtml(item.id)}">${answered ? '修改答案' : '写答案'}</button>
        <button type="button" class="qa-link-btn qa-link-danger" data-qa-delete="${escapeHtml(item.id)}">删除</button>
      </div>` : ''}
    </article>`;
  }

  function render() {
    const officialItems = [
      ...staticItems,
      ...state.items.filter(item => item.source === 'admin'),
    ];
    const userItems = state.items
      .filter(item => item.source !== 'admin')
      .slice()
      .sort((a, b) => {
        if (state.viewer.isAdmin) {
          const aPending = a.answer ? 1 : 0;
          const bPending = b.answer ? 1 : 0;
          if (aPending !== bPending) return aPending - bPending;
        }
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });

    let topNotice = '';
    if (state.offline) {
      topNotice = '<p class="qa-notice">当前为本地静态预览模式，未连接答疑服务；上线或启动鉴权服务后可实时提问与在前台作答。</p>';
    } else if (state.unauthenticated) {
      topNotice = '<p class="qa-notice">请先登录抖动巴账号后查看和提交课程问答。</p>';
    } else if (state.error) {
      topNotice = `<p class="qa-notice qa-notice-error">${escapeHtml(state.error)}</p>`;
    }

    const adminHeader = state.viewer.isAdmin && !state.offline && !state.unauthenticated
      ? `<div class="qa-admin-banner">
          <div class="qa-admin-banner-info">
            <span class="qa-admin-tag">管理员模式</span>
            <span>你可以在前台直接新增常见问答，或回复下方学员提问。</span>
          </div>
          <button type="button" class="qa-btn qa-btn-primary qa-btn-small" data-qa-toggle-create>${state.showAdminCreate ? '收起表单' : '+ 新增常见 Q&A'}</button>
        </div>
        ${state.showAdminCreate ? `<form class="qa-create-form" data-qa-admin-create>
          <label class="qa-field">
            <span>问题</span>
            <textarea name="question" rows="2" required maxlength="2000" placeholder="输入你想整理的常见问题…"></textarea>
          </label>
          <label class="qa-field">
            <span>答案</span>
            <textarea name="answer" rows="4" required maxlength="10000" placeholder="输入对应的解答…"></textarea>
          </label>
          <div class="qa-form-actions">
            <button type="submit" class="qa-btn qa-btn-primary" ${state.submitting ? 'disabled' : ''}>发布问答</button>
            <button type="button" class="qa-btn" data-qa-toggle-create>取消</button>
          </div>
        </form>` : ''}`
      : '';

    const userAskForm = !state.offline && !state.unauthenticated
      ? `<form class="qa-ask-form" data-qa-user-ask>
          <label class="qa-field">
            <span>有疑问？在这里提问</span>
            <textarea name="question" rows="3" required maxlength="2000" placeholder="写下你在本课学习或实操中遇到的问题，讲师看到后会直接在这里回复…"></textarea>
          </label>
          <div class="qa-form-actions">
            <button type="submit" class="qa-btn qa-btn-primary" ${state.submitting ? 'disabled' : ''}>提交问题</button>
          </div>
        </form>`
      : '';

    root.innerHTML = `
      ${topNotice}
      ${adminHeader}
      <section class="qa-section" aria-label="常见问答">
        <div class="qa-section-head">
          <h3>常见问答</h3>
          <span class="qa-count">${officialItems.length} 条</span>
        </div>
        ${officialItems.length
          ? `<div class="qa-list">${officialItems.map(renderAdminCard).join('')}</div>`
          : '<p class="qa-empty">暂未整理常见问答。</p>'}
      </section>

      <section class="qa-section" aria-label="学员提问与答疑">
        <div class="qa-section-head">
          <h3>学员提问与答疑</h3>
          <span class="qa-count">${userItems.length} 条</span>
        </div>
        ${userAskForm}
        ${userItems.length
          ? `<div class="qa-list">${userItems.map(renderUserCard).join('')}</div>`
          : '<p class="qa-empty">还没有学员提问，欢迎提交第一个问题。</p>'}
      </section>
    `;
  }

  root.addEventListener('click', async event => {
    const toggleBtn = event.target.closest('[data-qa-toggle-create]');
    if (toggleBtn) {
      state.showAdminCreate = !state.showAdminCreate;
      state.editingId = null;
      render();
      return;
    }

    const editBtn = event.target.closest('[data-qa-edit]');
    if (editBtn) {
      state.editingId = editBtn.dataset.qaEdit || null;
      state.showAdminCreate = false;
      render();
      return;
    }

    const cancelBtn = event.target.closest('[data-qa-cancel-edit]');
    if (cancelBtn) {
      state.editingId = null;
      render();
      return;
    }

    const delBtn = event.target.closest('[data-qa-delete]');
    if (delBtn) {
      const id = delBtn.dataset.qaDelete;
      if (!id || !window.confirm('确认删除这条问答记录吗？')) return;
      state.submitting = true;
      state.error = '';
      render();
      try {
        const res = await fetch('/auth/course-qa/delete', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          state.error = data?.error || '删除失败';
        } else {
          state.items = state.items.filter(item => item.id !== id);
          if (state.editingId === id) state.editingId = null;
        }
      } catch {
        state.error = '网络异常，删除失败';
      } finally {
        state.submitting = false;
        updateTabBadge();
        render();
      }
    }
  });

  root.addEventListener('submit', async event => {
    const adminCreateForm = event.target.closest('[data-qa-admin-create]');
    if (adminCreateForm) {
      event.preventDefault();
      const fd = new FormData(adminCreateForm);
      const question = String(fd.get('question') || '').trim();
      const answer = String(fd.get('answer') || '').trim();
      if (!question || !answer) return;
      state.submitting = true;
      state.error = '';
      render();
      try {
        const res = await fetch('/auth/course-qa', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ courseSlug, lessonSlug, source: 'admin', question, answer }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          state.error = data?.error || '发布失败';
        } else if (data?.item) {
          state.items.push(data.item);
          state.showAdminCreate = false;
        }
      } catch {
        state.error = '网络异常，发布失败';
      } finally {
        state.submitting = false;
        updateTabBadge();
        render();
      }
      return;
    }

    const userAskForm = event.target.closest('[data-qa-user-ask]');
    if (userAskForm) {
      event.preventDefault();
      const fd = new FormData(userAskForm);
      const question = String(fd.get('question') || '').trim();
      if (!question) return;
      state.submitting = true;
      state.error = '';
      render();
      try {
        const res = await fetch('/auth/course-qa', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ courseSlug, lessonSlug, source: 'user', question }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          state.error = data?.error || '提交失败';
        } else if (data?.item) {
          state.items.push(data.item);
        }
      } catch {
        state.error = '网络异常，提交失败';
      } finally {
        state.submitting = false;
        updateTabBadge();
        render();
      }
      return;
    }

    const answerForm = event.target.closest('[data-qa-answer-form]');
    const editForm = event.target.closest('[data-qa-edit-form]');
    const activeForm = answerForm || editForm;
    if (activeForm) {
      event.preventDefault();
      const id = activeForm.dataset.qaAnswerForm || activeForm.dataset.qaEditForm;
      const fd = new FormData(activeForm);
      const payload = { id, answer: String(fd.get('answer') || '').trim() };
      if (editForm) {
        payload.question = String(fd.get('question') || '').trim();
      }
      state.submitting = true;
      state.error = '';
      render();
      try {
        const res = await fetch('/auth/course-qa/answer', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          state.error = data?.error || '保存失败';
        } else if (data?.item) {
          const idx = state.items.findIndex(item => item.id === id);
          if (idx !== -1) state.items[idx] = data.item;
          state.editingId = null;
        }
      } catch {
        state.error = '网络异常，保存失败';
      } finally {
        state.submitting = false;
        updateTabBadge();
        render();
      }
    }
  });

  root._ensureLoaded = () => {
    if (!state.loaded && !state.loading) fetchQa();
  };

  // Preload silently so tab badge shows counts immediately
  fetchQa();
}

for (const qaRoot of document.querySelectorAll('[data-lesson-qa]')) {
  initQaRoot(qaRoot);
}
