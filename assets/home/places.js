/* Five places for "Things I have made": a web shop, a porch with a video call and a music shop on the
   main street, an outdoor stage around the corner, and a jazz trio on the church plaza. */
import * as D from './draw.js';
import * as P from './props.js';
import { lawn, paving, slabGround } from './town.js';
const { into, at, box, flat, line, path, limb, ball, cyl, turn, taper, wheel, wall, slab, rect, disc, rr, pick, tint, reseed, solid } = D;
const { C, person, pot, win, door, lamp } = P;

export const MAIN = { x: -66.6, y: -30.6, s: 25.2 };
const PLAZA = -30.6;

/* where the pink line goes, and how far along it each place is */
/* the two blocks for "About me", drawn in about.js */
export const CAMPUS = { x: -66.6, y: 5.4, s: 25.2 }, HOME = { x: -30.6, y: -66.6, s: 25.2 };
export const WALK = [[-66, -4.5], [-39.7, -4.5], [-39.7, -25.4], [-32, -25.4], [-32, -4.3], [-17.6, -4.3], [-17.6, -14.8]];
export const STOPS = [[-59, -4.5], [-51.5, -4.5], [-42.5, -4.5], [-39.7, -17.5], [-17.6, -14.8]];
/* the same line goes on: past the campus and out on the pier, up the block with the three places, and over to the painted house */
export const SEA = [[-32, -4.3], [-32, 4.4], [-42.2, 4.4], [-42.2, 31.4], [-34.3, 31.4], [-34.3, 34.2], [-34.3, 74]], DECK = p => .2 + 2 * Math.max(0, Math.min(1, (p[1] - 31.2) / 2.8)) * (p[0] > -35.2 ? 1 : 0), SEASTOP = [-42.2, 17.6];
export const UP = [[-32, -25.4], [-32, -42.2], [-6.2, -42.2], [-6.2, -59.8]], UPSTOPS = [[-24.6, -42.2], [-9.6, -42.2], [-6.2, -59.2]];
export const OVER = [[-17.6, -4.3], [1.75, -4.3], [1.75, 1.8]];

/* ---------- shapes on a wall ---------- */
export const round = (u, z, w, h, r) => { const q = []; for (const [a, b, s] of [[u + w - r, z + h - r, 0], [u + r, z + h - r, 1], [u + r, z + r, 2], [u + w - r, z + r, 3]]) for (let i = 0; i <= 4; i++) { const t = (s + i / 4) * Math.PI / 2; q.push([a + Math.cos(t) * r, b + Math.sin(t) * r]); } return q; };
export const oval = (u, z, a, b = a, n = 18) => { const q = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; q.push([u + Math.cos(t) * a, z + Math.sin(t) * b]); } return q; };
export const on = (p, pts, out, col, o) => flat(pts.map(([u, z]) => p(u, z, out)), col, o);
const thick = (f, a, d, pts, col, o) => { const n = pts.length, i = [...Array(n).keys()], p = wall(f, a); solid([...pts.map(([u, z]) => p(u, z, 0)), ...pts.map(([u, z]) => p(u, z, d))], [i.map(k => n + k), i, ...i.map(k => [k, (k + 1) % n, n + (k + 1) % n, n + k])], col, { w: .9, ...o }); };

