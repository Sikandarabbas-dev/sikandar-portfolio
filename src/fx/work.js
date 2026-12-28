// Work section — "Archive". Projects come from /api/work (the admin's Work manager), exactly as the
// old js/work.js loaded them: same fields, same case-study links, same three categories.
// A horizontal reel of every project that the vertical scroll walks through, then a filterable index.
// Part of the single-page site: src/fx/onepage.js owns the boot sequence and calls initWorkSection().
import { gsap, ScrollTrigger, $, $$, reduced, root, base, withTimeout, esc } from './core.js';
import { splitChars } from './split.js';

// Category order is the one shown across the site: Digital Marketing, Web Development,
// Graphic Designing, AI Business Solutions.
const ORDER = ['dm', 'wd', 'gd', 'ab'];
const CN = { dm: 'Digital Marketing', wd: 'Web Development', gd: 'Graphic Designing', ab: 'AI Business Solutions' };
const GLYPH = { dm: 'chart', wd: 'code', gd: 'pen', ab: 'bot' };
const pad = (n) => String(n).padStart(2, '0');
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const href = (p) => 'case-study.html?slug=' + encodeURIComponent(p.slug);
const ICON = (name) => { const I = window.ICONS || {}; return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[name] || ''}"/></svg>`; };

// project artwork: the real cover, or (for projects without one yet) a neutral category plate
const art = (p, cls = '') => p.cover
  ? `<img class="${cls}" src="${esc(p.cover)}" alt="" loading="lazy" decoding="async">`
  : `<span class="ph ph-${esc(p.category)} ${cls}"><span class="ph-g">${ICON(GLYPH[p.category])}</span><small class="mono">${esc(CN[p.category] || '')}</small></span>`;

async function loadProjects() {
  const r = await fetch(base() + 'api/work', { cache: 'no-store' });
  if (!r.ok) throw new Error('api/work ' + r.status);
  const list = await r.json();
  // api/work already withholds projects that have nothing of their own to show. Repeating the test
  // here means a response cached from before that change still cannot put an empty frame back.
  return (Array.isArray(list) ? list : [])
    .filter((p) => p && p.slug && CN[p.category])
    .filter((p) => p.cover || p.url || p.repo);
}

export async function initWorkSection() {
  const sec = $('#work');
  if (!sec) return null;
  let projects = null;
  try { projects = (await withTimeout(loadProjects(), 9000)) || null; } catch (e) { console.warn('[fx] projects could not be loaded', e); }
  const rows = renderIndex(projects);
  const reel = projects && projects.length ? buildReel(projects) : null;
  meta(projects);

  const chars = splitChars($('.wk-h1'));
  if (!reduced) {
    gsap.set(chars, { yPercent: 110 });
    gsap.set('.wk-hero .ey, .wk-sub, .wk-meta, .wk-hero .hero-foot > *, .wk-hero .hud i', { autoAlpha: 0, y: 24 });
    gsap.set('.reel-cam', { autoAlpha: 0, y: 40 });
    // the hero intro now plays when the Work section scrolls into view instead of on page load
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true })
      .to('.reel-cam', { autoAlpha: 1, y: 0, duration: 1.3 }, 0.4)
      .to(chars, { yPercent: 0, duration: 1.4, stagger: 0.05 }, 0.25)
      .to('.wk-hero .ey, .wk-sub, .wk-meta', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.55)
      .to('.wk-hero .hud i, .wk-hero .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.8);
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => tl.play(0) });
  }

  if (reel) reel.start();
  const tabs = initTabs(rows, reel);
  initRows(rows);
  initPeek(rows, projects || []);
  return tabs;
}

function meta(projects) {
  const m = $('.wk-meta'), c = $('.wk-count');
  if (!projects) { m && (m.textContent = ''); return; }
  const cats = new Set(projects.map((p) => p.category)).size;
  if (m) m.innerHTML = `<b>${pad(projects.length)}</b> projects <i></i> <b>${pad(cats)}</b> ${cats === 1 ? 'discipline' : 'disciplines'}`;
  if (c) c.textContent = pad(projects.length) + (projects.length === 1 ? ' project' : ' projects');
}

