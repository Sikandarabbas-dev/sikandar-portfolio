// Home page experience — "Signal Room".
// Content still comes from the admin panel (window.SITE via js/site-data.js and js/site.js);
// this module only adds presentation: loader, WebGL portrait stage, smooth scroll and motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createLoader } from './loader.js';
import { initCursor, initMagnetic } from './cursor.js';
import { splitChars, splitWords } from './split.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const base = window.SITE_BASE || '/';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const loader = createLoader({ reduced });
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const loadScript = (src) => new Promise((res) => {
  const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.body.appendChild(s);
});

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

async function boot() {
  // 1. Admin content
  await withTimeout(window.SITE_READY || Promise.resolve(), 8000);
  loader.set('content', 1);
  await loadScript(base + 'js/site.js');   // fills [data-k], images, lists from window.SITE
  await loadScript(base + 'js/main.js');   // menu toggle, counters, reveals, brands marquee
  decorate();

  const fonts = document.fonts ? withTimeout(document.fonts.ready, 3000) : Promise.resolve();
  fonts.then(() => loader.set('fonts', 1));

  // 2. WebGL portrait stage (lazy-loaded; skipped for reduced motion / no WebGL)
  let stage = null;
  const profile = (window.SITE && window.SITE.images && window.SITE.images.profile) || '';
  const saveData = navigator.connection && navigator.connection.saveData;
  const forceLite = /[?&]nogl\b/.test(location.search); // QA switch: test the non-WebGL fallback
  if (!reduced && !saveData && !forceLite && webglOK()) {
    try {
      const { createStage } = await import('./stage.js');
      const accent = getComputedStyle(root).getPropertyValue('--or').trim() || '#ffb400';
      stage = await withTimeout(createStage({ canvas: $('#stage'), image: profile, accent, mobile, onProgress: (p) => loader.set('portrait', p) }), 12000);
      if (stage && stage.hasPortrait) root.classList.add('fx-gl');
      else if (stage) root.classList.add('fx-gl-np');
    } catch (e) { console.warn('[fx] WebGL stage disabled:', e); stage = null; }
  }
  loader.set('portrait', 1);
  await fonts;

  // 3. Smooth scroll
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  prepareIntro(stage);
  await loader.finish();
  root.classList.remove('fx-loading');
  lenis && lenis.start();
  playIntro(stage);
  initScroll(stage, lenis);
  initCursor();
  initMagnetic($$('.btn, .nav-cta, .burger'));
  initMenu(lenis);
  initClock();
  try { sessionStorage.setItem('sa_seen', '1'); } catch {}
  window.addEventListener('pagehide', (e) => { if (stage && !e.persisted) stage.dispose(); });
}

// ------------------------------------------------------------------ DOM polish after hydration
function decorate() {
  // Role line "A | B | C" -> separate lines (same text, better hierarchy)
  const roles = $('.roles');
  if (roles) {
    const parts = roles.textContent.split('|').map((s) => s.trim()).filter(Boolean);
    roles.innerHTML = parts.map((p) => `<span>${p.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>`).join('');
  }
  // Buttons: rolling label
  $$('.btn').forEach((b) => {
    const t = b.textContent.trim();
    if (!t || b.querySelector('.bt')) return;
    b.setAttribute('aria-label', t);
    b.innerHTML = `<span class="bt" aria-hidden="true"><span>${t}</span><span>${t}</span></span><i class="b-ar" aria-hidden="true">↗</i>`;
  });
  // Featured strip count
  const n = $$('.strip .th').length, wc = $('.work-count');
  if (wc) wc.textContent = String(n).padStart(2, '0') + ' frames';
  $$('.strip .th').forEach((a) => { a.setAttribute('data-cursor', 'View'); const i = a.querySelector('img'); if (i) { i.loading = 'lazy'; i.decoding = 'async'; } });
  // Back-to-top / WhatsApp buttons created by site.js are kept; brand marquee dots
  // Reduced motion: the review columns don't scroll, so drop the duplicated loop copy
  if (reduced) $$('.rv-track').forEach((t) => { const k = [...t.children]; k.slice(k.length / 2).forEach((c) => c.remove()); });
}

