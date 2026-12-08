// CH.00 loader: a counter driven by real loading tasks + a live signal waveform.
import { gsap } from 'gsap';

export function createLoader({ reduced }) {
  const el = document.getElementById('loader');
  const num = document.getElementById('ld-n');
  const status = document.getElementById('ld-s');
  const path = el && el.querySelector('.ld-wave path');
  const tasks = { content: [0, 0.35], fonts: [0, 0.2], portrait: [0, 0.45] };
  const shown = { v: 0 };
  let target = 0, raf = 0, done = false;

  function set(k, v) {
    if (!tasks[k]) return;
    tasks[k][0] = Math.max(tasks[k][0], Math.min(1, v));
    target = Object.values(tasks).reduce((s, [p, w]) => s + p * w, 0);
  }
  const labels = [[0, 'Acquiring signal'], [0.35, 'Loading content'], [0.55, 'Developing portrait'], [0.98, 'Signal locked']];

  function draw(t) {
    raf = requestAnimationFrame(draw);
    shown.v += (target - shown.v) * 0.08;
    if (target - shown.v < 0.002) shown.v = target;
    const n = Math.round(shown.v * 100);
    if (num) num.textContent = String(n).padStart(3, '0');
    if (status) status.textContent = labels.filter(([p]) => shown.v >= p).pop()[1];
    if (path) {
      const amp = 6 + shown.v * 22, f = 0.035, pts = [];
      for (let x = 0; x <= 600; x += 6) {
        const env = Math.sin((x / 600) * Math.PI);
        const y = 40 + Math.sin(x * f + t / 260) * amp * env * 0.6 + Math.sin(x * f * 3.1 - t / 170) * amp * env * 0.25;
        pts.push((x ? 'L' : 'M') + x + ' ' + y.toFixed(1));
      }
      path.setAttribute('d', pts.join(''));
    }
  }
  if (el && !reduced) raf = requestAnimationFrame(draw);

  function finish() {
    if (done) return Promise.resolve(); done = true;
    Object.keys(tasks).forEach((k) => set(k, 1));
    if (!el) return Promise.resolve();
    if (reduced) { cancelAnimationFrame(raf); el.remove(); return Promise.resolve(); }
    return new Promise((resolve) => {
      const wait = () => {
        if (shown.v < 0.995) return requestAnimationFrame(wait);
        gsap.timeline({ onComplete: () => { cancelAnimationFrame(raf); el.remove(); } })
          .to(el.querySelectorAll('.ld-top, .ld-bot, .ld-wave'), { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.1)
          .to(num, { yPercent: -110, duration: 0.7, ease: 'expo.in' }, 0.05)
          .add(resolve, 0.55)
          .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.0, ease: 'expo.inOut' }, 0.45);
      };
      wait();
    });
  }
  return { set, finish };
}