// ---------------------------------------------------------------- CH.02 index rows
function renderIndex(projects) {
  const rows = [];
  let n = 0;
  ORDER.forEach((c) => {
    const ol = $('#wk-' + c); if (!ol) return;
    const sec = ol.closest('.wk-sec');
    if (!projects) { ol.innerHTML = '<li class="wk-empty">Projects could not be loaded right now.</li>'; return; }
    const items = projects.filter((p) => p.category === c);
    const gh = sec && $('.wk-gh', sec); if (gh) gh.dataset.n = pad(items.length);
    // Nothing to show means nothing to show: the heading, the list and the tab all go, rather than
    // leaving a "coming soon" line standing where work should be. They return with the first project.
    if (sec) sec.dataset.empty = items.length ? '' : '1';
    const tab = $(`#wtabs button[data-c="${c}"]`); if (tab) tab.hidden = !items.length;
    if (!items.length) { ol.innerHTML = ''; if (sec) sec.hidden = true; return; }
    if (sec) sec.hidden = false;
    ol.innerHTML = items.map((p) => {
      n++;
      return `<li class="wr" data-cat="${c}" data-i="${projects.indexOf(p)}">
        <a class="wr-a" href="${href(p)}" data-cursor="Open">
          <span class="wr-n mono">${pad(n)}</span>
          <span class="wr-th">${art(p)}</span>
          <span class="wr-m"><h3 class="wr-h">${esc(p.title)}</h3><span class="wr-d">${esc(p.short || '')}</span></span>
          <span class="wr-c mono">${esc(CN[c])}</span>
          <span class="wr-go" aria-hidden="true"><i>↗</i></span>
          <span class="wr-line" aria-hidden="true"></span>
          <span class="sr">Read case study</span>
        </a></li>`;
    }).join('');
    rows.push(...$$('.wr', ol));
  });
  return rows;
}

function initRows(rows) {
  if (reduced || !rows.length) return;
  // Project listings are content, so they arrive plainly: a short rise and fade, no 3D hinge.
  // (The 3D stays where it earns its place: the drag reel above and the floating hover preview.)
  gsap.set(rows, { y: 26, opacity: 0 });
  ScrollTrigger.batch(rows, {
    start: 'top 92%', once: true,
    onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', stagger: 0.05, overwrite: true, clearProps: 'transform' })
  });
  $$('.wk-gh').forEach((h) => gsap.fromTo(h, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
}

// ---------------------------------------------------------------- tabs: filter with a flip transition
function initTabs(rows, reel) {
  const tabs = $('#wtabs'), ind = $('.ind', tabs), all = $('#wkall');
  let cur = 'all', busy = null;
  const mv = (b) => { if (!b || !ind) return; ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px'; ind.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; };
  // a category with no work stays hidden whichever tab is chosen, 'All work' included
  const show = (c) => $('.wk-sec', all).forEach((s) => (s.hidden = s.dataset.empty === '1' || !(c === 'all' || s.dataset.cat === c)));
  const select = (c, instant) => {
    const b = $(`button[data-c="${c}"]`, tabs); if (!b || c === cur) return;
    $$('button', tabs).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    mv(b); cur = c;
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - 24, behavior: reduced ? 'auto' : 'smooth' }); // phones: keep the chosen tab in view
    reel && reel.focus(c);
    if (busy) busy.progress(1);
    const sections = $$('.wk-sec', all).filter((s) => !s.hidden);
    if (reduced || instant) { show(c); ScrollTrigger.refresh(); return; }
    busy = gsap.timeline({ onComplete: () => (busy = null) })
      .to(sections, { rotationX: 12, opacity: 0, y: 30, transformOrigin: '50% 0%', duration: 0.35, ease: 'power2.in', stagger: 0.04 })
      .add(() => {
        show(c);
        const shown = rows.filter((r) => r.offsetParent);
        gsap.set($$('.wk-sec', all), { clearProps: 'transform,opacity' });
        gsap.fromTo(shown, { rotationX: -80, opacity: 0, transformOrigin: '50% 0%' }, { rotationX: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05 });
        ScrollTrigger.refresh();
      });
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) select(b.dataset.c); });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = $$('button', tabs), i = bs.findIndex((x) => x.classList.contains('on'));
    const nx = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length];
    nx.focus(); select(nx.dataset.c);
  });
  window.addEventListener('resize', () => mv($('button.on', tabs)));
  mv($('button.on', tabs));
  document.fonts && document.fonts.ready.then(() => mv($('button.on', tabs)));
  return { select };
}

