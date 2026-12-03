(() => {
  'use strict';

  const STORAGE_PW = 'mindchime_aicamp_pw_v1';
  const STORAGE_MODE = 'mindchime_aicamp_mode_v1';
  const STORAGE_SPEED = 'mindchime_aicamp_speed_v1';
  const STORAGE_POS = 'mindchime_aicamp_pos_v1';
  const STORAGE_SID = 'mindchime_aicamp_sid_v1';
  const SPEEDS = [1.0, 1.25, 1.5, 1.75, 2.0, 0.8];

  const $ = (id) => document.getElementById(id);
  const el = {
    gate: $('gate'),
    gateCard: document.querySelector('.gate-card'),
    gateForm: $('gate-form'),
    gateInput: $('gate-password'),
    gateEye: $('gate-eye'),
    gateSubmit: $('gate-submit'),
    gateError: $('gate-error'),

    app: $('app'),
    courseTitle: $('course-title'),
    sessionPill: $('session-pill'),
    mobileSessionsBtn: $('mobile-sessions-btn'),
    mobileSheetBackdrop: $('mobile-sheet-backdrop'),
    pilotBadge: $('pilot-badge'),
    sessionsBtn: $('sessions-btn'),
    lockBtn: $('lock-btn'),

    drawerBackdrop: $('drawer-backdrop'),
    drawer: $('sessions-drawer'),
    drawerClose: $('drawer-close'),
    drawerCourseTitle: $('drawer-course-title'),
    drawerCourseMeta: $('drawer-course-meta'),
    sessionsList: $('sessions-list'),

    sessionDay: $('session-day'),
    sessionSpeaker: $('session-speaker'),
    sessionDuration: $('session-duration'),
    sessionTitle: $('session-title'),

    slideImg: $('slide-img'),
    slideCounter: $('slide-counter'),
    slidePrev: $('slide-prev'),
    slideNext: $('slide-next'),
    slideZoom: $('slide-zoom'),
    slideTag: $('slide-tag'),
    slideTitle: $('slide-title'),
    slideTimeLabel: $('slide-time-label'),
    filmstrip: $('filmstrip'),

    tabBtns: Array.from(document.querySelectorAll('.seg-btn')),
    panelTranscript: $('panel-transcript'),
    panelChapters: $('panel-chapters'),
    panelSlides: $('panel-slides'),
    mobileSlidesGrid: $('mobile-slides-grid'),
    slideCanvas: $('slide-canvas'),
    autoFollow: $('auto-follow'),
    searchInput: $('transcript-search'),
    searchCount: $('search-count'),
    transcriptList: $('transcript-list'),
    backToLive: $('back-to-live'),
    summaryCard: $('session-summary-card'),
    chaptersList: $('chapters-list'),

    audio: $('audio'),
    btnPlay: $('btn-play'),
    iconPlay: $('icon-play'),
    iconPause: $('icon-pause'),
    btnBack15: $('btn-back15'),
    btnFwd15: $('btn-fwd15'),
    playerNowChapter: $('player-now-chapter'),
    timeCur: $('time-cur'),
    timeDur: $('time-dur'),
    scrubber: $('scrubber'),
    scrubberFill: $('scrubber-fill'),
    scrubberBuffered: $('scrubber-buffered'),
    scrubberMarkers: $('scrubber-markers'),
    btnSpeed: $('btn-speed'),

    lightbox: $('lightbox'),
    lbImg: $('lb-img'),
    lbCounter: $('lb-counter'),
    lbTitle: $('lb-title'),
    lbClose: $('lb-close'),
    lbPrev: $('lb-prev'),
    lbNext: $('lb-next'),
  };

  let indexBufPromise = null;
  let sessionCryptoKey = null;
  const sessionDataCache = new Map();
  let manifest = null;
  let currentSession = null;
  let currentSlideIdx = 0;
  let currentSegIdx = -1;
  let currentSentKey = '';
  let currentChapterIdx = -1;
  let imageMode = localStorage.getItem(STORAGE_MODE) === 'deskew' ? 'deskew' : 'raw'; // default: raw (原图)
  let userScrolledAway = false;
  let lastAutoScrollAt = 0;
  let lastSavedPosAt = 0;
  let isScrubbing = false;
  let syncTimer = null;

  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
  };

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  async function gunzipToJson(buf) {
    const ds = new DecompressionStream('gzip');
    const stream = new Blob([buf]).stream().pipeThrough(ds);
    const text = await new Response(stream).text();
    return JSON.parse(text);
  }

  async function deriveKey(password, salt) {
    const km = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 60000, hash: 'SHA-256' },
      km,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
  }

  function prefetchIndex() {
    if (!indexBufPromise) {
      indexBufPromise = fetch('./index.enc.bin?v=11').then((r) => {
        if (!r.ok) throw new Error('无法加载课程索引');
        return r.arrayBuffer();
      });
    }
    return indexBufPromise;
  }

  async function decryptIndex(password) {
    const raw = new Uint8Array(await prefetchIndex());
    const salt = raw.slice(0, 16);
    const iv = raw.slice(16, 28);
    const ct = raw.slice(28);
    const key = await deriveKey(password, salt);
    const plainGz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    const data = await gunzipToJson(plainGz);
    return { key, data };
  }

  async function fetchSessionDetail(sessionMeta) {
    if (sessionDataCache.has(sessionMeta.id)) {
      return sessionDataCache.get(sessionMeta.id);
    }
    const res = await fetch(sessionMeta.dataUrl);
    if (!res.ok) throw new Error('无法加载该讲课程数据');
    const raw = new Uint8Array(await res.arrayBuffer());
    const iv = raw.slice(0, 12);
    const ct = raw.slice(12);
    const plainGz = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, sessionCryptoKey, ct);
    const detail = await gunzipToJson(plainGz);
    const full = { ...sessionMeta, ...detail };
    sessionDataCache.set(sessionMeta.id, full);
    return full;
  }

  function showGateError(msg) {
    el.gateError.textContent = msg;
    el.gateError.hidden = false;
    el.gateCard.classList.remove('shake');
    void el.gateCard.offsetWidth;
    el.gateCard.classList.add('shake');
  }

  async function tryUnlock(password, silent = false) {
    el.gateError.hidden = true;
    el.gateSubmit.disabled = true;
    try {
      const { key, data } = await decryptIndex(password.trim());
      sessionCryptoKey = key;
      manifest = data;
      localStorage.setItem(STORAGE_PW, password.trim());
      el.gate.hidden = true;
      el.app.hidden = false;
      initApp();
      return true;
    } catch (err) {
      if (!silent) {
        showGateError('密码不正确，请重新输入');
        el.gateInput.select();
      }
      return false;
    } finally {
      el.gateSubmit.disabled = false;
    }
  }

  function initApp() {
    document.title = manifest.title;
    el.courseTitle.textContent = manifest.title;
    el.drawerCourseTitle.textContent = manifest.title;
    el.drawerCourseMeta.textContent = manifest.dateRange || '';
    if (manifest.notice) {
      el.pilotBadge.textContent = manifest.notice;
      el.pilotBadge.title = manifest.notice;
      el.pilotBadge.hidden = false;
    } else {
      el.pilotBadge.hidden = true;
    }

    renderSessionsDrawer();
    const savedSid = localStorage.getItem(STORAGE_SID);
    const initial = manifest.sessions.find((s) => s.id === savedSid && s.status === 'ready')
      || manifest.sessions.find((s) => s.status === 'ready')
      || manifest.sessions[0];
    loadSession(initial);
    applyImageMode(imageMode);
    applySpeed(parseFloat(localStorage.getItem(STORAGE_SPEED)) || 1.0);
    requestAnimationFrame(updateAllSliders);
  }

  function moveSlider(container, activeSelector, sliderSelector) {
    if (!container) return;
    const active = container.querySelector(activeSelector);
    const slider = container.querySelector(sliderSelector);
    if (!active || !slider || !active.offsetWidth) return;
    slider.style.width = `${active.offsetWidth}px`;
    slider.style.transform = `translateX(${active.offsetLeft - 3}px)`;
  }

  function updateAllSliders() {
    moveSlider(document.querySelector('.segmented'), '.seg-btn.active', '.seg-slider');
    document.querySelectorAll('.mode-switch').forEach((sw) => {
      moveSlider(sw, '.mode-btn.active', '.pill-slider');
    });
  }

  function swapImageSrc(imgEl, nextUrl) {
    if (!imgEl || !nextUrl) return;
    if (imgEl.getAttribute('src') === nextUrl) return;
    imgEl.classList.add('is-switching');
    const loader = new Image();
    const finish = () => {
      imgEl.src = nextUrl;
      requestAnimationFrame(() => imgEl.classList.remove('is-switching'));
    };
    loader.onload = finish;
    loader.onerror = finish;
    loader.src = nextUrl;
  }

  function renderSessionsDrawer() {
    el.sessionsList.innerHTML = manifest.sessions.map((s) => {
      const ready = s.status === 'ready';
      const active = currentSession && currentSession.id === s.id;
      return `
        <button type="button" class="session-item${active ? ' active' : ''}" data-sid="${s.id}" ${ready ? '' : 'disabled'}>
          <div class="session-item-top">
            <span>第 ${s.order} 讲 · ${escapeHtml(s.day)}</span>
            <span class="session-item-badge">${escapeHtml(s.badge || (ready ? '已上线' : '整理中'))}</span>
          </div>
          <div class="session-item-title">${escapeHtml(s.title)}</div>
          <div class="session-item-sub">${escapeHtml(s.speaker)} · ${fmtTime(s.duration)}</div>
        </button>`;
    }).join('');
  }

  let loadSeq = 0;

  async function loadSession(sessionMeta) {
    const seq = ++loadSeq;
    el.audio.pause();
    setPlayingUI(false);
    localStorage.setItem(STORAGE_SID, sessionMeta.id);

    // Immediately show header metadata so switching feels instant
    el.sessionPill.textContent = `第 ${sessionMeta.order} 讲`;
    el.sessionDay.textContent = sessionMeta.day;
    el.sessionSpeaker.textContent = `主讲：${sessionMeta.speaker}`;
    el.sessionDuration.textContent = `时长 ${fmtTime(sessionMeta.duration)}`;
    el.sessionTitle.textContent = sessionMeta.title;
    el.timeDur.textContent = fmtTime(sessionMeta.duration);
    el.playerNowChapter.textContent = '加载课件与逐字稿…';
    el.transcriptList.innerHTML = '<p style="padding:36px 16px;text-align:center;color:var(--ink-3);font-size:13.5px;">正在加载本讲内容…</p>';

    let session;
    try {
      session = await fetchSessionDetail(sessionMeta);
    } catch (err) {
      if (seq === loadSeq) {
        el.transcriptList.innerHTML = '<p style="padding:36px 16px;text-align:center;color:#dc2626;font-size:13.5px;">加载失败，请刷新重试</p>';
      }
      return;
    }
    if (seq !== loadSeq) return;

    currentSession = session;
    currentSlideIdx = 0;
    currentSegIdx = -1;
    currentSentKey = '';
    currentChapterIdx = -1;
    userScrolledAway = false;
    el.backToLive.hidden = true;

    el.scrubber.max = session.duration;
    el.scrubber.value = 0;
    el.scrubberFill.style.width = '0%';

    // Render slide markers on audio timeline
    el.scrubberMarkers.innerHTML = (session.slides || []).map((sl) => {
      const pct = Math.min(100, Math.max(0, (sl.start / session.duration) * 100));
      return `<span class="scrubber-marker" style="left:${pct}%"></span>`;
    }).join('');

    renderFilmstrip();
    renderTranscript('');
    renderChapters();
    renderSlide(0, false);
    renderSessionsDrawer();

    // Load audio & restore saved progress
    el.audio.src = session.audioUrl;
    const savedPosMap = JSON.parse(localStorage.getItem(STORAGE_POS) || '{}');
    const savedPos = Number(savedPosMap[session.id] || 0);
    el.audio.addEventListener('loadedmetadata', () => {
      if (savedPos > 3 && savedPos < session.duration - 5) {
        el.audio.currentTime = savedPos;
        syncToTime(savedPos, false);
      }
    }, { once: true });

    syncToTime(0, false);
  }

  function getSlideUrl(slide, mode = imageMode) {
    return mode === 'deskew' ? slide.deskewUrl : slide.rawUrl;
  }

  function preloadNeighborSlides(idx) {
    const slides = currentSession?.slides || [];
    for (const nextIdx of [idx + 1, idx - 1]) {
      if (nextIdx >= 0 && nextIdx < slides.length) {
        const img = new Image();
        img.src = getSlideUrl(slides[nextIdx]);
      }
    }
  }

  function renderSlide(idx, scrollThumb = true) {
    const slides = currentSession?.slides || [];
    if (!slides.length) return;
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    currentSlideIdx = idx;
    const sl = slides[idx];

    swapImageSrc(el.slideImg, getSlideUrl(sl));
    el.slideImg.alt = sl.title;
    el.slideCounter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    el.slideTag.textContent = sl.tag || 'PPT';
    el.slideTitle.textContent = sl.title;
    el.slideTimeLabel.textContent = `对应音频 ${fmtTime(sl.start)}`;
    el.slidePrev.disabled = idx === 0;
    el.slideNext.disabled = idx === slides.length - 1;

    // Update lightbox if open
    if (el.lightbox.classList.contains('is-open')) {
      swapImageSrc(el.lbImg, getSlideUrl(sl));
      el.lbCounter.textContent = `${idx + 1} / ${slides.length}`;
      el.lbTitle.textContent = sl.title;
      el.lbPrev.disabled = idx === 0;
      el.lbNext.disabled = idx === slides.length - 1;
    }

    // Highlight active thumb in filmstrip & mobile grid
    const thumbs = el.filmstrip.querySelectorAll('.thumb');
    thumbs.forEach((btn, i) => {
      const isAct = i === idx;
      btn.classList.toggle('active', isAct);
      if (isAct && scrollThumb) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
    if (el.mobileSlidesGrid) {
      el.mobileSlidesGrid.querySelectorAll('.m-slide-card').forEach((card, i) => {
        card.classList.toggle('active', i === idx);
      });
    }

    preloadNeighborSlides(idx);
  }

  function renderFilmstrip() {
    const slides = currentSession?.slides || [];
    el.filmstrip.innerHTML = slides.map((sl, i) => `
      <button type="button" class="thumb${i === currentSlideIdx ? ' active' : ''}" data-slide-idx="${i}" role="listitem">
        <div class="thumb-img-wrap">
          <img src="${getSlideUrl(sl)}" alt="${escapeHtml(sl.title)}" loading="lazy" decoding="async">
          <span class="thumb-time">${fmtTime(sl.start)}</span>
        </div>
        <div class="thumb-label">${escapeHtml(sl.title)}</div>
      </button>
    `).join('');
    if (el.mobileSlidesGrid) {
      el.mobileSlidesGrid.innerHTML = slides.map((sl, i) => `
        <button type="button" class="m-slide-card${i === currentSlideIdx ? ' active' : ''}" data-slide-idx="${i}">
          <div class="m-slide-thumb">
            <img src="${getSlideUrl(sl)}" alt="${escapeHtml(sl.title)}" loading="lazy" decoding="async">
            <span class="m-slide-idx">${String(i + 1).padStart(2, '0')}</span>
            <span class="thumb-time">${fmtTime(sl.start)}</span>
          </div>
          <div class="m-slide-meta">${escapeHtml(sl.title)}</div>
        </button>
      `).join('');
    }
  }

  function applyImageMode(mode) {
    imageMode = mode === 'deskew' ? 'deskew' : 'raw';
    localStorage.setItem(STORAGE_MODE, imageMode);
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === imageMode);
    });
    updateAllSliders();
    if (currentSession) {
      renderSlide(currentSlideIdx, false);
      // Also update filmstrip & mobile grid thumbnails to reflect current mode
      const thumbs = el.filmstrip.querySelectorAll('.thumb img');
      const mThumbs = el.mobileSlidesGrid ? el.mobileSlidesGrid.querySelectorAll('.m-slide-thumb img') : [];
      currentSession.slides.forEach((sl, i) => {
        const u = getSlideUrl(sl);
        if (thumbs[i]) thumbs[i].src = u;
        if (mThumbs[i]) mThumbs[i].src = u;
      });
    }
  }

  function renderTranscript(query) {
    const segs = currentSession?.transcript || [];
    const slides = currentSession?.slides || [];
    const q = (query || '').trim();
    const qLower = q.toLowerCase();

    // Map each slide start to the nearest transcript segment so we show inline PPT change badges
    const slideBySeg = new Map();
    slides.forEach((sl) => {
      let bestIdx = 0;
      let bestDiff = Infinity;
      segs.forEach((seg, idx) => {
        const diff = Math.abs(seg.start - sl.start);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestIdx = idx;
        }
      });
      if (!slideBySeg.has(bestIdx)) slideBySeg.set(bestIdx, []);
      slideBySeg.get(bestIdx).push(sl);
    });

    let matchCount = 0;
    const html = [];
    const qRegex = q ? new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi') : null;

    segs.forEach((seg, idx) => {
      if (q && !seg.text.toLowerCase().includes(qLower)) return;
      matchCount++;
      const sents = seg.sentences?.length
        ? seg.sentences
        : [{ start: seg.start, end: seg.end, text: seg.text }];

      const sentsHtml = sents.map((st, sIdx) => {
        const key = `${idx}-${sIdx}`;
        let txt = escapeHtml(st.text);
        if (qRegex) txt = txt.replace(qRegex, '<mark>$1</mark>');
        return `<span class="sent${key === currentSentKey ? ' active' : ''}" data-sent-key="${key}" data-start="${st.start}">${txt}</span>`;
      }).join('');

      const linkedSlides = slideBySeg.get(idx) || [];
      const slideBadges = linkedSlides.map(
        (sl) => `<div class="seg-slide-pill">PPT ${String(sl.index).padStart(2, '0')} · ${escapeHtml(sl.title)}</div>`
      ).join('');

      html.push(`
        <div class="seg-item${idx === currentSegIdx ? ' active' : ''}" data-seg-idx="${idx}" data-start="${seg.start}">
          <span class="seg-time" data-start="${seg.start}">${fmtTime(seg.start)}</span>
          <div class="seg-body">${slideBadges}<div class="seg-text">${sentsHtml}</div></div>
        </div>`);
    });

    el.transcriptList.innerHTML = html.length
      ? html.join('')
      : '<p style="padding:28px 16px;text-align:center;color:var(--ink-3);font-size:13.5px;">未找到匹配的逐字稿内容</p>';

    if (q) {
      el.searchCount.textContent = `找到 ${matchCount} 条`;
      el.searchCount.hidden = false;
    } else {
      el.searchCount.hidden = true;
    }
  }

  function formatPointHtml(point) {
    const idx = point.indexOf('：');
    if (idx > 0 && idx <= 24) {
      return `<strong>${escapeHtml(point.slice(0, idx + 1))}</strong>${escapeHtml(point.slice(idx + 1))}`;
    }
    return escapeHtml(point);
  }

  function renderChapters() {
    const chapters = currentSession.chapters || [];
    el.summaryCard.innerHTML = `
      <h3>核心总论（结论先行）</h3>
      <p>${escapeHtml(currentSession.summary || '')}</p>
      <div class="pyramid-map">${chapters.map((ch, i) => `<span>${String(i + 1).padStart(2, '0')} ${escapeHtml(ch.label || ch.title)}</span>`).join('<i aria-hidden="true">→</i>')}</div>
    `;
    el.chaptersList.innerHTML = chapters.map((ch, idx) => {
      const points = ch.points || ch.takeaways || [];
      const thesis = ch.thesis || ch.summary || '';
      const label = ch.label ? `${String(idx + 1).padStart(2, '0')} · ${ch.label}` : `CHAPTER ${String(idx + 1).padStart(2, '0')}`;
      return `
      <button type="button" class="chapter-card${idx === currentChapterIdx ? ' active' : ''}" data-ch-idx="${idx}" data-start="${ch.start}">
        <div class="chapter-head">
          <span class="chapter-idx">${escapeHtml(label)}</span>
          <span class="chapter-time">${fmtTime(ch.start)} — ${fmtTime(ch.end)}</span>
        </div>
        <h4 class="chapter-title">${escapeHtml(ch.title)}</h4>
        ${thesis ? `<p class="chapter-thesis">${escapeHtml(thesis)}</p>` : ''}
        ${points.length ? `<ul class="chapter-takeaways">${points.map((t) => `<li>${formatPointHtml(t)}</li>`).join('')}</ul>` : ''}
      </button>`;
    }).join('');
  }

  function seekTo(seconds) {
    if (!currentSession) return;
    const t = Math.max(0, Math.min(currentSession.duration, seconds));
    el.audio.currentTime = t;
    userScrolledAway = false;
    el.backToLive.hidden = true;
    syncToTime(t, true);
  }

  function syncToTime(t, forceScroll = false) {
    if (!currentSession) return;
    const dur = el.audio.duration || currentSession.duration || 1;
    el.timeCur.textContent = fmtTime(t);
    if (!isScrubbing) {
      el.scrubber.value = t;
      el.scrubberFill.style.width = `${Math.min(100, (t / dur) * 100)}%`;
    }

    // 1. Sync Slide
    const slides = currentSession.slides || [];
    let sIdx = 0;
    for (let i = 0; i < slides.length; i++) {
      if (t >= slides[i].start) sIdx = i;
      else break;
    }
    if (sIdx !== currentSlideIdx) {
      renderSlide(sIdx, true);
    }

    // 2. Sync Chapter
    const chapters = currentSession.chapters || [];
    let cIdx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (t >= chapters[i].start) cIdx = i;
      else break;
    }
    if (cIdx !== currentChapterIdx) {
      currentChapterIdx = cIdx;
      const ch = chapters[cIdx];
      if (ch) el.playerNowChapter.textContent = `${String(cIdx + 1).padStart(2, '0')} · ${ch.title}`;
      el.chaptersList.querySelectorAll('.chapter-card').forEach((card, i) => {
        card.classList.toggle('active', i === cIdx);
      });
    }

    // 3. Sync Transcript Segment + Active Sentence
    const segs = currentSession.transcript || [];
    let segIdx = -1;
    for (let i = 0; i < segs.length; i++) {
      if (t >= segs[i].start) segIdx = i;
      else break;
    }

    let sentKey = '';
    if (segIdx >= 0) {
      const sents = segs[segIdx].sentences || [];
      let sIdx = 0;
      for (let j = 0; j < sents.length; j++) {
        if (t >= sents[j].start) sIdx = j;
        else break;
      }
      sentKey = `${segIdx}-${sIdx}`;
    }

    if (segIdx !== currentSegIdx) {
      const prevSeg = el.transcriptList.querySelector('.seg-item.active');
      if (prevSeg) prevSeg.classList.remove('active');
      currentSegIdx = segIdx;
      const nextSeg = el.transcriptList.querySelector(`.seg-item[data-seg-idx="${segIdx}"]`);
      if (nextSeg) nextSeg.classList.add('active');
    }

    if (sentKey !== currentSentKey || forceScroll) {
      const prevSent = el.transcriptList.querySelector('.sent.active');
      if (prevSent) prevSent.classList.remove('active');
      currentSentKey = sentKey;
      const activeSent = sentKey
        ? el.transcriptList.querySelector(`.sent[data-sent-key="${sentKey}"]`)
        : null;
      if (activeSent) {
        activeSent.classList.add('active');
        if (el.autoFollow.checked && (!userScrolledAway || forceScroll) && !el.panelTranscript.hidden) {
          lastAutoScrollAt = Date.now();
          activeSent.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  }

  function setPlayingUI(playing) {
    el.btnPlay.classList.toggle('is-playing', playing);
    el.btnPlay.setAttribute('aria-label', playing ? '暂停' : '播放');
    if (playing && !syncTimer) {
      syncTimer = setInterval(() => {
        if (!el.audio.paused) syncToTime(el.audio.currentTime, false);
      }, 120);
    } else if (!playing && syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
  }

  function applySpeed(spd) {
    const rate = SPEEDS.includes(spd) ? spd : 1.0;
    el.audio.playbackRate = rate;
    el.btnSpeed.textContent = `${rate.toFixed(rate % 1 === 0 ? 1 : 2).replace(/\.00$/, '.0')}x`;
    localStorage.setItem(STORAGE_SPEED, String(rate));
  }

  function isDrawerOpen() {
    return el.drawer.classList.contains('is-open');
  }

  function setDrawerOpen(open) {
    el.drawer.classList.toggle('is-open', open);
    el.drawer.setAttribute('aria-hidden', String(!open));
    el.sessionsBtn.setAttribute('aria-expanded', String(open));
    if (el.mobileSheetBackdrop) {
      el.mobileSheetBackdrop.classList.toggle('is-open', open);
    }
  }

  function isLightboxOpen() {
    return el.lightbox.classList.contains('is-open');
  }

  function openLightbox() {
    if (!currentSession) return;
    el.lightbox.classList.add('is-open');
    el.lightbox.setAttribute('aria-hidden', 'false');
    renderSlide(currentSlideIdx, false);
    requestAnimationFrame(updateAllSliders);
  }

  function closeLightbox() {
    el.lightbox.classList.remove('is-open');
    el.lightbox.setAttribute('aria-hidden', 'true');
  }

  // ==================== Event Listeners ====================
  el.gateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    tryUnlock(el.gateInput.value, false);
  });

  el.gateEye.addEventListener('click', () => {
    const isPw = el.gateInput.type === 'password';
    el.gateInput.type = isPw ? 'text' : 'password';
    el.gateEye.setAttribute('aria-label', isPw ? '隐藏密码' : '显示密码');
  });

  el.lockBtn.addEventListener('click', () => {
    el.audio.pause();
    setPlayingUI(false);
    localStorage.removeItem(STORAGE_PW);
    sessionCryptoKey = null;
    sessionDataCache.clear();
    manifest = null;
    el.app.hidden = true;
    el.gate.hidden = false;
    el.gateInput.value = '';
    el.gateError.hidden = true;
    el.gateInput.focus();
  });

  el.sessionsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setDrawerOpen(!isDrawerOpen());
  });
  if (el.mobileSessionsBtn) {
    el.mobileSessionsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrawerOpen(!isDrawerOpen());
    });
  }
  if (el.mobileSheetBackdrop) {
    el.mobileSheetBackdrop.addEventListener('click', () => setDrawerOpen(false));
  }
  el.drawerClose.addEventListener('click', () => setDrawerOpen(false));
  document.addEventListener('click', (e) => {
    if (
      isDrawerOpen()
      && !el.drawer.contains(e.target)
      && !el.sessionsBtn.contains(e.target)
      && (!el.mobileSessionsBtn || !el.mobileSessionsBtn.contains(e.target))
    ) {
      setDrawerOpen(false);
    }
  });
  window.addEventListener('resize', updateAllSliders);

  // Mobile swipe gestures on PPT stage & Lightbox (left/right to flip slides)
  function attachHorizontalSwipe(target, onNext, onPrev) {
    if (!target) return;
    let sx = 0, sy = 0;
    target.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    target.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) onNext();
        else onPrev();
      }
    }, { passive: true });
  }
  attachHorizontalSwipe(el.slideCanvas, () => el.slideNext.click(), () => el.slidePrev.click());
  attachHorizontalSwipe(el.lightbox, () => el.lbNext.click(), () => el.lbPrev.click());

  // Mobile swipe-down to dismiss bottom sheet course directory
  let sheetTouchY = 0;
  el.drawer.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1 && el.sessionsList.scrollTop <= 0) {
      sheetTouchY = e.touches[0].clientY;
    } else {
      sheetTouchY = 0;
    }
  }, { passive: true });
  el.drawer.addEventListener('touchend', (e) => {
    if (sheetTouchY && e.changedTouches.length === 1) {
      const dy = e.changedTouches[0].clientY - sheetTouchY;
      if (dy > 70) setDrawerOpen(false);
    }
    sheetTouchY = 0;
  }, { passive: true });

  el.sessionsList.addEventListener('click', (e) => {
    const btn = e.target.closest('.session-item');
    if (!btn || btn.disabled) return;
    const s = manifest.sessions.find((x) => x.id === btn.dataset.sid);
    if (s) {
      loadSession(s);
      setDrawerOpen(false);
    }
  });

  // Image mode switch (both stage & lightbox)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.mode-btn');
    if (btn && btn.dataset.mode) {
      applyImageMode(btn.dataset.mode);
    }
  });

  el.slidePrev.addEventListener('click', () => {
    if (currentSlideIdx > 0) seekTo(currentSession.slides[currentSlideIdx - 1].start, !el.audio.paused);
  });
  el.slideNext.addEventListener('click', () => {
    if (currentSlideIdx < currentSession.slides.length - 1) seekTo(currentSession.slides[currentSlideIdx + 1].start, !el.audio.paused);
  });
  el.slideImg.addEventListener('click', openLightbox);
  el.slideZoom.addEventListener('click', openLightbox);
  el.lbClose.addEventListener('click', closeLightbox);
  el.lightbox.addEventListener('click', (e) => {
    if (e.target === el.lightbox || e.target.classList.contains('lightbox-body')) closeLightbox();
  });
  el.lbPrev.addEventListener('click', () => {
    if (currentSlideIdx > 0) renderSlide(currentSlideIdx - 1, true);
  });
  el.lbNext.addEventListener('click', () => {
    if (currentSlideIdx < currentSession.slides.length - 1) renderSlide(currentSlideIdx + 1, true);
  });

  el.filmstrip.addEventListener('click', (e) => {
    const thumb = e.target.closest('.thumb');
    if (!thumb) return;
    const idx = Number(thumb.dataset.slideIdx);
    const sl = currentSession?.slides?.[idx];
    if (sl) seekTo(sl.start);
  });

  if (el.mobileSlidesGrid) {
    el.mobileSlidesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.m-slide-card');
      if (!card) return;
      const idx = Number(card.dataset.slideIdx);
      const sl = currentSession?.slides?.[idx];
      if (sl) seekTo(sl.start);
    });
  }

  // Tabs (逐字稿 / 章节与要点 / 课件[移动端])
  el.tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      el.tabBtns.forEach((b) => {
        const active = b.dataset.tab === tab;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateAllSliders();
      const panels = {
        transcript: el.panelTranscript,
        chapters: el.panelChapters,
        slides: el.panelSlides,
      };
      Object.entries(panels).forEach(([k, node]) => {
        if (node) node.hidden = k !== tab;
      });
      const targetPanel = panels[tab];
      if (targetPanel) {
        targetPanel.classList.remove('panel-enter');
        void targetPanel.offsetWidth;
        targetPanel.classList.add('panel-enter');
      }
    });
  });

  el.transcriptList.addEventListener('click', (e) => {
    const sent = e.target.closest('.sent');
    if (sent) {
      seekTo(Number(sent.dataset.start), true);
      return;
    }
    const timeEl = e.target.closest('.seg-time');
    if (timeEl) {
      seekTo(Number(timeEl.dataset.start), true);
      return;
    }
    const item = e.target.closest('.seg-item');
    if (item) seekTo(Number(item.dataset.start), true);
  });

  el.transcriptList.addEventListener('scroll', () => {
    if (Date.now() - lastAutoScrollAt < 650) return;
    if (el.autoFollow.checked && !el.audio.paused) {
      userScrolledAway = true;
      el.backToLive.hidden = false;
    }
  }, { passive: true });

  el.backToLive.addEventListener('click', () => {
    userScrolledAway = false;
    el.backToLive.hidden = true;
    syncToTime(el.audio.currentTime, true);
  });

  el.chaptersList.addEventListener('click', (e) => {
    const card = e.target.closest('.chapter-card');
    if (!card) return;
    seekTo(Number(card.dataset.start), true);
  });

  el.searchInput.addEventListener('input', () => {
    renderTranscript(el.searchInput.value);
  });

  // Audio player controls
  el.btnPlay.addEventListener('click', () => {
    if (el.audio.paused) el.audio.play().catch(() => {});
    else el.audio.pause();
  });
  el.btnBack15.addEventListener('click', () => seekTo(el.audio.currentTime - 15, !el.audio.paused));
  el.btnFwd15.addEventListener('click', () => seekTo(el.audio.currentTime + 15, !el.audio.paused));
  el.btnSpeed.addEventListener('click', () => {
    const cur = el.audio.playbackRate;
    const idx = SPEEDS.indexOf(cur);
    applySpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  });

  el.audio.addEventListener('play', () => setPlayingUI(true));
  el.audio.addEventListener('playing', () => setPlayingUI(true));
  el.audio.addEventListener('pause', () => setPlayingUI(false));
  el.audio.addEventListener('ended', () => setPlayingUI(false));
  el.audio.addEventListener('timeupdate', () => {
    const t = el.audio.currentTime;
    syncToTime(t, false);
    if (currentSession && Date.now() - lastSavedPosAt > 3000) {
      lastSavedPosAt = Date.now();
      const map = JSON.parse(localStorage.getItem(STORAGE_POS) || '{}');
      map[currentSession.id] = Math.floor(t);
      localStorage.setItem(STORAGE_POS, JSON.stringify(map));
    }
  });
  el.audio.addEventListener('progress', () => {
    const dur = el.audio.duration || currentSession?.duration || 1;
    if (el.audio.buffered.length > 0) {
      const end = el.audio.buffered.end(el.audio.buffered.length - 1);
      el.scrubberBuffered.style.width = `${Math.min(100, (end / dur) * 100)}%`;
    }
  });

  el.scrubber.addEventListener('input', () => {
    isScrubbing = true;
    const dur = el.audio.duration || currentSession?.duration || 1;
    const v = Number(el.scrubber.value);
    el.scrubberFill.style.width = `${Math.min(100, (v / dur) * 100)}%`;
    el.timeCur.textContent = fmtTime(v);
  });
  el.scrubber.addEventListener('change', () => {
    isScrubbing = false;
    seekTo(Number(el.scrubber.value), !el.audio.paused);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (el.app.hidden) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape') {
      if (isLightboxOpen()) closeLightbox();
      else if (isDrawerOpen()) setDrawerOpen(false);
    } else if (e.key === ' ' && !isLightboxOpen()) {
      e.preventDefault();
      el.btnPlay.click();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isLightboxOpen()) el.lbPrev.click();
      else seekTo(el.audio.currentTime - 10, !el.audio.paused);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isLightboxOpen()) el.lbNext.click();
      else seekTo(el.audio.currentTime + 10, !el.audio.paused);
    } else if (e.key === 'm' || e.key === 'M') {
      applyImageMode(imageMode === 'raw' ? 'deskew' : 'raw');
    }
  });

  // Prefetch 1KB encrypted index immediately while user types password
  prefetchIndex().catch(() => {});

  // Auto-unlock if password already cached locally
  const savedPw = localStorage.getItem(STORAGE_PW);
  if (savedPw) {
    tryUnlock(savedPw, true).then((ok) => {
      if (!ok) {
        localStorage.removeItem(STORAGE_PW);
        el.gate.hidden = false;
      }
    });
  }
})();
