// Shared "Signal Room" page core: content hydration, smooth scroll, nav/menu, cursor,
// channel indicator, heading reveals, page curtain and the optional WebGL portrait stage.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initCursor, initMagnetic } from './cursor.js';
import { splitWords } from './split.js';

gsap.registerPlugin(ScrollTrigger);
// limitCallbacks keeps onEnter/onLeave from firing on every intermediate scroll position, and the
// resize debounce stops a mobile address bar sliding away from forcing a full re-measure of the page.
ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });
export { gsap, ScrollTrigger };

export const root = document.documentElement;
export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
export const base = () => window.SITE_BASE || '/';
export const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const loadScript = (src) => new Promise((res) => {
  const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.body.appendChild(s);
});

/** Wait for admin content, then run the original hydration scripts (site.js, main.js). */
export async function loadSite() {
  await withTimeout(window.SITE_READY || Promise.resolve(), 8000);
  await loadScript(base() + 'js/site.js');
  await loadScript(base() + 'js/main.js');
  decorateButtons();
  if (reduced) $$('.rv-track').forEach((t) => { const k = [...t.children]; k.slice(k.length / 2).forEach((c) => c.remove()); });
}

export function decorateButtons(scope = document) {
  $$('.btn', scope).forEach((b) => {
    const t = b.textContent.trim();
    if (!t || b.querySelector('.bt')) return;
    b.setAttribute('aria-label', t);
    b.innerHTML = `<span class="bt" aria-hidden="true"><span>${esc(t)}</span><span>${esc(t)}</span></span><i class="b-ar" aria-hidden="true">↗</i>`;
  });
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

/** Lazy-load the WebGL portrait stage when the device/preferences allow it. */
export async function maybeStage({ image, fit, lineY, onProgress = () => {} }) {
  const saveData = navigator.connection && navigator.connection.saveData;
  const forceLite = /[?&]nogl\b/.test(location.search); // QA switch for the non-WebGL fallback
  if (reduced || saveData || forceLite || !webglOK()) return null;
  try {
    const { createStage } = await import('./stage.js');
    const accent = getComputedStyle(root).getPropertyValue('--or').trim() || '#ffb400';
    const stage = await withTimeout(createStage({ canvas: $('#stage'), image, accent, mobile, fit, lineY, onProgress }), 12000);
    if (stage && stage.hasPortrait) root.classList.add('fx-gl');
    else if (stage) root.classList.add('fx-gl-np');
    if (stage) window.addEventListener('pagehide', (e) => { if (!e.persisted) stage.dispose(); });
    return stage || null;
  } catch (e) { console.warn('[fx] WebGL stage disabled:', e); return null; }
}

/** Smooth scrolling (skipped for reduced motion). Starts stopped. */
export function createLenis() {
  if (reduced) return null;
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  return lenis;
}

/** Inner-page curtain (the full counter loader is reserved for the home page). */
export function curtainOut() {
  const el = $('#curtain');
  root.classList.remove('fx-loading');
  if (!el) return Promise.resolve();
  if (reduced) { el.remove(); return Promise.resolve(); }
  return new Promise((resolve) => {
    gsap.timeline({ onComplete: () => el.remove() })
      .to(el.querySelectorAll('.cu-in > *'), { yPercent: -120, opacity: 0, duration: 0.6, ease: 'expo.in', stagger: 0.05 }, 0)
      .add(resolve, 0.45)
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 0.35);
  });
}

/** Nav, menu, cursor, magnetic buttons, clock, channel indicator, heading reveals. */
export function initChrome(lenis) {
  initCursor();
  initMagnetic($$('.btn, .nav-cta, .burger'));
  initMenu(lenis);
  initClock();
  initPageLinks();

  const navLabel = $('.nav-ch-i'), navTitle = $('.nav-ch-t'), prog = $('.nav-prog i');
  $$('[data-ch]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: (s) => { if (s.isActive && navLabel) { navLabel.textContent = sec.dataset.ch; navTitle.textContent = sec.dataset.chT || ''; } }
    });
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { if (prog) prog.style.transform = `scaleX(${s.progress})`; } });
  ScrollTrigger.create({ start: 80, end: 'max', onToggle: (s) => $('.nav').classList.toggle('scrolled', s.isActive) });

  $$('.st.big, .cl-h').forEach((h) => revealWords(h));

  // In-page navigation. Delegated, so links rendered later (services, work, the menu) all work,
  // and the menu is closed + smooth scrolling restarted before the jump on touch devices.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || (a.target && a.target !== '_self')) return;
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    let t = null;
    try { t = $(id); } catch { return; }
    if (!t) return;
    e.preventDefault();
    closeMenu();
    if (lenis) { lenis.start(); lenis.scrollTo(t, { offset: -60, force: true }); }
    else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', id);
  });
  initSpy();
  if (!reduced) gsap.fromTo('.rings', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'center center', scrub: true } });
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

