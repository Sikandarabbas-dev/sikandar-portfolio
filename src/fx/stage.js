// "Signal Room" hero stage: the real portrait photo as a depth-relief surface, lit by the cursor,
// with gold signal particles emitted from the silhouette and waveform lines behind it.
//
// The photo pixels are sampled unchanged. Effects are limited to: gentle geometric relief from the
// silhouette, a soft global light gain (0.86–1.10), a warm rim light along the outline, and a
// "film developing" reveal on load. No feature-level warping is ever applied to the face.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Mesh, DataTexture, Texture,
  LinearFilter, LinearMipmapLinearFilter, BufferGeometry, BufferAttribute, Points, Line, AdditiveBlending,
  Color, Group, Vector3, NoColorSpace
} from 'three';
import { buildDepth } from './depth.js';

const portraitVert = /* glsl */`
uniform sampler2D uDepth; uniform float uAmt;
varying vec2 vUv;
void main(){
  vUv = uv;
  float d = texture2D(uDepth, uv).r;
  vec3 p = position; p.z += d * uAmt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const portraitFrag = /* glsl */`
uniform sampler2D uTex; uniform sampler2D uDepth; uniform vec2 uTexel;
uniform vec3 uLight; uniform vec3 uAccent; uniform float uReveal; uniform float uFade; uniform float uHasTex;
varying vec2 vUv;
float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
void main(){
  vec4 dm = texture2D(uDepth, vUv);
  float a = dm.g;
  if (a < 0.004) discard;
  vec3 col = mix(vec3(0.07,0.06,0.05), texture2D(uTex, vUv).rgb, uHasTex);
  float dx = texture2D(uDepth, vUv + vec2(uTexel.x,0.)).r - texture2D(uDepth, vUv - vec2(uTexel.x,0.)).r;
  float dy = texture2D(uDepth, vUv + vec2(0.,uTexel.y)).r - texture2D(uDepth, vUv - vec2(0.,uTexel.y)).r;
  vec3 n = normalize(vec3(-dx*5., -dy*5., 1.));
  vec3 L = normalize(uLight);
  float diff = max(dot(n, L), 0.);
  vec3 lit = col * (0.86 + 0.24 * diff);
  float rim = pow(1. - n.z, 1.4) * smoothstep(-0.2, 1., dot(normalize(n.xy + 1e-4), normalize(L.xy + 1e-4)));
  lit += uAccent * rim * 0.55 * a;

  // film-developing reveal, bottom -> top
  float r = uReveal * 1.35 - 0.15;
  float dev = 1. - smoothstep(r - 0.18, r, vUv.y);
  vec3 latent = vec3(luma(col)) * uAccent * 0.35;
  vec3 c = mix(latent, lit, dev);
  float scan = exp(-abs(vUv.y - r) * 70.) * (1. - smoothstep(0.85, 1., uReveal));
  c += uAccent * scan * 0.55 * a;
  c *= smoothstep(0., 0.25, uReveal);
  gl_FragColor = vec4(c, a * uFade);
}`;

const particleVert = /* glsl */`
attribute vec3 aDir; attribute float aSeed;
uniform float uTime; uniform float uProg; uniform float uPR; uniform float uSize; uniform float uReveal;
uniform vec2 uMouse;
varying float vA;
void main(){
  vec3 p = position;
  float edge = aDir.z;
  float life = fract(uTime * (0.045 + aSeed * 0.06) + aSeed * 7.13);
  p.xy += aDir.xy * life * 0.42 * edge;
  p.z  += edge * life * 0.12;
  float amb = 1. - edge;
  p.y = mix(p.y, mod(p.y + uTime * 0.018 * (0.4 + aSeed) + 0.9, 1.8) - 0.9, amb);
  p.x += sin(uTime * 0.25 + aSeed * 40.) * 0.025 * amb;
  vec2 d = p.xy - uMouse; float f = exp(-dot(d, d) * 22.);
  p.xy += normalize(d + 1e-4) * f * 0.07;
  p.xy *= 1. + uProg * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.45 + aSeed * 0.9) * uPR * (6. / -mv.z);
  float fade = edge > .5 ? sin(life * 3.14159) : (0.55 + 0.45 * sin(uTime * 0.8 + aSeed * 30.));
  vA = fade * uReveal * (1. - uProg) * (edge > .5 ? 0.9 : 0.35);
}`;

const particleFrag = /* glsl */`
uniform vec3 uColor; varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, 0., d); a *= a;
  gl_FragColor = vec4(uColor * a * vA, a * vA);
}`;

const lineVert = /* glsl */`
attribute float aT;
uniform float uTime; uniform float uLine; uniform float uReveal; uniform float uProg; uniform vec2 uMouse;
varying float vA;
void main(){
  vec3 p = position;
  float env = exp(-pow((p.x - uMouse.x) * 2.2, 2.)) * 0.85 + 0.15;
  p.y += sin(p.x * (7. + uLine * 3.) + uTime * (0.7 + uLine * 0.3)) * 0.022 * env + sin(p.x * 19. + uTime * 1.6 + uLine) * 0.004;
  vA = (1. - abs(aT * 2. - 1.)) * 0.32 * uReveal * (1. - uProg);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const lineFrag = /* glsl */`
uniform vec3 uColor; varying float vA;
void main(){ gl_FragColor = vec4(uColor * vA, vA); }`;

async function fetchImage(url, onProgress) {
  const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
  if (!res.ok) throw new Error('Portrait request failed: ' + res.status);
  const total = +res.headers.get('content-length') || 0;
  let blob;
  if (res.body && total) {
    const reader = res.body.getReader(), chunks = []; let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length; onProgress(Math.min(1, got / total) * 0.9);
    }
    blob = new Blob(chunks, { type: res.headers.get('content-type') || 'image/jpeg' });
  } else blob = await res.blob();
  const u = URL.createObjectURL(blob), img = new Image();
  img.src = u; await img.decode();
  return { img, url: u };
}

