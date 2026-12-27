// Case study — "Case file". Same data and URL contract as the original js/case.js:
// case-study.html?slug=…  (and the admin's draft preview: &preview=1&token=…).
// Same sections, same lightbox; new layout, 3D cover, section rail and a "next case study" link.
import { gsap, ScrollTrigger, $, $$, reduced, root, base, withTimeout, loadSite, createLenis, initChrome, curtainOut, decorateButtons, esc, fail } from './core.js';
import { splitWords } from './split.js';

const CN = { dm: 'Digital Marketing', wd: 'Web Development', gd: 'Graphic Designing', ab: 'AI Business Solutions' };
const GLYPH = { dm: 'chart', wd: 'code', gd: 'pen', ab: 'bot' };
const pad = (n) => String(n).padStart(2, '0');
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const ICON = (name) => { const I = window.ICONS || {}; return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[name] || ''}"/></svg>`; };
const plate = (cat) => `<span class="ph ph-${esc(cat)}"><span class="ph-g">${ICON(GLYPH[cat])}</span><small class="mono">${esc(CN[cat] || '')}</small></span>`;

// text blocks: one paragraph per line, as before; "- " and "●" bullet lines become styled list lines
function paras(t) {
  return String(t || '').split(/\n{2,}|\n/).map((x) => x.trim()).filter(Boolean).map((x) => {
    const b = /^(?:[-•●▪❖◆◇★✓✔➤►▶*]\s*)(.+)$/.exec(x);
    if (b) return `<p class="cs-li">${esc(b[1])}</p>`;
    const n = /^(\d{1,2})[.)]\s+(.+)$/.exec(x);
    if (n) return `<p class="cs-li num"><b class="mono">${pad(n[1])}</b>${esc(n[2])}</p>`;
    return `<p>${esc(x)}</p>`;
  }).join('');
}

async function getProject() {
  const q = new URLSearchParams(location.search), slug = q.get('slug'), pv = q.get('preview');
  if (!slug) return { slug: null };
  const url = base() + 'api/project?slug=' + encodeURIComponent(slug) + (pv ? '&preview=1&token=' + encodeURIComponent(q.get('token') || '') : '');
  try { const r = await fetch(url); if (!r.ok) throw 0; return { slug, preview: !!pv, p: await r.json() }; } catch { return { slug }; }
}

function setMeta(p) {
  const t = p.title + ' | Sikandar Abbas';
  document.title = t;
  const d = p.short || '';
  [['meta[name="description"]', d], ['meta[property="og:description"]', d], ['meta[property="og:title"]', t]].forEach(([s, v]) => { const m = $(s); if (m && v) m.setAttribute('content', v); });
}

function notFound(el) {
  document.title = 'Project not found | Sikandar Abbas';
  el.innerHTML = `<div class="cs-nf"><p class="ey mono"><i></i><span>Case file</span></p><h1 class="cs-h1">Project not found</h1><p class="cs-lead">This case study does not exist or is not published yet.</p><a class="btn" href="index.html#work">Back to Work</a></div>`;
}

