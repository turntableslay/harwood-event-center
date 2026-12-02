/* =========================================================
   Harwood Event Center — site script
   ========================================================= */

/* ---------------------------------------------------------
   1) TRIPLESEAT EVENT REQUEST FORM
   Every "Event Request" / "Book an Event" button that has
   the data-book attribute opens this link in a new tab.
   Swap in Harwood's own Tripleseat form link here.
   --------------------------------------------------------- */
const TRIPLESEAT_URL = 'https://xoxodallas.tripleseat.com/dynamic_party_request/6976';

/* ---------------------------------------------------------
   2) GALLERY — photos & videos from past events
   Add items to this list. Put files in img/gallery/ or
   video/ and point to them here.

   Photo:  { type: 'photo', src: 'img/gallery/name.webp', caption: 'Event name' }
   Video:  { type: 'video', src: 'video/name.mp4', poster: 'img/gallery/name-poster.webp', caption: 'Event name' }

   Keep videos short (15–60s), MP4 (H.264), under ~15 MB each.
   --------------------------------------------------------- */
const GALLERY = [
  { type: 'photo', src: 'img/dj-stage.webp',        thumb: 'img/dj-stage-sm.webp',        caption: 'Live DJ set on the main stage' },
  { type: 'photo', src: 'img/booths.webp',          thumb: 'img/booths-sm.webp',          caption: 'Booth row, set for a night out' },
  { type: 'photo', src: 'img/main-floor.webp',      thumb: 'img/main-floor-sm.webp',      caption: 'Doors open on the main floor' },
  { type: 'photo', src: 'img/aquarium-lounge.webp', thumb: 'img/aquarium-lounge-sm.webp', caption: 'Aquarium lounge' },
  { type: 'photo', src: 'img/bar.webp',             thumb: 'img/bar-sm.webp',             caption: 'Bar set for service' },
  { type: 'photo', src: 'img/vip-lounge.webp',      thumb: 'img/vip-lounge-sm.webp',      caption: 'VIP lounge by the stage' },
  // { type: 'video', src: 'video/recap.mp4', poster: 'img/gallery/recap-poster.webp', caption: 'Event recap' },
];

/* ========================================================= */

document.documentElement.classList.remove('no-js');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* Booking links */
$$('[data-book]').forEach(a => {
  a.href = TRIPLESEAT_URL;
  a.target = '_blank';
  a.rel = 'noopener';
});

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
  setInterval(() => {
    slides[i].classList.remove('is-active');
    i = (i + 1) % slides.length;
    slides[i].classList.add('is-active');
  }, 6500);
}

/* Reveal on scroll */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => io.observe(el));

/* Current section in nav */
const links = $$('.nav__links a');
const secIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['venue', 'spaces', 'floor-plan', 'gallery', 'visit'].forEach(id => { const s = document.getElementById(id); if (s) secIO.observe(s); });

/* ---------------- Gallery ---------------- */
const grid = $('#gallery-grid');
const empty = $('#gallery-empty');

function renderGallery(filter = 'all') {
  const items = GALLERY.filter(g => filter === 'all' || g.type === filter);
  grid.innerHTML = '';
  empty.hidden = items.length > 0;
  items.forEach((g, n) => {
    const fig = document.createElement('figure');
    fig.className = 'tile';
    fig.style.animationDelay = (n * 60) + 'ms';
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label', (g.type === 'video' ? 'Play video: ' : 'View photo: ') + (g.caption || ''));
    fig.dataset.lightbox = 'gallery';
    fig.dataset.type = g.type;
    fig.dataset.src = g.src;
    fig.dataset.caption = g.caption || '';
    if (g.type === 'video') {
      fig.dataset.poster = g.poster || '';
      fig.innerHTML = `
        <video src="${g.src}" ${g.poster ? `poster="${g.poster}"` : ''} muted loop playsinline preload="metadata"></video>
        <span class="tile__badge">Video</span>
        <span class="tile__play" aria-hidden="true"></span>`;
      const v = $('video', fig);
      fig.addEventListener('mouseenter', () => v.play().catch(() => {}));
      fig.addEventListener('mouseleave', () => { v.pause(); });
    } else {
      fig.innerHTML = `<img src="${g.thumb || g.src}" alt="${g.caption || 'Event photo'}" loading="lazy">`;
    }
    if (g.caption) fig.insertAdjacentHTML('beforeend', `<figcaption class="tile__cap">${g.caption}</figcaption>`);
    grid.appendChild(fig);
  });
  // Hide the Videos filter until there are videos to show
  const vf = $('.filter[data-filter="video"]');
  if (vf) vf.hidden = !GALLERY.some(g => g.type === 'video');
}

$$('.filter').forEach(b => b.addEventListener('click', () => {
  $$('.filter').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
  renderGallery(b.dataset.filter);
}));
renderGallery();

/* ---------------- Lightbox ---------------- */
const lb = $('#lightbox');
const stage = $('.lightbox__stage', lb);
const cap = $('.lightbox__caption', lb);
let group = [], idx = 0, lastFocus = null;

function show(i) {
  idx = (i + group.length) % group.length;
  const el = group[idx];
  const type = el.dataset.type || 'photo';
  stage.innerHTML = type === 'video'
    ? `<video src="${el.dataset.src}" ${el.dataset.poster ? `poster="${el.dataset.poster}"` : ''} controls autoplay playsinline></video>`
    : `<img src="${el.dataset.src}" alt="${el.dataset.caption || ''}">`;
  cap.textContent = el.dataset.caption || '';
}
function openLB(el) {
  const name = el.dataset.lightbox;
  group = $$(`[data-lightbox="${name}"]`);
  lb.classList.toggle('is-single', group.length < 2);
  lastFocus = document.activeElement;
  show(group.indexOf(el));
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.lightbox__close', lb).focus();
}
function closeLB() {
  lb.hidden = true;
  stage.innerHTML = '';
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-lightbox]');
  if (el) { e.preventDefault(); openLB(el); }
});
document.addEventListener('keydown', e => {
  if (lb.hidden) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.tile')) { e.preventDefault(); openLB(e.target); }
    return;
  }
  if (e.key === 'Escape') closeLB();
  if (e.key === 'ArrowRight') show(idx + 1);
  if (e.key === 'ArrowLeft') show(idx - 1);
});
$('.lightbox__close', lb).addEventListener('click', closeLB);
$('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
$('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) closeLB(); });

// swipe
let sx = null;
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (sx === null || group.length < 2) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  sx = null;
});
