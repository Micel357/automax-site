const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const numeroValido = (n) => /^55\d{10,11}$/.test(n);

export function validar(c) {
  const erros = [];
  if (!numeroValido(c.whatsapp)) erros.push('whatsapp: informe 55 + DDD + número, só dígitos');
  if (!/^https:\/\/\S*[^/\s]$/.test(c.siteUrl)) erros.push('siteUrl: informe o domínio com https:// e sem barra no fim');
  return erros;
}

export function linkWhatsapp(c, chave) {
  if (!(chave in c.mensagens)) throw new Error(`Mensagem de WhatsApp desconhecida: ${chave}`);
  return numeroValido(c.whatsapp) ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.mensagens[chave])}` : '#contato';
}

export function renderizar(html, c) {
  const pronto = numeroValido(c.whatsapp);
  const url = c.siteUrl;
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
    .replace('<!--aviso-->', pronto ? '' : '<p class="pendente" role="status">WhatsApp comercial e e-mail institucional serão ativados em breve. Esta é uma prévia; nenhuma mensagem será enviada.</p>')
    .replace('<!--contato-botao-->', pronto ? '<a class="botao botao-grande" id="enviar" href="{{wa:contato}}">Abrir no WhatsApp</a>' : '<p id="enviar" class="pendente" role="status">Canal comercial em preparação.</p>')
    .replace(/\{\{wa:(\w+)\}\}/g, (_, k) => esc(linkWhatsapp(c, k)) + (pronto ? '" target="_blank" rel="noopener' : ''))
    .replace(/\{\{msg:(\w+)\}\}/g, (_, k) => esc(c.mensagens[k]))
    .replace(/\{\{preco:(\w+)\}\}/g, (_, k) => esc(c.precos[k] || 'Valor definido na proposta'));
}
