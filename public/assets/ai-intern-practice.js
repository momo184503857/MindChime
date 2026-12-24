// Interactive universal template generators & simulators for 《养一个 AI 实习生》

const templates = {
  'intern-profile': d => `# AGENTS.md（我的 AI 实习生总规矩）

1. 岗位与风格：协助「${d.role}」处理日常工作；汇报习惯：${d.style}。
2. 常见资料：${d.inputs}。
3. 目录分工（1+4 标准目录）：
   - 01_原始资料/：只读，严禁覆盖或修改原件
   - 02_方法与SOP/：做具体任务前按需查阅
   - 03_成品输出/：所有新成品按版本号（_v1/_v2）存这里
   - 04_交接记录/：换新窗口时只读最新 1 份
4. 两条红线：
   - 缺字段或拿不准的信息，一律标「待确认」，禁止自行编造。
   - 生成正式成品前，先汇报读到了哪些文件、多少条记录和异常项，等我确认再动手。`,

  'first-task': d => `请你作为我的 AI 实习生，完成以下任务：

【目标与规则（核心输出）】${d.goal}
【资料（输入）】请读取当前工作区里的：${d.files}
【交付格式】在「03_成品输出/」目录生成：${d.output}
【禁止事项】
1. 严禁修改、覆盖或删除「01_原始资料/」里的任何原件。
2. 严禁静默删除任何数据行，严禁编造缺失数字（缺项一律标「待确认」）。
3. 生成正式成品前，先汇报读到了哪些文件、各有多少条记录，未经确认禁止覆盖旧版。`,

  'tool-task': d => `请帮我执行一次「只读采集 + 整理草稿」任务：

【目标工具】${d.tool}
【查询范围】${d.scope}
【整理要求】${d.rule}
【安全红线】
1. 只做查询、导出和整理，不修改正式数据、不直接群发或发布。
2. 翻页读取时必须报出「共几页、实际读了几页、总条数」。
3. 登录过期、页面结构变化或权限不足时立刻停止，告诉我卡在哪一步。`,

  'sop-card': d => `# 岗位 SOP：${d.topic}

- 适用范围：${d.scope}
- 维护人 / 更新日期：${d.owner}
- 核心规则：
  1. ${d.rule1}
  2. ${d.rule2}
- 禁止事项（红线）：${d.redline}
- 遇到冲突或未覆盖的情况：不要自行猜测，标为「待主管确认」并附上原文出处。`,

  'skill-card': d => `---
name: ${d.slug}
description: ${d.desc}
---

# ${d.title}

1. 接收参数：${d.params}
2. 读取前置资料与对应 SOP，检查文件/页面是否完整；若登录失效或漏页立刻停止并报错。
3. 核心执行步骤：
   - ${d.steps}
4. 交付与验收：
   - 输出到「产出/{数据周期}/」，保留原件不覆盖。
   - 汇报各阶段条数、异常/待确认项与最终文件路径，交主管复核。
5. 操作边界：仅限查询、整理、写新文件与存草稿；涉及正式发布、删除或审批必须先停下来问我。`,

  'autopilot-plan': d => `# 本部门 AI 实习生例行值班卡

- 例行任务名称：${d.task}
- 值班频率与时间：${d.schedule}（统计区间：${d.range}）
- 数据来源：${d.source}
- 调用 SOP 与 Skill：${d.skill}
- 归档路径：产出/${d.task}/{数据周期}/
- 异常处置：
  - 整平台/后台登录失效或漏页 → 立即停止出正式稿并通知「${d.owner}」
  - 仅个别条目缺字段 → 输出「待补齐草稿」并高亮缺项
- 复核交接人：${d.owner}`,

  'prompt-four': d => `【任务目标】${d.goal}
【参考材料】${d.material}
【限制与红线】${d.limit}
【输出要求】${d.output}

如果以上信息还有不清楚的地方，先不要出完整稿，请先问我 3 个最影响结果的问题。`,

  'webpage-brief': d => `请根据工作区里的数据，为我生成一个单页交互式 HTML 汇报网页（单个 index.html 文件，无需后端，双击即可打开）：

- 页面主题：${d.title}
- 给谁看：${d.audience}
- 核心模块：${d.sections}
- 视觉要求：清爽白底现代商务风，重点数字大字突出，支持按关键词或分类筛选，手机和电脑都能清晰阅读。
- 数据要求：所有数字必须严格来自原始文件，禁止编造；页面底部注明数据周期与来源。`,
};