/* sheet music: staff lines and a few notes */
export function sheet(p, u, z, w, h, out = .06, big) {
  flat(rect(p, u, z, w, h, out), 0xffffff, { w: .5 }); const n = big ? 3 : 2;
  for (let k = 0; k < n; k++) { const b = z + h * (.14 + k * (.82 / n)), g = h * .16 / n; for (let i = 0; i < 4; i++) line(p(u + w * .08, b + i * g, out + .01), p(u + w * .92, b + i * g, out + .01), .3); for (let i = 0; i < 4; i++) { const x = u + w * (.18 + i * .2), y = b + g * (.4 + (i * 7 + k * 3) % 4 * .8); on(p, oval(x, y, w * .055, w * .04, 7), out + .014, D.INK, { w: 0 }); line(p(x + w * .05, y, out + .014), p(x + w * .05, y + h * .2 / n + .02, out + .014), .55); } }
}
/* a guitar or bass facing local +x. tilt leans the neck toward +y, 0 stands it up */
const GTR = [[0, -.3], [.13, -.31], [.21, -.24], [.22, -.12], [.15, 0], [.15, .07], [.2, .15], [.2, .25], [.13, .29], [.06, .22], [-.06, .22], [-.13, .29], [-.2, .25], [-.2, .15], [-.15, .07], [-.15, 0], [-.22, -.12], [-.21, -.24], [-.13, -.31]];
export function guitar(x, y, z, deg, tilt, col, o = {}) {
  const c = Math.cos(tilt * Math.PI / 180), s = Math.sin(tilt * Math.PI / 180), L = o.bass ? 1.12 : .88, q = (a, b, u = 0) => [u, a * c + b * s, -a * s + b * c];
  at(x, y, z, deg, () => {
    const fan = (u, k, w) => GTR.forEach((p, i) => { const r = GTR[(i + 1) % GTR.length]; flat([q(0, -.02, u), q(...p, u), q(...r, u)], k, { w: 0, n: [.6, .3, .7] }); if (w) line(q(...p, u), q(...r, u), w); });
    fan(0, tint(col, .6), .7); GTR.forEach((p, i) => { const r = GTR[(i + 1) % GTR.length]; flat([q(...p, 0), q(...r, 0), q(...r, .07), q(...p, .07)], tint(col, .72), { w: 0 }); }); fan(.07, col, .75);
    if (o.hole) flat(oval(0, .06, .075, .075, 10).map(([a, b]) => q(a, b, .08)), 0x4a2a20, { w: .3 }); else flat([[-.09, -.12], [.1, -.14], [.13, .1], [-.02, .16]].map(([a, b]) => q(a, b, .08)), C.white, { w: .35 });
    flat([[-.06, -.18], [.06, -.18], [.06, -.14], [-.06, -.14]].map(([a, b]) => q(a, b, .09)), C.dark, { w: 0 });
    const bar = (a0, a1, b0, b1, k, u = .1) => flat([q(a0, b0, u), q(a1, b0, u), q(a1, b1, u), q(a0, b1, u)], k, { w: .5, n: [.6, .3, .7] });
    bar(-.032, .032, .1, L, 0xd8a566); for (let i = 1; i < 8; i++) line(q(-.03, .15 + i * .09, .105), q(.03, .15 + i * .09, .105), .3); bar(-.055, .055, L, L + .18, o.bass ? col : 0x7a4a2c, .11);
    for (const a of [-.012, .012]) line(q(a, -.15, .11), q(a, L, .11), .25, 0xffffff);
  }, o.k || 1);
  return b => [b * s, b * c];
}
export const stool = (x, y, z, h = .5) => { cyl(x, y, z + h, .2, .05, C.wood, { sides: 9, w: .5 }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; line([x + Math.cos(a) * .2, y + Math.sin(a) * .2, z], [x + Math.cos(a) * .12, y + Math.sin(a) * .12, z + h], .9, C.wood2); } };
/* a player with a guitar across the body */
export function player(x, y, z, deg, col, o = {}) {
  const sit = o.pose === 'sit', h = sit ? .82 : 1.12, t = 62, s = Math.sin(t * Math.PI / 180), c = Math.cos(t * Math.PI / 180), k = o.k || 1.1;
  person(x, y, z, deg, { ...o, r: [.3, -.06, h + .02], l: [.29, .62 * s * k, h + .62 * c * k], hold: (_, S) => { if (o.extra) o.extra(S); guitar(.2, 0, h, 0, t, col, { k, bass: o.bass, hole: o.hole }); path([[.2, .22, h + .2], [.02, .2, h + .5], [-.1, -.1, h + .4], [.2, -.2, h - .05]], .8, C.dark); } });
}
const stand = (x, y, z, deg) => at(x, y, z, deg, () => { limb([0, 0, 0], [0, 0, 1.0], .018, .018, C.dark, { w: .5 }); for (const a of [0, 2.1, 4.2]) line([0, 0, .2], [Math.cos(a) * .28, Math.sin(a) * .28, 0], .9, C.dark); flat([[.08, -.3, .95], [.08, .3, .95], [-.1, .3, 1.35], [-.1, -.3, 1.35]], 0xffffff, { w: .6 }); for (let i = 0; i < 4; i++) line([.05 - i * .04, -.24, 1.03 + i * .08], [.05 - i * .04, .24, 1.03 + i * .08], .35); });
export const speaker = (x, y, z, w, d, h, f = 'x') => { box(x, y, z, w, d, h, 0x4a4365, { w: .7 }); const p = f === 'x' ? wall('x', x + w) : wall('y', y + d), u = f === 'x' ? y : x, L = f === 'x' ? d : w; on(p, oval(u + L / 2, z + h * .34, L * .36, L * .36, 12), .015, 0x6f678f, { w: .5 }); on(p, oval(u + L / 2, z + h * .34, L * .14, L * .14, 8), .025, C.dark, { w: 0 }); on(p, oval(u + L / 2, z + h * .78, L * .2, L * .2, 10), .015, 0x6f678f, { w: .4 }); };
export const bulbs = (a, b, sag, n = 9) => { let o; for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - Math.sin(t * Math.PI) * sag]; if (o) line(o, q, .7, C.dark); if (i && i < n) ball(q[0], q[1], q[2] - .1, .075, .075, .09, [C.yellow, 0xff9ecb, 0xffe9a0][i % 3], { sides: 6, rows: 4, w: .35 }); o = q; } };
const brow = (x, y, w, d, z, col, trim) => { box(x - .12, y - .12, z, w + .24, d + .24, .3, trim, { w: .7 }); box(x, y, z + .3, w, d, .06, col, { w: .4 }); box(x - .1, y + d - .14, z + .3, w + .2, .24, .34, col, { w: .7 }); box(x + w - .14, y - .1, z + .3, .24, d + .2, .34, col, { w: .7 }); };

