import { defineConfig } from 'vite';
import config from './config/site.config.js';
import { renderizar, validar } from './scripts/build/template.mjs';

export default defineConfig(({ mode, command }) => ({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
  plugins: [{
    name: 'automax-config',
    configResolved() {
      const erros = validar(config);
      // Publicar sem WhatsApp deixaria todos os botões sem destino: a build oficial para aqui.
      if (command === 'build' && mode === 'production' && erros.length) {
        throw new Error(`\n\nconfig/site.config.js incompleto:\n- ${erros.join('\n- ')}\n\nPara gerar só uma prévia: npm run build:preview\n`);
      }
    },
    transformIndexHtml: { order: 'pre', handler: (html) => renderizar(html, config) },
    generateBundle() {
      const url = config.siteUrl;
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${url ? `Sitemap: ${url}/sitemap.xml\n` : ''}` });
      if (url) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc></url></urlset>\n` });
    },
  }],
}));
