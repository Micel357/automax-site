import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import config from '../config/site.config.js';
import { linkWhatsapp, renderizar, validar } from '../scripts/build/template.mjs';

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
  assert.match(html, /Prévia do catálogo/);
  assert.match(html, /Canal comercial em preparação/);
  assert.doesNotMatch(html, /id="enviar" href=/);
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

// Ciclo 1: hero, temas, preferências e menu (verificações estáticas; não substituem teste em navegador)
const css = readFileSync(new URL('../src/styles/site.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const bloco = (seletor) => {
  const inicio = css.indexOf(`${seletor} {`);
  assert.ok(inicio >= 0, `seletor ausente: ${seletor}`);
  return css.slice(css.indexOf('{', inicio) + 1, css.indexOf('}', inicio));
};
const tokens = (seletor) => Object.fromEntries([...bloco(seletor).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v]));
const luz = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [maior, menor] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
};

test('hero traz a proposta, os dois CTAs e a simulação rotulada', () => {
  assert.match(fonte, /<h1 id="titulo">Automatize tarefas\. Conecte sistemas\. Faça seu negócio evoluir\.<\/h1>/);
  const acoes = fonte.match(/<div class="acoes">([\s\S]*?)<\/div>/)[1];
  assert.match(acoes, /href="#solucoes">Explorar soluções</);
  assert.match(acoes, /href="\{\{wa:geral\}\}">Solicitar diagnóstico</);
  assert.match(fonte, /<figcaption><strong>Simulação<\/strong>/);
});
test('fonte mantém sete CTAs comerciais, nenhum preço escrito e noindex na prévia', () => {
  assert.equal(fonte.match(/\{\{wa:\w+\}\}/g).length, 6);
  assert.match(fonte, /<!--contato-botao-->/);
  assert.ok(!/R\$/.test(fonte));
  assert.match(renderizar(fonte, { ...config, whatsapp: '' }), /name="robots" content="noindex"/);
});
test('ids são únicos e referências aria apontam para elementos existentes', () => {
  const ids = [...fonte.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of fonte.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) assert.ok(ids.includes(id), id);
});
test('menu e preferências têm nome e estado acessíveis', () => {
  assert.match(fonte, /<button[^>]*id="menu-botao"[^>]*aria-expanded="false"[^>]*aria-controls="menu"/);
  assert.match(fonte, /role="group" aria-label="Preferências de exibição"/);
  for (const nome of ['theme', 'contrast', 'motion']) assert.match(fonte, new RegExp(`data-pref="${nome}" aria-pressed="false">[^<]+<`));
  assert.match(script, /'Escape'/);
  assert.match(css, /html:not\(\.js\) \.topo nav/);
});
test('fallback sem JS preserva CTA e menu reinicia ao mudar breakpoint', () => {
  assert.match(css, /html:not\(\.js\) \.topo \.botao \{ display: inline-flex/);
  assert.match(css, /html:not\(\.js\) \.topo \{ position: static/);
  assert.match(script, /menuMobile\.addEventListener\('change',/);
  assert.match(script, /if \(menuMobile\.matches\) menuBotao\?\.focus/);
});

test('contraste forçado mantém foco da marca e alto contraste oculta a decoração', () => {
  assert.match(css, /\.topo-marca:focus-visible \{ outline-color: Highlight/);
  assert.match(css, /:root\[data-contrast="high"\] \.mundo-lente \{ display: none/);
  assert.match(bloco('.pular'), /border: 2px solid var\(--border-strong\)/);
  assert.match(fonte, /Preferências de exibição ficam neste navegador/);
  assert.match(fonte, /og:title" content="Automatize tarefas\. Conecte sistemas\./);
});

test('catálogo distingue piloto, modalidades e tabela comercial autorizada', () => {
  const html = renderizar(fonte, { ...config, whatsapp: '' });
  for (const [key, esperado] of Object.entries({start:'R$ 1.397 + R$ 149/mês',business:'R$ 2.997 + R$ 297/mês',pro:'R$ 4.997 + R$ 597/mês'})) assert.ok(config.precos[key].includes(esperado) && html.includes(esperado));
  assert.match(html, /Central de Vendas — Start/);
  assert.match(html, /produto piloto/);
  assert.match(html, /preço específico ainda não disponíveis/);
  assert.match(html, /Projetos do zero, sob orçamento/);
  assert.equal((fonte.match(/class="catalogo-grupo"/g)||[]).length,4);
  for(const key of [...fonte.matchAll(/\{\{preco:(\w+)\}\}/g)].map(x=>x[1])) assert.ok(config.precos[key],key);
  assert.doesNotMatch(html, /Comprar agora|Finalizar compra/);
});

test('tema escuro do sistema e o manual usam os mesmos tokens', () => {
  const claro = tokens(':root');
  const escuro = tokens(':root[data-theme="dark"]');
  assert.deepEqual(tokens(':root:not([data-theme="light"])'), escuro);
  assert.deepEqual(Object.keys(escuro), Object.keys(claro));
  assert.deepEqual(tokens(':root:not([data-contrast="normal"])'), tokens(':root[data-contrast="high"]'));
  assert.ok(fonte.includes(`<meta name="theme-color" content="${claro['--bg']}">`));
});
test('pares de cores dos dois temas cumprem o contraste mínimo', () => {
  for (const seletor of [':root', ':root[data-theme="dark"]']) {
    const t = tokens(seletor);
    const minimo = (a, b, valor) => assert.ok(contraste(t[a], t[b]) >= valor, `${seletor} ${a} em ${b}: ${contraste(t[a], t[b]).toFixed(2)}`);
    for (const fundo of ['--bg', '--bg-ice', '--bg-muted', '--surface', '--surface-2']) {
      for (const texto of ['--ink', '--ink-muted', '--link']) minimo(texto, fundo, 4.5);
      for (const ui of ['--border-strong', '--focus-ring']) minimo(ui, fundo, 3);
    }
    for (const fundo of ['--accent', '--accent-hover', '--accent-active', '--accent-strong']) minimo('--accent-ink', fundo, 4.5);
  }
});
test('componentes usam só tokens e nenhum filtro de cor', () => {
  const componentes = css.slice(css.indexOf('/* Componentes'));
  assert.ok(componentes.length < css.length && !/#[\da-f]{3,8}\b/i.test(componentes));
  assert.ok(!/(?:^|[\s;{])(?:backdrop-)?filter\s*:/.test(css));
  assert.match(css, /forced-colors: active/);
});
test('movimento respeita a preferência e não esconde o conteúdo do hero', () => {
  assert.match(css, /:root\[data-motion="reduce"\]/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(script, /prefers-reduced-motion: reduce/);
  assert.match(script, /mm\?\.revert\(\)/);
  assert.ok(!/visibility:\s*hidden/.test(bloco('.ordem')) && !css.includes('.movimento .ordem'));
  assert.ok(!/\.(?:from|to|fromTo|set)\('\.(?:hero-texto|ordem|ficha)[^\n]*(?:autoAlpha|opacity|visibility)/.test(script));
});
test('script não usa HTML dinâmico e só guarda preferências de exibição', () => {
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|\beval\(/.test(script));
  const chaves = [...script.matchAll(/localStorage\.\w+\(([^,)]+)/g)].map(([, chave]) => chave);
  assert.equal(chaves.length, 2);
  for (const chave of chaves) assert.ok(chave.startsWith('`automax.pref.'), chave);
});