// ---------------------------------------------------------------- floating 3D preview that follows the pointer
function initPeek(rows, projects) {
  const peek = $('.peek'), media = $('.peek-media'), tag = $('.peek-tag');
  if (!peek || !rows.length || reduced || !fine()) return;
  media.innerHTML = projects.map((p, i) => `<span class="pm" data-i="${i}">${art(p)}</span>`).join('');
  const pms = $$('.pm', media);
  root.classList.add('wk-peek');
  const x = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' }), y = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
  const card = $('.peek-card');
  const rz = gsap.quickTo(card, 'rotationZ', { duration: 0.8, ease: 'power3' }), ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3' }), rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3' });
  let lx = 0, ly = 0, on = false;
  gsap.set(peek, { x: innerWidth / 2, y: innerHeight / 2 });
  window.addEventListener('pointermove', (e) => {
    const vx = e.clientX - lx, vy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    x(e.clientX); y(e.clientY);
    if (!on) return;
    peek.classList.toggle('l', e.clientX > innerWidth - 440); // flip to the left of the pointer near the right edge
    // the card banks into the direction of travel, like a plate swinging on a string
    rz(gsap.utils.clamp(-14, 14, vx * 0.5)); ry(gsap.utils.clamp(-30, 30, vx * 1.1)); rx(gsap.utils.clamp(-24, 24, -vy * 0.9));
    card.style.setProperty('--gx', (vx * 3 + 50) + '%');
  }, { passive: true });
  const show = (r) => {
    const i = +r.dataset.i;
    pms.forEach((m, k) => m.classList.toggle('on', k === i));
    tag.textContent = (r.querySelector('.wr-n') || {}).textContent + ' — ' + (CN[r.dataset.cat] || '');
    if (!on) { on = true; gsap.to(peek, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' }); }
  };
  const hide = () => { on = false; rz(0); ry(0); rx(0); gsap.to(peek, { autoAlpha: 0, scale: 0.6, duration: 0.4, ease: 'power3.in', overwrite: 'auto' }); };
  gsap.set(peek, { autoAlpha: 0, scale: 0.6 });
  rows.forEach((r) => { r.addEventListener('pointerenter', () => show(r)); r.addEventListener('focusin', () => { const b = r.getBoundingClientRect(); x(b.right - 260); y(b.top + b.height / 2); show(r); }); r.addEventListener('focusout', hide); });
  $$('.wk-list').forEach((l) => l.addEventListener('pointerleave', hide));
  window.addEventListener('scroll', () => { if (on && !document.querySelector('.wr:hover')) hide(); }, { passive: true });
}

// ---------------------------------------------------------------- CH.01 reel: every project on a drum you can spin
function buildReel(projects) {
  const el = $('#reel'), stage = $('.reel-stage'), stick = $('.wk-stick'), sec = $('#work');
  el.innerHTML = projects.map((p, i) => `<a class="rp" href="${href(p)}" tabindex="-1" data-cat="${esc(p.category)}">
      <span class="rp-f">${art(p)}<span class="rp-sh"></span></span>
      <span class="rp-cap"><b class="mono">${pad(i + 1)}</b><span>${esc(p.title)}</span></span></a>`).join('');
  const panels = $$('.rp', el);

  // How far the track must travel for its last card to come to rest at the right edge. This is the
  // whole distance: the track is finite, so no project is skipped and nothing loops back round.
  let travel = 0;
  const measure = () => (travel = Math.max(0, el.scrollWidth - stage.clientWidth));
  const setX = gsap.quickSetter(el, 'x', 'px');

  // the card nearest the left edge reads as the one you are on
  const mark = (x) => {
    let best = 0, bd = Infinity;
    for (let i = 0; i < panels.length; i++) { const d = Math.abs(panels[i].offsetLeft - x); if (d < bd) { bd = d; best = i; } }
    for (let i = 0; i < panels.length; i++) panels[i].classList.toggle('front', i === best);
  };

  let pin = null;
  const place = (p) => { const x = p * travel; setX(-x); mark(x); };

  return {
    start() {
      measure(); mark(0);
      // Desktop: the section holds still while the vertical scroll walks the track sideways. The pin
      // lasts exactly as long as the track is long, so the page carries on into the index the moment
      // the last card lands — the reader is never held longer than there is work to show.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 760px) and (prefers-reduced-motion: no-preference)', () => {
        pin = ScrollTrigger.create({
          trigger: sec, start: 'top top', end: () => '+=' + Math.max(1, measure()),
          pin: stick, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
          onRefresh: () => { measure(); place(pin ? pin.progress : 0); },
          onUpdate: (st) => place(st.progress)
        });
        return () => { pin && pin.kill(); pin = null; gsap.set(el, { x: 0 }); };
      });
      // Touch and reduced motion keep plain horizontal scrolling: vertical scrolling is never taken
      // over, and a swipe moves the track the way the platform already behaves.
      mm.add('(max-width: 759px), (prefers-reduced-motion: reduce)', () => {
        const onScroll = () => mark(stage.scrollLeft);
        stage.addEventListener('scroll', onScroll, { passive: true });
        return () => stage.removeEventListener('scroll', onScroll);
      });
      addEventListener('resize', () => { measure(); }, { passive: true });
    },
    // A category tab only dims the work that is not in it. It deliberately does not scroll the page:
    // the tabs sit below the reel, and yanking the reader back up to it would be worse than useless.
    focus(c) {
      panels.forEach((p) => p.classList.toggle('dim', c !== 'all' && p.dataset.cat !== c));
    }
  };
}


