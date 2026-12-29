/* Drawing kit for the isometric town: turns simple solids into triangles and ink lines.
   World is in meters. x runs down-right on screen, y runs down-left, z is up.
   The camera always looks from (1,1,1), so outlines can be worked out once, here. */

export const INK = 0x2c2542;
const V = 1 / Math.sqrt(3);

class Bytes {
  constructor(stride, n) { this.stride = stride; this.n = 0; this.cap = n; this.alloc(); }
  alloc() {
    const buf = new ArrayBuffer(this.cap * this.stride);
    if (this.u8) new Uint8Array(buf).set(this.u8);
    this.buf = buf; this.f = new Float32Array(buf); this.u8 = new Uint8Array(buf); this.i8 = new Int8Array(buf);
  }
  room(k) { while (this.n + k > this.cap) { this.cap *= 2; this.alloc(); } }
  done() { return new Uint8Array(this.buf, 0, this.n * this.stride); }
}

export class Group {
  constructor(name) {
    this.name = name;
    this.tri = new Bytes(20, 512); this.glass = new Bytes(20, 32); this.line = new Bytes(32, 512);
    this.box = [1e9, 1e9, -1e9, -1e9];
  }
  see(x, y, z) {
    const u = (x - y) * .8660254, v = (x + y) * .5 - z, b = this.box;
    if (u < b[0]) b[0] = u; if (v < b[1]) b[1] = v; if (u > b[2]) b[2] = u; if (v > b[3]) b[3] = v;
  }
}

export const groups = {};
let G, M = { x: 0, y: 0, z: 0, c: 1, s: 0, k: 1, q: true }, spin = false, thin = 1;

/* pick the group new shapes go into */
export const into = name => { G = groups[name] || (groups[name] = new Group(name)); };
/* anyYaw: the object will be turned while it moves, so keep every hard edge */
export const anyYaw = on => { spin = on; };
/* pen weight for everything drawn inside fn */
export const pen = (w, fn) => { const t = thin; thin = w; fn(); thin = t; };

export function at(x, y, z, deg, fn, k = 1) {
  const o = M, r = (deg || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  M = {
    x: o.x + (x * o.c - y * o.s) * o.k, y: o.y + (x * o.s + y * o.c) * o.k, z: o.z + z * o.k,
    c: o.c * c - o.s * s, s: o.s * c + o.c * s, k: o.k * k, q: o.q && !(deg % 360),
  };
  fn(); M = o;
}
const T = p => [M.x + (p[0] * M.c - p[1] * M.s) * M.k, M.y + (p[0] * M.s + p[1] * M.c) * M.k, M.z + p[2] * M.k];

/* repeatable random numbers, so the town is the same on every visit */
let seed = 7;
export const reseed = n => { seed = n >>> 0; };
export const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = a => a[Math.floor(rnd() * a.length)];
export const chance = p => rnd() < p;
export const tint = (c, k) => {
  const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return (f(c >> 16) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255);
};
export const vary = (c, a = .06) => tint(c, 1 + rr(-a, a));

function vert(B, p, n, col, a, glow) {
  const i = B.n++, o = i * 20, f = i * 5;
  B.f[f] = p[0]; B.f[f + 1] = p[1]; B.f[f + 2] = p[2];
  B.i8[o + 12] = n[0] * 127; B.i8[o + 13] = n[1] * 127; B.i8[o + 14] = n[2] * 127; B.i8[o + 15] = glow ? 127 : 0;
  B.u8[o + 16] = col >> 16; B.u8[o + 17] = (col >> 8) & 255; B.u8[o + 18] = col & 255; B.u8[o + 19] = a;
  G.see(p[0], p[1], p[2]);
}
function wline(a, b, w, col, lift = 0) {
  const B = G.line; B.room(1);
  const i = B.n++, f = i * 8, o = i * 32;
  B.f[f] = a[0]; B.f[f + 1] = a[1]; B.f[f + 2] = a[2]; B.f[f + 3] = b[0]; B.f[f + 4] = b[1]; B.f[f + 5] = b[2];
  B.u8[o + 24] = col >> 16; B.u8[o + 25] = (col >> 8) & 255; B.u8[o + 26] = col & 255; B.u8[o + 27] = Math.min(255, w * thin * 80);
  B.f[f + 7] = lift;
}
export const line = (a, b, w = .6, col = INK) => wline(T(a), T(b), w, col);
export const path = (pts, w = .6, col = INK, close) => {
  const q = pts.map(T);
  for (let i = 1; i < q.length; i++) wline(q[i - 1], q[i], w, col);
  if (close) wline(q[q.length - 1], q[0], w, col);
};

const cross = (a, b, c) => {
  const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
  const n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2], l = Math.hypot(n[0], n[1], n[2]) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
};

