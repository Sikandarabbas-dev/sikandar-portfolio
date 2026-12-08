// About page — "Origin". Same admin content (about_* keys, acards); presentation only.
import { gsap, ScrollTrigger, $, $$, reduced, mobile, root, withTimeout, loadSite, createLenis, initChrome, curtainOut, esc, fail } from './core.js';
import { splitWords } from './split.js';

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

async function boot() {
  await loadSite();
  const fonts = document.fonts ? withTimeout(document.fonts.ready, 3000) : Promise.resolve();
  await fonts;

  const lenis = createLenis();
  const h1 = buildHeading();
  if (!reduced) {
    gsap.set(h1, { yPercent: 110 });
    gsap.set('.ab-x', { opacity: 0 });
    gsap.set('.ab-hero .ey, .ab-sub, .ab-badge, .hero-foot > *, .hud i', { autoAlpha: 0, y: 24 });
    gsap.set('.ab-ln.h1, .ab-ln.h2', { scaleX: 0 });
    gsap.set('.ab-ln.v1, .ab-ln.v2', { scaleY: 0 });
    gsap.set('.ab-3d', { rotationX: 38, z: -160 });
  }
  await curtainOut();
  lenis && lenis.start();
  if (!reduced) {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.ab-ln.h1, .ab-ln.h2', { scaleX: 1, duration: 1.6, stagger: 0.12, ease: 'expo.inOut' }, 0)
      .to('.ab-ln.v1, .ab-ln.v2', { scaleY: 1, duration: 1.6, stagger: 0.12, ease: 'expo.inOut' }, 0.1)
      .to('.ab-3d', { rotationX: 0, z: 0, duration: 2, ease: 'power3.out' }, 0.15)
      .to(h1, { yPercent: 0, duration: 1.3, stagger: 0.07 }, 0.2)
      .to('.ab-x', { opacity: 1, duration: 1.2, stagger: 0.04, ease: 'power2.out' }, 0.9)
      .to('.ab-hero .ey, .ab-sub, .ab-badge', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.6)
      .to('.hud i, .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.8);
  }

  initChrome(lenis);
  initHero();
  initTransitions();
  initStory();
  initMission();
  initJourney();
  initMeters();
  initCerts();
  // deep links (e.g. about.html#credentials from the home page)
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) setTimeout(() => { ScrollTrigger.refresh(); const y = target.getBoundingClientRect().top + window.scrollY - 40; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y); ScrollTrigger.update(); }, 350);
}

// ---------------------------------------------------------------- CH.01 hero: extruded 3D heading
function buildHeading() {
  const h = $('.ab-h1'); if (!h) return [];
  const words = h.textContent.trim().split(/\s+/);
  if (words.length > 2 && !h.querySelector('br')) { // two balanced lines, same words
    const half = Math.ceil(words.length / 2);
    h.innerHTML = esc(words.slice(0, half).join(' ')) + '<br>' + esc(words.slice(half).join(' '));
  }
  const tilt = $('.ab-tilt');
  const depth = reduced ? 0 : mobile ? 4 : 9;
  for (let i = depth; i >= 1; i--) { // solid extrusion behind the front face
    const x = document.createElement('div');
    x.className = 'ab-x'; x.setAttribute('aria-hidden', 'true'); x.innerHTML = h.innerHTML;
    x.style.transform = `translateZ(${-i * 4.5}px)`; x.style.setProperty('--k', i / depth);
    tilt.insertBefore(x, h);
  }
  return splitWords(h);
}

function initHero() {
  if (reduced) return;
  const hero = $('#hero');
  if (fine()) { // the heading block turns with the pointer; the floor grid slides with it
    const tilt = $('.ab-tilt');
    const rx = gsap.quickTo(tilt, 'rotationX', { duration: 1.1, ease: 'power3' }), ry = gsap.quickTo(tilt, 'rotationY', { duration: 1.1, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      rx(-y * 16); ry(x * 24); hero.style.setProperty('--fx', (x * 60).toFixed(1) + 'px');
    });
    hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }
  // leaving the hero: the camera pulls back and looks down on the heading
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .to('.ab-3d', { rotationX: 42, z: -380, opacity: 0.15, ease: 'none' }, 0)
    .to('.ab-hero .ey, .ab-sub, .ab-badge', { y: -60, opacity: 0, ease: 'none', stagger: 0.02 }, 0)
    .to('.ab-ln.h1', { yPercent: -400, ease: 'none' }, 0)
    .to('.ab-floor', { rotationX: 70, ease: 'none' }, 0);
}

