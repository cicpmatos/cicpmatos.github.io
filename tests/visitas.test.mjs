import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../script.js', import.meta.url), 'utf8');
const origin = 'https://caiomatos.com.br';

function fixture() {
  let now = Date.now();
  const records = new Map();
  const requests = [];
  const storage = {
    getItem: key => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
    removeItem: key => records.delete(key)
  };
  let total = 0;
  const pages = new Map();
  const site = { requests, records, pages, tick: ms => { now += ms; }, fails: false };
  site.open = ({ hidden = false, disabled = false, path = '/', host = origin } = {}) => {
    const listeners = {};
    const window = {
      addEventListener: (name, callback) => { listeners[name] = callback; },
      localStorage: disabled ? undefined : storage,
    };
    window.top = window;
    const footer = { querySelector: () => null, append: (...nodes) => { footer.counter = nodes.at(-1); } };
    const document = {
      visibilityState: hidden ? 'hidden' : 'visible',
      addEventListener: window.addEventListener,
      getElementById: () => null,
      querySelector: name => name.includes('footer') ? footer : null,
      createElement: () => ({
        append(...items) { this.textContent = items.map(item => item.textContent ?? item).join(''); },
        replaceChildren(...items) { this.append(...items); }
      })
    };
    const fetch = async (url, options) => {
      requests.push({ url, ...options });
      if (site.fails) throw new Error('offline');
      const query = new URL(url).searchParams;
      const page = query.get('pagina');
      if (options.method === 'POST') {
        if (query.get('sessao') === '1') total++;
        pages.set(page, (pages.get(page) || 0) + 1);
      }
      const result = { total, pagina: pages.get(page) || 0 };
      return { ok: true, json: async () => result };
    };
    vm.runInNewContext(source, { document, window, location: new URL(path, host),
      navigator: {}, Date: { now: () => now }, fetch, AbortController, setTimeout, clearTimeout });
    return { footer, listeners, document };
  };
  return site;
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('uma sessão entre páginas e abas, renovada por atividade e expirada após 30 minutos', async () => {
  const site = fixture();
  const a = site.open();
  const b = site.open({path:'/artigos/exemplo.html'});
  await settle();
  assert.equal(a.footer.counter.textContent, '1 visita no site · 1 nesta página');
  assert.equal(b.footer.counter.textContent, '1 visita no site · 1 nesta página');
  site.tick(25 * 60000);
  b.listeners.scroll();
  site.tick(10 * 60000);
  site.open();
  site.tick(30 * 60000);
  const c = site.open();
  await settle();
  assert.equal(c.footer.counter.textContent, '2 visitas no site · 2 nesta página');
  assert.deepEqual(site.requests.map(r=>r.method), ['POST','POST','GET','POST']);
  assert.ok(site.requests.every(r => !r.body && r.credentials === 'omit' && r.referrerPolicy === 'no-referrer'));
});

test('não conta painel, prévias ou abas invisíveis e só lê se o armazenamento está bloqueado', async () => {
  const site = fixture();
  site.open({path:'/admin/'});
  site.open({host:'http://localhost:8080'});
  const tab = site.open({hidden:true});
  assert.equal(site.requests.length, 0);
  tab.document.visibilityState = 'visible';
  tab.listeners.visibilitychange();
  site.open({disabled:true});
  await settle();
  assert.deepEqual(site.requests.map(r=>r.method), ['POST','GET']);
});

test('falha não exibe número inventado e permite retomar a contagem', async () => {
  const site = fixture();
  site.fails = true;
  const first = site.open();
  await settle();
  assert.equal(first.footer.counter.hidden,true);
  site.fails = false;
  const second = site.open();
  await settle();
  assert.equal(second.footer.counter.textContent, '1 visita no site · 1 nesta página');
});

test('outra página tem seu próprio total sem somar outra sessão no site', async () => {
  const site = fixture();
  site.open();
  site.open({path:'/artigos/um-texto.html'});
  site.open({path:'/artigos/um-texto.html'});
  site.tick(31 * 60000);
  const home = site.open({path:'/index.html'});
  const other = site.open({path:'/cases/exemplo.html'});
  const again = site.open({path:'/cases/exemplo'});
  await settle();
  assert.equal(home.footer.counter.textContent, '2 visitas no site · 2 nesta página');
  assert.equal(other.footer.counter.textContent, '2 visitas no site · 1 nesta página');
  assert.equal(again.footer.counter.textContent, other.footer.counter.textContent);
  assert.equal(site.pages.get('/artigos/um-texto.html'), 1);
  assert.deepEqual(site.requests.map(r=>r.method), ['POST','POST','GET','POST','POST','GET']);
});

test('a busca, os filtros e as âncoras não saem do navegador nem alteram o contador', async () => {
  const site = fixture();
  for (const path of ['/alem-dos-dados/?busca=privado', '/alem-dos-dados/index.html#abc', '/alem-dos-dados?tipo=Poema']) {
    site.open({path});
  }
  await settle();
  assert.equal(site.pages.size, 1);
  assert.equal(site.pages.get('/alem-dos-dados/'), 1);
  assert.ok(site.requests.every(r => !/busca|privado|abc|tipo|Poema/.test(r.url)));
  assert.deepEqual(site.requests.map(r=>r.method), ['POST','GET','GET']);
});

test('uma sessão iniciada na versão anterior mantém o total e registra a página', async () => {
  const site = fixture();
  site.records.set('cm:visitas:atividade', String(Date.now() - 60000));
  site.open();
  await settle();
  assert.equal(site.pages.get('/'), 1);
  assert.equal(new URL(site.requests[0].url).searchParams.has('sessao'), false);
});

test('falha em outra página permite tentar novamente sem duplicar o total geral', async () => {
  const site = fixture();
  site.open();
  await settle();
  site.fails = true;
  site.open({path:'/videos/'});
  await settle();
  site.fails = false;
  const retry = site.open({path:'/videos/'});
  site.open();
  await settle();
  assert.equal(retry.footer.counter.textContent, '1 visita no site · 1 nesta página');
  assert.equal(site.pages.get('/'), 1);
});