// Default layout (home): centred, bottom-anchored square portrait.
const defaultFit = ({ visW, visH, narrow, aspect }) => {
  const h = narrow ? Math.min(visH * 0.7, (visW * 1.3) / aspect) : Math.min(visH * 0.94, (visW * 0.62) / aspect);
  return { h, x: 0, y: -visH / 2 + h / 2 };
};

export async function createStage({ canvas, image, accent = '#ffb400', mobile = false, fit = defaultFit, lineY = 0.08, onProgress = () => {} }) {
  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance', premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 0, 6);
  const accentColor = new Color(accent);
  const A = new Vector3(accentColor.r, accentColor.g, accentColor.b);

  // ---- Portrait ----
  let tex = null, depth, objectUrl = null, aspect = 1;
  if (image) {
    try {
      const { img, url } = await fetchImage(image, onProgress);
      objectUrl = url;
      aspect = img.naturalWidth / img.naturalHeight || 1;
      depth = buildDepth(img, mobile ? 384 : 512, mobile ? 700 : 1500);
      tex = new Texture(img);
      tex.colorSpace = NoColorSpace; // sample original sRGB values untouched
      tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 4;
      tex.needsUpdate = true;
    } catch (e) { console.warn('[fx] portrait unavailable, continuing without it', e); }
  }
  onProgress(1);

  const group = new Group();
  scene.add(group);

  let portrait = null, depthTex = null;
  if (tex && depth) {
    depthTex = new DataTexture(depth.data, depth.size, depth.size);
    depthTex.minFilter = LinearFilter; depthTex.magFilter = LinearFilter; depthTex.needsUpdate = true;
    const seg = mobile ? 110 : 220;
    const mat = new ShaderMaterial({
      vertexShader: portraitVert, fragmentShader: portraitFrag, transparent: true, depthWrite: false,
      uniforms: {
        uTex: { value: tex }, uDepth: { value: depthTex }, uTexel: { value: [1 / depth.size, 1 / depth.size] },
        uAmt: { value: 0.07 }, uLight: { value: new Vector3(0.4, 0.3, 0.85) }, uAccent: { value: A },
        uReveal: { value: 0 }, uFade: { value: 1 }, uHasTex: { value: 1 }
      }
    });
    portrait = new Mesh(new PlaneGeometry(aspect, 1, Math.max(8, Math.round(seg * Math.min(1, aspect))), seg), mat);
    group.add(portrait);
  }

  // ---- Particles: emitted from the silhouette + ambient dust ----
  const edgeSrc = depth ? depth.edges : new Float32Array(0);
  const edgeCount = edgeSrc.length / 4, ambCount = mobile ? 260 : 700, total = edgeCount + ambCount;
  const pos = new Float32Array(total * 3), dir = new Float32Array(total * 3), seed = new Float32Array(total);
  for (let i = 0; i < edgeCount; i++) {
    pos[i * 3] = (edgeSrc[i * 4] - 0.5) * aspect; pos[i * 3 + 1] = edgeSrc[i * 4 + 1] - 0.5; pos[i * 3 + 2] = 0.02;
    dir[i * 3] = edgeSrc[i * 4 + 2]; dir[i * 3 + 1] = edgeSrc[i * 4 + 3]; dir[i * 3 + 2] = 1;
    seed[i] = Math.random();
  }
  for (let i = edgeCount; i < total; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 2.6; pos[i * 3 + 1] = (Math.random() - 0.5) * 1.8; pos[i * 3 + 2] = -0.9 + Math.random() * 1.1;
    seed[i] = Math.random();
  }
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new BufferAttribute(pos, 3));
  pGeo.setAttribute('aDir', new BufferAttribute(dir, 3));
  pGeo.setAttribute('aSeed', new BufferAttribute(seed, 1));
  const pMat = new ShaderMaterial({
    vertexShader: particleVert, fragmentShader: particleFrag, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uProg: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uSize: { value: mobile ? 3.2 : 3.6 },
      uReveal: { value: 0 }, uMouse: { value: [9, 9] }, uColor: { value: A } }
  });
  const points = new Points(pGeo, pMat);
  points.frustumCulled = false;
  group.add(points);

  // ---- Signal lines behind the portrait ----
  const lines = [];
  const LN = mobile ? 3 : 5;
  for (let l = 0; l < LN; l++) {
    const n = 220, lp = new Float32Array(n * 3), lt = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / (n - 1); lp[i * 3] = -1.5 + t * 3; lp[i * 3 + 1] = lineY + l * 0.055; lp[i * 3 + 2] = -0.35; lt[i] = t; }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(lp, 3)); g.setAttribute('aT', new BufferAttribute(lt, 1));
    const m = new ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uLine: { value: l }, uReveal: { value: 0 }, uProg: { value: 0 }, uMouse: { value: [0, 0] }, uColor: { value: A } } });
    const line = new Line(g, m); line.frustumCulled = false; line.renderOrder = -1;
    group.add(line); lines.push(line);
  }

  // ---- Layout ----
  const S = { size: 1, baseY: 0, x: 0, visH: 1, visW: 1, reveal: 0, prog: 0 };
  let lastW = 0, lastH = 0;
  function layout(force) {
    const w = window.innerWidth, h = window.innerHeight;
    // ignore small height-only changes on touch devices (mobile URL bar)
    if (!force && w === lastW && Math.abs(h - lastH) < 120 && mobile) return;
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    S.visH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    S.visW = S.visH * camera.aspect;
    const f = fit({ visW: S.visW, visH: S.visH, narrow: w < 760, aspect });
    S.size = f.h; S.baseY = f.y; S.x = f.x || 0;
    group.scale.setScalar(S.size);
  }
  layout(true);
  window.addEventListener('resize', () => layout(false));

  // ---- Pointer (light + parallax) ----
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, last: 0 };
  function onMove(e) { mouse.tx = (e.clientX / window.innerWidth) * 2 - 1; mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1); mouse.last = performance.now(); }
  window.addEventListener('pointermove', onMove, { passive: true });

  // ---- Loop ----
  let raf = 0, active = true;
  const t0 = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    if (now - mouse.last > 2600) { mouse.tx = Math.sin(t * 0.35) * 0.7; mouse.ty = 0.25 + Math.cos(t * 0.27) * 0.35; }
    mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;

    const p = S.prog;
    camera.position.x = mouse.x * 0.22; camera.position.y = mouse.y * 0.12;
    camera.lookAt(0, 0, 0);
    group.position.x = S.x;
    group.position.y = S.baseY + p * S.visH * 0.12;
    group.position.z = -p * 1.6;
    group.rotation.y = mouse.x * 0.07; group.rotation.x = -mouse.y * 0.03;

    // pointer in group-local space (z=0 plane approximation)
    const mx = ((mouse.x * S.visW) / 2 - S.x) / S.size, my = ((mouse.y * S.visH) / 2 - S.baseY) / S.size;
    if (portrait) {
      const u = portrait.material.uniforms;
      u.uLight.value.set(mouse.x * 1.3, mouse.y * 1.1 + 0.2, 0.85);
      u.uReveal.value = S.reveal; u.uFade.value = 1 - Math.min(1, Math.max(0, (p - 0.55) / 0.45));
    }
    const pu = pMat.uniforms; pu.uTime.value = t; pu.uProg.value = p; pu.uReveal.value = S.reveal; pu.uMouse.value = [mx, my];
    for (const l of lines) { const u = l.material.uniforms; u.uTime.value = t; u.uReveal.value = S.reveal; u.uProg.value = p; u.uMouse.value = [mx, my]; }
    renderer.render(scene, camera);
  }
  function setActive(on) {
    if (on === active) return;
    active = on;
    cancelAnimationFrame(raf);
    if (on && !document.hidden) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden && active) raf = requestAnimationFrame(frame); });

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); document.documentElement.classList.remove('fx-gl'); });

  return {
    hasPortrait: !!portrait,
    get reveal() { return S.reveal; }, set reveal(v) { S.reveal = v; },
    setProgress(p) { S.prog = Math.min(1, Math.max(0, p)); },
    setActive,
    dispose() {
      cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); });
      tex && tex.dispose(); depthTex && depthTex.dispose(); renderer.dispose();
      objectUrl && URL.revokeObjectURL(objectUrl);
    }
  };
}
