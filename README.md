# Site AUTOMAX

Landing page estática: Vite, HTML, CSS e GSAP ScrollTrigger.

- `npm install` e `npm run dev`: desenvolvimento
- `npm test`: testes de links, textos e configuração
- `npm run build:preview`: prévia, aceita configuração incompleta
- `npm run build`: versão final em `dist/`; exige WhatsApp e domínio em `config/site.config.js`
- `npm run build:verify-gate`: confirma que a build final passa com configuração válida ou permanece bloqueada por configuração incompleta
- `npm run assets`: recria logo, favicon e imagem social a partir de `assets/brand/logo-origem.png`

WhatsApp, domínio, preços e mensagens ficam em `config/site.config.js`. Textos ficam em `index.html`.

## Segurança e configuração de ambientes

- O arquivo .env.example é apenas um modelo para o futuro backend; não contém credenciais e a landing page atual não depende dele. Use .env localmente, fora dos arquivos públicos, e variáveis de ambiente/gerenciador de segredos em produção.
- Nunca coloque senhas, tokens, chaves privadas ou dados reais do banco em arquivos rastreados, public/, src/ ou variáveis VITE_ (o navegador recebe os dados do bundle). O futuro backend acessará APIs e SQL Server; o frontend deve consumir a API HTTP sem credenciais privadas.
- Antes de commitar, confira git status e git check-ignore -v .env. O .gitignore não protege arquivos já rastreados nem remove segredos do histórico; se uma chave for exposta, revogue-a e substitua-a imediatamente.
- Use GitHub Actions Secrets para segredos da CI e um gerenciador de segredos no deploy, com acesso mínimo. Não inclua os segredos na build estática.

## Evidência CID do frontend estático

Este clone cobre apenas o estágio frontend estático do piloto. Não há backend, banco de dados, checkout ou coleta de leads nesta entrega.

- **Confidencialidade:** triagem por quatro opções fechadas e volátil em memória. Não pede nome, e-mail, telefone ou texto livre e não é persistida. A opção escolhida só entra em URL no link do WhatsApp, quando houver número válido. Somente preferências visuais existentes são salvas no navegador. WhatsApp só abre após clique explícito quando um número válido estiver configurado. O visitante revisa e confirma o envio dentro do WhatsApp. Sem número, a interface informa contato pendente e não oferece link de envio.
- **Integridade:** catálogo e preços seguem centralizados em `config/site.config.js`, com teste de regressão para os 27 serviços. Valores inseridos em HTML são escapados, a URL oficial é validada como HTTPS e o cliente atualiza a triagem com `textContent`. O código não usa `innerHTML` nem `eval`.
- **Disponibilidade:** a página 404 oferece retorno à home pelo endereço completo de `siteUrl`, inclusive quando servida em rota aninhada (na build local, o link leva ao site publicado), o conteúdo essencial funciona sem JavaScript, há navegação por teclado e controles para tema escuro, alto contraste e movimento reduzido. Testes Node, build de prévia e gate da build final são executados no CI.

### Verificações executadas

Resultados informados pela coordenação em 31/12/2026, com as dependências já aprovadas instaladas e **antes** da revisão cruzada final:

- **Automatizadas:** 22 testes Node, `build:preview` (com `404.html` em `dist/`) e `build:verify-gate` passaram.
- **Manuais no Chrome, em desktop e 320 px:** sem overflow horizontal; o menu abre e Escape devolve o foco; o diagnóstico muda o texto sem criar links `wa.me`; 27 itens no catálogo; `noindex` presente; logo carregado; `/404.html` retorna à home.

A revisão final alterou o link da 404, a validação de `siteUrl`, `robots.txt`, o sitemap, o script do gate e os textos de contato, além de acrescentar testes. Ela foi feita sem terminal: repita `npm test`, `npm run build:preview` e `npm run build:verify-gate` antes do merge.

Não houve verificação com axe ou Playwright. Essas dependências ainda não foram autorizadas, e nenhum pacote novo foi adicionado.

### Limitações do GitHub Pages

GitHub Pages serve arquivos estáticos. Não recebe nem valida formulários, não mantém status confiável de contato, não autentica visitantes, não aplica rate limiting ou cabeçalhos HTTP personalizados no nível do app, e não oferece armazenamento privado, filas ou processamento de dados. O status apresentado é local e informativo. A build de prévia continua com `noindex` enquanto o contato oficial estiver pendente. Um contato configurado apenas prepara o link do WhatsApp. O envio depende de confirmação do visitante no WhatsApp. Nenhum controle futuro de backend é considerado ativo nesta etapa.