export function revealWords(h, opts = {}) {
  const w = splitWords(h);
  if (reduced || !w.length) return w;
  gsap.set(w, { yPercent: 110 });
  ScrollTrigger.create({ trigger: h, start: opts.start || 'top 85%', once: true, onEnter: () => gsap.to(w, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06, delay: opts.delay || 0 }) });
  return w;
}

/** Hero: drive the WebGL stage by scroll and pause it when the hero is out of view. */
export function bindHeroStage(stage, hero) {
  const heroProg = () => Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
  ScrollTrigger.create({
    trigger: hero, start: 'top bottom', end: 'bottom top',
    onUpdate: () => { stage && stage.setProgress(heroProg()); },
    onToggle: (s) => { stage && stage.setActive(s.isActive); const c = $('#stage'); c && c.classList.toggle('off', !s.isActive); }
  });
  stage && stage.setProgress(heroProg());
}

/** Menu scroll-spy: highlights the section you are reading (same `.on` styling as the old active page link). */
function initSpy() {
  const links = $$('.menu-links a[data-sec]');
  const secs = links.map((a) => ({ a, el: document.getElementById(a.dataset.sec) })).filter((s) => s.el);
  if (secs.length < 2) return;
  let cur = null;
  const update = () => {
    const y = window.innerHeight * 0.42;
    let pick = secs[0];
    secs.forEach((s) => { if (s.el.getBoundingClientRect().top <= y) pick = s; });
    if (pick === cur) return;
    cur = pick;
    secs.forEach(({ a }) => {
      const on = a === pick.a;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
  update();
}

/** Closes the mobile menu, if it is open. Set up by initMenu. */
export let closeMenu = () => {};

function initMenu(lenis) {
  const menu = $('#menu'), burger = $('.burger');
  if (!menu || !burger) return;
  menu.setAttribute('data-lenis-prevent', ''); // the menu scrolls natively when it is taller than the screen
  new MutationObserver(() => {
    const open = menu.classList.contains('open');
    root.classList.toggle('menu-open', open);
    if (open) menu.scrollTop = 0;
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => { const a = $('.menu-links a', menu); a && a.focus({ preventScroll: true }); }, 350);
  }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  const shut = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  closeMenu = () => { if (menu.classList.contains('open')) shut(); };
  const close = () => { if (menu.classList.contains('open')) { shut(); burger.focus(); } };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $$('a', menu).forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));
}

/** Page-to-page transition: a curtain rises over the page, the next page lifts its own curtain on load. */
function initPageLinks() {
  if (reduced || initPageLinks.done) return;
  initPageLinks.done = true;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let url; try { url = new URL(a.getAttribute('href'), location.href); } catch { return; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page (hash links)
    if (/^\/(admin|api)(\/|$)/.test(url.pathname)) return;
    e.preventDefault();
    if (initPageLinks.leaving) return;
    initPageLinks.leaving = true;
    let gone = false;
    const go = () => { if (!gone) { gone = true; location.href = url.href; } };
    const w = document.createElement('div');
    w.className = 'wipe'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<i></i><span class="logo">Sikandar<span>.</span></span>';
    document.body.appendChild(w);
    gsap.timeline({ onComplete: go })
      .fromTo(w, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'expo.inOut' })
      .fromTo(w.querySelector('.logo'), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'expo.out' }, 0.35);
    setTimeout(go, 1500); // never strand the visitor behind the curtain
  });
  // coming back with the browser's back button restores the page from cache: drop any leftover curtain
  window.addEventListener('pageshow', (e) => { if (e.persisted) { $$('.wipe').forEach((w) => w.remove()); initPageLinks.leaving = false; } });
}

function initClock() {
  const els = $$('#pkt, .pkt'); if (!els.length) return;
  let fmt;
  try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' }); } catch { return; }
  const tick = () => { const t = fmt.format(new Date()); els.forEach((el) => (el.textContent = t)); };
  tick(); setInterval(tick, 20000);
}

export function fail(e) {
  console.error('[fx] boot failed', e);
  root.classList.remove('fx-loading');
  ['loader', 'curtain'].forEach((id) => { const l = document.getElementById(id); l && l.remove(); });
}
