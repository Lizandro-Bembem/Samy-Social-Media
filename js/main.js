import { CONTACT, CATEGORIES, PORTFOLIO, MODELS, ARTS } from './config.js';
import { artCanvas } from './arts.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const catLabel = id => CATEGORIES.find(c => c.id === id)?.label ?? id;

// ---------- Contatos ----------
const wa = text => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
const LINKS = {
  whatsapp: wa(CONTACT.whatsappMsg),
  instagram: `https://instagram.com/${CONTACT.instagram}`,
  email: `mailto:${CONTACT.email}`,
};
$$('[data-link]').forEach(a => {
  a.href = LINKS[a.dataset.link];
  if (a.dataset.link !== 'email') { a.target = '_blank'; a.rel = 'noopener'; }
});
$$('[data-text="instagram"]').forEach(e => (e.textContent = '@' + CONTACT.instagram));
$$('[data-text="email"]').forEach(e => (e.textContent = CONTACT.email));
$('#year').textContent = new Date().getFullYear();

// ---------- Cabeçalho e menu ----------
const header = $('.header');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menuBtn = $('.menu-btn');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
};
menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
$$('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// ---------- Animações de entrada ----------
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: '0px 0px -40px' });
const observeReveal = () => $$('.reveal:not(.in)').forEach(el => reveal.observe(el));