/* ---------- 1. the web shop, with a phone for a sign ---------- */
function webShop() {
  const x = 1.8, y = 14.4, w = 7.2, d = 7.6, h = 4.1, f = y + d, p = wall('y', f);
  box(x, y, .15, w, d, h, 0xffd9c4, { w: .9 }); brow(x, y, w, d, h + .15, 0xffe7d6, C.teal);
  slab('y', f, x, .15, w, .5, .06, 0xe99a7c, { w: .5 });
  /* shop window with a desk and screens behind the glass */
  slab('y', f, x + .35, .65, 4.3, 2.15, .05, C.white, { w: .7 }); flat(rect(p, x + .47, .77, 4.06, 1.9, .06), 0xbfe8f3, { w: .6 }); flat(rect(p, x + .47, .77, 4.06, .42, .065), C.wood, { w: .5 });
  for (let i = 0; i < 3; i++) { const u = x + .75 + i * 1.3; on(p, round(u, 1.28, .95, .68, .07), .07, C.dark, { w: .5 }); flat(rect(p, u + .06, 1.34, .83, .56, .08), 0xffffff, { w: 0, glow: 1 }); flat(rect(p, u + .06, 1.62, .83, .28, .085), [C.sky, 0xffd45c, 0xf6b8d4][i], { w: 0, glow: 1 }); flat(rect(p, u + .14, 1.42, .3, .1, .088), C.accent, { w: 0, glow: 1 }); flat(rect(p, u + .5, 1.45, .3, .04, .088), 0x8a86a0, { w: 0 }); }
  line(p(x + 2.5, .77, .09), p(x + 2.5, 2.67, .09), .7, C.white);
  door('y', f, x + 5.35, .17, 1.15, 2.4, C.teal, { trim: C.white }); P.awning('y', f, x + .2, 3.45, 4.6, 1.0, C.teal);
  win('x', x + w, y + 1.2, 1.2, 1.1, 1.5, { arch: true }); win('x', x + w, y + 4.6, 1.2, 1.1, 1.5, { arch: true, flow: true });
  /* the phone */
  const u = x + 1.75, z = 3.75, W = 3.0, H = 5.4, a = f + .02, q = wall('y', a + .42);
  for (const s of [u + .5, u + W - .6]) { box(s, a - 1.4, h + .4, .1, 1.4, .1, C.dark, { w: .5 }); limb([s + .05, a - 1.6, h + .5], [s + .05, a, z + H * .7], .05, .05, C.dark, { w: .5 }); }
  thick('y', a, .42, round(u, z, W, H, .42), 0x3b3552, { w: 1.1 }); on(q, round(u + .14, z + .14, W - .28, H - .28, .3), .012, 0xffffff, { w: .6, glow: 1 });
  const r = (a, b, c, d, col, o = {}) => on(q, round(u + a, z + b, c, d, Math.min(o.r ?? .06, c / 2, d / 2)), o.out || .024, col, { w: o.w || 0, glow: 1 });
  r(1.12, 4.98, .76, .13, 0x3b3552); r(.32, 4.68, .36, .16, C.accent); for (let i = 0; i < 3; i++) r(2.3, 4.68 + i * .07, .36, .025, 0x3b3552, { r: .01 });
  r(.3, 2.95, 2.4, 1.55, 0xbfe6f7, { w: .5, r: .12 }); on(q, oval(u + 2.2, z + 4.1, .2), .03, C.yellow, { w: .3, glow: 1 });
  on(q, [[.36, 3.0], [2.64, 3.0], [2.64, 3.25], [.36, 3.3]].map(([a, b]) => [u + a, z + b]), .03, 0x98c661, { w: 0, glow: 1 }); on(q, [[.8, 3.2], [1.95, 3.2], [1.95, 3.75], [.8, 3.75]].map(([a, b]) => [u + a, z + b]), .035, 0xfff3dc, { w: .5, glow: 1 }); on(q, [[.65, 3.72], [2.1, 3.72], [1.375, 4.2]].map(([a, b]) => [u + a, z + b]), .04, C.tile, { w: .5, glow: 1 }); r(1.25, 3.2, .26, .4, C.teal, { out: .045, r: .02, w: .3 });
  r(.32, 2.5, 2.1, .2, 0x3b3552); r(.32, 2.2, 1.5, .2, 0x3b3552); r(.32, 1.94, 2.2, .07, 0xa9a5ba); r(.32, 1.78, 1.9, .07, 0xa9a5ba);
  r(.32, 1.05, 2.36, .5, C.accent, { r: .24, w: .5 }); r(.95, 1.25, 1.1, .1, 0xffffff, { out: .035 });
  for (let i = 0; i < 3; i++) r(.32 + i * .82, .4, .72, .46, [0xffd45c, 0xa9e0c4, 0xf6b8d4][i], { w: .4 });
  /* people: one shows the sign to a customer, one is up a ladder wiping it */
  P.ladder([x + 5.5, f + 1.5, .16], [x + 5.35, f + .55, 5.7], [.5, 0, 0], 15); person(x + 5.7, f + 1.12, 3.0, 215, { shirt: C.yellow, hat: 'cap', hatc: C.accent, skin: 0xe0a578, pants: 0x35477d, r: [.42, -.1, 1.5], l: [.4, .15, 1.1], hold: () => box(.38, -.2, 1.44, .06, .24, .16, 0xffffff, { w: .5 }) });
  person(x + 2.1, f + 2.0, .16, 255, { shirt: C.blue, hair: 0x5a3825, skin: 0xf6c9a4, r: [.36, -.2, 1.62] }); person(x + 3.0, f + 1.9, .16, 250, { shirt: C.orange, hair: 0xb8b2bd, skin: 0xf9d6b8, longhair: 1, pants: C.navy });
  pot(x + 5.05, f + .45, .16, .27, 'bloom'); pot(x + 6.85, f + .4, .16, .27, 'tall', C.teal);
}

