import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import config from '../site.config.js';
import { linkWhatsapp, renderizar, validar } from './template.mjs';

const fonte = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const pronto = { ...config, whatsapp: '5500000000000', siteUrl: 'https://exemplo.test' }; // dados fictícios

test('configuração incompleta é recusada e a completa passa', () => {
  assert.equal(validar({ ...config, whatsapp: '', siteUrl: '' }).length, 2);
  assert.equal(validar({ ...pronto, whatsapp: '(81) 9999' }).length, 1);
  assert.deepEqual(validar(pronto), []);
});
test('links do WhatsApp levam número e mensagem', () => {
  const u = new URL(linkWhatsapp(pronto, 'start'));
  assert.equal(u.pathname, '/5500000000000');
  assert.equal(u.searchParams.get('text'), config.mensagens.start);
});
test('sem número, botões levam ao contato e o aviso aparece', () => {
  const html = renderizar(fonte, { ...config, whatsapp: '' });
  assert.ok(!html.includes('wa.me') && html.includes('class="pendente"'));
});
test('página pronta não tem marcador, aviso ou âncora quebrada', () => {
  const html = renderizar(fonte, pronto);
  assert.ok(!html.includes('{{') && !html.includes('class="pendente"') && html.includes('rel="canonical"'));
  assert.equal(html.match(/https:\/\/wa\.me/g).length, 7);
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
  assert.equal(html.match(/<h1/g).length, 1);
});
test('preço só aparece quando configurado', () => {
  assert.ok(!/R\$/.test(renderizar(fonte, { ...config, precos: {} })));
  assert.ok(renderizar(fonte, { ...config, precos: { start: 'Preço de teste' } }).includes('Preço de teste'));
});
test('prévia do contato é igual à mensagem gerada pelo script', () => {
  const js = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const modelo = js.match(/const texto = `(.+?)`;/)[1].replace(/\$\{.+\}/, 'por uma primeira resposta');
  assert.equal(modelo, config.mensagens.contato);
});
