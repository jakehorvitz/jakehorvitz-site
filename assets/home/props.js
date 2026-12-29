/* People, plants, vehicles, furniture and buildings for the town. */
import { INK, at, line, path, flat, box, taper, turn, cyl, wheel, limb, ball, solid, wall, slab, rect, arch, disc, rnd, rr, pick, chance, tint, vary, pen } from './draw.js';

export const C = {
  accent: 0xc8185f, white: 0xfffaf0, cream: 0xfff0d4, sand: 0xf3dcae, stone: 0xe9ddc9, walk: 0xf2e6d3, road: 0xcfc8d0,
  tile: 0xdb6a3c, tile2: 0xe98350, tile3: 0xc2552f, wood: 0xc98a4e, wood2: 0xa9683a, dark: 0x3b3552, steel: 0xc9ccd8,
  leaf: 0x5fa24a, leaf2: 0x3f8450, leaf3: 0x86b94f, leaf4: 0x2f6e52, grass: 0xa5cf6c, soil: 0x9a6243,
  sky: 0x9ed8f0, glass: 0x8fd0e8, sea: 0x2f9fc4, teal: 0x17867f, blue: 0x2f6fd0, navy: 0x2a3f7a, yellow: 0xf8c23a, orange: 0xf28a2e, red: 0xd9322e,
  bloom: 0xdc2f86, violet: 0x8a63c9,
};
const STUCCO = [0xfff3dc, 0xffe3b8, 0xf9c99a, 0xf6b08a, 0xfbe6e0, 0xf3d27c, 0xd9ecec, 0xffffff];
const SHIRTS = [0xe94f64, 0x2f6fd0, 0xf8c23a, 0x17867f, 0xf28a2e, 0x8a63c9, 0xffffff, 0x4aa3df, 0xdc2f86, 0x6cb04a];
const PANTS = [0x35477d, 0x4d4a68, 0x7a5a45, 0xcbb58c, 0x2b6a78, 0x6a4c7f];
const SKIN = [0xf6c9a4, 0xe0a578, 0xb97a50, 0x8a5636, 0xf9d6b8, 0x6c4229];
const HAIR = [0x2b2028, 0x5a3825, 0x8c5a2f, 0xd9a24a, 0x3a2b45, 0xb8b2bd];

/* ---------- people ---------- */
/* forward is local +x. o.r / o.l are hand targets. pose: stand walk sit kneel */
export function person(x, y, z, deg, o = {}) {
  const shirt = o.shirt ?? pick(SHIRTS), pants = o.pants ?? pick(PANTS), skin = o.skin ?? pick(SKIN), hair = o.hair ?? pick(HAIR);
  const shoe = o.shoe ?? pick([0xffffff, 0x3b3552, 0xa9683a]), ph = o.phase || 0, pose = o.pose || 'stand', lean = o.lean || 0;
  at(x, y, z, deg, () => {
    let hip = .88, feet, knees;
    if (pose === 'walk') {
      const s = Math.sin(ph), c = Math.cos(ph);
      feet = [[s * .32, .1, .05 + Math.max(0, c) * .1], [-s * .32, -.1, .05 + Math.max(0, -c) * .1]];
      knees = [[s * .2 + .07, .1, .47], [-s * .2 + .07, -.1, .47]];
    } else if (pose === 'sit') { hip = .52; feet = [[.46, .1, .05], [.42, -.1, .05]]; knees = [[.44, .1, .52], [.42, -.1, .52]]; }
    else if (pose === 'kneel') { hip = .48; feet = [[-.4, .1, .06], [.28, -.11, .05]]; knees = [[0, .1, .07], [.32, -.11, .46]]; }
    else { feet = [[.02, .12, .05], [-.02, -.12, .05]]; knees = [[.03, .11, .46], [.02, -.11, .46]]; }
    const H = [0, 0, hip], S = [lean, 0, hip + .56 - Math.abs(lean) * .15];
    for (const i of [1, 0]) {
      const h = [0, i ? -.08 : .08, hip];
      limb(h, knees[i], .095, .075, o.shorts ? pants : pants); limb(knees[i], feet[i], .072, .055, o.shorts ? skin : pants);
      const f = feet[i]; ball(f[0] + .05, f[1], f[2], .13, .065, .06, shoe, { sides: 7, rows: 4, w: .45 });
    }
    const arm = i => {
      const side = i ? -.21 : .21, sh = [S[0], side, S[2] - .05];
      let hand = i ? o.r : o.l;
      if (!hand) hand = pose === 'walk' ? [S[0] + (i ? 1 : -1) * Math.sin(ph) * .26 + .06, side * 1.15, hip + .04] : [S[0] + .06, side * 1.2, hip - .02];
      const mid = [(sh[0] + hand[0]) / 2 - .05, (sh[1] + hand[1]) / 2 + side * .3, (sh[2] + hand[2]) / 2 - .07];
      limb(sh, mid, .062, .055, shirt); limb(mid, hand, .048, .04, o.long ? shirt : skin); ball(hand[0], hand[1], hand[2], .05, .05, .055, skin, { sides: 6, rows: 4, w: .4 });
    };
    arm(1);
    limb([0, 0, hip - .06], S, .16, .19, shirt, { sides: 8, caps: true, squash: 1 });
    if (o.apron) limb([.03, 0, hip - .25], [S[0] + .04, 0, S[2] - .12], .17, .165, o.apron, { sides: 8 });
    if (o.vest) { limb([0, 0, hip], [S[0], 0, S[2] - .04], .175, .2, o.vest, { sides: 8 }); }
    arm(0);
    const hx = S[0] + (o.nod || .02), hz = S[2] + .2;
    limb([S[0], 0, S[2] - .03], [hx, 0, hz], .055, .055, skin, { w: .4 });
    ball(hx, 0, hz + .04, .125, .115, .145, skin, { sides: 10, rows: 7 });
    if (!o.hat || o.bun) {
      ball(hx - .028, 0, hz + .075, .132, .13, .135, hair, { sides: 10, rows: 7, w: .5 });
      if (o.bun) ball(hx - .15, 0, hz + .1, .065, .065, .065, hair, { sides: 7, rows: 4, w: .45 });
      if (o.longhair) ball(hx - .09, 0, hz - .06, .08, .12, .2, hair, { sides: 8, rows: 5, w: .5 });
    }
    if (o.hat === 'cap') { ball(hx - .01, 0, hz + .1, .135, .13, .1, o.hatc || C.accent, { sides: 9, rows: 5, w: .5 }); flat(disc(hx + .13, 0, hz + .11, .09, 8), tint(o.hatc || C.accent, .9), { w: .4 }); }
    if (o.hat === 'straw') { turn(hx, 0, hz + .1, [[.27, 0], [.27, .015]], 0xf4d27e, { sides: 12, w: .55 }); turn(hx, 0, hz + .11, [[.13, 0], [.1, .12]], 0xf4d27e, { sides: 9, w: .5 }); }
    if (o.hat === 'hard') { ball(hx, 0, hz + .09, .15, .14, .12, C.yellow, { sides: 9, rows: 5, w: .5 }); }
    if (o.headset) { path([[hx, -.13, hz + .04], [hx - .02, -.1, hz + .19], [hx - .02, .1, hz + .19], [hx, .13, hz + .04]], 1.2, C.dark); ball(hx, .125, hz + .04, .035, .025, .045, C.dark, { sides: 6, rows: 4, w: 0 }); path([[hx, .13, hz + .02], [hx + .14, .07, hz - .05]], .8, C.dark); }
    for (const s of [-.045, .045]) flat([[hx + .127, s - .012, hz + .03], [hx + .127, s + .012, hz + .03], [hx + .123, s + .012, hz + .065], [hx + .123, s - .012, hz + .065]], INK, { w: 0 });
    if (o.hold) o.hold(o.r || o.l, S);
  });
}
export function dog(x, y, z, deg, col = 0xd9964a, ph = 0) {
  at(x, y, z, deg, () => {
    const s = Math.sin(ph) * .1;
    for (const [a, b, k] of [[.22, -.07, 1], [-.2, -.07, -1], [.22, .07, -1], [-.2, .07, 1]]) limb([a, b, .3], [a + s * k, b, .02], .04, .03, col, { w: .5 });
    limb([-.27, 0, .36], [.25, 0, .4], .12, .14, col, { sides: 8, caps: true }); limb([.24, 0, .42], [.36, 0, .56], .08, .08, col);
    ball(.4, 0, .6, .13, .09, .1, col, { sides: 8 }); ball(.5, 0, .57, .06, .045, .045, C.white, { sides: 6, rows: 4, w: .4 });
    ball(.36, .09, .58, .04, .03, .09, tint(col, .7), { sides: 6, rows: 4, w: .4 }); limb([-.27, 0, .42], [-.45, 0, .62], .03, .015, col);
  });
}

