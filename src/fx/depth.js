// Builds a smooth depth + alpha map for a portrait photo that sits on a dark / plain background.
//
// Identity rule: ONLY the outer silhouette is used. No facial features are detected, analysed or
// changed. The depth is a soft, rounded "relief" of the outline, so the face itself stays exactly
// as photographed; it only gains gentle volume for parallax and lighting.
//
// Works for any photo the admin uploads. If the background is not dark/plain, it falls back to a
// rounded frame with a soft dome, so nothing breaks.

function boxBlur(src, N, r) {
  // separable box blur, clamp-to-edge
  const tmp = new Float32Array(N * N), out = new Float32Array(N * N), w = 2 * r + 1;
  for (let y = 0; y < N; y++) {
    const row = y * N; let acc = 0;
    for (let k = -r; k <= r; k++) acc += src[row + Math.min(N - 1, Math.max(0, k))];
    for (let x = 0; x < N; x++) {
      tmp[row + x] = acc / w;
      acc += src[row + Math.min(N - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < N; x++) {
    let acc = 0;
    for (let k = -r; k <= r; k++) acc += tmp[Math.min(N - 1, Math.max(0, k)) * N + x];
    for (let y = 0; y < N; y++) {
      out[y * N + x] = acc / w;
      acc += tmp[Math.min(N - 1, y + r + 1) * N + x] - tmp[Math.max(0, y - r) * N + x];
    }
  }
  return out;
}
function blurN(src, N, r, n) { let a = src; for (let i = 0; i < n; i++) a = boxBlur(a, N, r); return a; }

export function buildDepth(img, N = 512, maxEdge = 1600) {
  const c = document.createElement('canvas'); c.width = c.height = N;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, N, N);
  const px = ctx.getImageData(0, 0, N, N).data;
  const L = new Uint8Array(N * N);
  for (let i = 0, j = 0; i < N * N; i++, j += 4) L[i] = Math.max(px[j], px[j + 1], px[j + 2]);

  // 1. Flood-fill the background from the image border (dark pixels connected to the edge).
  const T = 14, bg = new Uint8Array(N * N), stack = new Int32Array(N * N);
  let sp = 0, border = 0, dark = 0;
  const seed = (i) => { border++; if (L[i] < T) { dark++; if (!bg[i]) { bg[i] = 1; stack[sp++] = i; } } };
  for (let x = 0; x < N; x++) { seed(x); seed((N - 1) * N + x); }
  for (let y = 1; y < N - 1; y++) { seed(y * N); seed(y * N + N - 1); }
  const ok = dark / border > 0.45;

  let m = new Float32Array(N * N);
  if (ok) {
    const push = (k) => { if (!bg[k] && L[k] < T) { bg[k] = 1; stack[sp++] = k; } };
    while (sp) {
      const i = stack[--sp], x = i % N;
      if (x > 0) push(i - 1);
      if (x < N - 1) push(i + 1);
      if (i >= N) push(i - N);
      if (i < N * N - N) push(i + N);
    }
    for (let i = 0; i < N * N; i++) m[i] = bg[i] ? 0 : 1;
    // close tiny holes / remove speckles
    const s = boxBlur(m, N, 2);
    for (let i = 0; i < N * N; i++) m[i] = s[i] > 0.5 ? 1 : 0;
  } else {
    // Fallback: rounded frame
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = Math.max(0, Math.abs(x / N - 0.5) - 0.42), dy = Math.max(0, Math.abs(y / N - 0.5) - 0.42);
      m[y * N + x] = Math.hypot(dx, dy) < 0.04 ? 1 : 0;
    }
  }

  // 2. Soft alpha + rounded relief depth (multi-scale blur of the silhouette only).
  const alpha = boxBlur(m, N, 1);
  const near = blurN(m, N, Math.round(N / 48), 2);
  const far = blurN(m, N, Math.round(N / 12), 2);
  const depth = new Float32Array(N * N);
  let max = 0;
  for (let i = 0; i < N * N; i++) {
    let d = (0.45 * near[i] + 0.55 * far[i]) * alpha[i];
    if (!ok) { const x = (i % N) / N - 0.5, y = ((i / N) | 0) / N - 0.42; d = Math.max(0, 1 - (x * x + y * y) * 3) * alpha[i]; }
    depth[i] = d; if (d > max) max = d;
  }

  // 3. Silhouette edge points (for particles that "emit" from the outline) + top of the head.
  const edges = []; let top = N;
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x;
    if (!m[i]) continue;
    if (y < top) top = y;
    if (m[i - 1] && m[i + 1] && m[i - N] && m[i + N]) continue;
    if (y > N - 3) continue;
    let nx = far[i - 1] - far[i + 1], ny = far[i - N] - far[i + N];
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    edges.push(x / N, 1 - y / N, nx, -ny); // uv space (v up)
  }
  const count = edges.length / 4, step = Math.max(1, Math.floor(count / maxEdge));
  const edgeOut = [];
  for (let k = 0; k < count; k += step) edgeOut.push(edges[k * 4], edges[k * 4 + 1], edges[k * 4 + 2], edges[k * 4 + 3]);

  // 4. Pack: R = depth, G = alpha. Rows flipped so v=0 is the bottom (WebGL convention).
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, o = ((N - 1 - y) * N + x) * 4;
    data[o] = Math.round(Math.pow(max ? depth[i] / max : 0, 0.8) * 255);
    data[o + 1] = Math.round(Math.min(1, alpha[i]) * 255);
    data[o + 2] = 0; data[o + 3] = 255;
  }
  return { data, size: N, ok, edges: new Float32Array(edgeOut), headTop: 1 - top / N };
}
