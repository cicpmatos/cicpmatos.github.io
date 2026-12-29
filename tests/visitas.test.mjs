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
  const site = { requests, tick: ms => { now += ms; }, fails: false };
  site.open = ({ hidden = false, disabled = false, path = '/', host = origin } = {}) => {
    const listeners = {};
    const window = {
      addEventListener: (name, callback) => { listeners[name] = callback; },
      localStorage: disabled ? undefined : storage,
    };
    window.top = window;
    const footer = { querySelector: () => null, append: node => { footer.counter = node; } };
    const document = {
      visibilityState: hidden ? 'hidden' : 'visible',
      addEventListener: window.addEventListener,
      getElementById: () => null,
      querySelector: name => name.includes('footer') ? footer : null,
      createElement: () => ({ append(_, child) { this.value = child; } })
    };
    const fetch = async (url, options) => {
      requests.push({ url, ...options });
      if (site.fails) throw new Error('offline');
      if (options.method === 'POST') total++;
      return { ok: true, json: async () => ({total}) };
    };
    vm.runInNewContext(source, { document, window, location: { origin: host, pathname: path },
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
  assert.equal(a.footer.counter.value.textContent, '1 visita');
  assert.equal(b.footer.counter.value.textContent, '1 visita');
  site.tick(25 * 60000);
  b.listeners.scroll();
  site.tick(10 * 60000);
  site.open();
  site.tick(30 * 60000);
  const c = site.open();
  await settle();
  assert.equal(c.footer.counter.value.textContent, '2 visitas');
  assert.deepEqual(site.requests.map(r=>r.method), ['POST','GET','GET','POST']);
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
  assert.equal(second.footer.counter.value.textContent,'1 visita');
});