// ---------------------------------------------------------------- section transitions
function initTransitions() {
  $$('.about .ch .ch-h').forEach((h) => {
    if (reduced) { h.classList.add('drawn'); return; }
    ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => h.classList.add('drawn') });
  });
  if (reduced) return;
  ['.story-grid', '.ab-skills .wrap', '.ab-certs .wrap'].forEach((sel) => {
    const el = $(sel); if (!el) return;
    gsap.from(el, { y: 90, rotationX: 9, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 0%', duration: 1.5, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}
// ---------------------------------------------------------------- CH.02 story: words light up as you read
function initStory() {
  const paras = $$('.story p');
  const total = $('.sc-t'), num = $('.sc-n');
  if (total) total.textContent = String(paras.length).padStart(2, '0');
  paras.forEach((p, i) => {
    const words = splitWords(p);
    ScrollTrigger.create({ trigger: p, start: 'top 60%', end: 'bottom 40%', onToggle: (s) => { if (s.isActive && num) num.textContent = String(i + 1).padStart(2, '0'); } });
    if (reduced || !words.length) return;
    gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 55%', scrub: true } });
    // each paragraph also tips up out of the page as it is read
    gsap.fromTo(p, { rotationX: 16, z: -90, transformPerspective: 1100, transformOrigin: '50% 100%' }, { rotationX: 0, z: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 55%', scrub: true } });
  });

  // the "voice" waveform reacts to scrolling speed
  const path = $('.voice path');
  if (!path || reduced) return;
  let on = false, amp = 4, target = 4;
  ScrollTrigger.create({ trigger: '.ab-story', start: 'top bottom', end: 'bottom top', onToggle: (s) => (on = s.isActive), onUpdate: (s) => (target = 4 + Math.min(22, Math.abs(s.getVelocity()) / 90)) });
  gsap.ticker.add((t) => {
    if (!on) return;
    amp += (target - amp) * 0.08; target += (4 - target) * 0.04;
    let d = '';
    for (let x = 0; x <= 200; x += 3) {
      const e = Math.sin((x / 200) * Math.PI);
      d += (x ? 'L' : 'M') + x + ' ' + (30 + (Math.sin(x * 0.09 + t * 5) * 0.6 + Math.sin(x * 0.23 - t * 7) * 0.4) * amp * e).toFixed(2);
    }
    path.setAttribute('d', d);
  });
}

// ---------------------------------------------------------------- CH.03 mission
function initMission() {
  const p = $('.mission p');
  const words = splitWords(p);
  if (reduced || !words.length) return;
  // words flip up in 3D, one after another
  gsap.fromTo(words, { opacity: 0.05, rotationX: -88, transformOrigin: '50% 100% -20px' }, { opacity: 1, rotationX: 0, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: '.ab-mission', start: 'top 70%', end: 'center 45%', scrub: true } });
  if (fine()) { // the quote leans toward the pointer
    const q = $('.mission'), sec = $('.ab-mission');
    const rx = gsap.quickTo(q, 'rotationX', { duration: 1.2, ease: 'power3' }), ry = gsap.quickTo(q, 'rotationY', { duration: 1.2, ease: 'power3' });
    gsap.set(q, { transformPerspective: 1200 });
    sec.addEventListener('pointermove', (e) => { const b = sec.getBoundingClientRect(); rx(-((e.clientY - b.top) / b.height - 0.5) * 10); ry(((e.clientX - b.left) / b.width - 0.5) * 14); });
    sec.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }
}

// ---------------------------------------------------------------- CH.04 journey: travel through time (desktop)
function initJourney() {
  const items = $$('.tl li');
  if (reduced || !items.length) return; // default CSS = readable vertical timeline
  gsap.matchMedia().add({ desk: '(min-width: 900px)', small: '(max-width: 899px)' }, (ctx) => {
    if (ctx.conditions.small) {
      items.forEach((li) => gsap.from(li, { opacity: 0, y: 50, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 85%', once: true } }));
      return;
    }
    root.classList.add('jr-3d');
    const n = items.length, floor = $('.floor'), fill = $('.jr-fill');
    items.forEach((li) => (li._t = li.querySelector('div')));
    const place = (p) => {
      const pos = p * (n - 1);
      items.forEach((li, i) => {
        const d = i - pos;
        let s, o, y;
        if (d < 0) { s = 1 - d * 1.6; o = Math.max(0, 1 + d * 2.2); y = 0; }
        else { s = 1 / (1 + d * 1.1); o = Math.max(0, 1 - d * 0.8); y = -d * 150; }
        gsap.set(li, { scale: s, autoAlpha: o, y, zIndex: 100 - Math.round(d * 10) });
        if (li._t) li._t.style.opacity = Math.max(0, 1 - Math.abs(d) * 2.2); // only the focused entry shows its text
        li.classList.toggle('now', Math.abs(d) < 0.5);
      });
      if (floor) floor.style.backgroundPositionY = pos * 140 + 'px';
      if (fill) fill.style.transform = `scaleX(${p})`;
    };
    const st = ScrollTrigger.create({ trigger: '.journey-pin', start: 'top top', end: () => '+=' + window.innerHeight * (n - 1) * 0.75, pin: true, scrub: 0.6, snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.1, ease: 'power2.inOut' }, refreshPriority: 1, onUpdate: (s) => place(s.progress), onRefresh: (s) => place(s.progress) });
    place(0);
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    return () => { st.kill(); gsap.set(items, { clearProps: 'all' }); items.forEach((li) => li._t && (li._t.style.opacity = '')); root.classList.remove('jr-3d'); };
  });
}

// ---------------------------------------------------------------- CH.05 skills as segmented signal meters
function initMeters() {
  const SEG = 24;
  $$('.mtr').forEach((m) => {
    const v = +m.dataset.v || 0, on = Math.round((v / 100) * SEG), segs = $('.segs', m);
    segs.innerHTML = Array.from({ length: SEG }, (_, i) => `<i class="${i >= SEG - 4 ? 'hi' : ''}"></i>`).join('');
    const cells = $$('i', segs).slice(0, on);
    if (reduced) { cells.forEach((c) => c.classList.add('lit')); return; }
    ScrollTrigger.create({ trigger: m, start: 'top 85%', once: true, onEnter: () => cells.forEach((c, i) => setTimeout(() => c.classList.add('lit'), 60 + i * 38)) });
    m.addEventListener('pointerenter', () => m.classList.add('peak'));
    m.addEventListener('pointerleave', () => m.classList.remove('peak'));
  });
}

// ---------------------------------------------------------------- CH.06 credentials: count + pointer tilt
function initCerts() {
  const cards = $$('#abcerts .cc');
  const filled = cards.filter((c) => !c.classList.contains('empty')).length, cc = $('.cert-count');
  if (cc) cc.textContent = String(filled).padStart(2, '0') + ' entries';
  if (reduced) return;
  // credential icons draw themselves as the cards arrive, and again on hover
  cards.filter((c) => !c.classList.contains('empty')).forEach((c) => {
    const paths = $$('.ci2 path', c); if (!paths.length) return;
    const tl = gsap.timeline({ paused: true });
    paths.forEach((p) => { const L = Math.ceil(p.getTotalLength ? p.getTotalLength() : 0); if (L) tl.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0); });
    ScrollTrigger.create({ trigger: c, start: 'top 90%', once: true, onEnter: () => tl.play(0) });
    c.addEventListener('pointerenter', () => tl.restart());
  });
  if (!fine()) return;
  cards.filter((c) => !c.classList.contains('empty')).forEach((c) => {
    const rx = gsap.quickTo(c, 'rotateX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(c, 'rotateY', { duration: 0.6, ease: 'power3' });
    gsap.set(c, { transformPerspective: 900 });
    c.addEventListener('pointerenter', () => c.classList.add('tilt'));
    c.addEventListener('pointermove', (e) => {
      const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      rx(-y * 10); ry(x * 12); c.style.setProperty('--mx', (x + 0.5) * 100 + '%'); c.style.setProperty('--my', (y + 0.5) * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

boot().catch(fail);
