// Services "frequency field": one particle system that forms a rippling signal sphere in the hero
// and re-tunes into each service's own admin icon (sampled from its SVG path) in the services list.
// Particles follow DOM anchors, so CSS decides where the sphere / icon sits on every breakpoint.
import * as THREE from 'three';

const FOV = 35, CAMZ = 7;

/** Rasterise a 24x24 stroke icon path and return n random points on it, in -1..1. */
export function sampleIcon(d, n) {
  const S = 128, out = new Float32Array(n * 2), pts = [];
  if (d) {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.scale(S / 24, S / 24); x.lineWidth = 1.5; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#fff';
    try { x.stroke(new Path2D(d)); } catch (e) { /* invalid path: fall through to the ring */ }
    const px = x.getImageData(0, 0, S, S).data;
    for (let i = 0; i < S * S; i++) if (px[i * 4 + 3] > 110) pts.push(((i % S) / S) * 2 - 1, 1 - (Math.floor(i / S) / S) * 2);
  }
  for (let i = 0; i < n; i++) {
    if (pts.length) {
      const k = ((Math.random() * pts.length) / 2 | 0) * 2;
      out[i * 2] = pts[k] + (Math.random() - 0.5) * (2 / S);
      out[i * 2 + 1] = pts[k + 1] + (Math.random() - 0.5) * (2 / S);
    } else { const a = Math.random() * Math.PI * 2; out[i * 2] = Math.cos(a) * 0.7; out[i * 2 + 1] = Math.sin(a) * 0.7; }
  }
  return out;
}

const VERT = /* glsl */ `
attribute float aRnd;
uniform float uPR, uTime, uSize;
varying float vTw; varying float vR;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vTw = 0.55 + 0.45 * sin(uTime * 2.0 + aRnd * 40.0);
  vR = aRnd;
  gl_PointSize = uSize * uPR * (0.55 + aRnd * 0.9) * (${CAMZ.toFixed(1)} / -mv.z);
}`;
const FRAG = /* glsl */ `
uniform vec3 uColor, uHi; uniform float uAlpha;
varying float vTw; varying float vR;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d);
  vec3 col = mix(uColor, uHi, step(0.88, vR) * 0.85);
  gl_FragColor = vec4(col, a * vTw * uAlpha);
}`;

