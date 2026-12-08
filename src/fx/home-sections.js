// Home overview sections. Each one has its own 3D idea (all content from the admin / Work API):
//  CH.01 About preview   — layered typography rising off a floor, low camera
//  CH.02 Services        — physical slabs standing on a floor, 3/4 high camera
//  CH.03 Reviews         — a depth deck of testimonials you flip through
//  CH.04 Featured work   — project scenes orbiting a pivot behind the screen (pinned)
//  CH.05 Certifications  — framed certificates hanging on wires, swinging in
import { gsap, ScrollTrigger, $, $$, reduced, mobile, root, esc, base } from './core.js';

const pad = (n) => String(n).padStart(2, '0');
const S = () => window.SITE || {};
const T = (k) => (S().text && S().text[k]) || '';
const ICON = (name) => { const I = window.ICONS || {}; return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[name] || I.star || ''}"/></svg>`; };
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const desk = () => matchMedia('(min-width: 900px)').matches;

/** Stroke-draw an SVG icon's paths (used across sections). */
function drawIcon(svg, opts = {}) {
  if (!svg || reduced) return null;
  const paths = $$('path', svg);
  const tl = gsap.timeline({ paused: true });
  paths.forEach((p) => {
    const L = p.getTotalLength ? Math.ceil(p.getTotalLength()) : 0; if (!L) return;
    tl.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: opts.duration || 1.4, ease: 'power2.inOut' }, 0);
  });
  return tl;
}

/** Shared pointer tilt helper: maps the pointer over `el` to -0.5..0.5 and calls fn(x, y). */
function onPointer(el, fn, leave) {
  el.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); fn((e.clientX - b.left) / b.width - 0.5, (e.clientY - b.top) / b.height - 0.5); });
  el.addEventListener('pointerleave', () => (leave ? leave() : fn(0, 0)));
}

// =====================================================================  CH.01 About preview
function initAbout() {
  const sec = $('.ap'); if (!sec) return;
  const type = $('.ap-type', sec), src = $('.ap-src', sec);
  const text = (src && src.textContent.trim()) || 'From Learning to Leading';
  const words = text.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];
  const layer = (cls) => `<span class="ap-l ${cls}">${lines.map((l) => `<span class="ap-ln">${esc(l)}</span>`).join('')}</span>`;
  type.innerHTML = layer('ap-l3') + layer('ap-l2') + layer('ap-l1');

  // floating facts, all taken from existing About content
  const edu = (S().edu && S().edu[0]) || null;
  const chips = [
    T('about_10') && T('about_11') ? [T('about_10'), T('about_11')] : null,
    edu && edu.t ? [edu.y || 'Education', edu.t] : null,
    T('about_16') && T('about_17') ? [T('about_16'), T('about_17')] : null,
    ['Based in', 'Lahore, Pakistan']
  ].filter(Boolean);
  const ul = $('.ap-chips', sec);
  if (ul) ul.innerHTML = chips.map((c, i) => `<li class="chip c${i + 1}"><small class="mono">${esc(c[0])}</small><span>${esc(c[1])}</span></li>`).join('');

  if (reduced) return;
  const cam = $('.ap-cam', sec), L = $$('.ap-l', sec), C = $$('.chip', sec);
  // pointer: the whole scene turns gently (wrapper, so it never fights the scroll timeline)
  if (fine()) {
    const rx = gsap.quickTo(cam, 'rotationX', { duration: 1, ease: 'power3' }), ry = gsap.quickTo(cam, 'rotationY', { duration: 1, ease: 'power3' });
    onPointer(sec, (x, y) => { rx(-y * 8); ry(x * 14); });
  }
  gsap.matchMedia().add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, (ctx) => {
    if (ctx.conditions.m) {
      gsap.fromTo(type, { rotationX: 62, yPercent: 20 }, { rotationX: 6, yPercent: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: true } });
      gsap.from(C, { opacity: 0, y: 30, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: ul, start: 'top 90%', once: true } });
      return;
    }
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.8 } });
    tl.fromTo(type, { rotationX: 74, yPercent: 34, scale: 0.86 }, { rotationX: 10, yPercent: 0, scale: 1, ease: 'power2.out', duration: 0.5 }, 0)
      .fromTo(L[0], { z: 0 }, { z: -150, ease: 'power2.out', duration: 0.5 }, 0)
      .fromTo(L[1], { z: 0 }, { z: -70, ease: 'power2.out', duration: 0.5 }, 0)
      .fromTo(C, { z: -900, opacity: 0 }, { z: (i) => [120, -60, 60, -140][i % 4], opacity: 1, ease: 'expo.out', duration: 0.4, stagger: 0.05 }, 0.12)
      .to(type, { rotationX: -8, ease: 'none', duration: 0.5 }, 0.5)
      .to(C, { y: (i) => (i % 2 ? -40 : 40), ease: 'none', duration: 0.5 }, 0.5);
  });
}