/* ---------- 2. the porch, with three friends on the screen ---------- */
function face(p, u, z, r, o) {
  on(p, oval(u, z, r * 1.1, r * 1.1), .03, 0xffffff, { w: .6, glow: 1 }); on(p, oval(u, z, r), .034, o.bg, { w: .5, glow: 1 });
  const cut = (pts, out, col, w = .35) => on(p, pts.map(([a, b]) => { const l = Math.hypot(a, b), m = l > .97 ? .97 / l : 1; return [u + a * m * r, z + b * m * r]; }), out, col, { w, glow: 1 });
  if (o.long) cut(oval(0, -.02, .5, .62), .038, o.hair); cut([[-.75, -.98], [.75, -.98], [.68, -.5], [.3, -.32], [-.3, -.32], [-.68, -.5]], .042, o.shirt);
  cut([[-.14, -.42], [.14, -.42], [.14, -.1], [-.14, -.1]], .046, tint(o.skin, .9), 0); cut(oval(0, .28, .4, .4), .048, o.hair); cut(oval(0, .1, .34, .42), .052, o.skin);
  cut([[-.35, .2], [-.36, .46], [-.1, .62], [.2, .6], [.36, .44], [.35, .2], [.2, .38], [-.12, .4]], .056, o.hair, .25); if (o.beard) cut([[-.32, .0], [-.18, -.06], [.18, -.06], [.32, 0], [.24, -.28], [0, -.38], [-.24, -.28]], .056, o.hair, .25);
  for (const s of [-.14, .14]) { cut(oval(s, .12, .04, .055, 7), .062, D.INK, 0); if (o.specs) path(oval(s, .12, .11, .11, 10).map(([a, b]) => p(u + a * r, z + b * r, .066)), .7, D.INK, true); }
  path([[-.11, -.1], [0, -.15], [.11, -.1]].map(([a, b]) => p(u + a * r, z + b * r, .064)), .7, o.beard ? 0xffffff : 0x8c2f3c);
}
function porch() {
  const x = 9.7, y = 13.6, w = 7.0, d = 6.2, f = y + d, h = 4.3, p = wall('y', f + .1);
  box(x, y, .15, w, d, h, 0xcfe9ea, { w: .9 }); for (let i = 1; i < 11; i++) line([x, f + .01, .5 + i * .36], [x + w, f + .01, .5 + i * .36], .35, 0x7fb3b8); P.roof(x, y, x + w, f, h + .3, { gable: 'x', wallc: 0xcfe9ea, over: .25, step: .36 });
  box(x, f, .15, w, 3.1, .32, 0xe3ae72, { w: .8 }); for (let i = 1; i < 16; i++) line([x + i * .44, f, .475], [x + i * .44, f + 3.1, .475], .35, 0xa66e3c); box(x + 4.9, f + 3.1, .15, 1.5, .4, .16, 0xe3ae72, { w: .6 });
  door('y', f, x + 5.35, .47, 1.1, 2.4, C.accent);
  /* the call */
  const u = x + .35, z = 1.75, W = 4.6, H = 2.3; thick('y', f, .1, round(u, z, W, H, .14), C.dark, { w: 1 }); on(p, round(u + .1, z + .1, W - .2, H - .2, .08), .012, 0x24406b, { w: .4, glow: 1 });
  [{ bg: 0xf3e0b8, skin: 0xf6c9a4, hair: 0xe8bd62, shirt: 0xa9bf97, long: 1, specs: 1 }, { bg: 0xbfe6f7, skin: 0xf0bd95, hair: 0x5a3825, shirt: 0x7fb4ea }, { bg: 0xf8d3df, skin: 0xf3cbb0, hair: 0xd3d2dc, shirt: 0x7e8496, beard: 1 }].forEach((o, i) => face(p, u + .88 + i * 1.42, z + 1.32, .6, o));
  for (let i = 0; i < 3; i++) on(p, oval(u + W / 2 - .4 + i * .4, z + .33, .12, .12, 10), .03, [0xffffff, C.red, 0xffffff][i], { w: .3, glow: 1 });
  /* the caller, seen from behind, with a low table */
  box(x + 1.2, f + .55, .85, 2.0, .6, .07, C.wood, { w: .6 }); for (const a of [1.25, 3.08]) for (const b of [.6, 1.05]) box(x + a, f + b, .47, .06, .06, .38, C.wood2, { w: .4 }); box(x + 1.7, f + .72, .92, .5, .3, .03, C.steel, { w: .4 }); cyl(x + 2.8, f + .85, .92, .07, .14, C.accent, { sides: 8, w: .5 }); cyl(x + 1.4, f + .85, .92, .05, .1, C.yellow, { sides: 7, w: .5 });
  at(x + 2.4, f + 2.05, .47, 270, () => { box(-.3, -.36, .12, .66, .72, .3, C.orange, { w: .6 }); box(-.42, -.36, .12, .16, .72, .72, C.orange, { w: .6 }); }); person(x + 2.4, f + 2.0, .47, 270, { pose: 'sit', shirt: C.yellow, hair: 0x5a3825, skin: 0xf0bd95, pants: 0x35477d, r: [.5, -.34, 1.3], l: [.4, .16, .7] }); P.dog(x + 4.3, f + 2.3, .47, 250, 0xd9964a);
  /* posts, string lights, plants */
  for (const a of [x + .1, x + w - .2]) { limb([a + .05, f + 2.95, .47], [a + .05, f + 2.95, 3.5], .05, .05, C.white, { w: .6 }); bulbs([a + .05, f + 2.95, 3.45], [a + .05, f + .05, 4.1], .25, 6); } bulbs([x + .15, f + 2.95, 3.45], [x + w - .15, f + 2.95, 3.45], .3, 13);
  for (const [a, b] of [[x + .05, 4.7]]) { line([a, f + 3.05, 1.25], [a + b, f + 3.05, 1.25], 1.5, C.white); for (let i = 0; i <= 13; i++) line([a + i * b / 13, f + 3.05, .47], [a + i * b / 13, f + 3.05, 1.25], .8, C.white); }
  P.bed(x + .2, f + 3.2, .16, 4.4, .55, 1.6); pot(x + 6.6, f + 2.5, .47, .25, 'bloom', C.blue); pot(x + 6.65, f + .45, .47, .26, 'agave', C.accent); P.vine(x + w - .1, f + 3.05, .3, .3, 2.6);
}