for (const form of document.querySelectorAll('[data-intern-template]')) {
  const key = form.dataset.internTemplate;
  const output = form.parentElement.querySelector('[data-template-output]');
  const status = form.parentElement.querySelector('[data-template-status]');
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = Object.fromEntries(
      [...new FormData(form).entries()].map(([k, v]) => [k, String(v).trim()]),
    );
    const builder = templates[key];
    if (!builder || !output) return;
    output.querySelector('code').textContent = builder(data);
    output.hidden = false;
    if (status) status.textContent = '已生成专属指令，点击右上角「复制」即可直接发给 WorkBuddy。';
  });
}

// Interactive permission quiz (Week 2)
for (const quiz of document.querySelectorAll('[data-permission-quiz]')) {
  quiz.hidden = false;
  const feedback = quiz.querySelector('[data-quiz-feedback]');
  quiz.addEventListener('change', event => {
    const val = event.target.value;
    const messages = {
      green: '✅ 正确！「只读查数 + 写本地新表 + 存草稿」属于绿区，可放手让实习生自动跑，完成后你抽查核对即可。',
      yellow: '⚠️ 注意！直接修改共享文档或群发邮件属于黄区，必须让实习生先停下来给你看草稿，确认后再发。',
      red: '🛑 红线禁区！删除正式数据、审批付款、直接上架属于红区，永远不能授权 AI 自动执行。',
    };
    if (feedback && messages[val]) feedback.textContent = messages[val];
  });
}

// Interactive exception simulator (Week 4)
const exceptionCases = {
  normal: {
    status: '✅ 正常运行完成：已生成本周正式草稿并通知主管复核。',
    steps: [
      '09:00 触发值班，锁定数据周期：上周一至周日。',
      '抖动巴 3 页全部读完，总数与页面一致；腾讯文档读取成功。',
      '按岗位 SOP 与 Skill 完成清洗核对，0 异常。',
      '写入「产出/2026-11-23/周报草稿.xlsx」，向主管发送复核提醒。',
    ],
  },
  login: {
    status: '🛑 已熔断停止：抖动巴登录失效，未生成正式结果，已报警。',
    steps: [
      '09:00 触发值班，尝试访问抖动巴目标页面。',
      '检测到登录态过期，跳转到登录页。',
      '触发熔断规则：立即停止后续汇总，不产出残缺成品。',
      '发送故障通知给主管：请重新登录后按原数据周期补跑。',
    ],
  },
  missingPage: {
    status: '🛑 已熔断停止：检测到漏读第 2 页，防止榜单/合计失真。',
    steps: [
      '09:00 触发值班，页面显示共 3 页、148 条记录。',
      '实际仅读取 2 页、96 条，数量核对不通过。',
      '触发熔断规则：停止出正式报告，记录缺页位置并报警。',
      '待网络恢复后补齐全部 3 页重新计算。',
    ],
  },
  partialField: {
    status: '⚠️ 输出待补齐草稿：2 条记录缺非核心字段，已高亮标出。',
    steps: [
      '09:00 触发值班，全部来源页面读取完整。',
      '按 SOP 核对时发现 2 条记录缺少备注/补充字段。',
      '保留全部记录，将缺失项明确标为「待补齐」，禁止编造。',
      '归档为「待补齐草稿」，提醒主管优先看这 2 条。',
    ],
  },
  uiChanged: {
    status: '🛑 已暂停定时值班：检测到后台页面改版或规则变化。',
    steps: [
      '09:00 触发值班，抖动巴原导出按钮位置/列名已变更。',
      '触发熔断规则：暂停自动排班，避免后续每周反复报错。',
      '通知 Skill 维护人更新步骤并手动跑通 1 次，再恢复定时。',
    ],
  },
};

for (const sim of document.querySelectorAll('[data-intern-simulator]')) {
  sim.hidden = false;
  const select = sim.querySelector('[data-sim-scenario]');
  const runBtn = sim.querySelector('[data-sim-run]');
  const resetBtn = sim.querySelector('[data-sim-reset]');
  const status = sim.querySelector('[data-sim-status]');
  const log = sim.querySelector('[data-sim-log]');

  runBtn.addEventListener('click', () => {
    const item = exceptionCases[select.value];
    if (!item) return;
    status.textContent = item.status;
    log.innerHTML = item.steps.map(line => `<li>${line}</li>`).join('');
  });
  resetBtn.addEventListener('click', () => {
    status.textContent = '';
    log.innerHTML = '';
  });
}