// =====================================================================  CH.02 Services: standing slabs
const MOTIF = { chart: 'bars', megaphone: 'waves', share: 'nodes', pen: 'strokes', bot: 'circuit', code: 'lines', layout: 'grid', bulb: 'rays' };
function initServices() {
  const grid = $('#sp-grid'); if (!grid) return;
  const list = (S().services || []).slice(0, 6);
  const c = $('.sp-count'); if (c) c.textContent = pad(list.length) + ' services';
  grid.innerHTML = list.map((s, i) => `
    <a class="slab" href="services.html#svc-${i + 1}" data-cursor="Explore" style="--i:${i}">
      <span class="slab-shadow" aria-hidden="true"></span>
      <span class="slab-body">
        <span class="slab-face">
          <span class="slab-motif m-${MOTIF[s.icon] || 'grid'}" aria-hidden="true"></span>
          <span class="slab-top-row"><span class="slab-no mono">${pad(i + 1)}</span><span class="slab-ic">${ICON(s.icon)}</span></span>
          <span class="slab-txt"><h4>${esc(s.t)}</h4><span class="slab-d">${esc(s.d)}</span></span>
          <span class="slab-go mono">Explore <i aria-hidden="true">↗</i></span>
          <span class="slab-glare" aria-hidden="true"></span>
        </span>
        <span class="slab-side l" aria-hidden="true"></span><span class="slab-side r" aria-hidden="true"></span><span class="slab-top" aria-hidden="true"></span>
      </span>
    </a>`).join('');
  const slabs = $$('.slab', grid);
  if (reduced) return;

  slabs.forEach((sl, i) => {
    const icon = $('.slab-ic svg', sl), draw = drawIcon(icon);
    ScrollTrigger.create({ trigger: sl, start: 'top 88%', once: true, onEnter: () => draw && draw.play(0) });
    sl.addEventListener('pointerenter', () => { draw && draw.restart(); });
    if (!fine()) return;
    const body = $('.slab-body', sl);
    const rx = gsap.quickTo(body, 'rotationX', { duration: 0.7, ease: 'power3' }), ry = gsap.quickTo(body, 'rotationY', { duration: 0.7, ease: 'power3' });
    onPointer(sl, (x, y) => { rx(-y * 14); ry(x * 18); sl.style.setProperty('--mx', (x + 0.5) * 100 + '%'); sl.style.setProperty('--my', (y + 0.5) * 100 + '%'); }, () => { rx(0); ry(0); });
  });
  // slabs stand up off the floor, then the camera lowers as you scroll
  gsap.from($$('.slab-body', grid), { rotationX: -88, y: 40, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.out', stagger: { each: 0.09, from: 'start' }, scrollTrigger: { trigger: grid, start: 'top 82%', once: true } });
  if (desk()) gsap.fromTo(grid, { rotationX: 26 }, { rotationX: 8, ease: 'none', scrollTrigger: { trigger: '.sp-stage', start: 'top bottom', end: 'bottom 40%', scrub: true } });
}

// =====================================================================  CH.03 Reviews: depth deck
function initReviews() {
  const deck = $('#deck'); if (!deck) return;
  const R = (S().reviews || []).filter((r) => r && (r.t || r.n));
  const n = R.length;
  if (!n) { const sec = deck.closest('.deck-wrap'); sec && (sec.hidden = true); return; }
  const ini = (s) => esc((s || '?').trim().charAt(0).toUpperCase());
  deck.innerHTML = R.map((r, i) => `
    <article class="dcard" data-i="${i}" aria-roledescription="slide" aria-label="Review ${i + 1} of ${n}">
      <span class="dq" aria-hidden="true">“</span>
      <p class="dt">${esc(r.t)}</p>
      <div class="dwho">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy" decoding="async">` : `<b>${ini(r.n)}</b>`}<span><strong>${esc(r.n)}</strong><small>${esc(r.r)}</small></span></div>
      <span class="dshine" aria-hidden="true"></span>
    </article>`).join('');
  const faces = $('.deck-faces');
  if (faces) faces.innerHTML = R.map((r, i) => `<button type="button" class="df" data-i="${i}" aria-label="Show review by ${esc(r.n)}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : `<b>${ini(r.n)}</b>`}</button>`).join('');
  const cards = $$('.dcard', deck), dots = $$('.df'), num = $('.dk-n');
  let cur = 0, busy = false;
  const small = () => !desk();
  const pose = (k) => { // k = depth position (0 = front)
    const m = small() ? 0.55 : 1, side = k % 2 ? 1 : -1;
    return { x: k * 64 * m, y: -k * 34 * m, z: -k * 120 * m, rotationZ: side * Math.min(k, 4) * 3, rotationY: -8 * Math.min(k, 1), opacity: k > 4 ? 0 : 1, zIndex: 50 - k };
  };
  const layout = (instant, skip) => {
    cards.forEach((c, i) => {
      const k = (i - cur + n) % n;
      if (c === skip) { c.classList.remove('front'); c.setAttribute('aria-hidden', 'true'); return; }
      c.classList.toggle('front', k === 0);
      c.setAttribute('aria-hidden', k === 0 ? 'false' : 'true');
      c.style.setProperty('--dim', Math.min(0.75, k * 0.17));
      const p = pose(k);
      if (instant || reduced) gsap.set(c, p); else gsap.to(c, { ...p, duration: 1, ease: 'expo.out' });
    });
    dots.forEach((d, i) => d.classList.toggle('on', i === cur));
    if (num) num.textContent = `${pad(cur + 1)} / ${pad(n)}`;
  };
  const go = (to, dir = 1) => {
    if (n < 2) return;
    if (busy) busy.progress(1); // a click mid-throw finishes the current throw instantly instead of being dropped
    const out = cards[cur];
    cur = (to + n) % n;
    if (reduced) { layout(true); return; }
    // the old front card is thrown past the camera, then slides in at the back of the deck
    busy = gsap.timeline({ onComplete: () => (busy = false) })
      .to(out, { x: dir * (small() ? 260 : 520), y: -60, z: 160, rotationY: dir * 38, rotationZ: dir * 12, opacity: 0, duration: 0.55, ease: 'power3.in' })
      .add(() => layout(false, out), 0.18)
      .set(out, { ...pose((cards.indexOf(out) - cur + n) % n), opacity: 0 }, 0.6)
      .add(() => out.style.setProperty('--dim', Math.min(0.75, ((cards.indexOf(out) - cur + n) % n) * 0.17)), 0.6)
      .to(out, { opacity: pose((cards.indexOf(out) - cur + n) % n).opacity, duration: 0.5 }, 0.6);
  };
  layout(true);
  $('.dk-next') && $('.dk-next').addEventListener('click', () => go(cur + 1, 1));
  $('.dk-prev') && $('.dk-prev').addEventListener('click', () => go(cur - 1, -1));
  dots.forEach((d) => d.addEventListener('click', () => { const i = +d.dataset.i; if (i !== cur) go(i, i > cur ? 1 : -1); }));
  cards.forEach((c, i) => c.addEventListener('click', () => { if (i !== cur) go(i, 1); }));
  deck.tabIndex = 0;
  deck.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, -1); } });
  // swipe / drag
  let sx = null;
  deck.addEventListener('pointerdown', (e) => (sx = e.clientX));
  window.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  window.addEventListener('resize', () => layout(true));
  if (reduced) return;
  // the deck turns toward the pointer, and the light on the front card follows it
  if (fine()) {
    const st = $('.deck-stage');
    const rx = gsap.quickTo(deck, 'rotationX', { duration: 1, ease: 'power3' }), ry = gsap.quickTo(deck, 'rotationY', { duration: 1, ease: 'power3' });
    onPointer(st, (x, y) => { rx(8 - y * 10); ry(-14 + x * 18); deck.style.setProperty('--mx', (x + 0.5) * 100 + '%'); deck.style.setProperty('--my', (y + 0.5) * 100 + '%'); }, () => { rx(8); ry(-14); });
    gsap.set(deck, { rotationX: 8, rotationY: -14 });
  }
  gsap.from(cards, { y: 200, z: -600, opacity: 0, rotationX: -30, duration: 1.4, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: deck, start: 'top 85%', once: true }, onComplete: () => layout(true) });
}