// Brilho que segue o cursor nos cards de serviço
$$('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`);
  c.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

// ---------- Serviços → formulário ----------
const serviceSelect = $('#f-servico');
$$('[data-service]').forEach(b => b.addEventListener('click', () => (serviceSelect.value = b.dataset.service)));

// ---------- Portfólio ----------
const grid = $('#grid');
const media = (p, i, big) => {
  if (p.src && p.kind === 'video') {
    return big ? `<video src="${p.src}" ${p.poster ? `poster="${p.poster}"` : ''} controls playsinline preload="metadata"></video>`
      : p.poster ? `<img src="${p.poster}" alt="" loading="lazy" decoding="async">` : `<video src="${p.src}" muted playsinline preload="metadata"></video>`;
  }
  if (p.src) return `<img src="${p.src}" alt="${p.title}" loading="lazy" decoding="async">`;
  return `<span class="ph ph-${i % 6}" aria-hidden="true"></span>`;
};

$('#filters').innerHTML = [{ id: 'all', label: 'Todos' }, ...CATEGORIES]
  .map((c, i) => `<button class="filter" data-cat="${c.id}" aria-pressed="${i === 0}">${c.label}</button>`).join('');

grid.innerHTML = PORTFOLIO.map((p, i) => `
  <li class="work reveal" data-cat="${p.cat}" style="--ratio:${p.ratio || '1/1'}">
    <button class="work-open" data-i="${i}" aria-label="Ampliar: ${p.title}">
      ${media(p, i)}
      ${p.kind === 'video' ? '<span class="play" aria-hidden="true"></span>' : ''}
      ${p.src ? '' : '<span class="tag-demo">Demonstração</span>'}
      <span class="work-info"><span class="work-cat">${catLabel(p.cat)}</span><span class="work-title">${p.title}</span></span>
    </button>
    ${p.model ? `<button class="work-3d" data-model="${p.model}">Ver em 3D</button>` : ''}
  </li>`).join('');
observeReveal();

$$('.filter').forEach(b => b.addEventListener('click', () => {
  $$('.filter').forEach(x => x.setAttribute('aria-pressed', x === b));
  const cat = b.dataset.cat;
  $$('.work').forEach(w => { w.hidden = cat !== 'all' && w.dataset.cat !== cat; w.classList.add('in'); });
  grid.classList.remove('anim'); void grid.offsetWidth; grid.classList.add('anim');
}));

// Lightbox
const lb = $('#lightbox');
let lbIndex = 0;
const visibleWorks = () => $$('.work:not([hidden]) .work-open').map(b => +b.dataset.i);
function openLightbox(i) {
  lbIndex = i;
  const p = PORTFOLIO[i];
  $('.lb-media', lb).innerHTML = media(p, i, true);
  $('.lb-cat', lb).textContent = catLabel(p.cat);
  $('.lb-title', lb).textContent = p.title;
  $('.lb-note', lb).hidden = !!p.src;
  if (!lb.open) lb.showModal();
}
function stepLightbox(d) {
  const list = visibleWorks();
  openLightbox(list[(list.indexOf(lbIndex) + d + list.length) % list.length]);
}
grid.addEventListener('click', e => {
  const open = e.target.closest('.work-open');
  if (open) openLightbox(+open.dataset.i);
  const m = e.target.closest('.work-3d');
  if (m) { selectModel(m.dataset.model); $('#estudio').scrollIntoView({ behavior: 'smooth' }); }
});
$('.lb-prev').addEventListener('click', () => stepLightbox(-1));
$('.lb-next').addEventListener('click', () => stepLightbox(1));
$('.lb-close').addEventListener('click', () => lb.close());
lb.addEventListener('click', e => e.target === lb && lb.close());
lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') stepLightbox(-1); if (e.key === 'ArrowRight') stepLightbox(1); });
lb.addEventListener('close', () => ($('.lb-media', lb).innerHTML = '')); // para vídeos tocando

// ---------- Estúdio 3D ----------
const viewer = $('#viewer');
let studio = null, starting = null;
let model = MODELS[0], art = ARTS[0];

$('#model-tabs').innerHTML = MODELS.map((m, i) =>
  `<button class="chip" data-model="${m.id}" aria-pressed="${i === 0}">${m.label}</button>`).join('');
$('#art-list').innerHTML = ARTS.map((a, i) =>
  `<button class="art" data-art="${a.id}" aria-pressed="${i === 0}" aria-label="Arte ${a.label}"><canvas width="160" height="160"></canvas><span>${a.label}</span></button>`).join('');
$$('#art-list .art').forEach(async (b, i) => {
  const c = await artCanvas(ARTS[i], { w: 320, h: 320, bg: true }).catch(() => null);
  if (c) b.querySelector('canvas').getContext('2d').drawImage(c, 0, 0, 160, 160);
});

async function drawFallback() {
  const c = $('.fallback-art'), g = c.getContext('2d');
  const src = await artCanvas(art, { w: 900, h: 900, bg: true }).catch(() => null);
  g.clearRect(0, 0, c.width, c.height);
  if (src) g.drawImage(src, 0, 0, c.width, c.height);
  $('.fallback-label').textContent = model.label;
}

function selectModel(id) {
  model = MODELS.find(m => m.id === id) || model;
  $$('#model-tabs .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.model === model.id));
  studio ? studio.setModel(model) : drawFallback();
}
function selectArt(id) {
  art = ARTS.find(a => a.id === id) || art;
  $$('#art-list .art').forEach(b => b.setAttribute('aria-pressed', b.dataset.art === art.id));
  studio ? studio.setArt(art) : drawFallback();
}
$('#model-tabs').addEventListener('click', e => { const b = e.target.closest('[data-model]'); b && selectModel(b.dataset.model); });
$('#art-list').addEventListener('click', e => { const b = e.target.closest('[data-art]'); b && selectArt(b.dataset.art); });
$$('[data-view]').forEach(b => b.addEventListener('click', () => studio?.view(b.dataset.view)));
$$('[data-zoom]').forEach(b => b.addEventListener('click', () => studio?.zoom(b.dataset.zoom === 'in' ? 0.75 : 1.33)));
$('[data-reset]').addEventListener('click', () => studio?.reset());

// Versão leve: sem WebGL, pouca memória, economia de dados ou escolha do visitante.
const hasWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const weakDevice = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
let lite = !hasWebGL || localStorage.getItem('samy-lite') === '1' || (weakDevice && localStorage.getItem('samy-lite') !== '0');
const liteBtn = $('#lite-toggle');

async function start3D() {
  if (studio || starting || lite) return;
  viewer.classList.add('loading');
  starting = import('./studio3d.js')
    .then(({ initStudio }) => initStudio(viewer, model, art))
    .then(s => { if (lite) s.dispose(); else studio = s; })
    .catch(err => { console.error(err); $('.fallback-msg').textContent = 'Não foi possível carregar o 3D neste dispositivo. Exibindo a versão leve.'; setLite(true, false); })
    .finally(() => { starting = null; viewer.classList.remove('loading'); });
}

function setLite(on, remember = true) {
  lite = on;
  if (remember) localStorage.setItem('samy-lite', on ? '1' : '0');
  viewer.classList.toggle('lite', on);
  liteBtn.setAttribute('aria-pressed', on);
  liteBtn.textContent = on ? 'Ativar 3D' : 'Modo leve';
  if (on) { studio?.dispose(); studio = null; drawFallback(); }
  else start3D();
}
liteBtn.addEventListener('click', () => setLite(!lite));
$('.fallback-enable').addEventListener('click', () => setLite(false));
if (!hasWebGL) $('.fallback-enable').hidden = liteBtn.hidden = true;

viewer.classList.toggle('lite', lite);
liteBtn.setAttribute('aria-pressed', lite);
liteBtn.textContent = lite ? 'Ativar 3D' : 'Modo leve';
if (lite) drawFallback();
// Só baixa o Three.js quando o estúdio está perto de aparecer.
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); start3D(); } }, { rootMargin: '600px' }).observe(viewer);

// ---------- Formulário de orçamento ----------
const form = $('#form');
const status = $('#form-status');
const message = () => {
  const d = new FormData(form), get = k => (d.get(k) || '').trim();
  return `Olá, Samy! Meu nome é ${get('nome')}.\nServiço: ${get('servico')}\n\nMinha ideia: ${get('ideia')}`
    + (get('contato') ? `\n\nMeu contato: ${get('contato')}` : '');
};
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  window.open(wa(message()), '_blank', 'noopener');
  status.textContent = 'Abrindo o WhatsApp com sua mensagem…';
});
$('#send-email').addEventListener('click', () => {
  if (!form.reportValidity()) return;
  location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Orçamento — ' + serviceSelect.value)}&body=${encodeURIComponent(message())}`;
  status.textContent = 'Abrindo seu aplicativo de e-mail…';
});

if (CONTACT.whatsapp === '5500000000000') console.warn('[Samy] Configure os contatos reais em js/config.js');
