import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Contato: a escolha do visitante vira a mensagem do WhatsApp
const previa = $('#previa');
const enviar = $('#enviar');
function atualizarMensagem() {
  const texto = `Olá, AUTOMAX! Vim pelo site. Aqui, o cliente espera mais ${$('input[name=espera]:checked').value}. Podem analisar meu caso?`;
  previa.textContent = texto;
  if (enviar.hostname === 'wa.me') enviar.href = `${enviar.origin}${enviar.pathname}?text=${encodeURIComponent(texto)}`;
}
$$('input[name=espera]').forEach((r) => r.addEventListener('change', atualizarMensagem));
if ($('input[name=espera]:checked').value !== 'por uma primeira resposta') atualizarMensagem(); // formulário restaurado pelo navegador

// Soluções: a camada acompanha o texto em leitura (também sem movimento)
const camadas = $$('.camada');
$$('.passos article').forEach((passo, i) => ScrollTrigger.create({
  trigger: passo, start: 'top 60%', end: 'bottom 60%',
  onToggle: ({ isActive }) => isActive && camadas.forEach((c, n) => c.classList.toggle('ativa', n === i)),
}));

const mm = gsap.matchMedia();
mm.add({
  cena: '(prefers-reduced-motion: no-preference) and (min-height: 561px)',
  largo: '(min-width: 761px)',
  mouse: '(hover: hover) and (pointer: fine)',
}, (ctx) => {
  const { cena, largo, mouse } = ctx.conditions;
  if (!cena) return;
  document.documentElement.classList.add('movimento');

  // 1. Câmera atravessa as mensagens; a última parte organiza o pedido
  const LENTE = 1000;
  const PERCURSO = 3500;
  const mundo = $('.mundo');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
  });
  tl.fromTo(mundo, { z: 0 }, { z: PERCURSO, duration: 5 }, 0);
  $$('.balao', mundo).forEach((b) => {
    const z = parseFloat(b.style.getPropertyValue('--z'));
    // some antes de cruzar a lente, para não virar uma textura gigante
    const saida = ((LENTE * 0.62 - z) / PERCURSO) * 5;
    if (b.classList.contains('fundo')) tl.fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7, immediateRender: false }, Math.max(0.3, ((-z - 1700) / PERCURSO) * 5));
    tl.to(b, { autoAlpha: 0, duration: 0.45 }, Math.max(0.1, saida - 0.45));
  });
  tl.to('.hero-texto', { z: 0, scale: 1.12, autoAlpha: 0, duration: 1.1, ease: 'power1.in', transformOrigin: '20% 80%' }, 0.25);

  tl.set('.ordem', { visibility: 'visible' }, 4.4)
    .from('.ordem-texto', { autoAlpha: 0, y: 60, duration: 0.8 }, 4.4);
  const origem = [[-260, -180, -900, 14], [240, -80, -700, -18], [-300, 160, -600, 12], [260, 220, -800, -14]];
  $$('.conversa .balao').forEach((b, i) => {
    const [x, y, z, r] = origem[i].map((v, n) => (largo || n > 1 ? v : v * 0.35));
    tl.from(b, { x, y, z, rotationZ: r, autoAlpha: 0, duration: 1.1, ease: 'power2.out' }, 4.5 + i * 0.45);
  });
  tl.from('.ficha', { z: -500, rotationY: largo ? -55 : 0, rotationX: largo ? 0 : 40, autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 5.9)
    .from('.ficha dd', { autoAlpha: 0, x: 16, duration: 0.3, stagger: 0.25 }, 6.7)
    .to({}, { duration: 1 });

  // Chegada: as mensagens surgem do fundo, uma única vez
  if (window.scrollY < 10) gsap.from('.mundo-lente', { opacity: 0, scale: 0.86, duration: 1.8, ease: 'power3.out', clearProps: 'all' });

  // Profundidade pelo ponteiro
  let mover;
  if (mouse) {
    const ry = gsap.quickTo(mundo, 'rotationY', { duration: 1.2, ease: 'power3' });
    const rx = gsap.quickTo(mundo, 'rotationX', { duration: 1.2, ease: 'power3' });
    mover = (e) => { ry((e.clientX / innerWidth - 0.5) * 7); rx((0.5 - e.clientY / innerHeight) * 5); };
    $('.hero').addEventListener('pointermove', mover, { passive: true });
  }

  // 2. Relógio: das 22h às 8h enquanto os problemas passam
  const hora = $('.relogio-hora');
  gsap.fromTo({ min: 1320 }, { min: 1320 }, {
    min: 1920, ease: 'none',
    onUpdate() {
      const m = Math.round(this.targets()[0].min) % 1440;
      const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      if (hora.textContent !== t) hora.textContent = t;
    },
    scrollTrigger: { trigger: '.problemas', start: 'top 40%', end: 'bottom bottom', scrub: 0.4 },
  });

  // 3. Camadas se separam em profundidade
  gsap.from('.camadas', { rotationX: 78, rotationZ: -12, scale: 0.8, ease: 'none', scrollTrigger: { trigger: '.solucoes-grade', start: 'top bottom', end: 'top top', scrub: 0.6 } });
  gsap.from(camadas, { z: 0, ease: 'none', scrollTrigger: { trigger: '.solucoes-grade', start: 'top 70%', end: 'top top', scrub: 0.6 } });
  gsap.to('.camadas', { rotationZ: '-=22', ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.solucoes-grade', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });

  // 4. Linha do processo
  gsap.fromTo('.processo ol', { '--avanco': 0 }, { '--avanco': 1, ease: 'none', scrollTrigger: { trigger: '.processo ol', start: 'top 80%', end: largo ? 'top 25%' : 'bottom 65%', scrub: 0.5 } });

  // 5. O azul da marca abre até ocupar a tela
  gsap.fromTo('.azul', { clipPath: 'inset(14% 9% 0% 9% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.azul', start: 'top bottom', end: 'top 15%', scrub: true } });

  // 6. Planos chegam de profundidades diferentes
  if (largo) $$('.plano').forEach((p, i) => gsap.from(p, { z: -160 * (i + 1), y: 90 * (i + 1), rotationX: -12, ease: 'none', scrollTrigger: { trigger: '.planos-grade', start: 'top bottom', end: 'top 45%', scrub: 0.6 } }));

  ScrollTrigger.refresh();
  return () => {
    document.documentElement.classList.remove('movimento');
    hora.textContent = '22:00';
    if (mover) $('.hero').removeEventListener('pointermove', mover);
  };
});

// As cenas mudam a altura da página: reposiciona quem chegou por um link com âncora
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
document.fonts?.ready.then(() => ScrollTrigger.refresh());
