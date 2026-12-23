import { parse } from 'yaml';
import { httpsUrl } from './content.mjs';

const allowed = new Set([
  'title', 'description', 'slug', 'date', 'area', 'role',
  'technologies', 'before_steps', 'after_steps',
  'image', 'image_alt', 'links'
]);

const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const validImage = /^\/assets\/[a-zA-Z0-9_./ ()-]+\.(png|jpe?g|webp|gif)$/i;

export function parseCase(source, filename = 'case.md') {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${filename}: cabeçalho YAML ausente.`);
  const data = parse(match[1], { schema: 'core', uniqueKeys: true, maxAliasCount: 0 });
  const fail = message => { throw new Error(`${filename}: ${message}`); };

  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('cabeçalho inválido.');
  for (const field of Object.keys(data)) {
    if (!allowed.has(field)) fail(`campo não permitido: ${field}`);
  }
  for (const field of ['title', 'description', 'slug', 'area', 'role']) {
    if (typeof data[field] !== 'string' || !data[field].trim()) fail(`${field} é obrigatório.`);
  }
  if (!validSlug.test(data.slug) || data.slug === 'index') fail('slug inválido ou reservado.');

  if (data.date) {
    if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
      !Number.isFinite(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0, 10) !== data.date) {
      fail('data inválida (use AAAA-MM-DD).');
    }
  }

  const texts = (field, min, max) => {
    const items = data[field];
    if (!Array.isArray(items) || items.length < min || items.length > max ||
      items.some(item => typeof item !== 'string' || !item.trim() || item.length > 180)) {
      fail(`${field} deve conter entre ${min} e ${max} textos válidos.`);
    }
  };
  texts('technologies', 1, 16);
  if (data.before_steps !== undefined || data.after_steps !== undefined) {
    texts('before_steps', 2, 6);
    texts('after_steps', 2, 6);
  }

  if (data.image) {
    if (typeof data.image !== 'string' || !validImage.test(data.image) || data.image.includes('..')) {
      fail('imagem deve estar em /assets/ e ser PNG, JPEG, GIF ou WebP.');
    }
    if (typeof data.image_alt !== 'string' || !data.image_alt.trim()) {
      fail('a descrição da imagem é obrigatória.');
    }
  }
  if (data.links !== undefined && (!Array.isArray(data.links) ||
    data.links.some(link => !link || typeof link.label !== 'string' || !link.label.trim() ||
      typeof link.url !== 'string' || !httpsUrl(link.url)))) {
    fail('links de apoio devem ter texto e URL HTTPS.');
  }
  if (!match[2].trim()) fail('o relato do case está vazio.');
  return { data, body: match[2] };
}