/* one flat shape. o: w outline weight (0 for none), a opacity, glow ignores the light, n normal */
export function flat(pts, col, o = {}) {
  const q = pts.map(T); let n = o.n || cross(q[0], q[1], q[2]);
  if (!o.n && n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
  const B = o.a ? G.glass : G.tri; B.room(q.length * 3);
  const a = o.a ? o.a * 255 : 255;
  for (let i = 2; i < q.length; i++) { vert(B, q[0], n, col, a, o.glow); vert(B, q[i - 1], n, col, a, o.glow); vert(B, q[i], n, col, a, o.glow); }
  const w = o.w === undefined ? .5 : o.w;
  if (w) for (let i = 0; i < q.length; i++) wline(q[i], q[(i + 1) % q.length], w, o.ink || INK);
}

/* a convex solid from points and faces. o: smooth, w, open (no lines on faces past index open) */
export function solid(P, F, col, o = {}) {
  const q = P.map(T), c = [0, 0, 0];
  for (const p of q) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
  c[0] /= q.length; c[1] /= q.length; c[2] /= q.length;
  const w = o.w === undefined ? .8 : o.w, E = new Map(), N = [], vn = o.smooth ? q.map(() => [0, 0, 0]) : null;
  F.forEach((f, k) => {
    let n = cross(q[f[0]], q[f[1]], q[f[2]]); const p = q[f[0]];
    if (n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1]) + n[2] * (p[2] - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
    N[k] = n;
    if (vn) for (const i of f) { vn[i][0] += n[0]; vn[i][1] += n[1]; vn[i][2] += n[2]; }
    if (w && !(o.open !== undefined && k >= o.open)) for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length], key = a < b ? a * 4096 + b : b * 4096 + a, e = E.get(key);
      if (e) e.push(k); else E.set(key, [k]);
    }
  });
  if (vn) for (const n of vn) { const l = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= l; n[1] /= l; n[2] /= l; }
  F.forEach((f, k) => {
    const n = N[k]; if (n[2] < -.9 && !spin) return;
    const B = G.tri; B.room(f.length * 3); const cc = o.cols && o.cols[k] !== undefined ? o.cols[k] : col;
    for (let i = 2; i < f.length; i++) for (const j of [0, i - 1, i]) vert(B, q[f[j]], vn ? vn[f[j]] : n, cc, 255, o.glow);
  });
  for (const [key, e] of E) {
    if (e.length < 2) continue;
    const a = N[e[0]], b = N[e[1]], fa = a[0] + a[1] + a[2] > .01, fb = b[0] + b[1] + b[2] > .01, d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let lw = 0;
    if (spin) lw = d < .8 ? w : 0;
    else if (fa !== fb) lw = w; else if (fa && !o.smooth && d < .87) lw = w * .7;
    if (lw) wline(q[Math.floor(key / 4096)], q[key % 4096], lw, o.ink || INK);
  }
}
const HEX = [[4, 5, 6, 7], [1, 2, 6, 5], [2, 3, 7, 6], [0, 1, 5, 4], [3, 0, 4, 7], [0, 3, 2, 1]];

