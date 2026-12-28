// Single-page portfolio entry. The site used to be five pages (home, about, services, work, contact);
// every one of those sections now lives on index.html and this module boots them all in order, reusing
// the exact same section modules — only the boot sequence (one loadSite, one Lenis, one nav) is shared.
import { ScrollTrigger, $, root, withTimeout, loadSite, createLenis, initChrome, curtainOut, fail } from './core.js';
import { prepareHome, initHome } from './home.js';
import { initHomeSections } from './home-sections.js';
import { initAboutSection } from './about.js';
import { initServicesSection } from './services.js';
import { initWorkSection } from './work.js';
import { initContactSection } from './contact.js';

// Booting used to be one unbroken chain: every section set itself up back to back, so the main thread
// was busy in stretches of a few hundred milliseconds and a click, a scroll or the cursor had to wait
// for the whole chain. The work is the same; the thread is simply handed back between the pieces.
const yieldToInput = () => new Promise((r) => {
  if (window.scheduler && typeof scheduler.yield === 'function') scheduler.yield().then(r, r);
  else requestAnimationFrame(() => setTimeout(r, 0));
});

async function boot() {
  await loadSite();
  prepareHome();
  // give the display font a brief moment so the name does not reflow mid-animation, but never block on it
  if (document.fonts) await withTimeout(document.fonts.ready, 900);

  const lenis = createLenis();
  await curtainOut();
  root.classList.remove('fx-loading', 'fx-intro');
  lenis && lenis.start();

  initChrome(lenis);
  initHome();

  // sections below the fold: their own intros now play as each one scrolls into view
  initAboutSection();
  await yieldToInput();
  const services = await initServicesSection(lenis);
  await yieldToInput();
  const work = await initWorkSection();
  await yieldToInput();
  await initContactSection();
  await yieldToInput();
  await initHomeSections(); // reviews deck + brands marquee
  await yieldToInput();

  ScrollTrigger.refresh();
  restoreDeepLink(lenis, { services, work });
}

/** Old deep links (/about#credentials, /services#svc-3, /work#dm) keep working as in-page jumps. */
function restoreDeepLink(lenis, api) {
  const hash = location.hash.slice(1);
  if (!hash) return;
  const CAT = { dm: 1, wd: 1, gd: 1, ab: 1 };
  const svc = /^svc-(\d+)$/.exec(hash);
  let target = document.getElementById(hash);

  if (CAT[hash] && api.work) { api.work.select(hash, true); target = $('#index'); }
  else if (svc && api.services) { setTimeout(() => api.services.goTo(+svc[1] - 1), 400); return; }

  if (!target) return;
  setTimeout(() => {
    ScrollTrigger.refresh();
    const y = target.getBoundingClientRect().top + window.scrollY - 40;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
    ScrollTrigger.update();
  }, 400);
}

boot().catch(fail);

