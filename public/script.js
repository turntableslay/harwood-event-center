/* =========================================================
   Harwood Event Center — site script
   All content lives in index.html so search engines and AI
   crawlers can read it. This file only adds behavior:
   menu, hero slideshow, gallery filter, lightbox.
   ========================================================= */
{
document.documentElement.classList.remove('no-js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* Year */
const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

/* Nav: solid on scroll + mobile bar */
const nav = $('.nav');
const mbar = $('.mbar');
const hero = $('.hero');
const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('is-solid', y > 40);
  if (mbar) mbar.classList.toggle('is-on', y > (hero ? hero.offsetHeight * .6 : 400));
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mobile menu */
const toggle = $('.nav__toggle');
const menu = $('#mobile-menu');
const setMenu = open => {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.hidden = !open;
  if (open) nav.classList.add('is-solid'); else onScroll();
};
toggle.addEventListener('click', () => setMenu(menu.hidden));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

/* Hero slideshow */
const slides = $$('.hero__slide');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (slides.length > 1 && !reduce) {
  let i = 0;
  // start loading the other slides once the page has settled
  window.addEventListener('load', () => slides.forEach(s => { s.loading = 'eager'; }));
  setInterval(() => {
    slides[i].classList.remove('is-active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('is-active');
  }, 6500);
}

/* Reveal on scroll */
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
}, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => revealIO.observe(el));

/* Current section in nav */
const links = $$('.nav__links a');
const sectionIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['venue', 'spaces', 'floor-plan', 'gallery', 'faq', 'visit'].forEach(id => { const s = document.getElementById(id); if (s) sectionIO.observe(s); });

/* ---------------- Gallery filter ---------------- */
const tiles = $$('#gallery-grid .tile');
const empty = $('#gallery-empty');
const videoBtn = $('.filter[data-filter="video"]');
if (videoBtn) videoBtn.hidden = !tiles.some(t => t.dataset.type === 'video');

$$('.filter').forEach(b => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  $$('.filter').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
  let shown = 0;
  tiles.forEach(t => { const on = f === 'all' || t.dataset.type === f; t.hidden = !on; if (on) shown++; });
  empty.hidden = shown > 0;
}));

/* Video tiles: preview on hover */
tiles.filter(t => t.dataset.type === 'video').forEach(t => {
  const v = $('video', t); if (!v) return;
  t.addEventListener('mouseenter', () => v.play().catch(() => {}));
  t.addEventListener('mouseleave', () => v.pause());
});

/* ---------------- Lightbox ---------------- */
const lb = $('#lightbox');
const stage = $('.lightbox__stage', lb);
const cap = $('.lightbox__caption', lb);
let group = [], idx = 0, lastFocus = null;

const show = i => {
  idx = (i + group.length) % group.length;
  const el = group[idx];
  stage.textContent = '';
  let media;
  if (el.dataset.type === 'video') {
    media = document.createElement('video');
    media.controls = true; media.autoplay = true; media.playsInline = true;
    if (el.dataset.poster) media.poster = el.dataset.poster;
  } else {
    media = document.createElement('img');
    media.alt = el.dataset.caption || '';
  }
  media.src = el.dataset.src;
  stage.appendChild(media);
  cap.textContent = el.dataset.caption || '';
};
const openLB = el => {
  group = $$(`[data-lightbox="${el.dataset.lightbox}"]`).filter(g => !g.hidden);
  lb.classList.toggle('is-single', group.length < 2);
  lastFocus = document.activeElement;
  show(group.indexOf(el));
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.lightbox__close', lb).focus();
};
const closeLB = () => {
  lb.hidden = true;
  stage.textContent = '';
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-lightbox]');
  if (el) { e.preventDefault(); openLB(el); }
});
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLB();
  if (e.key === 'ArrowRight') show(idx + 1);
  if (e.key === 'ArrowLeft') show(idx - 1);
});
$('.lightbox__close', lb).addEventListener('click', closeLB);
$('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
$('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) closeLB(); });

let sx = null;
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (sx === null || group.length < 2) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  sx = null;
});
}
