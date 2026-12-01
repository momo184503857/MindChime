const newsCategories = new Map([
  ['models', '新模型'],
  ['products', '产品与工具'],
  ['coding-agents', 'AI 编程 Agent'],
  ['subscriptions', '订阅会员'],
  ['openbot', 'OpenBot 更新'],
  ['industry', '行业与资本'],
  ['chips', '算力与芯片'],
  ['research', '研究与安全'],
]);

const newsNav = document.querySelector('.news-categories');
const newsFeed = document.querySelector('.news-feed');
const newsStatus = document.querySelector('.news-status');
const newsSearch = document.querySelector('.news-search');
const newsQuery = document.querySelector('#news-query');
const clearQuery = document.querySelector('.news-search-clear');
const timeline = document.querySelector('.news-timeline');
const dateList = document.querySelector('.news-date-list');
const datePicker = document.querySelector('#news-date');

function createExternalIcon() {
  const span = document.createElement('span');
  span.className = 'news-card-ext';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M7 7h10v10" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return span;
}

function newsCard({ title, summary, url, date, category }) {
  const source = new URL(url);
  if (!['https:', 'http:'].includes(source.protocol)) throw new Error('无效的原文链接');

  const article = document.createElement('article');
  article.className = 'news-card';

  const metadata = document.createElement('div');
  metadata.className = 'news-card-meta';
  const categoryLabel = document.createElement('span');
  categoryLabel.className = 'news-card-cat';
  categoryLabel.textContent = newsCategories.get(category);
  const host = document.createElement('span');
  host.className = 'news-card-host';
  host.textContent = source.hostname.replace(/^www\./, '');
  const eventDate = document.createElement('time');
  eventDate.dateTime = date;
  eventDate.textContent = date;
  metadata.append(categoryLabel, host, eventDate);

  const heading = document.createElement('h3');
  const link = document.createElement('a');
  link.href = source.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append(document.createTextNode(title), createExternalIcon());
  heading.append(link);

  const excerpt = document.createElement('p');
  excerpt.textContent = summary;

  article.append(metadata, heading, excerpt);
  return article;
}

function renderNews(items) {
  const sections = document.createDocumentFragment();
  const grouped = new Map();
  for (const item of items) {
    if (!grouped.has(item.date)) grouped.set(item.date, []);
    grouped.get(item.date).push(item);
  }
  for (const [day, list] of grouped) {
    const section = document.createElement('section');
    const header = document.createElement('div');
    header.className = 'news-day-header';
    const heading = document.createElement('h2');
    heading.id = `news-day-${day}`;
    heading.textContent = day;
    const count = document.createElement('span');
    count.className = 'news-day-count';
    count.textContent = `${list.length} 条`;
    header.append(heading, count);
    section.setAttribute('aria-labelledby', heading.id);
    section.append(header);
    for (const item of list) section.append(newsCard(item));
    sections.append(section);
  }
  newsFeed.replaceChildren(sections);
}

function renderEmptyCard(title, detail) {
  const box = document.createElement('div');
  box.className = 'news-empty-note';
  const heading = document.createElement('h2');
  heading.textContent = title;
  const text = document.createElement('p');
  text.textContent = detail;
  box.append(heading, text);
  newsFeed.replaceChildren(box);
}

function addCategoryLinks(items) {
  const counts = new Map();
  for (const item of items) counts.set(item.category, (counts.get(item.category) || 0) + 1);
  const links = new Map();
  const categories = [['all', '全部分类'], ...newsCategories];
  for (const [key, label] of categories) {
    if (key !== 'all' && !counts.has(key)) continue;
    const link = document.createElement('a');
    link.href = `#${key}`;
    const count = document.createElement('span');
    count.className = 'news-cat-count';
    count.textContent = String(key === 'all' ? items.length : counts.get(key));
    link.append(document.createTextNode(label), count);
    links.set(key, link);
    newsNav.append(link);
  }
  newsNav.hidden = false;
  return links;
}

