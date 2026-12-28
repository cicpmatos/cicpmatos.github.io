const root = document.querySelector('[data-archive]');
const list = root.querySelector('.reading-list');
const search = root.querySelector('input[type=search]');
const order = root.querySelector('[data-order]');
const section = root.querySelector('[data-section]');
const genres = [...root.querySelectorAll('[data-genre]')];
const footer = root.querySelector('.reading-footer');
const previous = root.querySelector('[data-prev]');
const next = root.querySelector('[data-next]');
const pageSize = 5;
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

const posts = [...list.children].map(node => {
  const { sectionName, kind, summary, words } = node.dataset;
  const title = node.querySelector('h3').textContent;
  const date = node.querySelector('time')?.dateTime || '';
  const text = normalize([title, sectionName, kind, summary, date, words].join(' '));
  return { node, title, date, sectionName, kind, text, hasCover: !!node.querySelector('img') };
});
const sections = [...new Set(posts.map(post => post.sectionName))];
for (const name of sections) section.add(new Option(name, name));
section.hidden = sections.length < 2;

const params = new URLSearchParams(location.search);
search.value = params.get('busca') || '';
order.value = params.get('ordem') || 'recentes';
if (!order.value) order.value = 'recentes';
const initial = params.get('assunto') || (location.hash === '#teologia' ? 'Teologia' : '');
section.value = !section.hidden && sections.includes(initial) ? initial : '';
let genre = genres.find(b => b.dataset.genre === params.get('tipo'))?.dataset.genre || '';
let page = parseInt(params.get('pagina'), 10) || 1;

function saveState() {
  const url = new URL(location.href);
  const filters = { busca: search.value.trim(), tipo: genre, assunto: section.value,
    ordem: order.value === 'recentes' ? '' : order.value, pagina: page > 1 ? page : '' };
  for (const [key, value] of Object.entries(filters)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.hash === '#teologia' && !section.hidden && section.value !== 'Teologia') url.hash = '';
  history.replaceState(history.state, '', url);
}

function show(requestedPage, updateUrl = true) {
  const terms = normalize(search.value).match(/[\p{L}\p{N}]+/gu) || [];
  const matches = posts.filter(post => (!section.value || section.value === post.sectionName)
    && terms.every(term => post.text.includes(term)));
  for (const button of genres) {
    const type = button.dataset.genre;
    const count = type ? matches.filter(post => post.kind === type).length : matches.length;
    button.querySelector('span').textContent = count;
    button.setAttribute('aria-pressed', type === genre);
  }
  const results = matches.filter(post => !genre || post.kind === genre);
  results.sort((a, b) => {
    if (order.value !== 'titulo' && a.date !== b.date) {
      if (!a.date || !b.date) return a.date ? -1 : 1;
      return order.value === 'antigos' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    }
    if (order.value !== 'titulo' && a.hasCover !== b.hasCover) return a.hasCover ? -1 : 1;
    return collator.compare(a.title, b.title);
  });
  const count = results.length;
  const pages = Math.max(1, Math.ceil(count / pageSize));
  page = Math.max(1, Math.min(pages, requestedPage));
  const start = (page - 1) * pageSize;
  for (const { node } of posts) node.hidden = true;
  for (const { node } of results.slice(start, start + pageSize)) {
    node.hidden = false;
    list.append(node);
  }
  root.querySelector('.reading-empty').hidden = !!count;
  footer.querySelector('nav').hidden = pages === 1;
  previous.disabled = page === 1;
  next.disabled = page === pages;
  footer.querySelector('[role=status]').textContent = pages > 1
    ? 'Página ' + page + ' de ' + pages + ' · ' + count + ' textos'
    : count === 1 ? '1 texto' : count + ' textos';
  if (updateUrl) saveState();
}

function changePage(delta) {
  show(page + delta);
  list.querySelector('li:not([hidden]) a')?.focus({ preventScroll: true });
  root.scrollIntoView({ block: 'start' });
}
previous.addEventListener('click', () => changePage(-1));
next.addEventListener('click', () => changePage(1));
for (const button of genres) {
  button.addEventListener('click', () => {
    genre = button.dataset.genre;
    show(1);
  });
}
search.addEventListener('input', () => show(1));
order.addEventListener('change', () => show(1));
section.addEventListener('change', () => show(1));
root.querySelector('[data-clear]').addEventListener('click', () => {
  search.value = section.value = genre = '';
  show(1);
  search.focus();
});
show(page, false);
root.querySelector('[data-tools]').hidden = footer.hidden = false;
