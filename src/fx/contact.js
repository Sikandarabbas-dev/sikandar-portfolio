// Contact section — "Transmit". The form logic is the ORIGINAL js/contact.js (validation + mailto), loaded
// unchanged after the admin content is ready; this file only adds the 3D console and feedback around it.
// Part of the single-page site: src/fx/onepage.js owns the boot sequence and calls initContactSection().
import { gsap, ScrollTrigger, $, $$, reduced, base } from './core.js';
import { splitWords } from './split.js';

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const desk = () => matchMedia('(min-width: 900px)').matches;
const loadScript = (src) => new Promise((res) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.body.appendChild(s); });

export async function initContactSection() {
  const sec = $('#contact');
  if (!sec) return;
  await loadScript(base() + 'js/contact.js'); // original form handler

  const words = splitWords($('.tx-h'));
  if (!reduced) {
    gsap.set(words, { yPercent: 115, rotationX: -70, transformOrigin: '50% 100%' });
    gsap.set('.ct-top > *, .tx-p, .ci, .tx .hero-foot > *, .tx .hud i', { autoAlpha: 0, y: 26 });
    gsap.set('.console', { autoAlpha: 0, rotationY: -40, rotationX: 18, z: -400 });
    gsap.set('.tx-floor', { autoAlpha: 0, rotationX: 88 });
    // the intro now plays when the Contact section scrolls into view instead of on page load
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true })
      .to('.tx-floor', { autoAlpha: 1, rotationX: 68, duration: 2.4 }, 0)
      .to(words, { yPercent: 0, rotationX: 0, duration: 1.4, stagger: 0.07 }, 0.15)
      .to('.ct-top > *, .tx-p', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.4)
      .to('.console', { autoAlpha: 1, rotationY: desk() ? -12 : 0, rotationX: desk() ? 5 : 0, z: 0, duration: 1.8 }, 0.35)
      .to('.ci', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07, onStart: drawIcons }, 0.7)
      .to('.tx .hud i, .tx .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.9);
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => tl.play(0) });
  }

  initConsole();
  initChannels();
}

// ---------------------------------------------------------------- contact channels: physical keys
function drawIcons() {
  if (reduced) return;
  $$('.ci svg path').forEach((p, i) => {
    const L = Math.ceil(p.getTotalLength ? p.getTotalLength() : 0); if (!L) return;
    gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, delay: i * 0.08, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
  });
}
function initChannels() {
  if (reduced || !fine()) return;
  $$('.ci').forEach((a) => {
    const rx = gsap.quickTo(a, 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo(a, 'rotationY', { duration: 0.6, ease: 'power3' });
    a.addEventListener('pointermove', (e) => { const b = a.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; rx(-y * 16); ry(x * 10); a.style.setProperty('--mx', (x + 0.5) * 100 + '%'); });
    a.addEventListener('pointerleave', () => { rx(0); ry(0); });
    a.addEventListener('pointerenter', () => { const p = $('svg path', a); if (!p) return; const L = Math.ceil(p.getTotalLength()); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' }); });
  });
}

// ---------------------------------------------------------------- the form console
function initConsole() {
  const con = $('.console'), form = $('#cf'), msg = $('#cf-msg'), req = $('.cn-req b'), rips = $('.tx-rips');
  if (!con || !form) return;

  // live count of required fields that are filled in correctly (same rules as js/contact.js)
  const ok = {
    name: (v) => !!v, email: (v) => /^\S+@\S+\.\S+$/.test(v), type: (v) => !!v, message: (v) => !!v
  };
  const count = () => {
    const n = Object.keys(ok).filter((k) => ok[k]((form.elements[k].value || '').trim())).length;
    if (req) req.textContent = n;
    con.classList.toggle('ready', n === 4);
  };
  form.addEventListener('input', count); form.addEventListener('change', count); count();

  // every keystroke sends a small ripple across the floor
  let last = 0;
  const ripple = (big) => {
    if (reduced || !rips) return;
    const now = performance.now(); if (!big && now - last < 140) return; last = now;
    const r = document.createElement('i'); rips.appendChild(r);
    gsap.fromTo(r, { scale: 0.05, opacity: big ? 1 : 0.7 }, { scale: big ? 1.4 : 0.8, opacity: 0, duration: big ? 2.4 : 1.6, ease: 'power2.out', onComplete: () => r.remove() });
  };
  form.addEventListener('input', () => ripple(false));

  // the console turns toward the pointer; while typing it squares up to the reader
  if (!reduced && fine()) {
    const rx = gsap.quickTo(con, 'rotationX', { duration: 1, ease: 'power3' }), ry = gsap.quickTo(con, 'rotationY', { duration: 1, ease: 'power3' });
    const stage = $('.tx');
    const base = () => (form.matches(':focus-within') ? { x: 1, y: -3 } : { x: 5, y: -12 });
    stage.addEventListener('pointermove', (e) => {
      if (!desk()) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5, b = base(), k = form.matches(':focus-within') ? 0.3 : 1;
      rx(b.x - y * 8 * k); ry(b.y + x * 14 * k);
      con.style.setProperty('--gx', (x + 0.5) * 100 + '%');
    });
    form.addEventListener('focusin', () => { if (desk()) { const b = base(); rx(b.x); ry(b.y); } });
    form.addEventListener('focusout', () => setTimeout(() => { if (desk() && !form.matches(':focus-within')) { const b = base(); rx(b.x); ry(b.y); } }, 0));
  }

  // feedback from the original handler: it sets #cf-msg to "ok" (email app opened) or "bad" (missing fields)
  new MutationObserver(() => {
    if (reduced) return;
    if (msg.classList.contains('bad')) {
      gsap.fromTo(con, { x: 0 }, { keyframes: { x: [-14, 12, -9, 6, -3, 0] }, duration: 0.55, ease: 'power2.out' });
    } else if (msg.classList.contains('ok')) {
      // transmit: the console dips, the arrow launches and the floor sends out a wave
      gsap.timeline()
        .to(con, { z: -90, duration: 0.25, ease: 'power2.in' })
        .to('.send i', { x: 60, y: -60, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0)
        .to(con, { z: 0, duration: 1.2, ease: 'elastic.out(1, .55)' }, 0.25)
        .set('.send i', { x: -40, y: 40 }, 0.7)
        .to('.send i', { x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 0.75);
      con.classList.add('sent'); setTimeout(() => con.classList.remove('sent'), 1600);
      ripple(true); setTimeout(() => ripple(true), 260); setTimeout(() => ripple(true), 520);
    }
  }).observe(msg, { attributes: true, attributeFilter: ['class'], childList: true });

  ScrollTrigger.refresh();
}