function addTimelineDates(items, selectDate) {
  const counts = new Map();
  for (const item of items) counts.set(item.date, (counts.get(item.date) || 0) + 1);
  const buttons = new Map();

  function addDate(date, label, count) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(!date));
    if (date) button.setAttribute('aria-label', date);
    const labelSpan = document.createElement('span');
    labelSpan.textContent = label;
    const countSpan = document.createElement('span');
    countSpan.className = 'news-cat-count';
    countSpan.textContent = String(count);
    button.append(labelSpan, countSpan);
    button.addEventListener('click', () => selectDate(date));
    buttons.set(date, button);
    datePicker.add(new Option(date ? `${date} (${count})` : `${label} (${count})`, date));
    dateList.append(button);
  }

  addDate('', '全部日期', items.length);
  let previousYear;
  for (const [date, count] of counts) {
    const year = date.slice(0, 4);
    if (year !== previousYear) {
      const heading = document.createElement('h3');
      heading.className = 'year-heading';
      heading.textContent = year;
      dateList.append(heading);
      previousYear = year;
    }
    addDate(date, date.slice(5).replace('-', '.'), count);
  }
  return buttons;
}

const normalizeSearch = text => text.normalize('NFKC').toLowerCase();

function enableNewsFilters(items) {
  let selectedDate = '';
  let selectedCategory = 'all';
  const searchable = items.map(item => ({
    item,
    text: normalizeSearch(`${item.title}\n${item.summary}`),
  }));
  const dateButtons = addTimelineDates(items, selectDate);
  const categoryLinks = addCategoryLinks(items);

  function updateResults() {
    const terms = normalizeSearch(newsQuery.value).trim().split(/\s+/).filter(Boolean);
    const matches = searchable.filter(({ item, text }) =>
      (!selectedDate || item.date === selectedDate) &&
      (selectedCategory === 'all' || item.category === selectedCategory) &&
      terms.every(term => text.includes(term)));
    if (matches.length) {
      renderNews(matches.map(({ item }) => item));
    } else {
      renderEmptyCard('没有匹配的资讯', '试试更换搜索关键词，或切回「全部分类」与「全部日期」。');
    }
    clearQuery.hidden = !newsQuery.value;
    if (terms.length || selectedDate || selectedCategory !== 'all') {
      newsStatus.textContent = matches.length ? `找到 ${matches.length} 条相关资讯。` : '';
    } else {
      newsStatus.textContent = `共收录 ${items.length} 条 AI 资讯`;
    }
  }

  function selectDate(date) {
    dateButtons.get(selectedDate).setAttribute('aria-pressed', 'false');
    selectedDate = date;
    dateButtons.get(date).setAttribute('aria-pressed', 'true');
    datePicker.value = date;
    updateResults();
  }

  function readCategory() {
    const category = location.hash.slice(1) || 'all';
    selectedCategory = categoryLinks.has(category) ? category : 'all';
    for (const [key, link] of categoryLinks) {
      if (key === selectedCategory) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    updateResults();
  }

  newsQuery.addEventListener('input', updateResults);
  newsSearch.addEventListener('submit', event => event.preventDefault());
  clearQuery.addEventListener('click', () => {
    newsQuery.value = '';
    newsQuery.focus();
    updateResults();
  });
  datePicker.addEventListener('change', () => selectDate(datePicker.value));
  window.addEventListener('hashchange', readCategory);
  readCategory();
  newsSearch.hidden = false;
  timeline.hidden = false;
}

async function loadNews() {
  newsStatus.textContent = '正在加载资讯…';
  try {
    const response = await fetch('/news/collected.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`资讯请求失败 (${response.status})`);
    const items = (await response.json())
      .filter(item => newsCategories.has(item.category))
      .sort((first, second) => second.date.localeCompare(first.date));
    if (!items.length) {
      newsStatus.textContent = '';
      renderEmptyCard('暂无已发布的资讯', '本地预览默认不内置线上采集数据；线上部署后会自动连接共享资讯源并实时更新。');
      return;
    }
    enableNewsFilters(items);
  } catch {
    newsStatus.textContent = '';
    renderEmptyCard('资讯暂时加载失败', '请检查网络连接或稍后刷新页面重试。');
  }
}

loadNews();