// ------------------------------------------------------------------ Intro
let introChars = { back: [], front: [] };
function prepareIntro(stage) {
  introChars.back = splitChars($('.hn-back'));
  introChars.front = splitChars($('.hn-front'));
  if (reduced) return;
  gsap.set([...introChars.back, ...introChars.front], { yPercent: 115 });
  gsap.set('.hero-meta > *, .hero-foot > *, .hud i', { autoAlpha: 0, y: 24 });
  gsap.set('.nav', { yPercent: -120 });
  if (!stage) gsap.set('.hero-photo', { autoAlpha: 0, scale: 1.04 });
}
function playIntro(stage) {
  if (reduced) { if (stage) stage.reveal = 1; return; }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to(introChars.back, { yPercent: 0, duration: 1.4, stagger: 0.045 }, 0)
    .to(introChars.front, { yPercent: 0, duration: 1.4, stagger: 0.05 }, 0.45)
    .to('.nav', { yPercent: 0, duration: 1.2 }, 0.6)
    .to('.hud i', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.7)
    .to('.hero-meta > *', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.85)
    .to('.hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 1.05);
  if (stage) tl.to(stage, { reveal: 1, duration: 2.6, ease: 'power2.inOut' }, 0.1);
  else tl.to('.hero-photo', { autoAlpha: 1, scale: 1, duration: 1.8 }, 0.2);
}

// ------------------------------------------------------------------ Scroll story
function initScroll(stage, lenis) {
  const navLabel = $('.nav-ch-i'), navTitle = $('.nav-ch-t'), prog = $('.nav-prog i');

  // channel indicator in the nav
  $$('[data-ch]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => { if (s.isActive && navLabel) { navLabel.textContent = sec.dataset.ch; navTitle.textContent = sec.dataset.chT || ''; } }
    });
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { if (prog) prog.style.transform = `scaleX(${s.progress})`; } });
  ScrollTrigger.create({ start: 80, end: 'max', onToggle: (s) => $('.nav').classList.toggle('scrolled', s.isActive) });

  // hero: portrait recedes, name layers split apart
  // (start 'top bottom' keeps the trigger active at scroll 0; progress is measured from the top of the page)
  const hero = $('#hero');
  const heroProg = () => Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
  ScrollTrigger.create({
    trigger: hero, start: 'top bottom', end: 'bottom top',
    onUpdate: () => { stage && stage.setProgress(heroProg()); },
    onToggle: (s) => { stage && stage.setActive(s.isActive); $('#stage').classList.toggle('off', !s.isActive); }
  });
  stage && stage.setProgress(heroProg());
  if (!reduced) {
    const htl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    htl.to('.hn-back', { yPercent: -40, xPercent: -6, opacity: 0.15, ease: 'none' }, 0)
      .to('.hn-front', { yPercent: 30, xPercent: 8, ease: 'none' }, 0)
      .to('.hero-meta, .hero-foot, .hud', { opacity: 0, y: -40, ease: 'none' }, 0)
      .to('.hero-photo', { yPercent: 8, scale: 0.92, opacity: 0, ease: 'none' }, 0);
  }

  // big headings: word reveal
  $$('.st.big, .cl-h').forEach((h) => {
    const w = splitWords(h);
    if (reduced || !w.length) return;
    gsap.set(w, { yPercent: 110 });
    ScrollTrigger.create({ trigger: h, start: 'top 85%', once: true, onEnter: () => gsap.to(w, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 }) });
  });

  if (reduced) return;

  // services "frequencies": live waveforms
  const rows = $$('.fq');
  const waves = rows.map((r, i) => ({ path: $('.fq-w path', r), amp: 3, target: 3, f: 0.05 + i * 0.035, sp: 0.9 + i * 0.35 }));
  rows.forEach((r, i) => {
    r.addEventListener('pointerenter', () => (waves[i].target = 13));
    r.addEventListener('pointerleave', () => (waves[i].target = 3));
    r.addEventListener('focusin', () => (waves[i].target = 13));
    r.addEventListener('focusout', () => (waves[i].target = 3));
  });
  let wavesOn = false;
  ScrollTrigger.create({ trigger: '.freq', start: 'top bottom', end: 'bottom top', onToggle: (s) => (wavesOn = s.isActive) });
  gsap.ticker.add((t) => {
    if (!wavesOn) return;
    waves.forEach((w) => {
      if (!w.path) return;
      w.amp += (w.target - w.amp) * 0.08;
      let d = '';
      for (let x = 0; x <= 200; x += 4) {
        const env = Math.sin((x / 200) * Math.PI);
        d += (x ? 'L' : 'M') + x + ' ' + (20 + Math.sin(x * w.f + t * w.sp * 3) * w.amp * env).toFixed(2);
      }
      w.path.setAttribute('d', d);
    });
  });
  gsap.from('.fq', { scrollTrigger: { trigger: '.freq', start: 'top 80%', once: true }, y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 });

  // featured work: pinned horizontal film strip with curved perspective (desktop)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const strip = $('.strip'), pin = $('.work-pin');
    if (!strip || !pin) return;
    const cards = $$('.strip .th, .strip-end');
    const dist = () => Math.max(0, strip.scrollWidth - window.innerWidth);
    const curve = () => {
      const cx = window.innerWidth / 2;
      cards.forEach((c) => {
        const b = c.getBoundingClientRect(), o = (b.left + b.width / 2 - cx) / cx;
        gsap.set(c, { rotateY: gsap.utils.clamp(-28, 28, o * -22), z: -Math.abs(o) * 140, transformPerspective: 1400 });
      });
    };
    const tw = gsap.to(strip, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, refreshPriority: 1, onUpdate: curve, onRefresh: curve }
    });
    curve();
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(cards, { clearProps: 'transform' }); gsap.set(strip, { clearProps: 'transform' }); };
  });

  // reviews wall: tilt settles as it enters
  gsap.fromTo('.rv-wrap', { rotateX: 38, yPercent: 8 }, { rotateX: 20, yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.rv-stage', start: 'top bottom', end: 'bottom top', scrub: true } });

  // brands marquee: speed + skew react to scroll velocity
  const mt = $('#brands');
  if (mt && mt.children.length) {
    const loop = gsap.to(mt, { xPercent: -50, repeat: -1, duration: Math.max(18, mt.children.length * 2.2), ease: 'none' });
    const skew = gsap.quickTo(mt, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      trigger: '.marq', start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => { const v = s.getVelocity(); loop.timeScale(1 + Math.min(4, Math.abs(v) / 600)); skew(gsap.utils.clamp(-12, 12, v / -220)); },
      onToggle: (s) => (s.isActive ? loop.play() : loop.pause())
    });
  }

  // closing: rings expand with scroll
  gsap.fromTo('.rings', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'center center', scrub: true } });

  // in-page anchor links through Lenis
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t, { offset: -60 }) : t.scrollIntoView();
  }));

  // refresh after late images change layout
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// ------------------------------------------------------------------ Menu
function initMenu(lenis) {
  const menu = $('#menu'), burger = $('.burger');
  if (!menu || !burger) return;
  // main.js toggles .open on click; keep scroll lock + Escape in sync with it
  new MutationObserver(() => {
    const open = menu.classList.contains('open');
    root.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => { const a = $('.menu-links a', menu); a && a.focus({ preventScroll: true }); }, 350);
  }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  const close = () => { if (menu.classList.contains('open')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus(); } };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));
}

// ------------------------------------------------------------------ Lahore local time
function initClock() {
  const el = $('#pkt'); if (!el) return;
  let fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' }); } catch { return; }
  const tick = () => (el.textContent = fmt.format(new Date()));
  tick(); setInterval(tick, 20000);
}

boot().catch((e) => {
  console.error('[fx] boot failed', e);
  root.classList.remove('fx-loading');
  const l = document.getElementById('loader'); l && l.remove();
});
