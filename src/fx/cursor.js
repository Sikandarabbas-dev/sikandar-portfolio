// Custom cursor (fine pointers only) + magnetic buttons.
import { gsap } from 'gsap';

export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.querySelector('.cursor');
  if (!el) return;
  const dot = el.querySelector('.c-dot'), ring = el.querySelector('.c-ring'), label = el.querySelector('.c-label');
  document.documentElement.classList.add('has-cursor');
  const p = { x: -100, y: -100 }, r = { x: -100, y: -100 };
  window.addEventListener('pointermove', (e) => { p.x = e.clientX; p.y = e.clientY; el.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('on'));
  gsap.ticker.add(() => {
    r.x += (p.x - r.x) * 0.18; r.y += (p.y - r.y) * 0.18;
    dot.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
    ring.style.transform = `translate3d(${r.x}px,${r.y}px,0)`;
  });
  const sel = 'a, button, [data-cursor], .faq-q, input, select, textarea';
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest(sel);
    el.classList.toggle('is-hover', !!t);
    const txt = t && t.getAttribute('data-cursor');
    el.classList.toggle('has-label', !!txt);
    label.textContent = txt || '';
  });
  document.addEventListener('pointerdown', () => el.classList.add('down'));
  document.addEventListener('pointerup', () => el.classList.remove('down'));
}

export function initMagnetic(nodes) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  nodes.forEach((n) => {
    const xTo = gsap.quickTo(n, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(n, 'y', { duration: 0.6, ease: 'power3.out' });
    n.addEventListener('pointermove', (e) => {
      const b = n.getBoundingClientRect();
      xTo((e.clientX - (b.left + b.width / 2)) * 0.28);
      yTo((e.clientY - (b.top + b.height / 2)) * 0.38);
    });
    n.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}
