// Services section — "Frequencies". Services come from the admin (site.js renders .sv[data-dyn]);
// this file only decorates and animates what site.js rendered.
// Part of the single-page site: src/fx/onepage.js owns the boot sequence and calls initServicesSection().
import { gsap, ScrollTrigger, $, $$, reduced, mobile, root, webglOK, esc } from './core.js';
import { splitChars } from './split.js';

const pad = (n) => String(n).padStart(2, '0');

export async function initServicesSection(lenis) {
  const sec = $('#services');
  if (!sec) return null;
  const items = $$('.sv[data-dyn] article');
  decorate(items);
  const field = await maybeField(items);

  const chars = splitChars($('.sv-h1'));
  if (!reduced) {
    gsap.set(chars, { yPercent: 110 });
    gsap.set('.sv-hero .ey, .sv-sub, .tuner, .sv-hero .hero-foot > *, .sv-hero .hud i', { autoAlpha: 0, y: 24 });
    if (!field) gsap.set('.sv-orb', { autoAlpha: 0, scale: 0.8 });
    // the hero intro now plays when the Services section scrolls into view instead of on page load
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true });
    tl.to(chars, { yPercent: 0, duration: 1.4, stagger: 0.045 }, 0)
      .to('.sv-hero .ey, .sv-sub, .tuner', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.4)
      .to('.sv-hero .hud i, .sv-hero .hero-foot > *', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.7);
    if (field) tl.to(field, { alpha: 1, duration: 2.2, ease: 'power2.inOut' }, 0);
    else tl.to('.sv-orb', { autoAlpha: 1, scale: 1, duration: 1.6 }, 0.1);
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => tl.play(0) });
  } else if (field) field.alpha = 1;

  const list = initList(items, field, lenis);
  initTuner(items, list);
  bindField(field);
  return list;
}

// numbering + a collapsible body per service (keeps site.js markup: svg, h4, p, .price, a)
function decorate(items) {
  items.forEach((a, i) => {
    if (a.querySelector('.sv-no')) return;
    a.id = 'svc-' + (i + 1);
    const no = document.createElement('span'); no.className = 'sv-no mono'; no.textContent = pad(i + 1); a.prepend(no);
    const body = document.createElement('div'), inner = document.createElement('div'); body.className = 'sv-body';
    [...a.children].filter((c) => c.matches('p, .price, a')).forEach((c) => inner.appendChild(c));
    body.appendChild(inner); a.appendChild(body);
    const link = inner.querySelector('a'); if (link) { link.classList.add('sv-link'); link.dataset.cursor = 'Talk'; }
  });
  const c = $('.sv-count'); if (c) c.textContent = pad(items.length) + (items.length === 1 ? ' service' : ' services');
  const t = $('.sv-t'); if (t) t.textContent = pad(items.length);
}

async function maybeField(items) {
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduced || saveData || /[?&]nogl\b/.test(location.search) || !webglOK() || !items.length) return null;
  try {
    const { createField } = await import('./field.js');
    // Building the field lays out thousands of particles. Let the browser breathe first so that work
    // becomes a task of its own instead of extending the one that set up the rest of the section.
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const icons = items.map((a) => { const p = a.querySelector('svg path'); return p ? p.getAttribute('d') : ''; });
    const accent = getComputedStyle(root).getPropertyValue('--or').trim() || '#ffb400';
    const f = createField({ canvas: $('#stage2'), icons, accent, mobile });
    f.sphere($('.sv-orb'));
    root.classList.add('fx-field');
    window.addEventListener('pagehide', (e) => { if (!e.persisted) f.dispose(); });
    return f;
  } catch (e) { console.warn('[fx] particle field disabled:', e); return null; }
}

