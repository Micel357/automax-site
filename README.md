# Site AUTOMAX

Landing page estática: Vite, HTML, CSS e GSAP ScrollTrigger.

- `npm install` e `npm run dev`: desenvolvimento
- `npm test`: testes de links, textos e configuração
- `npm run build:preview`: prévia, aceita configuração incompleta
- `npm run build`: versão final em `dist/`; exige WhatsApp e domínio em `config/site.config.js`
- `npm run assets`: recria logo, favicon e imagem social a partir de `assets/brand/logo-origem.png`

WhatsApp, domínio, preços e mensagens ficam em `config/site.config.js`. Textos ficam em `index.html`.

## Documentação

- [Requisitos e gates](docs/requisitos.md)
- [Arquitetura atual e futura](docs/arquitetura.md)
- [Ameaças e CID](docs/ameacas-cid.md)
- [Rastreabilidade e critérios de aceite](docs/rastreabilidade.md)
- [Política de segurança](SECURITY.md)

## Segurança e configuração de ambientes

- O arquivo .env.example é apenas um modelo para o futuro backend; não contém credenciais e a landing page atual não depende dele. Use .env localmente, fora dos arquivos públicos, e variáveis de ambiente/gerenciador de segredos em produção.
- Nunca coloque senhas, tokens, chaves privadas ou dados reais do banco em arquivos rastreados, public/, src/ ou variáveis VITE_ (o navegador recebe os dados do bundle). O futuro backend acessará APIs e SQL Server; o frontend deve consumir a API HTTP sem credenciais privadas.
- Antes de commitar, confira git status e git check-ignore -v .env. O .gitignore não protege arquivos já rastreados nem remove segredos do histórico; se uma chave for exposta, revogue-a e substitua-a imediatamente.
- Use GitHub Actions Secrets para segredos da CI e um gerenciador de segredos no deploy, com acesso mínimo. Não inclua os segredos na build estática.