/* ---------- plants ---------- */
export function tufts(x, y, z, r, n, col = C.leaf2) { for (let i = 0; i < n; i++) { const a = x + rr(-r, r), b = y + rr(-r, r); path([[a - .06, b + .06, z + .12], [a, b, z], [a + .05, b - .05, z + .15]], .45, col); } }
export function oak(x, y, z, s = 1, col = C.leaf) {
  at(x, y, z, 0, () => {
    limb([0, 0, 0], [.1, -.05, 1.7], .2, .13, 0x9a6a48, { w: .7, sides: 7 });
    limb([.1, -.05, 1.3], [.7, -.5, 2.4], .1, .06, 0x9a6a48); limb([.05, 0, 1.3], [-.6, .5, 2.3], .1, .06, 0x9a6a48);
    const P = [[-.8, -.7, 2.8, 1.1], [.8, -.9, 2.9, 1.1], [0, 0, 3.6, 1.35], [-.9, .7, 2.6, 1.05], [.9, .3, 2.7, 1.1], [.1, 1, 2.6, .95], [.1, .3, 3.1, 1.2]];
    P.forEach(([a, b, c, r], i) => foliage(a, b, c, r, tint(col, .9 + i * .035)));
  }, s);
}
function foliage(a, b, c, r, col) {
  ball(a, b, c, r, r, r * .85, col, { rough: .16, sides: 9, rows: 6, w: .65 });
  for (let i = 0; i < 9; i++) { /* leaf marks */
    const u = rr(-.7, .7) * r, v = rr(-.6, .6) * r, d = r * .98 + .1; const p = [a + .577 * d + u * .7, b + .577 * d - u * .7, c + .5 * d + v];
    path([[p[0] - .08, p[1] + .08, p[2]], [p[0], p[1], p[2] - .09], [p[0] + .08, p[1] - .08, p[2]]], .45, tint(col, .55));
  }
}
export function cypress(x, y, z, h = 4, col = C.leaf4) {
  limb([x, y, z], [x, y, z + .6], .09, .08, 0x8a5a3c);
  turn(x, y, z + .4, [[.25, 0], [.5, h * .2], [.46, h * .5], [.26, h * .8], [.03, h]], col, { sides: 9, rings: false, w: .7 });
  for (let i = 0; i < 12; i++) { const k = rr(.1, .8), r = .5 * (1 - k * .8) + .05, a = rr(-.6, .6); path([[x + r * .7 + a * r, y + r * .7 - a * r, z + .5 + k * h], [x + r * .7 + a * r, y + r * .7 - a * r, z + .72 + k * h]], .5, tint(col, .55)); }
}
export function palm(x, y, z, h = 6, o = {}) {
  const lx = rr(-.35, .35), ly = rr(-.35, .35), n = 6; let p = [x, y, z];
  for (let i = 1; i <= n; i++) {
    const t = i / n, q = [x + lx * t * t, y + ly * t * t, z + h * t]; limb(p, q, .21 - .1 * (t - 1 / n), .2 - .1 * t, i % 2 ? 0xb98a5e : 0xc79a6c, { sides: 7, w: .65 });
    path([[q[0] - .1, q[1] + .13, q[2]], [q[0] + .1, q[1] + .1, q[2] - .03], [q[0] + .13, q[1] - .1, q[2]]], .5); p = q;
  }
  const [cx, cy, cz] = p, N = o.fronds || 15, R = o.r || 2.1;
  ball(cx, cy, cz - .1, .28, .28, .4, 0xb07a45, { rough: .1, sides: 7 });
  for (let i = 0; i < N; i++) frond(cx, cy, cz + .1, i / N * Math.PI * 2 + rr(-.15, .15), R * rr(.85, 1.1), i % 3 === 0 ? 1.1 : i % 3 === 1 ? .55 : .05, pick([0x3f9150, 0x57a552, 0x2f7d55, 0x6db356]));
}
function frond(x, y, z, a, R, up, col) {
  const c = Math.cos(a), s = Math.sin(a), n = 7; let P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, r = R * t * (1 - .12 * t); P.push([x + c * r, y + s * r, z + up * R * t * .75 - R * t * t * (.75 + up * .35), .34 * R / 2 * Math.sin(Math.PI * Math.min(1, t * .85 + .15)) + .02]); }
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[i + 1];
    for (const k of [1, -1]) {
      const w = q[3] * k, e = [q[0] - s * w - c * .02, q[1] + c * w - s * .02, q[2] - Math.abs(w) * .55], b = [p[0] - s * p[3] * k * .55, p[1] + c * p[3] * k * .55, p[2] - p[3] * .3];
      flat([p, q, e, b], k > 0 ? col : tint(col, .85), { w: 0, n: [.25, .4, .85] }); line(b, e, .5); line(q, e, .35, tint(col, .5));
    }
    line(p, q, .5, tint(col, .5));
  }
}
export function fanpalm(x, y, z, h = 9) { palm(x, y, z, h, { fronds: 18, r: 1.35 }); }
export function agave(x, y, z, s = 1, col = 0x7fb8a4) {
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = s * (.5 - i * .02), u = .15 + i * .045; const c = Math.cos(a), d = Math.sin(a), w = .07 * s; flat([[x - d * w, y + c * w, z + .04], [x + d * w, y - c * w, z + .04], [x + c * r, y + d * r, z + u * s * 1.4]], i % 2 ? col : tint(col, .88), { w: .5, n: [.2, .5, .8] }); }
}
export function bush(x, y, z, r = .5, col = C.leaf, fl) {
  ball(x, y, z + r * .65, r, r, r * .8, col, { rough: .18, sides: 8, rows: 5, w: .6 });
  if (fl !== undefined) blossoms(x, y, z + r * .65, r, r * .8, fl, Math.round(26 * r + 8)); else for (let i = 0; i < 5; i++) { const u = rr(-.6, .6) * r, v = rr(-.5, .5) * r, p = [x + .62 * r + u * .7, y + .62 * r - u * .7, z + r * .9 + v]; path([[p[0] - .05, p[1] + .05, p[2]], [p[0], p[1], p[2] - .07], [p[0] + .05, p[1] - .05, p[2]]], .4, tint(col, .55)); }
}
export function blossoms(x, y, z, r, rz, col, n) {
  for (let i = 0; i < n; i++) {
    const t = rr(-.25, 1) * 1.4, a = rr(-.9, 2.4), q = 1.05, c = Math.cos(t), p = [x + Math.cos(a) * c * r * q, y + Math.sin(a) * c * r * q, z + Math.sin(t) * rz * q], s = rr(.055, .1), k = vary(chance(.22) ? 0xff9ecb : col, .14);
    flat([[p[0] - s, p[1] + s, p[2]], [p[0], p[1], p[2] - s], [p[0] + s, p[1] - s, p[2]], [p[0], p[1], p[2] + s]], k, { w: .28, ink: 0x7d1750 });
  }
}
/* bougainvillea against a wall or over a post */
export function vine(x, y, z, r, h, col = C.bloom) {
  limb([x, y, z], [x + .05, y, z + h * .7], .07, .05, 0x8a5a3c); const n = Math.max(2, Math.round(h / r * 1.4));
  for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1), rr2 = r * (.75 + .4 * Math.sin(t * 3)); const px = x + rr(-.25, .25), py = y + rr(-.25, .25), pz = z + r * .6 + t * (h - r); ball(px, py, pz, rr2, rr2, rr2 * .9, i % 2 ? 0x4f9350 : 0x3f8450, { rough: .2, sides: 8, rows: 5, w: .5 }); blossoms(px, py, pz, rr2, rr2 * .9, col, Math.round(60 * rr2)); }
}
export function pot(x, y, z, s = .3, plant = 'bush', col = 0xd8693d) {
  turn(x, y, z, [[s * .65, 0], [s, s * 1.3], [s * 1.1, s * 1.3], [s * 1.1, s * 1.55]], col, { sides: 10, top: C.soil, w: .6 });
  if (plant === 'bush') bush(x, y, z + s * 1.3, s * 1.25, pick([C.leaf, C.leaf2, C.leaf3])); if (plant === 'bloom') bush(x, y, z + s * 1.3, s * 1.3, C.leaf2, pick([C.bloom, C.yellow, 0xffffff, C.orange]));
  if (plant === 'agave') agave(x, y, z + s * 1.5, s * 2.6); if (plant === 'tall') for (let i = 0; i < 9; i++) { const a = i * 2.4; const p = [x + Math.cos(a) * s * 1.5, y + Math.sin(a) * s * 1.5, z + s * 1.5 + rr(.6, 1.3)]; const c = [x, y, z + s * 1.5]; line(c, p, .6, C.leaf4); const w = .11; flat([[p[0] - w, p[1] + w, p[2] - .1], [p[0] + .02, p[1] - .02, p[2] - .3], [p[0] + w, p[1] - w, p[2]], [p[0], p[1], p[2] + .22]], pick([C.leaf, C.leaf2, C.leaf3]), { w: .45, n: [.3, .5, .8] }); }
}
export function hedge(x, y, z, w, d, h = .7, fl) {
  const n = Math.max(1, Math.round(Math.max(w, d) / .55)); for (let i = 0; i < n; i++) { const t = (i + .5) / n; ball(x + (w > d ? t * w : w / 2), y + (w > d ? d / 2 : t * d), z + h * .5, w > d ? .4 : w * .6, w > d ? d * .6 : .4, h * .6, i % 2 ? C.leaf2 : 0x4b9350, { rough: .14, sides: 8, rows: 5, w: .55 }); if (fl !== undefined) blossoms(x + (w > d ? t * w : w / 2), y + (w > d ? d / 2 : t * d), z + h * .5, .4, h * .6, fl, 10); }
}
export function flowers(x, y, z, w, d, n) { for (let i = 0; i < n; i++) { const a = x + rnd() * w, b = y + rnd() * d, h = rr(.15, .4), c = pick([C.bloom, C.yellow, 0xffffff, C.orange, C.violet, C.red]); line([a, b, z], [a, b, z + h], .5, C.leaf2); const s = .07; flat([[a - s, b + s, z + h], [a, b, z + h - s], [a + s, b - s, z + h], [a, b, z + h + s]], c, { w: .35 }); } }
export function bed(x, y, z, w, d, k = 1) { box(x, y, z, w, d, .14, C.stone, { w: .6, top: C.soil }); flowers(x + .1, y + .1, z + .14, w - .2, d - .2, Math.round(w * d * 6 * k)); }