/* box from corner x,y,z with size w,d,h. o.top / o.l / o.r color single faces */
export function box(x, y, z, w, d, h, col, o = {}) {
  if (!M.q || spin) {
    solid([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], HEX, col,
      { w: o.w, glow: o.glow, cols: o.top !== undefined ? { 0: o.top } : 0 });
    return;
  }
  const k = M.k, x0 = M.x + x * k, y0 = M.y + y * k, z0 = M.z + z * k, x1 = x0 + w * k, y1 = y0 + d * k, z1 = z0 + h * k, B = G.tri;
  B.room(30);
  const face = (a, b, c, e, n, cc) => { vert(B, a, n, cc, 255, o.glow); vert(B, b, n, cc, 255, o.glow); vert(B, c, n, cc, 255, o.glow); vert(B, a, n, cc, 255, o.glow); vert(B, c, n, cc, 255, o.glow); vert(B, e, n, cc, 255, o.glow); };
  const p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  face(p[4], p[5], p[6], p[7], [0, 0, 1], o.top === undefined ? col : o.top);
  face(p[1], p[2], p[6], p[5], [1, 0, 0], o.r === undefined ? col : o.r);
  face(p[2], p[3], p[7], p[6], [0, 1, 0], o.l === undefined ? col : o.l);
  face(p[0], p[1], p[5], p[4], [0, -1, 0], col); face(p[3], p[0], p[4], p[7], [-1, 0, 0], col);
  const l = o.w === undefined ? .8 : o.w; if (!l) return;
  const ink = o.ink || INK, i = l * .7;
  wline(p[4], p[5], l, ink); wline(p[4], p[7], l, ink); wline(p[1], p[5], l, ink); wline(p[3], p[7], l, ink);
  wline(p[5], p[6], i, ink); wline(p[6], p[7], i, ink); wline(p[2], p[6], i, ink);
  if (!o.nobase) { wline(p[1], p[2], l, ink); wline(p[2], p[3], l, ink); }
}
/* box that changes size on the way up: bottom rect a, top rect b, as [x0,y0,x1,y1] */
export function taper(a, z0, b, z1, col, o = {}) {
  solid([[a[0], a[1], z0], [a[2], a[1], z0], [a[2], a[3], z0], [a[0], a[3], z0], [b[0], b[1], z1], [b[2], b[1], z1], [b[2], b[3], z1], [b[0], b[3], z1]], HEX, col, o);
}
/* stack of rings [r, z] around x,y. Cylinders, cones, pots, trunks. */
export function turn(x, y, z, rings, col, o = {}) {
  const n = o.sides || 10, P = [], F = [];
  rings.forEach(([r, h, dx = 0, dy = 0]) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2; P.push([x + dx + Math.cos(a) * r, y + dy + Math.sin(a) * r, z + h]); } });
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([k * n + i, k * n + j, k * n + n + j, k * n + n + i]); }
  const side = F.length, m = (rings.length - 1) * n;
  F.push([...Array(n).keys()].map(i => m + i)); F.push([...Array(n).keys()]);
  /* not always convex as a whole, so do each band on its own */
  if (rings.length > 2) {
    for (let k = 0; k + 1 < rings.length; k++) {
      const PP = P.slice(k * n, k * n + 2 * n), FF = [];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; FF.push([i, j, n + j, n + i]); }
      const last = k + 2 === rings.length;
      FF.push([...Array(n).keys()].map(i => n + i));
      solid(PP, FF, o.bands ? o.bands[k] : col, { smooth: false, soft: 1, w: 0, cols: last && o.top !== undefined ? { [n]: o.top } : 0 });
      sideLines(PP, n, o.w === undefined ? .8 : o.w, o.rings !== false || last, o.ink);
    }
    return;
  }
  solid(P, F, col, { w: 0, cols: o.top !== undefined ? { [side]: o.top } : 0 });
  sideLines(P, n, o.w === undefined ? .8 : o.w, true, o.ink);
}
function sideLines(P, n, w, top, ink = INK) {
  if (!w) return;
  const q = P.map(T), c0 = [0, 0, 0];
  for (const p of q) for (let i = 0; i < 3; i++) c0[i] += p[i] / q.length;
  const front = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; let a = cross(q[i], q[j], q[n + j]); if (!isFinite(a[0]) || (a[0] === 0 && a[1] === 0 && a[2] === 0)) a = cross(q[i], q[j], q[n + i]); const m = a[0] * (q[i][0] - c0[0]) + a[1] * (q[i][1] - c0[1]) + a[2] * (q[i][2] - c0[2]) < 0 ? -1 : 1; front[i] = (a[0] + a[1] + a[2]) * m > 0; }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (!spin && front[i] !== front[(i + n - 1) % n]) wline(q[i], q[n + i], w, ink);
    if (front[i] || spin) wline(q[i], q[j], w, ink);
    if (top) wline(q[n + i], q[n + j], w * (front[i] ? .7 : 1), ink);
  }
}
export const cyl = (x, y, z, r, h, col, o) => turn(x, y, z, [[r, 0], [r, h]], col, o);

/* cylinder lying on its side along local y (wheels, rolls) */
export function wheel(x, y, z, r, w, col, hub) {
  const n = 14, P = [], F = [];
  for (const yy of [y, y + w]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([x + Math.cos(a) * r, yy, z + Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([i, j, n + j, n + i]); }
  F.push([...Array(n).keys()].map(i => n + i), [...Array(n).keys()]);
  solid(P, F, col, { w: .7 });
  if (hub !== undefined) for (const yy of [y - .012, y + w + .012]) {
    const c = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.push([x + Math.cos(a) * r * .55, yy, z + Math.sin(a) * r * .55]); }
    const s = yy > y ? 1 : -1, nn = [-M.s * s, M.c * s, 0];
    flat(c, hub, { w: .35, n: nn });
  }
}

/* a limb between two points; only its long sides are inked */
export function limb(a, b, r0, r1, col, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, n = o.sides || 6;
  d[0] /= l; d[1] /= l; d[2] /= l;
  const u = Math.abs(d[2]) < .9 ? [d[1], -d[0], 0] : [0, d[2], -d[1]], ul = Math.hypot(...u); u[0] /= ul; u[1] /= ul; u[2] /= ul;
  const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], P = [], F = [];
  for (const [p, r] of [[a, r0], [b, r1]]) for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, c = Math.cos(t) * r, s = Math.sin(t) * r * (o.squash || 1);
    P.push([p[0] + u[0] * c + v[0] * s, p[1] + u[1] * c + v[1] * s, p[2] + u[2] * c + v[2] * s]);
  }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([i, j, n + j, n + i]); }
  F.push([...Array(n).keys()].map(i => n + i), [...Array(n).keys()]);
  solid(P, F, col, { smooth: true, open: o.caps ? undefined : n, w: o.w === undefined ? .6 : o.w, ink: o.ink });
}

