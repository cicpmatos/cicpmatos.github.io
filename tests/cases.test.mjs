import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCase } from '../lib/cases.mjs';
import { createCmsConfig } from '../admin/config.js';
import { markdown } from '../lib/content.mjs';

const source = (extra = '', body = '## Contexto\n\nRelato sobre a **solução**.') =>
  `---\ntitle: Case demonstrativo\ndescription: Relato de uma solução\nslug: exemplo-de-case\narea: Governança de TI\nrole: Análise de dados\ntechnologies: [Power BI, SharePoint]\n${extra}---\n${body}`;

test('cases exigem informações reais, tecnologias e relato em Markdown', () => {
  const result = parseCase(source());
  assert.equal(result.data.slug, 'exemplo-de-case');
  assert.deepEqual(result.data.technologies, ['Power BI', 'SharePoint']);
  assert.match(markdown.render(result.body), /<strong>solução<\/strong>/);
  for (const field of ['title', 'description', 'slug', 'area', 'role', 'technologies']) {
    assert.throws(() => parseCase(source().replace(new RegExp(`^${field}:.*\\n`, 'm'), ''), 'teste.md'), /obrigatório|technologies/);
  }
  assert.throws(() => parseCase(source('', ' ')), /vazio/);
});

test('impede sobreposição de templates, endereços inseguros e campos extras', () => {
  for (const key of ['layout', 'permalink', 'tags', 'eleventyComputed', 'template']) {
    assert.throws(() => parseCase(source(`${key}: /index.html\n`)), /não permitido/);
  }
  for (const slug of ['../index', 'index', 'Maiuscula', 'com espaço', 'duplo--hifen']) {
    assert.throws(() => parseCase(source().replace('exemplo-de-case', slug)), /slug inválido/);
  }
  assert.throws(() => parseCase(source('links: [{label: teste, url: "javascript:alert(1)"}]\n')), /links de apoio/);
});

test('comparação antes e depois deve ser completa, segura e opcional', () => {
  assert.equal(parseCase(source()).data.before_steps, undefined);
  assert.throws(() => parseCase(source('before_steps: [A, B]\n')), /after_steps/);
  assert.throws(() => parseCase(source('before_steps: [A, B]\nafter_steps: [A]\n')), /after_steps/);
  const result = parseCase(source('before_steps: [Origem, Transformação]\nafter_steps: [Entrada, Consumo]\n'));
  assert.equal(result.data.after_steps.length, 2);
});

test('datas, capas e links são validados', () => {
  assert.equal(parseCase(source('date: 2026-12-23\n')).data.date, '2026-12-23');
  assert.throws(() => parseCase(source('date: 2026-02-30\n')), /data inválida/);
  assert.throws(() => parseCase(source('image: /assets/uploads/figura.png\n')), /descrição da imagem/);
  assert.throws(() => parseCase(source('image: /assets/../segredo.png\nimage_alt: exemplo\n')), /imagem deve/);
  assert.ok(parseCase(source('image: /assets/uploads/diagrama.webp\nimage_alt: Diagrama ilustrativo\n')));
  assert.ok(parseCase(source('links: [{label: Referência, url: "https://example.com"}]\n')));
});

test('coleção editorial de cases utiliza o mesmo editor e aceita imagens', () => {
  const config = createCmsConfig('https://auth.example.com');
  const cases = config.collections.find(item => item.name === 'cases');
  assert.equal(cases.folder, 'content/cases');
  assert.equal(cases.create, true);
  assert.equal(cases.fields.find(field => field.name === 'body').widget, 'markdown');
  assert.equal(cases.fields.find(field => field.name === 'image').widget, 'image');
  assert.equal(config.publish_mode, 'editorial_workflow');
});
