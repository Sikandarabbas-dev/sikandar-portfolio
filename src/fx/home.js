// Home page — "Signal Room". Content comes from the admin panel (window.SITE); this adds presentation only.
import { gsap, ScrollTrigger, $, $$, reduced, root, withTimeout, loadSite, maybeStage, createLenis, initChrome, bindHeroStage, esc, fail } from './core.js';
import { splitChars } from './split.js';
import { initHomeSections } from './home-sections.js';

// No preloader: the hero opens straight away with the regular portrait photo. The WebGL portrait
// is prepared in the background and cross-fades in over the photo once it is ready.
async function boot() {
  await loadSite();
  decorate();
  // give the display font a brief moment so the name does not reflow mid-animation, but never block on it
  if (document.fonts) await withTimeout(document.fonts.ready, 900);

  const lenis = createLenis();
  prepareIntro();
  root.classList.remove('fx-loading', 'fx-intro');
  lenis && lenis.start();
  playIntro();
  initChrome(lenis);
  initScroll();
  upgradePortrait();
  await initHomeSections();
}

async function upgradePortrait() {
  const profile = (window.SITE && window.SITE.images && window.SITE.images.profile) || '';
  const stage = await maybeStage({ image: profile });
  bindHeroStage(stage, $('#hero'));
  if (!stage) return;
  if (reduced) { stage.reveal = 1; return; }
  stage.reveal = 0;
  gsap.to(stage, { reveal: 1, duration: 2.4, ease: 'power2.inOut' }); // the photo fades out underneath (css: html.fx-gl .hero-photo)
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
function prepareIntro() {
  introChars.back = splitChars($('.hn-back'));
  introChars.front = splitChars($('.hn-front'));
  if (reduced) return;
  gsap.set([...introChars.back, ...introChars.front], { yPercent: 115 });
  gsap.set('.hero-meta > *, .hero-foot > *, .hud i', { autoAlpha: 0, y: 24 });
  gsap.set('.hero-photo', { autoAlpha: 0, scale: 1.04 });
}
function playIntro() {
  if (reduced) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to('.hero-photo', { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
    .to(introChars.back, { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0)
    .to(introChars.front, { yPercent: 0, duration: 1.3, stagger: 0.045 }, 0.3)
    .to('.hud i', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.45)
    .to('.hero-meta > *', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
    .to('.hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.7);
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
