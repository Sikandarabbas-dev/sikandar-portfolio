// Home page — "Signal Room". Content comes from the admin panel (window.SITE); this adds presentation only.
import { gsap, ScrollTrigger, $, $$, reduced, root, withTimeout, loadSite, maybeStage, createLenis, initChrome, bindHeroStage, esc, fail } from './core.js';
import { createLoader } from './loader.js';
import { splitChars } from './split.js';

const loader = createLoader({ reduced });

async function boot() {
  await loadSite();
  loader.set('content', 1);
  decorate();

  const fonts = document.fonts ? withTimeout(document.fonts.ready, 3000) : Promise.resolve();
  fonts.then(() => loader.set('fonts', 1));

  const profile = (window.SITE && window.SITE.images && window.SITE.images.profile) || '';
  const stage = await maybeStage({ image: profile, onProgress: (p) => loader.set('portrait', p) });
  loader.set('portrait', 1);
  await fonts;

  const lenis = createLenis();
  prepareIntro(stage);
  await loader.finish();
  root.classList.remove('fx-loading');
  lenis && lenis.start();
  playIntro(stage);
  bindHeroStage(stage, $('#hero'));
  initChrome(lenis);
  initScroll();
}

function decorate() {
  // Role line "A | B | C" -> separate lines (same text, better hierarchy)
  const roles = $('.roles');
  if (roles) {
    const parts = roles.textContent.split('|').map((s) => s.trim()).filter(Boolean);
    roles.innerHTML = parts.map((p) => `<span>${esc(p)}</span>`).join('');
  }
  const n = $$('.strip .th').length, wc = $('.work-count');
  if (wc) wc.textContent = String(n).padStart(2, '0') + ' frames';
  $$('.strip .th').forEach((a) => { a.setAttribute('data-cursor', 'View'); const i = a.querySelector('img'); if (i) { i.loading = 'lazy'; i.decoding = 'async'; } });
}

// ------------------------------------------------------------------ Intro
const introChars = { back: [], front: [] };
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
function initScroll() {
  if (reduced) return;
  // hero: name layers split apart while the portrait recedes
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .to('.hn-back', { yPercent: -40, xPercent: -6, opacity: 0.15, ease: 'none' }, 0)
    .to('.hn-front', { yPercent: 30, xPercent: 8, ease: 'none' }, 0)
    .to('.hero-meta, .hero-foot, .hud', { opacity: 0, y: -40, ease: 'none' }, 0)
    .to('.hero-photo', { yPercent: 8, scale: 0.92, opacity: 0, ease: 'none' }, 0);

  // services "frequencies": live waveforms
  const rows = $$('.fq');
  const waves = rows.map((r, i) => ({ path: $('.fq-w path', r), amp: 3, target: 3, f: 0.05 + i * 0.035, sp: 0.9 + i * 0.35 }));
  rows.forEach((r, i) => {
    const on = () => (waves[i].target = 13), off = () => (waves[i].target = 3);
    r.addEventListener('pointerenter', on); r.addEventListener('pointerleave', off);
    r.addEventListener('focusin', on); r.addEventListener('focusout', off);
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
  gsap.matchMedia().add('(min-width: 900px)', () => {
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
}

boot().catch(fail);
