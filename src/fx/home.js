// Home page — "Signal Room". Content comes from the admin panel (window.SITE); this adds presentation only.
import { gsap, ScrollTrigger, $, $$, reduced, root, withTimeout, loadSite, maybeStage, createLenis, initChrome, bindHeroStage, esc, fail } from './core.js';
import { createLoader } from './loader.js';
import { splitChars } from './split.js';
import { initHomeSections } from './home-sections.js';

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
  await initHomeSections();
}

function decorate() {
  // Role line "A | B | C" -> separate lines (same text, better hierarchy)
  const roles = $('.roles');
  if (roles) {
    const parts = roles.textContent.split('|').map((s) => s.trim()).filter(Boolean);
    roles.innerHTML = parts.map((p) => `<span>${esc(p)}</span>`).join('');
  }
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