/* ---------- 3. the music shop on the corner ---------- */
function musicShop() {
  const x = 17.4, y = 13.4, w = 6.2, d = 6.8, f = y + d, e = x + w, h = 4.0;
  box(x, y, .15, w, d, h, 0xffe08a, { w: .9 }); P.roof(x, y, e, f, h + .3, { over: .4, step: .38, wallc: 0xffe08a }); slab('y', f, x, .15, w, .5, .05, C.violet, { w: .5 }); slab('x', e, y, .15, d, .5, .05, C.violet, { w: .5 });
  /* front window: a red bass, two guitars and sheet music */
  const pane = (F, a, u, W) => { const p = wall(F, a); slab(F, a, u - .12, .6, W + .24, 2.35, .06, C.white, { w: .7 }); flat(rect(p, u, .72, W, 2.1, .07), 0xd4f0f4, { w: .6 }); slab(F, a, u, .72, W, .12, .16, C.wood, { w: .5 }); return p; };
  const hang = (F, a, u, z, col, o) => F === 'y' ? guitar(u, a + .1, z, 90, 0, col, o) : guitar(a + .1, u, z, 0, 0, col, o);
  let p = pane('y', f, x + .4, 3.7); hang('y', f, x + .85, 1.25, C.accent, { k: 1.12 }); hang('y', f, x + 1.6, 1.25, 0xf0a24a, { k: 1.12, hole: 1 }); hang('y', f, x + 2.35, 1.25, C.teal, { k: 1.12 }); sheet(p, x + 2.85, 1.85, .55, .76, .09); sheet(p, x + 3.48, 1.85, .55, .76, .09); sheet(p, x + 3.15, .92, .62, .82, .09);
  p = pane('x', e, y + 1.75, 4.6); [0xf0a24a, C.blue, 0xe0202c, 0x8a4b2a].forEach((c, i) => hang('x', e, y + 2.25 + i * .8, 1.25, c, { k: 1.12, hole: i % 3 === 0, bass: i === 2 })); sheet(p, y + 5.15, 1.75, .95, .95, .09, 1); sheet(p, y + 5.2, .92, .8, .7, .09);
  door('y', f, x + 4.65, .17, 1.1, 2.4, C.violet); P.awning('y', f, x + .3, 3.75, 3.95, .85, C.violet, C.yellow); P.awning('x', e, y + 1.55, 3.75, 5.0, .85, C.violet, C.yellow);
  /* hanging sign: a pair of notes */
  const s = f + 1.55, gx = x + 4.42; box(gx, f, 3.95, .08, 2.2, .08, C.dark, { w: .5 }); thick('x', gx - .02, .12, oval(s - .35, 3.15, .72, .72, 20), C.accent, { w: .9 }); { const q = wall('x', gx + .1), k = s - .35; for (const [a, b] of [[-.3, 2.78], [.2, 2.9]]) { on(q, oval(k + a, b, .15, .11, 10), .012, 0xffffff, { w: 0 }); on(q, [[k + a + .08, b], [k + a + .15, b], [k + a + .15, b + .66], [k + a + .08, b + .66]], .012, 0xffffff, { w: 0 }); } on(q, [[k - .22, 3.32], [k + .35, 3.44], [k + .35, 3.6], [k - .22, 3.48]], .014, 0xffffff, { w: 0 }); }
  /* somebody practicing on the corner */
  stool(x + 2.4, f + 1.75, .16, .46); player(x + 2.4, f + 1.75, .2, 68, 0xf0a24a, { pose: 'sit', hole: 1, k: 1.2, shirt: 0xe94f64, hair: 0x2b2028, skin: 0xb97a50, pants: 0x35477d }); stand(x + 3.05, f + 2.75, .16, 235);
  at(x + 1.05, f + 2.35, .16, 20, () => { box(-.55, -.26, 0, 1.1, .52, .16, 0x6b4a34, { w: .6, top: 0xc8385f }); flat([[-.55, -.26, .16], [.55, -.26, .16], [.55, -.5, .55], [-.55, -.5, .55]], 0x8a5a3c, { w: .6 }); for (const [a, b] of [[-.2, 0], [.1, .1], [.25, -.08]]) flat(disc(a, b, .17, .05, 7), C.yellow, { w: .3 }); });
  person(x + 4.6, f + 2.1, .16, 180, { shirt: C.teal, longhair: 1, hair: 0xd9a24a, skin: 0xf6c9a4 }); pot(x + 6.0, f + .5, .16, .28, 'bloom', C.accent); pot(e + .5, y + .8, .16, .28, 'tall', C.violet); person(e + .95, y + 4.2, .16, 175, { shirt: C.white, hair: 0x2b2028, skin: 0x8a5636, r: [.4, -.12, 1.2] });
}