// =====================================================================  CH.04 Featured work: orbiting project scenes
const CN = { dm: 'Digital Marketing', gd: 'Graphic Design', wd: 'Web Development' };
async function loadProjects() {
  try {
    const r = await fetch(base() + 'api/work');
    if (!r.ok) throw new Error(r.status);
    const list = await r.json();
    const withCover = (Array.isArray(list) ? list : []).filter((p) => p && p.cover && p.slug).slice(0, 5);
    if (withCover.length) return withCover.map((p) => ({ title: p.title, cat: CN[p.category] || '', short: p.short, img: p.cover, href: 'case-study.html?slug=' + encodeURIComponent(p.slug) }));
  } catch (e) { /* fall back to the admin's featured tiles below */ }
  return (S().featured || []).filter((f) => f && f.t).slice(0, 5).map((f) => ({ title: f.t, cat: 'Featured', short: '', img: f.img, href: 'work.html' }));
}
async function initWork() {
  const world = $('#fw-world'); if (!world) return;
  const P = await loadProjects();
  const n = P.length;
  const cnt = $('.fw-count'); if (cnt) cnt.textContent = pad(n) + ' selected projects';
  world.innerHTML = P.map((p, i) => `
    <article class="fw-sc v${(i % 5) + 1}" data-i="${i}">
      <div class="fw-pose"><a class="fw-plane" href="${esc(p.href)}" data-cursor="View" aria-label="${esc(p.title)} — read the case study">
        <span class="fw-img">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" decoding="async">` : ''}</span>
        <span class="fw-edge" aria-hidden="true"></span><span class="fw-glare" aria-hidden="true"></span>
        <span class="fw-ov mono" aria-hidden="true">${p.href.indexOf('case-study') === 0 ? 'View case study' : 'View work'} ↗</span>
      </a></div>
      <div class="fw-txt">
        <p class="fw-meta mono"><b>${pad(i + 1)}</b><span>${esc(p.cat)}</span></p>
        <h4><a href="${esc(p.href)}">${esc(p.title)}</a></h4>
        ${p.short ? `<p class="fw-short">${esc(p.short)}</p>` : ''}
        <a class="fw-link mono" href="${esc(p.href)}">Read case study <i aria-hidden="true">↗</i></a>
      </div>
    </article>`).join('');
  const scenes = $$('.fw-sc', world), bar = $('.fw-bar i');
  // hover: the image plane follows the pointer on top of its own resting angle
  scenes.forEach((sc) => {
    const plane = $('.fw-plane', sc), img = $('.fw-img img', sc);
    if (!fine() || reduced) return;
    const rx = gsap.quickTo(plane, 'rotationX', { duration: 0.8, ease: 'power3' }), ry = gsap.quickTo(plane, 'rotationY', { duration: 0.8, ease: 'power3' });
    const ix = img && gsap.quickTo(img, 'xPercent', { duration: 0.8, ease: 'power3' }), iy = img && gsap.quickTo(img, 'yPercent', { duration: 0.8, ease: 'power3' });
    onPointer(plane, (x, y) => { rx(-y * 12); ry(x * 16); ix && ix(-x * 5); iy && iy(-y * 5); plane.style.setProperty('--mx', (x + 0.5) * 100 + '%'); plane.style.setProperty('--my', (y + 0.5) * 100 + '%'); }, () => { rx(0); ry(0); ix && ix(0); iy && iy(0); });
  });
  if (reduced || !n) return;

  gsap.matchMedia().add({ d: '(min-width: 900px)', m: '(max-width: 899px)' }, (ctx) => {
    if (ctx.conditions.m) { // each project swings in from its own side
      scenes.forEach((sc, i) => {
        const plane = $('.fw-plane', sc);
        gsap.fromTo(plane, { rotationY: i % 2 ? -50 : 50, rotationX: i % 3 === 1 ? 30 : 0, x: i % 2 ? 80 : -80, opacity: 0 }, { rotationY: 0, rotationX: 0, x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: sc, start: 'top 95%', end: 'top 45%', scrub: true } });
        gsap.from($('.fw-txt', sc), { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: sc, start: 'top 70%', once: true } });
      });
      return;
    }
    root.classList.add('fw-3d');
    const place = (p) => {
      const pos = p * (n - 1);
      scenes.forEach((sc, i) => {
        const d = i - pos, a = Math.abs(d);
        gsap.set(sc, { rotationY: -d * 58, opacity: Math.max(0, 1 - a * 1.25), zIndex: 100 - Math.round(a * 10), pointerEvents: a < 0.5 ? 'auto' : 'none' });
        sc.classList.toggle('on', a < 0.5);
      });
      if (bar) bar.style.transform = `scaleX(${n > 1 ? p : 1})`;
    };
    const st = ScrollTrigger.create({
      trigger: '.fw-pin', start: 'top top', end: () => '+=' + window.innerHeight * Math.max(1, n - 1) * 0.8,
      pin: true, scrub: 0.7, refreshPriority: 1,
      snap: n > 1 ? { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, delay: 0.1, ease: 'power2.inOut' } : false,
      onUpdate: (s) => place(s.progress), onRefresh: (s) => place(s.progress)
    });
    place(0);
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    return () => { st.kill(); gsap.set(scenes, { clearProps: 'all' }); root.classList.remove('fw-3d'); };
  });
}

// =====================================================================  CH.05 Certifications: credential cards
function pickCerts() {
  const isCert = (c) => c && c.t && (c.ab === 'yes' || /certif/i.test(c.bt || '') || /certif/i.test(c.t));
  let list = (S().achv || []).filter(isCert);
  if (!list.length) list = (S().acards || []).filter((c) => c && c.t && /certif/i.test(c.t));
  return { all: list.length, show: list.slice(0, 4) };
}
function initCerts() {
  const wall = $('#cf-wall'); if (!wall) return;
  const { all, show } = pickCerts();
  const cnt = $('.cf-count'); if (cnt) cnt.textContent = show.length ? `${pad(show.length)} of ${pad(all)} certificates` : '';
  if (!show.length) { wall.hidden = true; return; }
  // information-only credential cards: no certificate images exist, so none are drawn or imitated.
  // the note ("bd") often opens with "Issued by X (date)." which the card already shows, so that lead-in is skipped
  const why = (c) => String(c.bd || '').replace(/^Issued by [^.]*?\)\.\s*/i, '').trim();
  const link = (c) => { const u = c.url || c.link || c.verify || ''; return /^https?:\/\//i.test(u) ? u : ''; };
  wall.innerHTML = show.map((c, i) => `
    <article class="cred" style="--i:${i}">
      <div class="cred-card">
        <span class="cred-plate" aria-hidden="true"></span>
        <div class="cred-face">
          <header class="cred-top"><span class="cred-seal">${ICON(c.icon || 'award')}</span><span class="cred-no mono">Credential ${pad(i + 1)}</span></header>
          <h3 class="cred-t">${esc(c.t)}</h3>
          <dl class="cred-meta">
            ${c.o ? `<div><dt class="mono">Issued by</dt><dd>${esc(c.o)}</dd></div>` : ''}
            ${c.y ? `<div><dt class="mono">Date</dt><dd>${esc(c.y)}</dd></div>` : ''}
          </dl>
          ${why(c) ? `<p class="cred-why">${esc(why(c))}</p>` : ''}
          ${link(c) ? `<a class="cred-verify mono" href="${esc(link(c))}" target="_blank" rel="noopener noreferrer">Verify credential <i aria-hidden="true">↗</i></a>` : ''}
        </div>
        <span class="cred-sheen" aria-hidden="true"></span>
      </div>
    </article>`).join('');
  const cards = $$('.cred', wall);
  if (reduced) return;
  cards.forEach((f) => {
    const seal = drawIcon($('.cred-seal svg', f), { duration: 1.6 });
    ScrollTrigger.create({ trigger: f, start: 'top 85%', once: true, onEnter: () => seal && seal.play(0) });
    if (!fine()) return;
    const card = $('.cred-card', f);
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3' }), rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3' });
    onPointer(f, (x, y) => { ry(x * 14); rx(-y * 10); f.style.setProperty('--gx', (x + 0.5) * 100 + '%'); f.style.setProperty('--gy', (y + 0.5) * 100 + '%'); }, () => { ry(0); rx(0); });
    f.addEventListener('pointerenter', () => seal && seal.play(0));
  });
  // the cards are dealt onto the table one after another, turning face-up as they land
  gsap.from($$('.cred-card', wall), { rotationY: -75, rotationX: 12, x: -80, z: -260, opacity: 0, transformOrigin: '0% 50%', duration: 1.5, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: wall, start: 'top 82%', once: true } });
}

export async function initHomeSections() {
  initAbout();
  initServices();
  initReviews();
  initCerts();
  await initWork();
  ScrollTrigger.refresh();
}