/* ---------- vehicles: forward is local +x, about 4.5 m long ---------- */
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const inset = (q, u0, u1, v0, v1) => { const f = (u, v) => lerp3(lerp3(q[0], q[1], u), lerp3(q[3], q[2], u), v); return [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]; };
function cabin(a, z0, b, z1, col, wins, glass = 0x86cbe6) {
  taper(a, z0, b, z1, col);
  const o = .015, L = y => { const s = y ? 1 : -1; return [[a[0], (y ? a[3] : a[1]) + o * s, z0], [a[2], (y ? a[3] : a[1]) + o * s, z0], [b[2], (y ? b[3] : b[1]) + o * s, z1], [b[0], (y ? b[3] : b[1]) + o * s, z1]]; };
  for (const y of [0, 1]) for (const [u0, u1] of wins) flat(inset(L(y), u0, u1, .12, .86), glass, { w: .5, n: undefined });
  flat(inset([[a[2] + o, a[1], z0], [a[2] + o, a[3], z0], [b[2] + o, b[3], z1], [b[2] + o, b[1], z1]], .07, .93, .1, .9), glass, { w: .5 });
  flat(inset([[a[0] - o, a[1], z0], [a[0] - o, a[3], z0], [b[0] - o, b[3], z1], [b[0] - o, b[1], z1]], .1, .9, .2, .85), glass, { w: .5 });
}
const wheels = (xs, w, r = .34, hub = 0xe6e8ee) => { for (const x of xs) { wheel(x, -w / 2 - .02, r, r, .24, 0x35304a, hub); wheel(x, w / 2 - .22, r, r, .24, 0x35304a, hub); } };
function lights(x0, x1, w, z, h = .16) {
  for (const s of [-1, 1]) { const y = s * (w / 2 - .22); flat([[x1 + .015, y - .13, z], [x1 + .015, y + .13, z], [x1 + .015, y + .13, z + h], [x1 + .015, y - .13, z + h]], 0xfff2b0, { w: .5 }); flat([[x0 - .015, y - .12, z], [x0 - .015, y + .12, z], [x0 - .015, y + .12, z + h], [x0 - .015, y - .12, z + h]], C.red, { w: .5 }); }
}
export function car(col = C.blue) {
  const w = 1.75; wheels([-1.3, 1.3], w);
  taper([-2.1, -w / 2, 2.1, w / 2], .28, [-2.15, -w / 2, 2.12, w / 2], .62, col); taper([-2.15, -w / 2, 2.12, w / 2], .62, [-2.05, -w / 2 + .05, 1.95, w / 2 - .05], .86, col);
  cabin([-1.6, -w / 2 + .07, 1.0, w / 2 - .07], .86, [-1.15, -w / 2 + .2, .35, w / 2 - .2], 1.42, tint(col, 1.04), [[.08, .47], [.53, .93]]);
  lights(-2.15, 2.12, w, .55); box(2.1, -w / 2 + .05, .3, .07, w - .1, .14, C.steel, { w: .4 }); for (const s of [-1, 1]) line([-.1, s * (w / 2 + .01), .34], [-.1, s * (w / 2 + .01), .84], .5);
}
export function van(col = C.accent, stripe = C.white) {
  const w = 1.9; wheels([-1.45, 1.45], w, .36);
  taper([-2.35, -w / 2, 2.35, w / 2], .3, [-2.35, -w / 2, 2.35, w / 2], 1.02, col);
  taper([-2.35, -w / 2, 1.05, w / 2], 1.02, [-2.3, -w / 2 + .08, .95, w / 2 - .08], 2.2, col);
  cabin([1.0, -w / 2, 1.95, w / 2], 1.02, [.9, -w / 2 + .08, 1.2, w / 2 - .08], 2.18, col, [[.18, .8]]);
  lights(-2.35, 2.35, w, .62, .2); box(2.33, -w / 2 + .05, .34, .1, w - .1, .18, C.white, { w: .5 }); box(-2.42, -w / 2 + .05, .34, .1, w - .1, .16, C.steel, { w: .4 });
  const o = w / 2 + .015;
  for (const s of [-1, 1]) {
    flat([[-2.2, s * o, .78], [2.2, s * o, .78], [2.2, s * o, .92], [-2.2, s * o, .92]], stripe, { w: .3, n: undefined });
    const y = z => s * (w / 2 - (z - 1.02) * .068 + .015), h = [];
    /* a small house mark on each side */
    for (const [a, b] of [[-1.15, 1.2], [-.35, 1.2], [-.35, 1.6], [-.15, 1.6], [-.75, 2.02], [-1.35, 1.6], [-1.15, 1.6]]) h.push([a, y(b), b]);
    flat([h[0], h[1], h[2], h[6]], stripe, { w: 0 }); flat([h[3], h[4], h[5]], stripe, { w: 0 }); flat([[-.87, y(1.2) + s * .01, 1.2], [-.63, y(1.2) + s * .01, 1.2], [-.63, y(1.48) + s * .01, 1.48], [-.87, y(1.48) + s * .01, 1.48]], col, { w: 0 });
    line([.95, s * o, .34], [.95, s * o, 1.0], .5); line([1.0, s * (w / 2 + .015), 1.02], [.92, y(2.15), 2.15], .5); box(1.75, s > 0 ? w / 2 : -w / 2 - .14, 1.12, .1, .14, .22, C.dark, { w: .4 });
  }
  for (const s of [-.6, .6]) box(-1.9, s - .03, 2.24, 2.6, .06, .06, C.steel, { w: .35 }); for (const x of [-1.6, 0]) box(x, -.75, 2.2, .06, 1.5, .05, C.steel, { w: .35 });
  ladder([-2.1, -.35, 2.36], [1.2, -.35, 2.36], [0, .42, 0], 9);
}
export function pickup(col = C.teal, load) {
  const w = 1.9; wheels([-1.7, 1.6], w, .38);
  taper([-2.7, -w / 2, 2.5, w / 2], .36, [-2.7, -w / 2, 2.5, w / 2], .78, col); taper([1.2, -w / 2, 2.5, w / 2], .78, [1.2, -w / 2 + .04, 2.42, w / 2 - .04], 1.08, col);
  cabin([-.35, -w / 2, 1.45, w / 2], .78 + .22, [-.25, -w / 2 + .14, .85, w / 2 - .14], 1.78, col, [[.08, .48], [.54, .92]]); taper([-.35, -w / 2, 1.3, w / 2], .78, [-.35, -w / 2, 1.42, w / 2], 1.0, col, { w: .5 });
  lights(-2.7, 2.5, w, .56, .18); box(2.48, -w / 2 + .05, .38, .1, w - .1, .16, C.steel, { w: .5 });
  /* stake bed */
  box(-2.65, -w / 2 + .05, .8, 2.25, w - .1, .04, C.wood2, { w: .4 });
  for (const y of [-w / 2, w / 2 - .06]) { for (const z of [.86, 1.1, 1.34]) box(-2.68, y, z, 2.28, .06, .15, C.wood, { w: .5 }); for (const x of [-2.6, -1.85, -1.1, -.48]) box(x, y + (y > 0 ? .05 : -.05), .8, .07, .06, .74, C.wood2, { w: .4 }); }
  for (const z of [.86, 1.1, 1.34]) box(-.46, -w / 2 + .06, z, .06, w - .12, .15, C.wood, { w: .4 });
  if (load) load();
}
export function ladder(a, b, side, n = 8, col = 0xf0a23a) {
  const e = p => [p[0] + side[0], p[1] + side[1], p[2] + side[2]]; limb(a, b, .03, .03, col, { sides: 4, w: .5 }); limb(e(a), e(b), .03, .03, col, { sides: 4, w: .5 });
  for (let i = 1; i < n; i++) { const p = lerp3(a, b, i / n); limb(p, e(p), .022, .022, col, { sides: 4, w: .4 }); }
}
export function bike(x, y, z, deg, col = C.teal) { at(x, y, z, deg, () => { for (const a of [-.52, .52]) { const q = []; for (let i = 0; i < 14; i++) q.push([a + Math.cos(i / 7 * Math.PI) * .32, 0, .33 + Math.sin(i / 7 * Math.PI) * .32]); path(q, 1.2, C.dark, true); path([[a - .3, 0, .33], [a + .3, 0, .33]], .3); path([[a, 0, .05], [a, 0, .63]], .3); } path([[-.52, 0, .33], [-.12, 0, .8], [.4, 0, .82], [-.02, 0, .33], [-.52, 0, .33]], 1.7, col); path([[-.02, 0, .33], [-.14, 0, .92]], 1.7, col); path([[.52, 0, .33], [.38, 0, 1]], 1.7, col); path([[.3, -.2, 1.02], [.4, 0, 1], [.3, .2, 1.02]], 1.3, C.dark); box(-.28, -.06, .92, .26, .12, .06, C.dark, { w: 0 }); }); }