function render(el, p) {
  const sections = [
    ['overview', 'Overview', paras(p.overview)],
    ['objectives', 'Objectives', paras(p.objectives)],
    ['role', 'My role', paras(p.role)],
    ['strategy', 'Strategy', paras(p.strategy)],
    ['process', 'Process & implementation', paras(p.process)],
    ['tools', 'Tools & technologies', (p.tools || []).length ? `<div class="chips">${p.tools.map((t) => `<span class="chip mono">${esc(t)}</span>`).join('')}</div>` : ''],
    ['gallery', 'Gallery', (p.gallery || []).length ? `<div class="cs-gal">${p.gallery.map((s, i) => `<button type="button" class="cs-g" data-src="${esc(s)}" aria-label="Enlarge image ${i + 1}"><img src="${esc(s)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''],
    ['results', 'Results', paras(p.results)]
  ].filter((s) => s[2]);
  el.innerHTML = `
    ${p.status !== 'published' ? '<div class="cs-pv mono">Preview: this project is a draft and is not visible to the public yet.</div>' : ''}
    <a class="cs-back mono" href="index.html#work"><i aria-hidden="true">←</i> Back to Work</a>
    <header class="cs-head">
      <p class="ey mono"><i></i><span>Case study — ${esc(CN[p.category] || '')}</span></p>
      <h1 class="cs-h1">${esc(p.title)}</h1>
      <div class="cs-sub">${p.short ? `<p class="cs-lead">${esc(p.short)}</p>` : ''}
        <dl class="cs-facts mono"><div><dt>Discipline</dt><dd>${esc(CN[p.category] || '')}</dd></div><div><dt>Sections</dt><dd>${pad(sections.length)}</dd></div></dl>
        ${p.url ? `<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Visit live project</a>` : ''}
        ${p.repo ? `<a class="btn btn-g" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">View the code</a>` : ''}</div>
    </header>
    <div class="cs-cover"><div class="cs-cov-in">${p.cover ? `<img src="${esc(p.cover)}" alt="${esc(p.title)}">` : plate(p.category)}<span class="cs-cov-glare" aria-hidden="true"></span></div><i class="cs-cov-edge" aria-hidden="true"></i></div>
    <div class="cs-body">
      <nav class="cs-rail mono" aria-label="Case study sections"><ol>${sections.map((s, i) => `<li><a href="#cs-${s[0]}"><b>${pad(i + 1)}</b><span>${esc(s[1])}</span></a></li>`).join('')}</ol></nav>
      <div class="cs-secs">${sections.map((s, i) => `<section class="cs-sec" id="cs-${s[0]}"><header class="cs-sh"><span class="mono">${pad(i + 1)}</span><h2>${esc(s[1])}</h2></header><div class="cs-t">${s[2]}</div></section>`).join('')}</div>
    </div>
    <div class="cs-next-slot"></div>`;
  return sections.length;
}

async function nextProject(slot, slug) {
  try {
    const r = await fetch(base() + 'api/work'); if (!r.ok) return;
    const list = (await r.json()).filter((x) => x && x.slug && CN[x.category]);
    const i = list.findIndex((x) => x.slug === slug); if (i < 0 || list.length < 2) return;
    const n = list[(i + 1) % list.length];
    slot.innerHTML = `<a class="cs-next" href="case-study.html?slug=${encodeURIComponent(n.slug)}" data-cursor="Next">
      <span class="cs-nx-l"><span class="mono">Next case study — ${esc(CN[n.category])}</span><b class="cs-nx-t">${esc(n.title)}</b><span class="cs-nx-go mono">Open case file <i aria-hidden="true">↗</i></span></span>
      <span class="cs-nx-img">${n.cover ? `<img src="${esc(n.cover)}" alt="" loading="lazy">` : plate(n.category)}</span></a>`;
    const a = $('.cs-next', slot), im = $('.cs-nx-img', a);
    if (!reduced) {
      gsap.from(a, { rotationX: -30, opacity: 0, y: 60, transformOrigin: '50% 100%', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 90%', once: true } });
      if (fine()) {
        const rx = gsap.quickTo(im, 'rotationX', { duration: 0.8, ease: 'power3' }), ry = gsap.quickTo(im, 'rotationY', { duration: 0.8, ease: 'power3' });
        a.addEventListener('pointermove', (e) => { const b = a.getBoundingClientRect(); rx(-((e.clientY - b.top) / b.height - 0.5) * 18); ry(((e.clientX - b.left) / b.width - 0.5) * 24); });
        a.addEventListener('pointerleave', () => { rx(0); ry(0); });
      }
    }
    ScrollTrigger.refresh();
  } catch { /* the next link is optional */ }
}

async function boot() {
  await loadSite();
  const el = $('#cs');
  const res = await withTimeout(getProject(), 10000) || {};
  const p = res.p;
  if (!p) notFound(el); else { setMeta(p); render(el, p); }
  decorateButtons(el);
  const fonts = document.fonts ? withTimeout(document.fonts.ready, 3000) : Promise.resolve();
  await fonts;

  const lenis = createLenis();
  const words = splitWords($('.cs-h1'));
  if (!reduced) {
    gsap.set(words, { yPercent: 110 });
    gsap.set('.cs-back, .cs-head .ey, .cs-sub > *, .cs-nf .cs-lead, .cs-nf .btn', { autoAlpha: 0, y: 24 });
    gsap.set('.cs-cover', { autoAlpha: 0, y: 120 });
  }
  await curtainOut();
  lenis && lenis.start();
  if (!reduced) {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.cs-back, .cs-head .ey', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0)
      .to(words, { yPercent: 0, duration: 1.3, stagger: 0.05 }, 0.1)
      .to('.cs-sub > *, .cs-nf .cs-lead, .cs-nf .btn', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.4)
      .to('.cs-cover', { autoAlpha: 1, y: 0, duration: 1.6 }, 0.35);
  }
  initChrome(lenis);
  if (!p) return;
  initCover();
  initSections(lenis);
  initLightbox();
  if (!res.preview) nextProject($('.cs-next-slot'), res.slug);
}

// the cover lies tilted back like a print on a light table and stands up as you scroll to it
function initCover() {
  const cov = $('.cs-cover'), inner = $('.cs-cov-in'); if (!cov || reduced) return;
  gsap.fromTo(inner, { rotationX: 34, scale: 0.9 }, { rotationX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: cov, start: 'top bottom', end: 'center 55%', scrub: true } });
  gsap.fromTo('.cs-cov-in img, .cs-cov-in .ph', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: cov, start: 'top bottom', end: 'bottom top', scrub: true } });
  if (fine()) {
    const ry = gsap.quickTo(cov, 'rotationY', { duration: 1, ease: 'power3' }), rz = gsap.quickTo(cov, 'rotationX', { duration: 1, ease: 'power3' });
    cov.addEventListener('pointermove', (e) => { const b = cov.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; ry(x * 8); rz(-y * 6); cov.style.setProperty('--gx', (x + 0.5) * 100 + '%'); });
    cov.addEventListener('pointerleave', () => { ry(0); rz(0); });
  }
}

function initSections(lenis) {
  const secs = $$('.cs-sec'), links = $$('.cs-rail a');
  secs.forEach((s, i) => {
    ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: (st) => { if (st.isActive) links.forEach((a, k) => a.classList.toggle('on', k === i)); } });
    if (reduced) return;
    const h = $('.cs-sh', s), t = $$('.cs-t > *', s);
    ScrollTrigger.create({ trigger: s, start: 'top 82%', once: true, onEnter: () => {
      s.classList.add('drawn');
      gsap.fromTo(h, { rotationX: -80, opacity: 0, transformOrigin: '50% 100%' }, { rotationX: 0, opacity: 1, duration: 1.1, ease: 'expo.out' });
      gsap.fromTo(t, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.06, delay: 0.15 });
    } });
  });
  links.forEach((a) => a.addEventListener('click', (e) => {
    const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
    lenis ? lenis.scrollTo(t, { offset: -110 }) : t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));
}

function initLightbox() {
  const lb = $('#cslb'), img = $('img', lb), x = $('#cslbx'); if (!lb) return;
  let from = null;
  const close = () => { if (lb.hidden) return; lb.hidden = true; root.classList.remove('lb-open'); from && from.focus(); };
  $('#cs').addEventListener('click', (e) => {
    const b = e.target.closest('.cs-g'); if (!b) return;
    from = b; img.src = b.dataset.src; lb.hidden = false; root.classList.add('lb-open'); x.focus();
    if (!reduced) gsap.fromTo(img, { scale: 0.8, rotationX: 20, opacity: 0 }, { scale: 1, rotationX: 0, opacity: 1, duration: 0.7, ease: 'expo.out' });
  });
  x.addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); if (e.key === 'Tab' && !lb.hidden) { e.preventDefault(); x.focus(); } });
}

boot().catch(fail);