/* ---------- 4. the outdoor stage ---------- */
const STEEL = 0x8b90a6;
function truss(a, b, k = .16) { /* square lattice beam */
  const v = b[2] !== a[2], x = b[0] !== a[0], c = [[-k, -k], [k, -k], [k, k], [-k, k]], q = (t, i) => { const [m, n] = c[i % 4], o = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; return v ? [o[0] + m, o[1] + n, o[2]] : x ? [o[0], o[1] + m, o[2] + n] : [o[0] + m, o[1], o[2] + n]; };
  for (let i = 0; i < 4; i++) limb(q(0, i), q(1, i), .035, .035, 0xe2e5ee, { sides: 5, w: .55 }); const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .5);
  for (let i = 0; i < n; i++) for (const s of [0, 1, 2]) line(q(i / n, s + (i % 2)), q((i + 1) / n, s + ((i + 1) % 2)), 1.1, STEEL);
}
function lightCan(x, y, z, col, aim) { /* a lamp on the truss and its beam */
  limb([x, y, z], [x, y, z - .2], .03, .03, C.dark, { w: .4 }); const e = [x + aim[0] * .1, y + aim[1] * .1, z - .62]; limb([x, y, z - .2], e, .11, .17, C.dark, { sides: 8, caps: true, w: .6 }); ball(e[0], e[1], e[2] - .02, .15, .15, .06, col, { sides: 8, rows: 4, w: .4 });
  const g = [x + aim[0], y + aim[1], 1.18]; flat([[e[0] - .1, e[1] + .1, e[2]], [e[0] + .1, e[1] - .1, e[2]], [g[0] + .62, g[1] - .62, g[2]], [g[0] - .62, g[1] + .62, g[2]]], col, { a: .3, w: 0, glow: 1 }); flat(disc(g[0], g[1], g[2] + .006, .82, 16), col, { a: .5, w: 0, n: [0, 0, 1], glow: 1 });
}
const caseBox = (x, y, z, w, d, h, c = 0x4a4365) => { box(x, y, z, w, d, h, c, { w: .7 }); for (const k of [.3, .75]) line([x + w + .005, y, z + h * k], [x + w + .005, y + d, z + h * k], .8, C.steel); line([x, y + d + .005, z + h * .5], [x + w, y + d + .005, z + h * .5], .8, C.steel); };
function outdoorStage() {
  const x = 14.2, y = 1.9, w = 5.0, d = 8.6, z = 1.1, e = x + w; paving(12.6, .6, 11.4, 11.4, .17, 0xe7dcec, 1.2);
  box(x, y, .17, w, d, z - .07, 0x5b5478, { w: .9, top: 0xc99a68 }); for (let i = 1; i < 10; i++) line([x + i * .5, y, z + .11], [x + i * .5, y + d, z + .11], .35, 0x8a5f3c); for (let i = 0; i < 12; i++) line([e + .01, y + .4 + i * .7, .2], [e + .01, y + .4 + i * .7, z + .08], .5, 0x8d86ad);
  /* backdrop: a sunset in stripes */
  [0x5a3f9a, 0x8a4bb0, 0xc8458f, 0xf0694f, 0xf8a33a].forEach((c, i) => box(x + .25, y + .7, z + 3.9 - i * .74, .1, d - 1.4, .74, c, { w: .4 })); { const q = wall('x', x + .35), m = y + d / 2, u = z + 2.0; on(q, oval(m, u, 1.15, 1.15, 24), .02, 0xffe27a, { w: .6, glow: 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; on(q, [[m + Math.cos(a - .09) * 1.35, u + Math.sin(a - .09) * 1.35], [m + Math.cos(a) * 1.8, u + Math.sin(a) * 1.8], [m + Math.cos(a + .09) * 1.35, u + Math.sin(a + .09) * 1.35]], .02, 0xffe27a, { w: .4, glow: 1 }); } }
  const T = 6.1, a = x + .1, b = e - .1, c = y + .15, g = y + d - .15; for (const [m, n] of [[a, c], [b, c], [a, g], [b, g]]) { box(m - .32, n - .32, z + .1, .64, .64, .08, C.dark, { w: .5 }); truss([m, n, z + .15], [m, n, T], .15); } for (const m of [a, b]) truss([m, c, T], [m, g, T]); for (const n of [c, g]) truss([a, n, T], [b, n, T]);
  [C.accent, C.yellow, C.teal, C.orange, 0x7b5be0, C.accent].forEach((k, i) => lightCan(b, y + 1.0 + i * 1.32, T - .14, k, [-2.2, (i % 2 ? .35 : -.35)])); [C.yellow, C.accent, C.blue].forEach((k, i) => lightCan(b - 1.6 - i * 1.1, g, T - .14, k, [-.2, -1.7]));
  /* gear on the stage */
  speaker(e - 1.15, y + .15, z + .1, .8, .8, 1.25); speaker(e - 1.1, y + .2, z + 1.35, .7, .7, .8); speaker(e - 1.15, g - 1.35, z + .1, .8, .8, 1.25); speaker(e - 1.1, g - 1.3, z + 1.35, .7, .7, .8);
  for (const n of [3.2, 5.0]) taper([e - .75, y + n, e - .2, y + n + .7], z + .1, [e - .75, y + n + .08, e - .5, y + n + .62], z + .42, 0x4a4365, { w: .6 }); limb([e - 1.4, y + 4.4, z + .1], [e - 1.4, y + 4.4, z + 1.5], .02, .02, C.dark); ball(e - 1.36, y + 4.4, z + 1.55, .07, .07, .09, C.steel, { sides: 7, rows: 4, w: .4 }); cyl(e - 1.4, y + 4.4, z + .1, .2, .04, C.dark, { sides: 9, w: .4 });
  /* the crew */
  const V = { vest: C.orange, pants: 0x35477d }; P.ladder([e - 2.1, y + 2.7, z + .1], [e - 1.0, y + 2.7, T - .5], [0, .46, 0], 12); person(e - 1.75, y + 2.93, z + 1.85, 0, { ...V, hat: 'hard', skin: 0xe0a578, r: [.62, -.1, 1.72], l: [.5, .16, 1.3] });
  person(e - 2.4, y + 6.2, z + .1, 90, { ...V, hat: 'hard', skin: 0x8a5636, r: [.4, -.2, .95], l: [.4, .2, .95] }); person(e - 2.4, y + 7.75, z + .1, 270, { ...V, hat: 'cap', hatc: C.teal, skin: 0xf6c9a4, r: [.4, -.2, .95], l: [.4, .2, .95] }); caseBox(e - 2.75, y + 6.6, z + .8, .7, .8, .5, C.violet);
  /* in front: the desk, a rolling case, cable and cones */
  const m = e + 2.3; box(m, y + 3.0, .95, .9, 2.0, .16, 0x4a4365, { w: .7 }); for (const n of [3.05, 4.85]) box(m + .1, y + n, .17, .6, .08, .78, C.dark, { w: .5 }); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) box(m + .15 + k * .22, y + 3.12 + i * .2, 1.11, .1, .08, .05, [C.accent, C.yellow, C.teal, 0xffffff][(i + k) % 4], { w: 0 }); box(m + .05, y + 5.1, .17, .75, .7, .85, 0x4a4365, { w: .7 });
  person(m + 1.25, y + 3.9, .17, 180, { shirt: C.accent, headset: 1, hair: 0x2b2028, skin: 0xf6c9a4, r: [.5, -.2, 1.05], l: [.5, .2, 1.05] }); person(m + 1.35, y + 5.35, .17, 200, { ...V, hat: 'hard', skin: 0xb97a50, r: [.45, -.2, 1.65] });
  caseBox(e + .9, y + 7.2, .34, 1.2, .75, .8, C.teal); for (const [q, n] of [[.98, 7.22], [1.9, 7.22], [.98, 7.8], [1.9, 7.8]]) wheel(e + q, y + n, .26, .09, .08, C.dark); person(e + 2.65, y + 7.6, .17, 180, { ...V, hat: 'cap', hatc: C.yellow, pose: 'walk', phase: 1, skin: 0xe0a578, r: [.52, -.2, 1.1], l: [.52, .2, 1.1] });
  const cab = []; for (let i = 0; i <= 20; i++) cab.push([e + .1 + i * .11, y + 6.2 - i * .1 + Math.sin(i * .9) * .3, .19]); path(cab, 1.6, C.dark); path(disc(e + 1.0, y + 1.3, .2, .42, 16), 1.6, C.orange, true); path(disc(e + 1.0, y + 1.3, .24, .33, 14), 1.6, C.orange, true);
  for (const [q, n] of [[4.5, .4], [4.5, 9.4], [.7, 9.5]]) { box(e + q - .2, y + n - .2, .17, .4, .4, .05, C.orange, { w: .4 }); turn(e + q, y + n, .22, [[.15, 0], [.1, .22], [.07, .38], [.03, .55]], C.orange, { sides: 9, bands: [C.orange, C.white, C.orange], w: .5 }); }
}

