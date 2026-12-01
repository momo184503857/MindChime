const platforms = {
  天猫: [
    { code: 'X101', amount: 4800 }, { code: 'A210', amount: 3900 },
    { code: 'S330', amount: 3200 }, { code: 'M450', amount: 2600 },
  ],
  唯品会: [
    { code: 'V610', amount: 5100 }, { code: 'X101', amount: 4600 },
    { code: 'T840', amount: 2200 }, { code: 'C730', amount: 3500 },
  ],
};
const alreadyListed = { a: ['A210', 'V610'], b: ['X101', 'C730'] };
const observations = {
  X101: [45, '9%', 100], A210: [18, '14%', 50], S330: [0, '5%', 60],
  V610: [27, '12%', 75], C730: [null, null, null],
};

function downloadText(text, mime, filename) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const skill = document.querySelector('[data-skill-practice]');
if (skill) {
  const operator = skill.querySelector('[data-operator]');
  const download = skill.querySelector('[data-download-candidates]');
  const table = skill.querySelector('[data-candidates]');
  const status = skill.querySelector('[data-skill-status]');
  let result = [];

  skill.querySelector('[data-run-skill]').addEventListener('click', () => {
    const excluded = new Set(alreadyListed[operator.value]);
    const sources = new Map();
    for (const [platform, products] of Object.entries(platforms)) {
      const ranked = [...products].sort((a, b) => b.amount - a.amount).slice(0, 3);
      for (const { code } of ranked) {
        if (excluded.has(code)) continue;
        const origins = sources.get(code) || [];
        origins.push(platform);
        sources.set(code, origins);
      }
    }
    result = [...sources].map(([code, origins]) => [
      code, origins.join('、'), ...observations[code].map(value => value ?? '待补齐'),
    ]);
    table.querySelector('tbody').replaceChildren(...result.map(row => {
      const tr = document.createElement('tr');
      for (const [index, value] of row.entries()) {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = value;
        tr.append(cell);
      }
      return tr;
    }));
    table.hidden = false;
    download.disabled = false;
    status.textContent = `${operator.selectedOptions[0].textContent}得到 ${result.length} 款候选。`;
  });
  operator.addEventListener('change', () => {
    table.hidden = true;
    download.disabled = true;
    status.textContent = '运营已切换，请重新运行。';
  });
  download.addEventListener('click', () => {
    const rows = [['款号', '来源平台', '库存', '综合退货率', '样本数'], ...result];
    const csv = '\ufeff' + rows.map(row => row.join(',')).join('\r\n') + '\r\n';
    downloadText(csv, 'text/csv;charset=utf-8', `2026-07-20-运营${operator.value.toUpperCase()}-候选清单.csv`);
  });
  skill.querySelector('[data-download-example]').addEventListener('click', () => {
    const input = { period: ['2026-07-20', '2026-07-26'], topN: 3, platforms, alreadyListed, observations };
    downloadText(JSON.stringify(input, null, 2) + '\n', 'application/json', 'selection-practice-input.json');
  });
  skill.querySelector('[data-download-skill]').addEventListener('click', () => {
    const text = document.querySelector('[data-skill-template] code').textContent;
    downloadText(text + '\n', 'text/markdown;charset=utf-8', 'SKILL.md');
  });
  skill.hidden = false;
}

const schedule = document.querySelector('[data-schedule-practice]');
if (schedule) {
  const scenario = schedule.querySelector('[data-schedule-scenario]');
  const status = schedule.querySelector('[data-schedule-status]');
  const log = schedule.querySelector('[data-schedule-log]');
  const recorded = new Set();
  const outcomes = {
    complete: ['待复核', '选品/2026-07-20/A/候选清单.csv', '模拟提醒运营负责人检查结果。'],
    expired: ['停止', '无正式结果', '模拟提醒负责人恢复唯品会登录，然后按原周期补跑。'],
    'missing-page': ['停止', '无正式结果', '模拟提醒负责人补齐唯品会缺失页，再重新计算原周期榜单。'],
    partial: ['待补齐草稿', '选品/2026-07-20/A/候选清单-待补齐.csv', '模拟提醒负责人复核，C730 的库存和退货率待补齐。'],
    'rules-changed': ['暂停自动运行', '无正式结果', '模拟提醒维护人更新 Skill，手动验证通过后再恢复定时运行。'],
  };
  schedule.querySelector('[data-run-schedule]').addEventListener('click', () => {
    if (recorded.has(scenario.value)) {
      status.textContent = '本周期已记录这个结果，未另存文件或重复提醒。';
      return;
    }
    recorded.add(scenario.value);
    const [state, output, notice] = outcomes[scenario.value];
    const item = document.createElement('li');
    item.textContent = `7 月 20 日至 26 日 · 运营 A · ${state} · ${output}。 ${notice}`;
    log.append(item);
    status.textContent = state + '。' + notice;
  });
  schedule.querySelector('[data-reset-schedule]').addEventListener('click', () => {
    recorded.clear();
    log.replaceChildren();
    status.textContent = '演练记录已清空，可以重试。';
  });
  schedule.hidden = false;
}