// 4. Right panel Tabs: 发言稿 / 录音稿 / 总结 / 资料区 / 问题 (shared guard with lesson-tabs-qa.js)
for (const tabRoot of document.querySelectorAll('[data-lesson-tabs]')) {
  if (tabRoot.dataset.tabsBound === '1') continue;
  tabRoot.dataset.tabsBound = '1';
  const buttons = [...tabRoot.querySelectorAll('[data-tab-target]')];
  const panels = [...tabRoot.querySelectorAll('[data-tab-panel]')];

  function activateTab(name) {
    buttons.forEach(btn => {
      const active = btn.dataset.tabTarget === name;
      btn.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.tabPanel !== name;
    });
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tabTarget));
  });

  // If user clicks left sidebar anchor link, make sure the tab containing that section is active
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

// 5. Middle panel 16:9 PPT click-to-fullscreen lightbox (16:9 landscape)
const pptSlides = [...document.querySelectorAll('[data-ppt-slide]')];
if (pptSlides.length) {
  const lightbox = document.createElement('div');
  lightbox.className = 'ppt-lightbox';
  lightbox.hidden = true;
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', '全屏 16:9 PPT 演示');
  lightbox.innerHTML = `
    <div class="ppt-lightbox-stage" data-lb-stage></div>
    <div class="ppt-lightbox-bar">
      <button type="button" data-lb-prev>上一页 (←)</button>
      <span class="ppt-lightbox-counter" data-lb-counter>01 / ${String(pptSlides.length).padStart(2, '0')}</span>
      <button type="button" data-lb-next>下一页 (→)</button>
      <button type="button" data-lb-fs>浏览器全屏 (F)</button>
      <button type="button" data-lb-close>退出 (Esc)</button>
    </div>
  `;
  document.body.append(lightbox);

  const stage = lightbox.querySelector('[data-lb-stage]');
  const prevBtn = lightbox.querySelector('[data-lb-prev]');
  const nextBtn = lightbox.querySelector('[data-lb-next]');
  const counter = lightbox.querySelector('[data-lb-counter]');
  const fsBtn = lightbox.querySelector('[data-lb-fs]');
  const closeBtn = lightbox.querySelector('[data-lb-close]');
  let current = 0;

  function applyLightboxReveal(step) {
    const host = stage.querySelector('[data-reveal-total]');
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
    prevBtn.disabled = current === 0 && clamped === 1;
    nextBtn.disabled = current === pptSlides.length - 1 && clamped === total;
  }

  function renderLightbox(index, revealAtEnd = false) {
    current = Math.max(0, Math.min(pptSlides.length - 1, index));
    stage.innerHTML = '';
    const clone = pptSlides[current].cloneNode(true);
    clone.removeAttribute('role');
    clone.removeAttribute('tabindex');
    stage.append(clone);
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(pptSlides.length).padStart(2, '0')}`;
    const host = stage.querySelector('[data-reveal-total]');
    if (host) {
      const total = Number(host.dataset.revealTotal || 1);
      applyLightboxReveal(revealAtEnd ? total : 1);
    } else {
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === pptSlides.length - 1;
    }
  }

  function stepLightboxForward() {
    const host = stage.querySelector('[data-reveal-total]');
    if (host) {
      const cur = Number(host.dataset.revealCurrent || 1);
      const total = Number(host.dataset.revealTotal || 1);
      if (cur < total) {
        applyLightboxReveal(cur + 1);
        return;
      }
    }
    renderLightbox(current + 1, false);
  }

  function stepLightboxBackward() {
    const host = stage.querySelector('[data-reveal-total]');
    if (host) {
      const cur = Number(host.dataset.revealCurrent || 1);
      if (cur > 1) {
        applyLightboxReveal(cur - 1);
        return;
      }
    }
    renderLightbox(current - 1, true);
  }

  function openLightbox(index) {
    renderLightbox(index, false);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!document.fullscreenElement && lightbox.requestFullscreen) {
      lightbox.requestFullscreen().catch(() => {});
    }
  }

  function closeLightbox() {
    if (document.fullscreenElement === lightbox && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    lightbox.hidden = true;
    document.body.style.overflow = '';
    pptSlides[current]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      lightbox.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  pptSlides.forEach((el, idx) => {
    el.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      openLightbox(idx);
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  prevBtn.addEventListener('click', stepLightboxBackward);
  nextBtn.addEventListener('click', stepLightboxForward);
  fsBtn.addEventListener('click', toggleFullscreen);
  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      stepLightboxForward();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      stepLightboxBackward();
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    }
  });
}