function mainStreet() {
  reseed(211); into('main'); const { x, y, s } = MAIN; slabGround(x, y, s, s, 0xe6d9c4);
  at(x, y, 0, 0, () => {
    /* quiet yards behind the shops */
    lawn(1.6, 1.6, 10.6, 11, .17); P.house(2.2, 2.0, .17, 6.4, 5.4, 2, { col: 0xf9c99a }); P.oak(10.6, 4.2, .17, .95); P.oak(2.8, 10.6, .17, .7, 0xb08ad8); P.palm(9.6, 9.4, .17, 6.4); P.hedge(1.8, 12.1, .17, 7.4, .5, .7, C.bloom); P.cypress(12.3, 1.6, .17, 4.6);
    webShop(); porch(); musicShop(); outdoorStage();
    lamp(.7, 24.5, .16); lamp(17.2, 24.7, .16); lamp(24.4, 12.6, .16); P.bench(8.6, 24.0, .16, 90, C.accent); P.bike(24.3, 15.9, .16, 90, C.accent);
    for (const t of [6.2, 13.2]) { flat([[t - .45, 24, .165], [t + .45, 24, .165], [t + .45, 24.9, .165], [t - .45, 24.9, .165]], C.soil, { w: .5, n: [0, 0, 1] }); D.pen(.9, () => P.flowers(t - .4, 24.05, .165, .8, .8, 14)); }
  });
}

