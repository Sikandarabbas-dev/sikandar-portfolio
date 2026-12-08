// About page — "Origin". Same admin content (about_* keys, acards); presentation only.
import { gsap, ScrollTrigger, $, $$, reduced, root, withTimeout, loadSite, maybeStage, createLenis, initChrome, bindHeroStage, curtainOut, revealWords, fail } from './core.js';
import { splitWords } from './split.js';

// Portrait layout: right side on desktop (the photo has headroom, so it is scaled past the viewport top),
// centred on phones with the text over the lower body.
const fitAbout = ({ visW, visH, narrow, aspect }) => {
  if (narrow) { const h = Math.min(visH * 0.95, (visW * 1.7) / aspect); return { h, x: 0, y: -visH / 2 + h / 2 - h * 0.04 }; }
  const h = Math.min(visH * 1.22, (visW * 0.42) / aspect);
  return { h, x: visW * 0.2, y: -visH / 2 + h / 2 };
};

async function boot() {
  await loadSite();
  const fonts = document.fonts ? withTimeout(document.fonts.ready, 3000) : Promise.resolve();
  const img = (window.SITE && window.SITE.images && (window.SITE.images.about || window.SITE.images.profile)) || '';
  const stage = await maybeStage({ image: img, fit: fitAbout, lineY: 0.16 });
  await fonts;

  const lenis = createLenis();
  const h1 = splitWords($('.ab-h1'));
  if (!reduced) {
    gsap.set(h1, { yPercent: 110 });
    gsap.set('.ab-hero .ey, .ab-sub, .ab-badge, .hero-foot > *, .hud i', { autoAlpha: 0, y: 24 });
    if (!stage) gsap.set('.ab-photo', { autoAlpha: 0 });
  }
  await curtainOut();
  lenis && lenis.start();
  if (!reduced) {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to(h1, { yPercent: 0, duration: 1.3, stagger: 0.07 }, 0)
      .to('.ab-hero .ey, .ab-sub, .ab-badge', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.35)
      .to('.hud i, .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.6);
    if (stage) tl.to(stage, { reveal: 1, duration: 2.4, ease: 'power2.inOut' }, 0);
    else tl.to('.ab-photo', { autoAlpha: 1, duration: 1.6 }, 0.1);
  } else if (stage) stage.reveal = 1;

  bindHeroStage(stage, $('#hero'));
  initChrome(lenis);
  initStory();
  initMission();
  initJourney();
  initMeters();
  initCerts();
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
  gsap.fromTo(words, { opacity: 0.1, yPercent: 30 }, { opacity: 1, yPercent: 0, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: '.ab-mission', start: 'top 70%', end: 'center 45%', scrub: true } });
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
  if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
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