export function createField({ canvas, icons = [], accent = '#ffb400', mobile = false }) {
  const N = mobile ? 2400 : 5600;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const PR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
  renderer.setPixelRatio(PR);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAMZ;

  // fibonacci sphere (unit) + random start positions spread across the screen
  const pos = new Float32Array(N * 3), sph = new Float32Array(N * 3), rnd = new Float32Array(N);
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    sph[i * 3] = Math.cos(th) * r; sph[i * 3 + 1] = y; sph[i * 3 + 2] = Math.sin(th) * r;
    rnd[i] = Math.random();
    pos[i * 3] = (Math.random() - 0.5) * 16; pos[i * 3 + 1] = (Math.random() - 0.5) * 10; pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }
  const shapes = icons.map((d) => sampleIcon(d, N));

  const geo = new THREE.BufferGeometry();
  const attr = new THREE.BufferAttribute(pos, 3); attr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', attr);
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));

  const rgb = (css, fb) => { const c = new THREE.Color(); try { c.setStyle(css); } catch (e) { c.setStyle(fb); } const o = {}; c.getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); };
  const uniforms = {
    uPR: { value: PR }, uTime: { value: 0 }, uSize: { value: mobile ? 2.4 : 2.6 }, uAlpha: { value: 0 },
    uColor: { value: rgb(accent, '#ffb400') }, uHi: { value: rgb('#f2ece1', '#ffffff') }
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  let mode = 'sphere', idx = 0, anchor = null, running = false, raf = 0, active = true, disposed = false;
  const place = { x: 2, y: 0, s: 1 }, target = { x: 2, y: 0, s: 1 };
  const mouse = { x: 9, y: 9, sx: 0, sy: 0 };
  const t0 = performance.now();

  const view = () => { const h = 2 * CAMZ * Math.tan((FOV * Math.PI) / 360); return { h, w: h * camera.aspect }; };
  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const measure = () => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const v = view(), W = window.innerWidth, H = window.innerHeight;
    target.x = ((r.left + r.width / 2) / W - 0.5) * v.w;
    target.y = -((r.top + r.height / 2) / H - 0.5) * v.h;
    target.s = (Math.min(r.width, r.height) / H) * v.h * 0.5;
  };
  resize(); window.addEventListener('resize', resize);
  // measure() reads the anchor's box. Calling it per frame forced the browser to recompute layout
  // 60 times a second for the whole page; the box only moves when the page scrolls or resizes.
  let dirty = true;
  const soil = () => (dirty = true);
  window.addEventListener('scroll', soil, { passive: true });
  window.addEventListener('resize', soil, { passive: true });
  const onMove = (e) => { mouse.x = (e.clientX / window.innerWidth) * 2 - 1; mouse.y = -((e.clientY / window.innerHeight) * 2 - 1); };
  window.addEventListener('pointermove', onMove, { passive: true });

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    uniforms.uTime.value = t;
    if (dirty) { measure(); dirty = false; }
    place.x += (target.x - place.x) * 0.3; place.y += (target.y - place.y) * 0.3; place.s += (target.s - place.s) * 0.12;
    const mx = mouse.x > 5 ? 0 : mouse.x, my = mouse.y > 5 ? 0 : mouse.y;
    mouse.sx += (mx - mouse.sx) * 0.05; mouse.sy += (my - mouse.sy) * 0.05;
    const ry = t * 0.16 + mouse.sx * 0.5, rx = 0.32 - mouse.sy * 0.25;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const v = view(), mwx = mx * v.w * 0.5, mwy = my * v.h * 0.5, R2 = Math.pow(place.s * 0.45, 2);
    const sh = mode === 'icon' ? shapes[idx] : null, S = place.s;
    for (let i = 0; i < N; i++) {
      const i3 = i * 3, q = rnd[i];
      let tx, ty, tz;
      if (!sh) {
        const x = sph[i3], y = sph[i3 + 1], z = sph[i3 + 2];
        const rr = S * (1 + 0.075 * Math.sin(y * 9 + t * 2.2 + q * 2) * (q > 0.5 ? 1 : 0.35));
        const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        tx = place.x + x1 * rr; ty = place.y + y1 * rr; tz = z2 * rr;
      } else if (q > 0.9) { // a slow halo of dust framing the icon
        const a = q * 600 + t * (0.08 + (q - 0.9) * 1.2), R = S * (0.9 + (q - 0.9) * 1.4);
        tx = place.x + Math.cos(a) * R; ty = place.y + Math.sin(a) * R; tz = Math.sin(a * 3 + t) * 0.05;
      } else {
        tx = place.x + sh[i * 2] * S; ty = place.y + sh[i * 2 + 1] * S;
        tz = (q - 0.5) * 0.3 * S + Math.sin(t * 1.5 + q * 30) * 0.04;
      }
      const e = 0.045 + q * 0.07;
      let px = pos[i3] + (tx - pos[i3]) * e, py = pos[i3 + 1] + (ty - pos[i3 + 1]) * e;
      pos[i3 + 2] += (tz - pos[i3 + 2]) * e;
      const dx = px - mwx, dy = py - mwy, d2 = dx * dx + dy * dy;
      if (d2 < R2) { const f = (1 - d2 / R2) * 0.14; px += dx * f; py += dy * f; }
      pos[i3] = px; pos[i3 + 1] = py;
    }
    attr.needsUpdate = true;
    renderer.render(scene, camera);
  };
  const start = () => { if (running || disposed) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVis = () => (document.hidden ? stop() : active && start());
  document.addEventListener('visibilitychange', onVis);
  start();

  // small scatter so a re-tune reads as the signal breaking up and re-forming
  const kick = (amt) => { for (let i = 0; i < N * 3; i++) pos[i] += (Math.random() - 0.5) * amt * place.s; };

  return {
    get alpha() { return uniforms.uAlpha.value; },
    set alpha(v) { uniforms.uAlpha.value = v; },
    sphere(el) { if (mode !== 'sphere') kick(0.4); mode = 'sphere'; anchor = el; dirty = true; },
    icon(i, el) { if (mode === 'icon' && i === idx && anchor === el) return; kick(mode === 'icon' ? 0.9 : 0.3); mode = 'icon'; idx = Math.max(0, Math.min(shapes.length - 1, i)); anchor = el; dirty = true; },
    setActive(on) { active = on; on && !document.hidden ? start() : stop(); },
    dispose() {
      disposed = true; stop();
      window.removeEventListener('resize', resize); window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      geo.dispose(); mat.dispose(); renderer.dispose();
    }
  };
}