/* ---------- roofs and walls ---------- */
/* terracotta hip roof over a rectangle. o.n detail, o.gable 'x' or 'y' ridge direction */
export function roof(x0, y0, x1, y1, z, o = {}) {
  const e = o.over ?? .4; x0 -= e; y0 -= e; x1 += e; y1 += e; const col = o.col || C.tile, W = x1 - x0, D = y1 - y0, p = o.pitch || .42, s = o.step || .36, g = o.gable, rx = g ? g === 'x' : W >= D, H = (rx ? D : W) / 2 * p, m = g ? 0 : (rx ? D : W) / 2;
  const cy = (y0 + y1) / 2, cx = (x0 + x1) / 2, A = rx ? [x0 + m, cy, z + H] : [cx, y0 + m, z + H], B = rx ? [x1 - m, cy, z + H] : [cx, y1 - m, z + H];
  box(x0, y0, z - .14, W, D, .14, C.wood2, { w: .6 });
  const c = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], wc = o.wallc || C.cream;
  const fy = rx ? [c[3], c[2], B, A] : [c[3], c[2], B], fx = rx ? [c[1], c[2], B] : [c[1], c[2], B, A];
  flat(fy, g && !rx ? wc : col, { w: .8 }); flat(fx, g && rx ? wc : col, { w: .8 });
  flat(rx ? [c[0], c[1], B, A] : [c[0], c[1], A], col, { w: .5, n: [0, -.4, .9] }); flat(rx ? [c[0], c[3], A] : [c[0], c[3], B, A], col, { w: .5, n: [-.4, 0, .9] });
  /* tile ribs, short row marks and a few odd-colored tiles on the two slopes we see */
  const slope = (len, pt, lim) => {
    const n = Math.round(len / s); for (let i = 0; i <= n; i++) {
      const u = i / n * len, t = lim(u); if (t > .05 && i && i < n) line(pt(u, 0), pt(u, t), .5, 0x8e3420);
      const u2 = u + len / n, tt = Math.min(t, lim(u2)); if (i < n) for (let r = (i % 2) * .5 * s * 1.3; r + s < tt; r += s * 1.3) { if (chance(o.odd ?? .22)) flat([pt(u, r, .012), pt(u2, r, .012), pt(u2, r + s * 1.3, .012), pt(u, r + s * 1.3, .012)].filter(Boolean), pick([C.tile2, C.tile3, 0xf09a62]), { w: 0 }); line(pt(u, r + .02), pt(u2, r + .02), .32, 0x8e3420); }
      if (i < n && !o.plain) { const q = pt(u + len / n / 2, -.03); ball(q[0], q[1], q[2] - .03, s * .4, s * .4, s * .3, C.tile2, { sides: 6, rows: 4, w: .4 }); }
    }
  };
  const half = rx ? D / 2 : W / 2;
  if (!(g && !rx)) slope(W, (u, t, o2 = .01) => [x0 + u, y1 - t, z + t * (rx ? p : H / m) + o2], u => rx ? (g ? half : Math.min(half, u, W - u)) : Math.min(u, W - u));
  if (!(g && rx)) slope(D, (u, t, o2 = .01) => [x1 - t, y0 + u, z + t * (rx ? H / m : p) + o2], u => rx ? Math.min(u, D - u) : (g ? half : Math.min(half, u, D - u)));
  const cap = (a, b) => limb(a, b, .1, .1, C.tile2, { sides: 6, w: .6 }); cap(A, B); if (!g) { cap(c[2], B); cap(c[1], rx ? B : A); cap(c[3], rx ? A : B); }
}
export function win(f, a, u, z, w, h, o = {}) {
  const p = wall(f, a), k = o.arch; slab(f, a, u - .1, z - .12, w + .2, .1, .16, o.sill || C.white, { w: .5 });
  if (k) { flat(arch(p, u - .09, z - .02, w + .18, h + .11, .02), o.trim || C.white, { w: .55 }); flat(arch(p, u, z, w, h, .035), o.dark || C.glass, { w: .5 }); }
  else { flat(rect(p, u - .08, z - .02, w + .16, h + .1, .02), o.trim || C.white, { w: .55 }); flat(rect(p, u, z, w, h, .035), o.dark || C.glass, { w: .5 }); }
  const hh = k ? h - w / 2 : h; flat([p(u + w * .15, z + .06, .042), p(u + w * .38, z + .06, .042), p(u + w * .75, z + hh - .05, .042), p(u + w * .52, z + hh - .05, .042)], 0xd8f3fb, { w: 0 });
  line(p(u + w / 2, z, .05), p(u + w / 2, z + h, .05), .7, C.wood2); line(p(u, z + hh * .55, .05), p(u + w, z + hh * .55, .05), .7, C.wood2);
  if (o.shut !== undefined) for (const s of [u - .08 - w * .42, u + w + .08]) { slab(f, a, s, z, w * .42, hh, .06, o.shut, { w: .55 }); for (let i = 1; i < 6; i++) line(p(s + .05, z + hh * i / 6, .075), p(s + w * .42 - .05, z + hh * i / 6, .075), .35); }
  if (o.flow) { slab(f, a, u - .05, z - .32, w + .1, .22, .26, C.wood, { w: .5 }); for (let i = 0; i < 4; i++) { const q = p(u + w * (i + .5) / 4, z - .05, .16); bush(q[0], q[1], q[2] - .1, .16, C.leaf2, pick([C.bloom, C.yellow, C.red])); } }
}
export function door(f, a, u, z, w, h, col = C.wood, o = {}) {
  const p = wall(f, a); flat(arch(p, u - .12, z, w + .24, h + .14, .02), o.trim || C.white, { w: .6 }); flat(arch(p, u, z, w, h, .035), col, { w: .6 });
  for (let i = 1; i < 4; i++) line(p(u + w * i / 4, z, .045), p(u + w * i / 4, z + h - w * .22, .045), .35); const q = p(u + w * .82, z + h * .45, .06); ball(q[0], q[1], q[2], .05, .05, .05, C.yellow, { sides: 6, rows: 4, w: .4 }); slab(f, a, u - .2, z - .02, w + .4, .08, .4, C.stone, { w: .5 });
}
export function awning(f, a, u, z, w, d, c1 = C.accent, c2 = C.white) {
  const p = wall(f, a), n = Math.round(w / .4); for (let i = 0; i < n; i++) { const x0 = u + w * i / n, x1 = u + w * (i + 1) / n, c = i % 2 ? c2 : c1; flat([p(x0, z - d * .5, d), p(x1, z - d * .5, d), p(x1, z, .02), p(x0, z, .02)], c, { w: .4 }); flat([p(x0, z - d * .5 - .22, d + .01), p(x1, z - d * .5 - .22, d + .01), p(x1, z - d * .5, d + .01), p(x0, z - d * .5, d + .01)], c, { w: .4 }); }
}
export function tower(x, y, z, w, h, col = C.cream) {
  box(x, y, z, w, w, h, col); const c = x + w / 2, r = w * .3;
  for (const [f, a, u] of [['y', y + w, x], ['x', x + w, y]]) { const p = wall(f, a); flat(arch(p, u + w * .25, z + h - w * 1.0, w * .5, w * .85, .02), 0x6b4a55, { w: .6 }); const q = p(u + w / 2, z + h - w * .45, .04); ball(q[0], q[1], q[2] - w * .1, w * .12, w * .12, w * .14, C.yellow, { sides: 8, w: .5 }); slab(f, a, u - .05, z + h - w * 1.15, w + .1, .14, .08, C.white, { w: .5 }); }
  roof(x, y, x + w, y + w, z + h + .12, { over: .25, pitch: .8, step: .3 }); limb([c, y + w / 2, z + h + w * .5], [c, y + w / 2, z + h + w * .5 + 1.1], .04, .03, C.wood2);
}
/* an ordinary Santa Barbara building */
export function house(x, y, z, w, d, fl = 1, o = {}) {
  const col = o.col ?? pick(STUCCO), h = fl * 2.9 + .3, sh = o.shut ?? pick([C.teal, C.blue, 0x3f8450, 0x7a4b8f, 0x35708f]);
  box(x, y, z, w, d, h, col); slab('y', y + d, x, z, w, .35, .04, tint(col, .82), { w: .4 }); slab('x', x + w, y, z, d, .35, .04, tint(col, .82), { w: .4 });
  const dq = Math.floor(rnd() * Math.max(1, Math.floor(w / 2.2)));
  for (const [f, a, u0, L] of [['y', y + d, x, w], ['x', x + w, y, d]]) {
    const n = Math.max(1, Math.floor(L / 2.2));
    for (let k = 0; k < fl; k++) for (let i = 0; i < n; i++) {
      const u = u0 + L * (i + .5) / n - .45, zz = z + k * 2.9;
      if (!k && f === 'y' && i === dq) { door(f, a, u - .05, z, 1, 2.1, pick([C.wood, C.teal, C.accent, C.blue, 0x7a3f2a])); if (chance(.4)) awning(f, a, u - .5, z + 2.75, 1.9, .9, pick([C.accent, C.teal, C.orange, C.blue])); continue; }
      if (o.shop && !k) { flat(rect(wall(f, a), u - .35, z + .45, 1.6, 1.7, .03), 0xb8e6f2, { w: .7 }); line(wall(f, a)(u + .45, z + .45, .04), wall(f, a)(u + .45, z + 2.15, .04), .5); for (let q = 0; q < 4; q++) slab(f, a, u - .25 + q * .38, z + .47, .24, rr(.2, .7), .035, pick(SHIRTS), { w: .3 }); awning(f, a, u - .5, z + 2.8, 1.9, .9, o.shop); continue; }
      win(f, a, u, zz + .95, .9, 1.35, { arch: chance(.45), shut: chance(.5) ? sh : undefined, flow: chance(.3) });
    }
    if (fl > 1 && chance(.5)) balcony(f, a, u0 + L * .3, z + 2.95, Math.min(2.6, L * .45));
  }
  if (o.flat) { box(x - .1, y - .1, z + h, w + .2, .3, .5, col, { w: .6 }); box(x - .1, y - .1, z + h, .3, d + .2, .5, col, { w: .6 }); box(x + w - .2, y - .1, z + h, .3, d + .2, .5, col, { w: .6 }); box(x - .1, y + d - .2, z + h, w + .2, .3, .5, col, { w: .6 }); for (let i = 0; i < 3; i++) box(x + 1 + i * 1.6, y + 1.2, z + h, 1.3, 1.6, .12, 0x35589c, { w: .5 }); box(x + w - 2, y + d - 2.2, z + h, 1, 1, .7, C.steel, { w: .6 }); }
  else roof(x, y, x + w, y + d, z + h + .14, { gable: o.gable, wallc: col, odd: .16, step: .42 });
  if (chance(.6)) { const cx = x + w * .25, cy = y + d * .3; box(cx, cy, z + h, .7, .7, 2, col, { w: .6 }); roof(cx, cy, cx + .7, cy + .7, z + h + 2.1, { over: .12, plain: 1, step: .3 }); }
  if (chance(.5)) vine(x + w + .25, y + d - .4, z, .5, rr(1.8, 3.2));
}
export function balcony(f, a, u, z, w) { slab(f, a, u, z - .16, w, .14, .9, C.wood2, { w: .6 }); const p = wall(f, a); for (let i = 0; i <= Math.round(w / .18); i++) { const q = u + i * .18; if (q <= u + w) line(p(q, z, .87), p(q, z + .85, .87), .55, C.dark); } line(p(u, z + .85, .87), p(u + w, z + .85, .87), 1.2, C.dark); line(p(u + w, z + .85, .87), p(u + w, z + .85, .02), 1.2, C.dark); for (let i = 0; i < 3; i++) { const q = p(u + w * (i + .5) / 3, z, .6); bush(q[0], q[1], q[2], .24, C.leaf2, C.bloom); } }