/* ---------- 5. the trio ---------- */
function trio() {
  reseed(223); into('trio'); at(PLAZA + 16.9, PLAZA + 12.9, .17, 0, () => {
    turn(0, 0, 0, [[2.45, 0], [2.45, .3]], 0xd98a5a, { sides: 24, top: 0xf0b878, w: .9 }); flat(disc(0, 0, .306, 2.05, 24), 0xa8325e, { w: .6, n: [0, 0, 1] }); flat(disc(0, 0, .31, 1.75, 24), 0xd8587e, { w: .4, n: [0, 0, 1] });
    const z = .31;
    /* drums at the back */
    at(-.55, -.75, z, -45, () => {
      stool(-.62, .0, 0, .42); person(-.6, 0, .04, 0, { pose: 'sit', shirt: C.teal, hair: 0x2b2028, skin: 0xe0a578, pants: 0x4d4a68, r: [.52, -.34, 1.02], l: [.5, .28, .98], hold: () => { limb([.52, -.34, 1.02], [.86, -.42, 1.12], .015, .012, C.wood); limb([.5, .28, .98], [.82, .18, .86], .015, .012, C.wood); } });
    });
    at(-.05, -.25, z, 45, () => wheel(0, -.18, .4, .4, .36, C.yellow, 0xffffff)); const drum = (x, y, h, r, k, c) => { cyl(x, y, z + h, r, k, c, { sides: 12, top: 0xfffaf0, w: .6 }); }; drum(-.45, .15, .5, .2, .22, C.yellow); drum(.32, -.6, .28, .26, .4, C.yellow); drum(-.2, -.32, .82, .17, .18, C.yellow); drum(.12, -.62, .86, .17, .18, C.yellow);
    for (const [x, y, h, r] of [[-.85, .3, 1.02, .28], [.62, -.95, 1.3, .34]]) { limb([x, y, z], [x, y, z + h], .015, .015, C.dark, { w: .4 }); turn(x, y, z + h, [[r, 0], [.04, .05]], 0xf2c64a, { sides: 14, w: .6 }); }
    /* Jake and the red bass */
    player(1.15, .55, z, 40, 0xe0202c, { bass: 1, k: 1.22, shirt: 0xffffff, hair: 0x5a3825, skin: 0xf0bd95, pants: 0x2a3f7a, shoe: C.dark }); speaker(1.35, -.95, z, .5, .6, .7);
    /* keys */
    at(-.75, 1.25, z, 62, () => { box(.36, -.62, .78, .36, 1.24, .12, C.dark, { w: .7 }); flat([[.38, -.58, .905], [.58, -.58, .905], [.58, .58, .905], [.38, .58, .905]], 0xffffff, { w: .4 }); for (let i = 1; i < 14; i++) line([.38, -.58 + i * .083, .91], [.5, -.58 + i * .083, .91], .8); for (const s of [-.5, .5]) { limb([.4, s, 0], [.68, s, .78], .025, .025, C.steel, { w: .4 }); limb([.68, s, 0], [.4, s, .78], .025, .025, C.steel, { w: .4 }); } stool(-.12, 0, 0, .42); person(-.1, 0, .04, 0, { pose: 'sit', shirt: C.violet, hair: 0x2b2028, skin: 0x8a5636, longhair: 1, r: [.48, -.24, .92], l: [.48, .24, .92] }); });
    /* people listening */
    person(2.6, 1.9, 0, 215, { shirt: C.yellow, hair: 0xd9a24a, longhair: 1, skin: 0xf6c9a4 }); person(1.95, 2.45, 0, 230, { shirt: C.blue, hair: 0x2b2028, skin: 0xe0a578 }); person(-1.35, 2.8, 0, 295, { shirt: C.orange, hat: 'straw', skin: 0xb97a50 }); person(-2.15, 2.2, 0, 315, { shirt: 0xe94f64, hair: 0xb8b2bd, skin: 0xf9d6b8 });
    at(-.55, 3.0, 0, 280, () => person(0, 0, 0, 0, { shirt: C.leaf3, hair: 0x5a3825, skin: 0xf6c9a4, pose: 'walk', phase: 1.3, r: [.2, -.4, 1.45], l: [.2, .4, 1.45] }), .72);
    for (const s of [[2.35, -1.5], [-2.3, -.9]]) { limb([s[0], s[1], 0], [s[0], s[1], 2.7], .035, .03, C.dark, { w: .5 }); } bulbs([-2.3, -.9, 2.7], [2.35, -1.5, 2.7], .35, 11);
  });
}
export const placeSteps = [mainStreet, trio];
