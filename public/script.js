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

/* ---------------- Lightbox: zoom, pinch, pan ---------------- */
const lb = $('#lightbox');
const stage = $('.lightbox__stage', lb);
const cap = $('.lightbox__caption', lb);
const count = $('.lightbox__count', lb);
const zIn = $('.lightbox__zoom-in', lb);
const zOut = $('.lightbox__zoom-out', lb);
const pct = $('.lightbox__pct', lb);
const MAX = 5, STEP = 1.6;
let group = [], idx = 0, lastFocus = null, media = null;
let scale = 1, tx = 0, ty = 0;            // current transform
const ptrs = new Map();                   // active pointers
let pinch = null, drag = null, swipe = null, lastTap = 0;

const apply = (animate = false) => {
  if (!media || media.tagName !== 'IMG') return;
  lb.classList.toggle('is-animating', animate);
  media.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  lb.classList.toggle('is-zoomed', scale > 1.01);
  zOut.disabled = scale <= 1.01;
  zIn.disabled = scale >= MAX - .01;
  pct.textContent = Math.round(scale * 100) + '%';
};
// keep the image covering the view once zoomed; centered at 1x
const clamp = () => {
  if (scale <= 1) { scale = 1; tx = 0; ty = 0; return; }
  const w = media.offsetWidth * scale, h = media.offsetHeight * scale;
  const sr = stage.getBoundingClientRect();
  const base = { x: media.offsetLeft, y: media.offsetTop }; // untransformed position in stage
  const minX = Math.min(0, sr.width - w) - base.x, maxX = Math.max(0, sr.width - w) - base.x;
  const minY = Math.min(0, sr.height - h) - base.y, maxY = Math.max(0, sr.height - h) - base.y;
  const cx = (sr.width - w) / 2 - base.x, cy = (sr.height - h) / 2 - base.y;
  tx = w <= sr.width ? cx : Math.min(maxX, Math.max(minX, tx));
  ty = h <= sr.height ? cy : Math.min(maxY, Math.max(minY, ty));
};
// zoom to a new scale, keeping the point (px,py) in stage coords fixed
const zoomAt = (next, px, py, animate = true) => {
  next = Math.min(MAX, Math.max(1, next));
  const ox = media.offsetLeft, oy = media.offsetTop;
  const ix = (px - ox - tx) / scale, iy = (py - oy - ty) / scale; // point in image coords
  scale = next;
  tx = px - ox - ix * scale; ty = py - oy - iy * scale;
  clamp(); apply(animate);
};
const center = () => { const r = stage.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

const show = i => {
  idx = (i + group.length) % group.length;
  const el = group[idx];
  const isVideo = el.dataset.type === 'video';
  stage.textContent = '';
  scale = 1; tx = 0; ty = 0;
  if (isVideo) {
    media = document.createElement('video');
    media.controls = true; media.autoplay = true; media.playsInline = true;
    if (el.dataset.poster) media.poster = el.dataset.poster;
  } else {
    media = document.createElement('img');
    media.alt = el.dataset.caption || '';
    media.decoding = 'async';
    media.draggable = false;
  }
  media.src = el.dataset.src;
  stage.appendChild(media);
  lb.classList.toggle('is-video', isVideo);
  cap.textContent = el.dataset.caption || '';
  count.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : '';
  apply();
};
const openLB = el => {
  group = $$(`[data-lightbox="${el.dataset.lightbox}"]`).filter(g => !g.hidden);
  lb.classList.toggle('is-single', group.length < 2);
  lastFocus = document.activeElement;
  lb.hidden = false;
  document.documentElement.classList.add('lb-open');
  show(Math.max(0, group.indexOf(el)));
  $('.lightbox__close', lb).focus();
};
const closeLB = () => {
  lb.hidden = true;
  stage.textContent = ''; media = null;
  document.documentElement.classList.remove('lb-open');
  ptrs.clear(); pinch = drag = swipe = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-lightbox]');
  if (el && !lb.contains(el)) { e.preventDefault(); openLB(el); }
});
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLB();
  else if (e.key === 'ArrowRight' && scale <= 1.01) show(idx + 1);
  else if (e.key === 'ArrowLeft' && scale <= 1.01) show(idx - 1);
  else if (e.key === '+' || e.key === '=') zoomAt(scale * STEP, ...center());
  else if (e.key === '-') zoomAt(scale / STEP, ...center());
  else if (e.key === 'Tab') { // keep focus inside the viewer
    const f = $$('button:not([disabled])', lb).filter(b => b.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
$('.lightbox__close', lb).addEventListener('click', closeLB);
$('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
$('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
zIn.addEventListener('click', () => zoomAt(scale * STEP, ...center()));
zOut.addEventListener('click', () => zoomAt(scale / STEP, ...center()));
pct.addEventListener('click', () => zoomAt(1, ...center()));

/* Pointer gestures on the stage (touch, pen and mouse) */
stage.addEventListener('pointerdown', e => {
  if (!media || media.tagName !== 'IMG') return;
  stage.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, local(e));
  if (ptrs.size === 2) {
    const [p1, p2] = [...ptrs.values()];
    pinch = { d: Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), s: scale, mx: (p1[0] + p2[0]) / 2, my: (p1[1] + p2[1]) / 2, tx, ty };
    drag = swipe = null;
  } else if (ptrs.size === 1) {
    const [x, y] = local(e);
    if (scale > 1.01) { drag = { x, y, tx, ty, moved: false }; lb.classList.add('is-dragging'); }
    else swipe = { x, y, t: Date.now() };
  }
});
stage.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, local(e));
  if (pinch && ptrs.size >= 2) {
    const [p1, p2] = [...ptrs.values()];
    const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    // restore the pinch start state, zoom around the start midpoint, then follow the fingers
    scale = pinch.s; tx = pinch.tx; ty = pinch.ty;
    const next = Math.min(MAX, Math.max(1, pinch.s * d / pinch.d));
    const ox = media.offsetLeft, oy = media.offsetTop;
    const ix = (pinch.mx - ox - tx) / scale, iy = (pinch.my - oy - ty) / scale;
    scale = next; tx = mx - ox - ix * scale; ty = my - oy - iy * scale;
    clamp(); apply();
  } else if (drag) {
    const [x, y] = local(e);
    if (Math.abs(x - drag.x) > 8 || Math.abs(y - drag.y) > 8) drag.moved = true;
    tx = drag.tx + (x - drag.x); ty = drag.ty + (y - drag.y);
    clamp(); apply();
  }
});
const endPtr = e => {
  if (!ptrs.has(e.pointerId)) return;
  const [x, y] = ptrs.get(e.pointerId);
  ptrs.delete(e.pointerId);
  lb.classList.remove('is-dragging');
  if (pinch) { if (ptrs.size < 2) pinch = null; if (ptrs.size === 1 && scale > 1.01) { const [p] = [...ptrs.values()]; drag = { x: p[0], y: p[1], tx, ty }; } return; }
  if (drag) {
    const wasTap = !drag.moved && e.type === 'pointerup';
    drag = null;
    if (wasTap) {                                   // double-tap while zoomed: back to fit
      const now = Date.now();
      if (now - lastTap < 300) { zoomAt(1, x, y); lastTap = 0; } else lastTap = now;
    }
    return;
  }
  if (swipe && e.type === 'pointerup') {
    const dx = x - swipe.x, dy = y - swipe.y, quick = Date.now() - swipe.t < 500;
    swipe = null;
    if (group.length > 1 && quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { show(idx + (dx < 0 ? 1 : -1)); return; }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const now = Date.now();
      if (now - lastTap < 300) { zoomAt(scale > 1.01 ? 1 : 2.5, x, y); lastTap = 0; }   // double-tap
      else {
        lastTap = now;
        // single tap on the dark area (not the image) closes, after the double-tap window
        const r = media.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        const ax = x + sr.left, ay = y + sr.top;
        const onImg = ax >= r.left && ax <= r.right && ay >= r.top && ay <= r.bottom;
        if (!onImg) setTimeout(() => { if (lastTap === now && scale <= 1.01) closeLB(); }, 310);
      }
    }
  }
};
stage.addEventListener('pointerup', endPtr);
stage.addEventListener('pointercancel', endPtr);

/* Mouse wheel / trackpad zoom */
stage.addEventListener('wheel', e => {
  if (!media || media.tagName !== 'IMG') return;
  e.preventDefault();
  zoomAt(scale * Math.exp(-e.deltaY * 0.0022), ...local(e), false);
}, { passive: false });

/* Re-fit when the phone rotates or the window resizes */
window.addEventListener('resize', () => { if (!lb.hidden && media) { clamp(); apply(); } });
}
