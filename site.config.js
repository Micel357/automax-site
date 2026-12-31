// Única fonte dos dados comerciais do site. Edite aqui e rode `npm run build`.
export default {
  // Número oficial com DDI e DDD, só dígitos. Exemplo de formato: 55 + DDD + número.
  whatsapp: '',

  // Endereço final do site, sem barra no fim (ex.: https://seudominio.com.br).
  // Ativa URL canônica, sitemap e imagem de compartilhamento.
  siteUrl: '',

  // Deixe vazio para exibir "Valor definido na proposta".
  // Valores-base do catálogo de 25/12/2026. Mantenha o "a partir de" até fechar escopo e margem.
  precos: {
    start: 'Implantação a partir de R$ 1.397 + R$ 129/mês',
    business: 'Implantação a partir de R$ 2.497 + R$ 249/mês',
    pro: 'Implantação a partir de R$ 4.497 + R$ 497/mês',
  },

  // Texto que já chega escrito no WhatsApp, por botão de origem.
  mensagens: {
    geral: 'Olá, AUTOMAX! Vim pelo site e quero organizar o atendimento da minha empresa.',
    start: 'Olá, AUTOMAX! Vim pelo site e quero saber mais sobre o plano Start.',
    business: 'Olá, AUTOMAX! Vim pelo site e quero conversar sobre o plano Business.',
    pro: 'Olá, AUTOMAX! Vim pelo site e quero conversar sobre o plano Pro.',
    medida: 'Olá, AUTOMAX! Vim pelo site e preciso de um projeto sob medida.',
    contato: 'Olá, AUTOMAX! Vim pelo site. Aqui, o cliente espera mais por uma primeira resposta. Podem analisar meu caso?',
  },
};