// ---------------------------------------------------------------- CH.02: pinned "tuner" list on desktop
function initList(items, field, lenis) {
  const n = items.length, visual = $('.sv-visual'), num = $('.sv-n'), name = $('.sv-name'), icon = $('.sv-icon');
  let cur = -1, inList = false, st = null;
  const set = (i, force) => {
    i = Math.max(0, Math.min(n - 1, i));
    if (i === cur && !force) return;
    cur = i;
    items.forEach((a, k) => a.classList.toggle('on', k === i));
    if (num) num.textContent = pad(i + 1);
    if (name) name.textContent = items[i].querySelector('h4').textContent;
    if (icon) { const s = items[i].querySelector('svg'); icon.innerHTML = s ? s.outerHTML : ''; }
    if (field && inList) field.icon(i, visual);
  };
  const api = {
    goTo(i) {
      if (st && root.classList.contains('sv-3d') && n > 1) {
        const y = st.start + ((st.end - st.start) * i) / (n - 1) + 2;
        lenis ? lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      } else {
        const el = items[i]; if (!el) return;
        lenis ? lenis.scrollTo(el, { offset: -110, duration: 1.4 }) : el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      }
    }
  };
  items.forEach((a, i) => {
    const h = a.querySelector('h4'); if (!h) return;
    h.addEventListener('click', () => root.classList.contains('sv-3d') && api.goTo(i));
  });
  if (!n || reduced) return api;

  gsap.matchMedia().add({ desk: '(min-width: 900px)', small: '(max-width: 899px)' }, (ctx) => {
    if (ctx.conditions.small) { // icons draw themselves in as each card arrives
      items.forEach((a) => {
        const p = a.querySelector('svg path'); if (!p || !p.getTotalLength) return;
        const L = Math.ceil(p.getTotalLength()) || 0; if (!L) return;
        gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: a, start: 'top 88%', once: true } });
      });
      return;
    }
    root.classList.add('sv-3d');
    set(0, true);
    items.forEach((a) => a.querySelector('h4') && a.querySelector('h4').setAttribute('data-cursor', 'Tune'));
    const zone = ScrollTrigger.create({
      trigger: '.sv-sec', start: 'top 65%', end: 'bottom top',
      onEnter: () => { inList = true; field && field.icon(Math.max(cur, 0), visual); },
      onEnterBack: () => { inList = true; field && field.icon(Math.max(cur, 0), visual); },
      onLeaveBack: () => { inList = false; field && field.sphere($('.sv-orb')); }
    });
    if (n > 1) {
      st = ScrollTrigger.create({
        trigger: '.svc-pin', start: 'top top', end: () => '+=' + window.innerHeight * (n - 1) * 0.55,
        pin: true, refreshPriority: 1,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.1, ease: 'power2.inOut' },
        onUpdate: (s) => set(Math.round(s.progress * (n - 1)))
      });
    }
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    return () => { zone.kill(); st && st.kill(); st = null; inList = false; root.classList.remove('sv-3d'); items.forEach((a) => a.classList.remove('on')); };
  });
  return api;
}

// ---------------------------------------------------------------- hero tuner: jump to a service
function initTuner(items, list) {
  const bar = $('.tuner'); if (!bar || !items.length) return;
  bar.innerHTML = items.map((a, i) => `<button type="button" class="tn" data-i="${i}"><small>${pad(i + 1)}</small><span>${esc(a.querySelector('h4').textContent)}</span></button>`).join('') + '<i class="tn-needle" aria-hidden="true"></i>';
  const needle = $('.tn-needle', bar);
  const move = (b) => { if (!needle) return; const r = b.getBoundingClientRect(), p = bar.getBoundingClientRect(); needle.style.transform = `translateX(${r.left - p.left + r.width / 2}px)`; needle.classList.add('on'); };
  $$('.tn', bar).forEach((b) => {
    b.addEventListener('pointerenter', () => move(b));
    b.addEventListener('focus', () => move(b));
    b.addEventListener('click', () => list.goTo(+b.dataset.i));
  });
  bar.addEventListener('pointerleave', () => needle && needle.classList.remove('on'));
}

// keep the WebGL field running only while the hero / services list are on screen
function bindField(field) {
  if (!field) return;
  const desk = !reduced && matchMedia('(min-width: 900px)').matches;
  ScrollTrigger.create({
    trigger: '#services', start: 'top bottom', endTrigger: desk ? '.sv-sec' : '#services', end: 'bottom top',
    onToggle: (s) => { field.setActive(s.isActive); const c = $('#stage2'); c && c.classList.toggle('off', !s.isActive); }
  });
}