/* ---------- street things ---------- */
export function lamp(x, y, z) { turn(x, y, z, [[.14, 0], [.09, .3], [.045, .4], [.04, 3]], C.dark, { sides: 7, w: .5 }); taper([x - .1, y - .1, x + .1, y + .1], z + 3, [x - .17, y - .17, x + .17, y + .17], z + 3.4, 0xffe9a0, { w: .55 }); taper([x - .22, y - .22, x + .22, y + .22], z + 3.4, [x - .03, y - .03, x + .03, y + .03], z + 3.62, C.dark, { w: .5 }); }
export function bench(x, y, z, deg, col = C.wood) { at(x, y, z, deg, () => { for (const s of [-.7, .7]) box(-.2, s - .03, 0, .4, .06, .42, C.dark, { w: .4 }); for (const a of [-.18, -.02, .14]) box(a, -.85, .42, .12, 1.7, .05, col, { w: .45 }); for (const b of [.6, .78]) box(-.24, -.85, b, .05, 1.7, .12, col, { w: .45 }); }); }
export function parasol(x, y, z, col = C.accent, r = 1.2) { limb([x, y, z], [x, y, z + 2.3], .035, .03, C.wood); const n = 8, P = i => [x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r, z + 2]; for (let i = 0; i < n; i++) flat([P(i), P(i + 1), [x, y, z + 2.5]], i % 2 ? C.white : col, { w: .5, n: [Math.cos((i + .5) / n * 6.283) * .45, Math.sin((i + .5) / n * 6.283) * .45, .8] }); }
export function cafe(x, y, z, col) { cyl(x, y, z + .7, .42, .05, C.white, { sides: 12 }); limb([x, y, z], [x, y, z + .7], .04, .04, C.dark); parasol(x, y, z, col); for (const [a, b, d] of [[.75, 0, 180], [-.75, .1, 0]]) { box(x + a - .2, y + b - .2, z + .42, .4, .4, .05, C.wood, { w: .5 }); for (const i of [-.17, .17]) for (const j of [-.17, .17]) line([x + a + i, y + b + j, z], [x + a + i, y + b + j, z + .42], .7, C.wood2); if (chance(.8)) person(x + a, y + b, z - .02, d, { pose: 'sit', r: [.4, -.1, .8] }); } }
export function tent(x, y, z, w, d, col) {
  for (const a of [x + .06, x + w - .06]) for (const b of [y + .06, y + d - .06]) limb([a, b, z], [a, b, z + 2.2], .035, .035, C.white, { sides: 5, w: .5 });
  box(x + .3, y + d - .9, z, w - .6, .7, .8, C.wood, { w: .6 }); for (let i = 0; i < 4; i++) { const u = x + .4 + i * (w - .8) / 4; box(u, y + d - .85, z + .8, (w - .8) / 4 - .06, .6, .1, C.wood2, { w: .4 }); const c = pick([C.red, C.orange, C.yellow, C.leaf3, C.bloom, C.violet]); for (let k = 0; k < 6; k++) ball(u + .1 + (k % 3) * .14, y + d - .7 + Math.floor(k / 3) * .22, z + .95, .09, .09, .09, vary(c), { sides: 6, rows: 4, w: .35 }); }
  person(x + w / 2, y + d - 1.35, z, 90, { apron: C.white });
  const c = [x + w / 2, y + d / 2, z + 3.1], q = [[x, y, z + 2.2], [x + w, y, z + 2.2], [x + w, y + d, z + 2.2], [x, y + d, z + 2.2]]; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], m = lerp3(a, b, .5); flat([a, m, c], col, { w: .5, n: undefined }); flat([m, b, c], C.white, { w: .5 }); }
  for (const [a, b] of [[q[1], q[2]], [q[3], q[2]]]) for (let i = 0; i < 6; i++) { const s = lerp3(a, b, i / 6), t = lerp3(a, b, (i + 1) / 6); flat([s, t, [t[0], t[1], t[2] - .22], [s[0], s[1], s[2] - .22]], i % 2 ? C.white : col, { w: .35 }); }
}
export function fountain(x, y, z) { turn(x, y, z, [[2, 0], [2, .5]], C.stone, { sides: 16, top: 0x6cc7e2 }); cyl(x, y, z, .22, 1.4, C.stone, { sides: 8 }); turn(x, y, z + 1.3, [[.25, 0], [.95, .25], [.95, .35]], C.stone, { sides: 14, top: 0x6cc7e2 }); cyl(x, y, z + 1.6, .1, .6, C.stone, { sides: 7 }); turn(x, y, z + 2.1, [[.1, 0], [.42, .14], [.42, .2]], C.stone, { sides: 10, top: 0x6cc7e2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); path([[x + c * .9, y + s * .9, z + 1.6], [x + c * 1.15, y + s * 1.15, z + 1.4], [x + c * 1.3, y + s * 1.3, z + .5]], .7, 0xffffff); } }
export function boat(col = C.white, sail = true) {
  const P = [[2.2, 0, .7], [1, .8, .65], [-1.8, .75, .65], [-1.8, -.75, .65], [1, -.8, .65], [1.7, 0, -.1], [.8, .45, -.1], [-1.6, .45, -.1], [-1.6, -.45, -.1], [.8, -.45, -.1]];
  solid(P, [[0, 1, 2, 3, 4], [0, 1, 6, 5], [1, 2, 7, 6], [2, 3, 8, 7], [3, 4, 9, 8], [4, 0, 5, 9]], col, { cols: { 0: C.wood } });
  if (sail) { limb([.2, 0, .6], [.2, 0, 5.4], .05, .04, C.wood2); flat([[.12, 0, 1], [-1.7, 0, 1.05], [.12, 0, 5.2]], C.white, { n: [.3, .7, .5] }); flat([[.3, 0, .95], [2, 0, .9], [.3, 0, 4.4]], pick([C.accent, C.yellow, C.orange]), { n: [.3, .7, .5] }); person(-1, 0, .3, 0, { pose: 'sit' }); }
  else { box(-.8, -.45, .6, 1.1, .9, .9, C.white, { w: .6 }); person(-1.4, 0, .5, 0, {}); }
}
export { STUCCO, SHIRTS, inset, lerp3 };
export function drone() {
  taper([-.3, -.22, .3, .22], 0, [-.24, -.16, .24, .16], .2, C.white, { w: .8 }); box(.2, -.1, -.16, .16, .2, .16, C.dark, { w: .6 }); flat([[.375, -.05, -.12], [.375, .05, -.12], [.375, .05, -.03], [.375, -.05, -.03]], C.sky, { w: .3 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { limb([a * .2, b * .14, .12], [a * .72, b * .62, .16], .05, .04, C.accent, { w: .7 }); cyl(a * .72, b * .62, .12, .07, .16, C.dark, { sides: 7, w: .5 }); path(disc(a * .72, b * .62, .3, .42, 14), .7, C.dark, true); flat(disc(a * .72, b * .62, .3, .42, 14), 0xcfe6f2, { a: .5, w: 0 }); limb([a * .22, b * .2, 0], [a * .26, b * .3, -.3], .025, .025, C.dark, { w: .4 }); }
}
