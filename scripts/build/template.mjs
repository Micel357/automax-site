const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
const numeroValido = (n) => /^55\d{10,11}$/.test(n);
// Só https://dominio/caminho em ASCII: sem credenciais, porta, IP, consulta, fragmento ou barra no fim.
const FORMATO_SITE = /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9](?:\/[\w.~-]+)*$/;
const urlSiteValida = (valor) => {
  if (typeof valor !== 'string' || !FORMATO_SITE.test(valor)) return false;
  try {
    const { href } = new URL(valor);
    return href === valor || href === `${valor}/`; // recusa o que o navegador reescreveria, como /../
  } catch { return false; }
};
const urlSite = (c) => (urlSiteValida(c.siteUrl) ? c.siteUrl : '');

export function validar(c) {
  const erros = [];
  if (!numeroValido(c.whatsapp)) erros.push('whatsapp: informe 55 + DDD + número, só dígitos');
  if (!urlSiteValida(c.siteUrl)) erros.push('siteUrl: informe uma URL https válida, sem credenciais, porta, consulta, fragmento ou barra no fim');
  return erros;
}

// O GitHub Pages serve a 404 no endereço pedido, inclusive aninhado: o retorno precisa ser absoluto.
export function renderizar404(html, c) {
  const relativo = 'href="./index.html"';
  if (!html.includes(relativo)) throw new Error('404.html sem o link de retorno esperado');
  const url = urlSite(c);
  return url ? html.replace(relativo, () => `href="${esc(url)}/"`) : html;
}

export function gerarRobots(c) {
  const url = urlSite(c);
  return `User-agent: *\nAllow: /\n${url ? `Sitemap: ${url}/sitemap.xml\n` : ''}`;
}

// Sem URL válida não há sitemap.
export function gerarSitemap(c) {
  const url = urlSite(c);
  return url ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(url)}/</loc></url></urlset>\n` : null;
}

export function linkWhatsapp(c, chave) {
  if (!(chave in c.mensagens)) throw new Error(`Mensagem de WhatsApp desconhecida: ${chave}`);
  return numeroValido(c.whatsapp) ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.mensagens[chave])}` : '#contato';
}

export function renderizar(html, c) {
  const pronto = numeroValido(c.whatsapp);
  const url = urlSite(c);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Organization', name: 'AUTOMAX',
    slogan: 'Tecnologia que simplifica. Processos que evoluem.',
    description: 'Automação, inteligência artificial, integrações e sites para empresas atenderem, venderem e operarem melhor.',
    areaServed: 'BR',
    ...(url && { url: `${url}/`, logo: `${url}/apple-touch-icon.png` }),
    ...(pronto && { contactPoint: { '@type': 'ContactPoint', telephone: `+${c.whatsapp}`, contactType: 'sales', availableLanguage: 'pt-BR' } }),
  };
  const head = [
    !pronto && '<meta name="robots" content="noindex">', // fora do Google até o contato funcionar
    url && `<link rel="canonical" href="${esc(url)}/">`,
    url && `<meta property="og:url" content="${esc(url)}/">`,
    url && `<meta property="og:image" content="${esc(url)}/img/og-automax.jpg">`,
    url && '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
    url && '<meta property="og:image:alt" content="AUTOMAX: Seu cliente perguntou. Alguém viu?">',
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n  ');

  return html
    .replace('<!--head-->', head)
    .replace('<!--aviso-previa-->', pronto ? '' : '<p class="catalogo-status" role="status">Prévia do catálogo · contratação indisponível no momento.</p>')
    .replace('<!--aviso-->', pronto ? '<p class="pendente" role="status">Contato pendente: nenhuma mensagem foi enviada. O botão abaixo só abre o WhatsApp com um texto pronto. Você revisa e decide se envia.</p>' : '<p class="pendente" role="status">Contato pendente. WhatsApp comercial ainda não configurado. Nenhuma mensagem será enviada.</p>')
    .replace('<!--contato-botao-->', pronto ? '<a class="botao botao-grande" id="enviar" data-whatsapp-action href="{{wa:contato}}">Revisar mensagem no WhatsApp</a>' : '<p id="enviar" class="pendente" role="status">Canal de contato indisponível nesta prévia.</p>')
    .replace(/\{\{wa:(\w+)\}\}/g, (_, k) => esc(linkWhatsapp(c, k)) + (pronto ? '" target="_blank" rel="noopener noreferrer' : ''))
    .replace(/\{\{msg:(\w+)\}\}/g, (_, k) => esc(c.mensagens[k]))
    .replace(/\{\{preco:(\w+)\}\}/g, (_, k) => esc(c.precos[k] || 'Valor definido na proposta'));
}