/* ball or egg. o.rough makes a leafy edge, o.w outline */
export function ball(x, y, z, rx, ry, rz, col, o = {}) {
  const n = o.sides || 9, m = o.rows || 5, P = [], q = [], N = [];
  for (let k = 0; k <= m; k++) for (let i = 0; i < n; i++) {
    const t = (k / m - .5) * Math.PI, a = (i + (k % 2) * .5) / n * Math.PI * 2, j = o.rough && k && k < m ? 1 + (rnd() - .5) * o.rough : 1;
    const u = [Math.cos(t) * Math.cos(a) * j, Math.cos(t) * Math.sin(a) * j, Math.sin(t) * j];
    const p = T([x + u[0] * rx, y + u[1] * ry, z + u[2] * rz]); q.push(p);
    const nx = u[0] / rx, ny = u[1] / ry, nz = u[2] / rz, wx = nx * M.c - ny * M.s, wy = nx * M.s + ny * M.c, l = Math.hypot(wx, wy, nz) || 1;
    N.push([wx / l, wy / l, nz / l]);
  }
  const B = G.tri; B.room(n * m * 6);
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = k * n + i, b = k * n + j, c = a + n, d = b + n;
    const f = k % 2 ? [a, b, d, a, d, c] : [a, b, c, b, d, c];
    if (k % 2) { f[2] = d; f[4] = d; }
    for (const s of f) vert(B, q[s], N[s], col, 255);
  }
  const w = o.w === undefined ? .6 : o.w; if (!w) return;
  /* true outline of an egg seen from the camera */
  const lx = (V * M.c + V * M.s) / 1 * rx, ly = (-V * M.s + V * M.c) * ry, lz = V * rz;
  const W = [lx / (rx * rx), ly / (ry * ry), lz / (rz * rz)]; const L = Math.hypot(...W); W[0] /= L; W[1] /= L; W[2] /= L;
  const A = Math.abs(W[2]) < .9 ? [W[1], -W[0], 0] : [0, W[2], -W[1]], al = Math.hypot(...A); A[0] /= al; A[1] /= al; A[2] /= al;
  const C = [W[1] * A[2] - W[2] * A[1], W[2] * A[0] - W[0] * A[2], W[0] * A[1] - W[1] * A[0]], s = o.rough ? 20 : 16;
  let p0, p1;
  for (let i = 0; i <= s; i++) {
    const t = i / s * Math.PI * 2, j = 1 + (o.rough ? (i % 2 ? .07 : -.02) + (rnd() - .5) * o.rough * .5 : 0), c = Math.cos(t) * j, e = Math.sin(t) * j;
    const p = i === s ? p0 : T([x + (A[0] * c + C[0] * e) * rx, y + (A[1] * c + C[1] * e) * ry, z + (A[2] * c + C[2] * e) * rz]);
    if (!i) p0 = p; else wline(p1, p, w, o.ink || INK);
    if (o.rough && i) { /* fill the leafy points so the line is not floating */
      const cc = T([x, y, z]); B.room(3); const nn = [V, V, V]; vert(B, cc, nn, col, 255); vert(B, p1, nn, col, 255); vert(B, p, nn, col, 255);
    }
    p1 = p;
  }
}
/* points on a wall. f 'y' is a wall facing down-left (u = x), 'x' faces down-right (u = y) */
export const wall = (f, a) => (u, z, out = .02) => f === 'y' ? [u, a + out, z] : [a + out, u, z];
/* box stuck on a wall */
export const slab = (f, a, u, z, w, h, d, col, o) => f === 'y' ? box(u, a, z, w, d, h, col, o) : box(a, u, z, d, w, h, col, o);
export const rect = (p, u, z, w, h, out) => [p(u, z, out), p(u + w, z, out), p(u + w, z + h, out), p(u, z + h, out)];
export const arch = (p, u, z, w, h, out, n = 8) => {
  const r = w / 2, q = [p(u, z, out), p(u + w, z, out)];
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; q.push(p(u + r + Math.cos(a) * r, z + h - r + Math.sin(a) * r, out)); }
  return q;
};
export const disc = (x, y, z, r, n = 14) => { const q = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; q.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]); } return q; };
