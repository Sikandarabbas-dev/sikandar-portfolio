// About section — "Origin". Same admin content (about_* keys, acards); presentation only.
// Part of the single-page site: src/fx/onepage.js owns the boot sequence and calls initAboutSection().
import { gsap, ScrollTrigger, $, $$, reduced, mobile, root, esc } from './core.js';
import { splitWords } from './split.js';

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initAboutSection() {
  const sec = $('#about');
  if (!sec) return;
  const h1 = buildHeading();
  if (!reduced) {
    gsap.set(h1, { yPercent: 110 });
    gsap.set('.ab-x', { opacity: 0 });
    gsap.set('.ab-hero .ey, .ab-sub, .ab-badge, .ab-hero .hero-foot > *, .ab-hero .hud i', { autoAlpha: 0, y: 24 });
    gsap.set('.ab-ln.h1, .ab-ln.h2', { scaleX: 0 });
    gsap.set('.ab-ln.v1, .ab-ln.v2', { scaleY: 0 });
    gsap.set('.ab-3d', { rotationX: 38, z: -160 });
    // the hero intro now plays when the About section scrolls into view instead of on page load
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true });
    tl.to('.ab-ln.h1, .ab-ln.h2', { scaleX: 1, duration: 1.6, stagger: 0.12, ease: 'expo.inOut' }, 0)
      .to('.ab-ln.v1, .ab-ln.v2', { scaleY: 1, duration: 1.6, stagger: 0.12, ease: 'expo.inOut' }, 0.1)
      .to('.ab-3d', { rotationX: 0, z: 0, duration: 2, ease: 'power3.out' }, 0.15)
      .to(h1, { yPercent: 0, duration: 1.3, stagger: 0.07 }, 0.2)
      .to('.ab-x', { opacity: 1, duration: 1.2, stagger: 0.04, ease: 'power2.out' }, 0.9)
      .to('.ab-hero .ey, .ab-sub, .ab-badge', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.6)
      .to('.ab-hero .hud i, .ab-hero .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.8);
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => tl.play(0) });
  }

  initHero();
  initTransitions();
  initStory();
  initJourney();
  initMeters();
  initCerts();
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
  const hero = $('#about');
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
  $$('.ab-sec .ch-h').forEach((h) => {
    if (reduced) { h.classList.add('drawn'); return; }
    ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => h.classList.add('drawn') });
  });
  if (reduced) return;
  ['.story-grid', '.ab-skills .wrap', '.cert-sec .wrap'].forEach((sel) => {
    const el = $(sel); if (!el) return;
    gsap.from(el, { y: 90, rotationX: 9, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 0%', duration: 1.5, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}
// ---------------------------------------------------------------- CH.02 story: long-form text, read normally
// Deliberately conventional: no per-word scrub, no 3D paragraph tilt, no reactive waveform.
// Each block rises into place once, and the side counter follows which part you are reading.
function initStory() {
  const blocks = $$('.story-blk');
  const total = $('.sc-t'), num = $('.sc-n');
  if (total) total.textContent = String(blocks.length).padStart(2, '0');
  blocks.forEach((b, i) => {
    ScrollTrigger.create({ trigger: b, start: 'top 60%', end: 'bottom 40%', onToggle: (st) => { if (st.isActive && num) num.textContent = String(i + 1).padStart(2, '0'); } });
    if (reduced) return;
    gsap.from(b, { y: 26, opacity: 0, duration: 0.9, ease: 'power2.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });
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

// ---------------------------------------------------------------- CH.09 certifications
// Content-heavy section, so it is presented plainly: a readable grid of real documents.
// Cards fade up once on arrival; no icon-drawing, no pointer tilt, no 3D.
function initCerts() {
  const cards = $$('#abcerts .cc');
  if (!cards.length || reduced) return;
  ScrollTrigger.batch(cards, {
    start: 'top 92%', once: true,
    onEnter: (b) => gsap.from(b, { y: 24, opacity: 0, duration: 0.8, ease: 'power2.out', stagger: 0.06, clearProps: 'transform,opacity', overwrite: true })
  });
}
