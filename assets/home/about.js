/* The places for "About me": a campus on the bluffs, and one block with Jake's garage, a workshop with
   its roof off and a customer's front door. Also the hills behind the town, for the last look at all of it.
   home.js asks for this file when the reader gets close, so the first screen never waits for it. */
import * as D from './draw.js';
import * as P from './props.js';
import { lawn, paving, slabGround, farSteps } from './town.js';
import { CAMPUS, HOME, guitar, player, sheet, speaker, stool, bulbs, round, oval, on } from './places.js';
const { into, at, box, flat, line, path, limb, ball, cyl, turn, taper, wall, slab, rect, arch, disc, rr, pick, tint, reseed, chance } = D;
const { C, person, pot, win, door, lamp, bush } = P;

/* ---------- Jake: curly brown hair, blue shirt ---------- */
const CURL = [[-.1, .1, .13], [-.12, -.08, .14], [-.02, .13, .16], [0, -.13, .16], [.07, .07, .21], [.07, -.07, .21], [-.05, 0, .24], [-.15, .01, .05], [.1, 0, .19], [-.07, .14, .05], [-.07, -.14, .05]];
const LOOK = { shirt: 0x4f8fdc, hair: 0x5a3420, skin: 0xf0bd95, pants: 0x2a3f7a, shoe: 0xffffff, long: 1 };
const curls = S => CURL.forEach(([a, b, c], i) => ball(S[0] + .02 + a, b, S[2] + .2 + c, .068, .068, .066, i % 2 ? 0x6b4127 : 0x5a3420, { sides: 7, rows: 4, w: .4 }));
const jake = (x, y, z, deg, o = {}) => person(x, y, z, deg, { ...LOOK, ...o, hold: (h, S) => { curls(S); if (o.hold) o.hold(h, S); } });

const ripples = (n, x0, x1, y0, y1, z) => { for (let i = 0; i < n; i++) { const x = rr(x0, x1), y = rr(y0, y1), w = rr(.4, .9); path([[x, y, z], [x + w * .5, y - .1, z], [x + w, y, z]], .5, 0xe4fafc); } };
const books = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) at(x, y, z + i * .06, rr(-20, 20), () => box(-.13, -.1, 0, .26, .2, .055, pick(P.SHIRTS), { w: .35 })); };

/* ---------- 1. the campus: a clock tower, a lagoon and the bluffs over the beach ---------- */
const H = 2.4;
function bluffs() { /* the raised ground and its two open sides, in bands of warm rock */
  const edge = []; for (let i = 0; i <= 15; i++) edge.push([.2 + i * 1.4, 23.7 + Math.sin(i * 1.7) * .32 + (i % 3 ? 0 : -.28), 0, 1]);
  for (let i = 0; i <= 5; i++) edge.push([21.5 + Math.sin(i * 1.9) * .2, 22.7 - i * 1.55, 1, .12]);
  for (const y of [14.6, 10.2]) edge.push([21.4, y, 1, 0]); for (let i = 1; i <= 7; i++) edge.push([21.5 + Math.sin(i * 1.4) * .2, 10.2 - i * 1.4, 1, .12]);
  flat([[.2, .3, H], ...edge.slice().reverse().map(([a, b]) => [a, b, H])], C.grass, { w: .6, n: [0, 0, 1] });
  const Z = [H, 1.75, 1.1, .5, .1], K = [0xe8b277, 0xf4d3a0, 0xd9985e, 0xeec28c], out = [0, .22, .34, .6, .95];
  const P0 = (e, k) => { const [x, y, s, m] = e, o = out[k] * (s ? .7 : 1); return s ? [x + o, y, Z[k]] : [x + (x > 20 ? o * .6 : 0), y + o, Z[k]]; };
  for (let i = 1; i < edge.length; i++) for (let k = 0; k < 4; k++) {
    const a = edge[i - 1], b = edge[i], j = i % 3 === 0 ? .94 : i % 3 === 1 ? 1.03 : 1, side = a[2] && b[2];
    flat([P0(a, k), P0(b, k), P0(b, k + 1), P0(a, k + 1)], tint(K[k], j), { w: 0, n: side ? [.9, .1, .35] : [.1, .9, .35] });
    line(P0(a, k + 1), P0(b, k + 1), k === 3 ? .8 : .4, k === 3 ? D.INK : 0x9a5f3a); if (i % 2 && k % 2 === 0) line(P0(a, k), P0(a, k + 1), .5, 0x9a5f3a);
  }
  for (let i = 1; i < edge.length; i++) line(P0(edge[i - 1], 0), P0(edge[i], 0), .9);
  /* rocks at the foot and plants spilling over */
  for (let i = 0; i < 9; i++) ball(1 + i * 2.35 + rr(-.4, .4), 24.75 + rr(-.1, .15), .2, rr(.25, .5), rr(.2, .35), rr(.18, .34), pick([0xd9a878, 0xc9966a, 0xe9c79a]), { sides: 7, rows: 4, w: .6, rough: .1 });
  for (let i = 0; i < 13; i++) { const e = edge[1 + i], r = rr(.26, .44); if (i % 4 === 2) continue; bush(e[0], e[1] - .12, H - .22, r, i % 2 ? C.leaf3 : C.leaf2, i % 3 ? C.bloom : C.yellow); }
}
function clockTower(x, y, z) {
  const w = 3.1, h = 12.2, c = x + w / 2, col = 0xfff0d8, dk = 0xe9c79a;
  box(x - .7, y - .7, z, w + 1.4, w + 1.4, .28, C.stone, { w: .7 }); box(x - .35, y - .35, z + .28, w + .7, w + .7, .26, C.stone, { w: .7 });
  box(x, y, z + .54, w, w, h, col, { w: .9 });
  for (const [f, a, u] of [['y', y + w, x], ['x', x + w, y]]) {
    const p = wall(f, a); for (const s of [u - .06, u + w - .3]) slab(f, a, s, z + .54, .36, h, .1, 0xffffff, { w: .6 });
    /* tall slots of screened window */
    for (let i = 0; i < 3; i++) { const q = u + .55 + i * .7; flat(rect(p, q, z + 3.3, .5, 4.9, .02), 0x7a5a6b, { w: .6 }); for (let k = 0; k < 9; k++) { line(p(q, z + 3.6 + k * .52, .04), p(q + .5, z + 3.85 + k * .52, .04), .55, dk); line(p(q + .5, z + 3.6 + k * .52, .04), p(q, z + 3.85 + k * .52, .04), .55, dk); } }
    /* the clock */
    slab(f, a, u, z + 8.45, w, .16, .14, C.tile2, { w: .5 }); on(p, oval(u + w / 2, z + 9.75, 1.0, 1.0, 24), .04, C.teal, { w: .8 }); on(p, oval(u + w / 2, z + 9.75, .84, .84, 24), .055, 0xffffff, { w: .5 });
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; line(p(u + w / 2 + Math.cos(t) * .66, z + 9.75 + Math.sin(t) * .66, .07), p(u + w / 2 + Math.cos(t) * .78, z + 9.75 + Math.sin(t) * .78, .07), i % 3 ? .7 : 1.3); }
    line(p(u + w / 2, z + 9.75, .075), p(u + w / 2 - .34, z + 9.98, .075), 1.9); line(p(u + w / 2, z + 9.75, .075), p(u + w / 2 + .2, z + 10.35, .075), 1.4, C.accent);
    slab(f, a, u - .06, z + 11.0, w + .12, .18, .16, C.white, { w: .6 });
    for (let i = 0; i < 2; i++) { flat(arch(p, u + .5 + i * 1.12, z + 11.25, .95, 1.3, .02), 0x6b4a55, { w: .6 }); const b = p(u + .975 + i * 1.12, z + 11.85, .05); ball(...b, .2, .2, .24, C.yellow, { sides: 8, rows: 5, w: .45 }); }
  }
  door('y', y + w, x + .98, z + .54, 1.14, 2.1, C.teal);
  box(x - .16, y - .16, z + .54 + h, w + .32, w + .32, .22, C.white, { w: .7 }); P.roof(x + .1, y + .1, x + w - .1, y + w - .1, z + h + .9, { over: .25, pitch: .75, step: .32 }); limb([c, y + w / 2, z + h + 1.9], [c, y + w / 2, z + h + 3.3], .05, .03, C.wood2); flat([[c, y + w / 2, z + h + 3.25], [c + .75, y + w / 2 - .1, z + h + 3.02], [c, y + w / 2, z + h + 2.8]], C.accent, { w: .5, n: [.3, .7, .5] });
}
function campus() {
  reseed(307); into('campus'); const { x: X, y: Y, s } = CAMPUS; slabGround(X, Y, s, s, 0xe9d0a6);
  at(X, Y, 0, 0, () => {
    bluffs(); const z = H + .01;
    lawn(1.0, 7.2, 8.6, 5.6, z); lawn(13.6, 14.3, 7.2, 7.6, z);
    /* paths */
    paving(9.8, 6.8, 7.6, 6.6, z + .015, 0xf3d6b0, 1.1); paving(17.4, 11.0, 4.0, 2.7, z + .015, 0xf3d6b0, .9); paving(.6, 12.9, 9.2, 1.3, z + .012, 0xf3d6b0, 1.3); paving(12.2, 13.4, 1.3, 9.4, z + .012, 0xf3d6b0, 1.3);
    /* the hall: arcade below, windows above */
    box(1.4, 1.4, z, 12.6, 5.0, 5.4, 0xffe3b8, { w: .9 }); slab('y', 6.4, 1.4, z, 12.6, .4, .06, 0xe0a26a, { w: .5 }); { const p = wall('y', 6.4); for (let i = 0; i < 8; i++) { flat(arch(p, 1.75 + i * 1.52, z + .05, 1.16, 2.35, .03), i === 4 ? C.teal : 0x8a5a4c, { w: .6 }); if (i !== 4) flat(arch(p, 2.0 + i * 1.52, z + .5, .66, 1.6, .045), 0x9ad6e8, { w: .45 }); } for (let i = 0; i < 6; i++) win('y', 6.4, 2.0 + i * 2.0, z + 3.35, .95, 1.4, { arch: true, flow: i % 2 === 0 }); slab('y', 6.4, 1.4, z + 2.8, 12.6, .14, .12, C.white, { w: .5 }); }
    for (let i = 0; i < 2; i++) win('x', 14, 2.1 + i * 2.1, z + 3.35, .95, 1.4, { arch: true }); P.roof(1.4, 1.4, 14, 6.4, z + 5.7, { over: .4, step: .42 });
    /* a second, lower building by the steps */
    box(16.4, 1.6, z, 4.2, 6.8, 3.3, 0xf9c99a, { w: .9 }); P.roof(16.4, 1.6, 20.6, 8.4, z + 3.6, { over: .35, step: .4, wallc: 0xf9c99a }); for (let i = 0; i < 3; i++) win('x', 20.6, 2.3 + i * 2.1, z + .95, 1, 1.5, { shut: C.teal }); door('y', 8.4, 17.9, z, 1.1, 2.2, C.blue); P.awning('y', 8.4, 17.4, z + 2.85, 2.1, .8, C.yellow);
    clockTower(11.0, 8.1, z);
    /* the lagoon */
    const L = k => { const q = []; for (let i = 0; i < 30; i++) { const t = i / 30 * 6.283, r = 1 + .1 * Math.sin(t * 3 + .6) + .06 * Math.sin(t * 5); q.push([6.1 + Math.cos(t) * 5.0 * r * k, 18.6 + Math.sin(t) * 3.7 * r * k]); } return q; }, pool = (k, d, c, w) => flat(L(k).map(([a, b]) => [a, b, z + d]), c, { w, n: [0, 0, 1], ink: 0x2b6a78 });
    flat(L(1.09).map(([a, b]) => [a, b, z + .015]), 0xf3dcae, { w: .5, n: [0, 0, 1], ink: 0xb58a5e }); pool(1, .02, 0x9be2ea, .7); pool(.84, .025, 0x5cc4dc, 0); pool(.6, .03, 0x3fabcb, 0); ripples(20, 2.6, 8.6, 16.4, 20.8, z + .04);
    ball(7.4, 18.0, z + .02, .95, .7, .32, C.leaf3, { sides: 9, rows: 4, w: .6, rough: .1 }); bush(7.2, 17.8, z + .2, .36, C.leaf2); P.agave(7.8, 18.3, z + .25, .7);
    for (const [a, b] of [[1.6, 17], [2.4, 21.4], [9.8, 21.4], [10.9, 17.5], [4.6, 22.1]]) for (let i = 0; i < 9; i++) { const u = a + rr(-.5, .5), v = b + rr(-.35, .35), h = rr(.6, 1.2); line([u, v, z], [u + .06, v - .04, z + h], .8, i % 2 ? C.leaf2 : C.leaf); if (i % 3 === 0) limb([u + .06, v - .04, z + h - .1], [u + .07, v - .05, z + h + .16], .04, .04, C.wood2, { w: .35 }); }
    for (const [a, b, d] of [[4.2, 19.2, 20], [5.0, 19.7, 30], [3.9, 20.0, 10]]) at(a, b, z + .03, d, () => { ball(0, 0, .1, .22, .13, .11, C.white, { sides: 7, rows: 4, w: .5 }); limb([.15, 0, .12], [.22, 0, .3], .035, .03, C.white, { w: .4 }); ball(.25, 0, .33, .06, .05, .05, C.leaf4, { sides: 6, rows: 4, w: .4 }); line([.3, 0, .32], [.4, 0, .3], 1.6, C.orange); });
    /* one white egret at the edge */
    at(9.0, 15.9, z, 150, () => { line([0, .04, 0], [0, .03, .5], .9, C.dark); line([.05, -.04, 0], [.03, -.03, .5], .9, C.dark); ball(-.04, 0, .62, .27, .12, .13, 0xffffff, { sides: 8, rows: 5, w: .5 }); limb([.16, 0, .68], [.26, 0, 1.02], .04, .03, 0xffffff, { w: .45 }); ball(.3, 0, 1.06, .07, .05, .05, 0xffffff, { sides: 6, rows: 4, w: .4 }); line([.35, 0, 1.05], [.56, 0, 1.0], 1.7, C.orange); });
    /* fence and bench over the sea */
    for (let i = 0; i < 9; i++) { const a = 12.6 + i, y = 22.75; limb([a, y, z], [a, y, z + .85], .05, .045, C.wood2, { sides: 5, w: .5 }); if (i < 8) for (const k of [.35, .72]) line([a, y, z + k], [a + 1, y, z + k], 1.4, C.wood2); } P.bench(15.0, 21.8, z, 90, C.teal); person(14.6, 21.75, z - .05, 90, { pose: 'sit', shirt: C.yellow, longhair: 1, hair: 0x2b2028, skin: 0xb97a50 }); person(15.35, 21.75, z - .05, 90, { pose: 'sit', shirt: 0xe94f64, hair: 0xd9a24a, skin: 0xf6c9a4 });
    /* students on the grass */
    flat([[14.3, 15.3, z + .04], [16.4, 15.0, z + .04], [16.6, 16.7, z + .04], [14.5, 17.0, z + .04]], 0xe94f64, { w: .6, n: [0, 0, 1] }); flat([[14.6, 15.5, z + .045], [16.15, 15.3, z + .045], [16.3, 16.5, z + .045], [14.75, 16.7, z + .045]], 0xffd0a6, { w: .3, n: [0, 0, 1] });
    person(14.9, 15.8, z - .42, 20, { pose: 'sit', shirt: C.teal, hair: 0x2b2028, skin: 0xe0a578, r: [.4, -.12, .72], l: [.4, .12, .72], hold: () => { box(.32, -.17, .58, .24, .34, .025, C.steel, { w: .4 }); flat([[.55, -.17, .6], [.55, .17, .6], [.64, .17, .84], [.64, -.17, .84]], 0xbfe6f7, { w: .5 }); } }); person(16.0, 16.4, z - .42, 215, { pose: 'sit', shirt: C.violet, longhair: 1, hair: 0x8c5a2f, skin: 0xf6c9a4 }); books(15.5, 15.45, z + .05, 3); cyl(15.35, 16.4, z + .05, .06, .16, C.accent, { sides: 7, w: .4 });
    person(17.6, 19.8, z, 330, { shirt: C.orange, shorts: 1, hair: 0x2b2028, skin: 0x8a5636, r: [.4, -.2, 1.5] }); person(20.2, 17.0, z, 135, { shirt: C.blue, shorts: 1, hair: 0xd9a24a, skin: 0xf6c9a4, l: [.35, .3, 1.55], r: [.2, -.4, 1.2] }); flat(disc(19.0, 18.2, z + 1.75, .2, 12), C.accent, { w: .6 }); P.dog(18.9, 18.9, z, 300, 0xd9964a);
    flat(disc(19.2, 15.2, z + .04, .01, 3), C.grass, { w: 0 }); person(18.9, 15.3, z - .42, 140, { pose: 'sit', shirt: 0xffffff, hat: 'straw', skin: 0xe0a578 }); books(19.4, 15.9, z + .03, 2);
    /* bikes */
    for (let i = 0; i < 5; i++) P.bike(14.95 + i * .0, 7.35 + i * .62, z + .03, 8, [C.accent, C.blue, C.yellow, C.teal, C.orange][i]); path([[15.0, 7.0, z], [15.0, 7.0, z + .55], [15.0, 10.2, z + .55], [15.0, 10.2, z]], 1.5, C.steel);
    P.bike(5.6, 13.55, z + .02, 0, C.accent); person(5.46, 13.55, z + .44, 0, { pose: 'sit', lean: .12, shirt: C.leaf3, hat: 'hard', skin: 0xf6c9a4, r: [.42, -.18, .64], l: [.42, .18, .64] });
    /* people walking between classes */
    person(9.2, 13.4, z, 180, { pose: 'walk', phase: 1, shirt: C.navy, longhair: 1, hair: 0x5a3825, skin: 0xf9d6b8, hold: () => box(-.36, -.15, .98, .16, .3, .42, C.orange, { w: .5 }) }); person(16.3, 12.3, z, 200, { pose: 'walk', phase: 2, shirt: C.yellow, hair: 0x2b2028, skin: 0x8a5636, hold: () => box(-.36, -.15, .98, .16, .3, .42, C.teal, { w: .5 }) }); person(12.8, 17.6, z, 90, { pose: 'walk', phase: .6, shirt: C.bloom, longhair: 1, hair: 0x2b2028, skin: 0xe0a578 });
    /* one with a surfboard, on the way down to the beach */
    person(19.4, 12.5, z, 0, { pose: 'walk', phase: 1.4, shirt: C.teal, shorts: 1, hair: 0xd9a24a, skin: 0xe0a578, r: [.12, -.3, 1.0], hold: () => { const q = []; for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; q.push([Math.cos(t) * 1.15, -.36, 1.05 + Math.sin(t) * .24]); } flat(q, 0xffffff, { w: .7, n: [.2, .5, .7] }); D.pen(1, () => line([-1.1, -.35, 1.05], [1.1, -.35, 1.05], 1.6, C.accent)); } });
    /* the steps down to the street */
    for (let i = 0; i < 8; i++) box(21.3 + i * .3, 11.0, .12, .3, 2.7, H - .04 - i * .29, 0xf0dcc0, { w: .55 }); for (const b of [10.86, 13.7]) { for (const i of [0, 1]) limb([21.4 + i * 2.2, b, i ? .2 : z], [21.4 + i * 2.2, b, i ? 1.1 : z + .9], .035, .035, C.dark, { w: .4 }); line([21.4, b, z + .9], [23.6, b, 1.1], 1.8, C.dark); }
    /* a stone sign at the foot of the steps, with a plain wave on it */
    box(22.7, 15.0, .16, .4, 3.0, 1.15, C.stone, { w: .8 }); { const p = wall('x', 23.1); flat(rect(p, 15.15, .3, 2.7, .86, .015), C.teal, { w: .5 }); for (let k = 0; k < 2; k++) { const q = []; for (let i = 0; i <= 18; i++) q.push(p(15.4 + i * .122, .58 + k * .28 + Math.sin(i * .9) * .08, .03)); path(q, 1.6, 0xffffff); } } for (let i = 0; i < 4; i++) P.agave(22.9, 18.8 + i * .9, .16, .9); P.bed(22.5, 6.2, .16, .8, 3.6, 1.3);
    /* palms and trees */
    for (const [a, b, h] of [[1.6, 9.2, 7.4], [4.2, 11.4, 6.4], [9.0, 10.6, 5.6], [18.4, 9.6, 6.6], [20.6, 14.7, 5.4]]) P.palm(a, b, z, h); P.oak(6.9, 9.4, z, .75, C.leaf3); P.oak(20.0, 21.2, z, .6, 0xb08ad8); P.oak(15.3, 3.6, z, .95, C.leaf2); for (let i = 0; i < 5; i++) bush(2 + i * 2.1, 7.0, z, .36, C.leaf2, i % 2 ? C.bloom : C.yellow); P.flowers(10.2, 12.7, z, 4.4, .5, 26); lamp(10.4, 14.0, z); lamp(17.7, 14.0, z); lamp(24.6, 10.4, .15); lamp(24.6, 21.6, .15);
  });
}

/* ---------- 2. the garage: Jake plays the red bass ---------- */
function garage() {
  const x = 1.9, y = 13.2, w = 6.6, d = 6.8, f = y + d, h = 3.5, col = 0xffd9a0, t = .22;
  /* a real room, so the open door looks in */
  box(x, y, .15, w, t, h, tint(col, .98)); box(x, y, .15, t, d, h, 0xf1cf9f); box(x + w - t, y, .15, t, d, h, col, { w: .9 });
  const a = x + .75, b = x + w - .85, top = 2.95; box(x, f - t, .15, a - x, t, h, col, { w: .9 }); box(b, f - t, .15, x + w - b, t, h, col, { w: .9 }); box(x, f - t, top, w, t, h + .15 - top, col, { w: .9 });
  flat([[x + t, y + t, .17], [x + w - t, y + t, .17], [x + w - t, f, .17], [x + t, f, .17]], 0xd8cfd8, { w: .4, n: [0, 0, 1] });
  P.roof(x, y, x + w, f, h + .3, { gable: 'y', wallc: col, over: .35, step: .36 }); slab('y', f, a - .16, .15, .16, top - .1, .08, C.white, { w: .5 }); slab('y', f, b, .15, .16, top - .1, .08, C.white, { w: .5 }); slab('y', f, a - .16, top - .12, b - a + .32, .18, .1, C.white, { w: .5 });
  for (let i = 0; i < 3; i++) box(a, f - .5 - i * .06, top - .42 + i * .1, b - a, .08, .3, C.teal, { w: .45 }); /* the door, rolled up */
  { const p = wall('y', f); on(p, oval(x + w / 2, 4.35, .36, .36, 14), .02, C.white, { w: .6 }); on(p, oval(x + w / 2, 4.35, .24, .24, 12), .03, C.glass, { w: .4 }); }
  /* inside: shelves, drums under a cloth, a bike on the wall */
  for (let i = 0; i < 3; i++) { box(x + t, y + 2.6, .9 + i * .7, .5, 3.6, .06, C.wood, { w: .5 }); for (let k = 0; k < 4; k++) box(x + t + .06, y + 2.8 + k * .84, .96 + i * .7, .36, .6, rr(.25, .48), pick([C.accent, C.yellow, C.teal, C.orange, C.blue, 0xd9a766]), { w: .45 }); }
  speaker(x + 1.7, f - 2.0, .18, .9, .7, 1.2, 'y'); cyl(x + 3.6, f - 1.8, .18, .42, .5, 0xe94f64, { sides: 12, top: 0xfffaf0, w: .6 }); cyl(x + 4.3, f - 1.3, .18, .26, .75, 0xe94f64, { sides: 10, top: 0xfffaf0, w: .5 }); limb([x + 2.95, f - 1.2, .2], [x + 2.95, f - 1.2, 1.3], .02, .02, C.dark, { w: .4 }); turn(x + 2.95, f - 1.2, 1.3, [[.34, 0], [.04, .05]], 0xf2c64a, { sides: 14, w: .6 });
  /* driveway */
  paving(a - .1, f + .02, b - a + .2, 3.4, .172, 0xe9dfe6, 1.7); lawn(.6 + 1.2, f + .05, a - x - .25, 3.2, .17);
  flat(oval(5.35, 21.75, 1.75, 1.25, 26).map(([p, q]) => [p, q, .19]), 0x7a4bb0, { w: .7, n: [0, 0, 1] }); flat(oval(5.35, 21.75, 1.45, 1.0, 26).map(([p, q]) => [p, q, .195]), 0xf8c23a, { w: .4, n: [0, 0, 1] }); flat(oval(5.35, 21.75, 1.25, .84, 26).map(([p, q]) => [p, q, .2]), 0x9a6bd0, { w: .3, n: [0, 0, 1] });
  /* Jake, the red bass and the amp */
  player(5.4, 21.7, .2, 52, 0xe0202c, { ...LOOK, bass: 1, k: 1.32, extra: curls });
  { const X = 2.75, Y = 20.6; box(X, Y, .19, .95, .6, 1.0, 0x4a4365, { w: .8 }); const p = wall('y', Y + .6); flat(rect(p, X + .08, .27, .79, .64, .015), 0x8d84b0, { w: .5 }); on(p, oval(X + .475, .59, .27, .27, 14), .025, 0x5b5478, { w: .5 }); on(p, oval(X + .475, .59, .1, .1, 9), .035, C.dark, { w: 0 }); flat(rect(p, X + .08, .97, .79, .15, .015), 0xf4d27e, { w: .4 }); for (let i = 0; i < 5; i++) on(p, oval(X + .18 + i * .15, 1.045, .035, .035, 6), .03, i ? C.dark : C.red, { w: 0 }); limb([X + .25, Y + .3, 1.2], [X + .7, Y + .3, 1.2], .025, .025, C.dark, { w: .4 });
    const q = []; for (let i = 0; i <= 18; i++) q.push([X + .6 + i * .105, Y + .66 + i * .045 + Math.sin(i * .75) * .2, .215]); path(q, 1.7, C.dark); }
  path(disc(3.2, 22.6, .2, .3, 14), 1.6, C.orange, true); path(disc(3.2, 22.6, .23, .22, 12), 1.6, C.orange, true);
  /* neighbors who stopped to listen */
  person(7.7, 22.9, .16, 205, { shirt: C.yellow, longhair: 1, hair: 0x2b2028, skin: 0xb97a50, pants: C.blue }); at(8.5, 22.4, .16, 195, () => person(0, 0, 0, 0, { shirt: C.leaf3, hair: 0xd9a24a, skin: 0xf6c9a4, r: [.2, -.4, 1.5], l: [.2, .4, 1.5] }), .7); P.dog(6.9, 23.2, .16, 230, 0xffffff);
  bulbs([x - .1, f + .15, 3.35], [x + w + .1, f + .15, 3.35], .35, 12); P.bike(1.35, 22.4, .17, 92, C.blue);
  /* the house beside it, with a front step */
  const X = x + w, F = 18.3; box(X, 12.6, .15, 3.3, F - 12.6, 3.0, 0xcfe9ea, { w: .9 }); P.roof(X, 12.6, X + 3.3, F, 3.3, { over: .3, step: .36, wallc: 0xcfe9ea }); door('y', F, X + .5, .45, 1.05, 2.15, C.accent); box(X + .2, F, .15, 1.7, 1.1, .3, C.stone, { w: .7 }); box(X + .4, F + 1.1, .15, 1.3, .4, .15, C.stone, { w: .6 }); win('y', F, X + 2.05, 1.05, .85, 1.3, { flow: true }); win('x', X + 3.3, 14.2, 1.05, 1, 1.4, { shut: C.teal }); 
  paving(X + .45, F + 1.5, 1.2, 3.6, .175, 0xf0c39a, .6); lawn(X + 1.8, F + .1, 1.7, 4.9, .17); pot(X + 1.7, F + .4, .45, .22, 'bloom'); P.vine(X + 3.1, F + .35, .17, .38, 2.4, C.bloom); P.bed(X - .1, F + 1.8, .17, .5, 3.1, 1.4);
}

/* ---------- 3. the workshop, with its roof off ---------- */
function workshop() {
  const x0 = 13.1, y0 = 13.6, x1 = 20.3, y1 = 21.2, z = .3, h = 3.1, cut = 0xe2714c;
  box(x0, y0, .05, x1 - x0, y1 - y0, .25, 0xe9b47c, { w: .8 }); for (let v = .45; v < y1 - y0; v += .45) { line([x0, y0 + v, z + .008], [x1, y0 + v, z + .008], .3, 0xa66e3c); for (let k = 0; k < 3; k++) { const u = rr(.3, 6.8); line([x0 + u, y0 + v - .45, z + .008], [x0 + u, y0 + v, z + .008], .3, 0xa66e3c); } }
  /* back walls with a line of tiles, low front walls with a red cut */
  box(x0 - .2, y0 - .2, .15, x1 - x0 + .2, .25, h, 0xffedcf, { w: .9, l: 0xfff3da }); box(x0 - .2, y0 - .2, .15, .25, y1 - y0 + .2, h, 0xc9b6ea, { w: .9 });
  for (let i = 0; i < 17; i++) ball(x0 + i * .45, y0 - .08, h + .22, .24, .26, .14, i % 3 ? C.tile : C.tile2, { sides: 7, rows: 4, w: .55 }); for (let i = 1; i < 18; i++) ball(x0 - .08, y0 + i * .45, h + .22, .26, .24, .14, i % 3 ? C.tile : C.tile2, { sides: 7, rows: 4, w: .55 });
  const low = (x, y, w, d) => box(x, y, .15, w, d, .8, 0xffd9a8, { top: cut, w: .9 }); low(x0 - .2, y1 - .1, 4.0, .22); low(x0 + 5.3, y1 - .1, x1 - x0 - 5.3, .22); low(x1 - .1, y0 - .2, .22, y1 - y0 + .3);
  for (const u of [x0 + 3.8, x0 + 5.1]) box(u, y1 - .14, .15, .28, .3, 2.45, 0xffd9a8, { w: .7, top: cut }); box(x0 + 3.75, y1 - .16, 2.6, 1.7, .34, .28, C.violet, { w: .7 });
  const Y = y0 + .05, p = wall('y', Y), X = x0 + .05, q = wall('x', X);
  /* the desk and the big screen with the music on it */
  box(x0 + .5, Y + .1, 1.02, 3.9, 1.0, .08, C.wood, { w: .7 }); for (const a of [.55, 4.25]) for (const b of [.15, .95]) box(x0 + a, Y + b, z, .09, .09, .74, C.wood2, { w: .4 });
  { const u = x0 + 1.35, W = 2.15, w0 = 1.38, HH = 1.3, a = Y + .42, m = wall('y', a + .09); box(u + W / 2 - .3, a - .1, 1.1, .6, .36, .04, C.dark, { w: .4 }); box(u + W / 2 - .06, a, 1.1, .12, .08, .35, C.dark, { w: .4 }); box(u, a, w0, W, .09, HH, C.dark, { w: .9 }); flat(rect(m, u + .07, w0 + .07, W - .14, HH - .14, .01), 0xffffff, { w: .4, glow: 1 });
    flat(rect(m, u + .07, w0 + HH - .24, W - .14, .17, .015), C.accent, { w: 0, glow: 1 }); for (let i = 0; i < 3; i++) on(m, oval(u + .2 + i * .13, w0 + HH - .155, .035, .035, 6), .02, 0xffffff, { w: 0, glow: 1 });
    for (let k = 0; k < 2; k++) { const b = w0 + .2 + k * .47, g = .062; if (!k) flat(rect(m, u + .92, b - .06, .26, .37, .014), 0xffe27a, { w: 0, glow: 1 }); for (let i = 0; i < 5; i++) line(m(u + .16, b + i * g, .02), m(u + W - .16, b + i * g, .02), .4); for (const v of [.16, 1.1, W - .16]) line(m(u + v, b, .02), m(u + v, b + g * 4, .02), .6);
      for (let i = 0; i < 6; i++) { const s = u + .38 + i * .27, t = b + g * ((i * 3 + k * 2) % 5 * .8 + .2); on(m, oval(s, t, .055, .042, 8), .025, k === 0 && (i === 2) ? C.accent : D.INK, { w: 0, glow: 1 }); line(m(s + .05, t, .025), m(s + .05, t + .23, .025), .9); if (i % 2) line(m(s + .05, t + .23, .026), m(s - .22, b + g * (((i - 1) * 3 + k * 2) % 5 * .8 + .2) + .23, .026), 1.5); } } }
  speaker(x0 + .62, Y + .3, 1.1, .42, .42, .72, 'y'); speaker(x0 + 3.78, Y + .3, 1.1, .42, .42, .72, 'y'); box(x0 + 1.7, Y + .78, 1.1, 1.2, .24, .05, 0xffffff, { w: .5 }); for (let i = 1; i < 14; i++) line([x0 + 1.7 + i * .085, Y + .8, 1.155], [x0 + 1.7 + i * .085, Y + .92, 1.155], .7); cyl(x0 + 3.2, Y + .85, 1.1, .055, .12, C.accent, { sides: 7, w: .4 });
  /* desk lamp and its light */
  { const a = x0 + 1.12, b = Y + .62; cyl(a, b, 1.1, .12, .03, C.accent, { sides: 9, w: .4 }); limb([a, b, 1.12], [a - .12, b, 1.6], .022, .022, C.accent, { w: .4 }); limb([a - .12, b, 1.6], [a + .18, b + .14, 1.95], .022, .022, C.accent, { w: .4 }); taper([a + .06, b + .02, a + .42, b + .38], 1.76, [a + .16, b + .12, a + .3, b + .26], 1.98, C.accent, { w: .55 }); flat([[a + .06, b + .4, 1.76], [a + .42, b + .4, 1.76], [a + .62, b + .5, 1.12], [a - .12, b + .5, 1.12]], 0xffe9a0, { a: .45, w: 0, glow: 1 }); }
  jake(x0 + 2.35, Y + 1.95, .16, 270, { pose: 'sit', r: [.62, -.2, .98], l: [.62, .22, .98], lean: .08 }); stool(x0 + 2.35, Y + 1.98, z, .4);
  /* pictures and a window over the desk, a tool board and a bench on the right */
  win('y', Y, x0 + 5.1, 1.55, 1.2, 1.2, { arch: true }); sheet(p, x0 + .5, 2.15, .55, .75, .03);
  box(x0 + 4.75, Y + .1, .98, 2.2, .85, .08, 0xfff6e6, { w: .7 }); for (const a of [4.8, 6.82]) box(x0 + a, Y + .15, z, .09, .7, .7, C.wood2, { w: .45 }); box(x0 + 5.0, Y + .3, 1.06, .34, .3, .26, C.red, { w: .6 }); box(x0 + 5.05, Y + .42, 1.32, .24, .05, .06, C.dark, { w: .3 }); { /* a guitar neck being worked on */ box(x0 + 5.55, Y + .5, 1.07, 1.1, .1, .05, 0xd8a566, { w: .5 }); for (let i = 1; i < 9; i++) line([x0 + 5.55 + i * .11, Y + .5, 1.125], [x0 + 5.55 + i * .11, Y + .6, 1.125], .4); box(x0 + 6.62, Y + .46, 1.07, .2, .18, .05, 0x7a4a2c, { w: .45 }); } for (let i = 0; i < 3; i++) cyl(x0 + 5.7 + i * .22, Y + .28, 1.06, .06, .14, [C.yellow, C.teal, C.orange][i], { sides: 7, w: .4 });
  /* guitars on the wall */
  slab('x', X, Y + 1.5, 2.72, 4.2, .1, .06, C.wood, { w: .5 }); [[1.95, 0xf0a24a, 1, 0], [2.95, C.teal, 0, 0], [3.95, 0x8a4b2a, 1, 0], [4.95, C.yellow, 0, 0]].forEach(([u, c, hole, bass]) => { line(q(Y + u, 2.72, .1), q(Y + u, 2.55, .1), 1.4, C.dark); guitar(X + .1, Y + u, 1.42, 0, 0, c, { k: 1.28, hole, bass }); });
  /* cables: coils on hooks, one across the floor */
  [[5.85, C.accent], [6.3, C.dark], [6.75, C.orange]].forEach(([u, c]) => { for (const r of [.17, .22]) path(oval(Y + u, 1.85, r, r * 1.35, 16).map(([a, b]) => q(a, b, .07)), 1.5, c, true); line(q(Y + u, 2.12, .02), q(Y + u, 2.12, .14), 1.8, C.steel); });
  flat([[14.7, 17.0, .315], [18.5, 17.0, .315], [18.5, 19.6, .315], [14.7, 19.6, .315]], C.teal, { w: .6, n: [0, 0, 1] }); flat([[14.95, 17.25, .32], [18.25, 17.25, .32], [18.25, 19.35, .32], [14.95, 19.35, .32]], 0xf4d9a8, { w: .4, n: [0, 0, 1] }); flat([[15.2, 17.5, .325], [18.0, 17.5, .325], [18.0, 19.1, .325], [15.2, 19.1, .325]], 0x5fb3a6, { w: .3, n: [0, 0, 1] });
  box(X + .15, Y + 5.9, z, .6, 1.0, .85, 0x4a4365, { w: .8 }); { const s = wall('x', X + .75); flat(rect(s, Y + 5.98, z + .07, .84, .52, .012), 0x8d84b0, { w: .5 }); flat(rect(s, Y + 5.98, z + .66, .84, .12, .012), 0xf4d27e, { w: .4 }); } { const c = []; for (let i = 0; i <= 26; i++) c.push([X + .85 + i * .1, Y + 6.3 - i * .1 + Math.sin(i * .62) * .32, .34]); path(c, 1.7, C.accent); }
  { /* a red bass on its stand, close to the amp */ limb([14.8, 20.1, z], [14.6, 19.9, .95], .02, .02, C.dark); limb([14.8, 19.6, z], [14.6, 19.9, .95], .02, .02, C.dark); guitar(14.7, 19.9, .88, 12, 5, 0xe0202c, { k: 1.25, bass: 1 }); }
  /* a keyboard on its stand, floor lamp, plant, parts */
  at(18.9, 18.3, z, 180, () => { box(-.2, -.75, .78, .4, 1.5, .12, C.dark, { w: .7 }); flat([[-.02, -.7, .905], [.18, -.7, .905], [.18, .7, .905], [-.02, .7, .905]], 0xffffff, { w: .4 }); for (let i = 1; i < 16; i++) line([-.02, -.7 + i * .0875, .91], [.18, -.7 + i * .0875, .91], .7); for (const s of [-.55, .55]) { limb([-.16, s, 0], [.16, s, .78], .025, .025, C.steel, { w: .4 }); limb([.16, s, 0], [-.16, s, .78], .025, .025, C.steel, { w: .4 }); } });
  cyl(19.6, 15.6, z, .2, .04, C.dark, { sides: 10, w: .4 }); limb([19.6, 15.6, z], [19.6, 15.6, 2.1], .025, .025, C.dark, { w: .4 }); turn(19.6, 15.6, 2.0, [[.34, 0], [.2, .42]], 0xffe9a0, { sides: 11, w: .6 }); pot(19.6, 20.5, z, .26, 'tall', C.accent); box(13.5, 20.4, z, .8, .6, .45, 0xd9a766, { w: .6 }); for (let i = 0; i < 3; i++) limb([13.65 + i * .2, 20.7, .7], [13.62 + i * .24, 20.62, 1.3], .03, .03, [C.accent, C.teal, C.yellow][i], { w: .4 });
  /* outside */
  paving(x0 + 4.05, y1 + .14, 1.1, 2.0, .176, 0xf0c39a, .55); P.bed(x0 - .1, y1 + .3, .17, 3.8, .7, 1.7); P.bed(x0 + 5.4, y1 + .3, .17, 1.7, .7, 1.6); lamp(11.9, 23.0, .16); pot(x0 + 3.6, y1 + .5, .17, .24, 'agave', C.blue);
}

/* ---------- 4. a customer's front door ---------- */
function frontDoor() {
  const x = 10.2, y = 2.0, w = 6.6, d = 7.2, e = x + w, col = 0xff9f8a;
  lawn(e, 1.8, 23.4 - e, 9.6, .17); box(x, y, .15, w, d, 3.5, col, { w: .9 }); slab('x', e, y, .15, d, .4, .05, 0xd9705c, { w: .5 }); slab('y', y + d, x, .15, w, .4, .05, 0xd9705c, { w: .5 }); P.roof(x, y, e, y + d, 3.8, { over: .45, step: .36, wallc: col });
  win('y', y + d, x + 1.0, 1.1, 1.1, 1.5, { shut: C.blue, flow: true }); win('y', y + d, x + 4.1, 1.1, 1.1, 1.5, { shut: C.blue }); win('x', e, y + .7, 1.15, 1.1, 1.45, { shut: C.blue, flow: true });
  /* the porch */
  const a = y + 2.9, b = y + 6.7; box(e, a, .15, 2.0, b - a, .34, C.stone, { w: .7 }); paving(e + .02, a + .05, 1.94, b - a - .1, .492, 0xf0c39a, .5); door('x', e, a + 1.35, .5, 1.2, 2.3, C.blue); win('x', e, a + .3, 1.35, .65, 1.1, {});   /* a short tiled canopy, small enough to leave the door and the customer in plain view */
  { const c = a + .95, d = 2.1, o = .75, z = 3.12; for (const s of [c + .1, c + d - .2]) limb([e, s, 2.5], [e + .6, s, z - .02], .045, .045, C.wood2, { w: .5 }); flat([[e + o, c, z], [e + o, c + d, z], [e, c + d, z + .38], [e, c, z + .38]], C.tile, { w: .8 }); for (let i = 1; i < 6; i++) line([e + o, c + i * .35, z + .01], [e, c + i * .35, z + .39], .45, 0x8e3420); for (let i = 0; i < 6; i++) ball(e + o + .02, c + .17 + i * .35, z - .02, .11, .15, .1, C.tile2, { sides: 6, rows: 4, w: .4 }); }
  for (const s of [a + .05, b - .05]) { for (let k = 0; k <= 6; k++) line([e + .1 + k * .3, s, .5], [e + .1 + k * .3, s, 1.3], .9, C.white); line([e + .05, s, 1.3], [e + 1.95, s, 1.3], 1.8, C.white); }
  box(e + 2.0, a + 1.25, .15, .5, 1.4, .17, C.stone, { w: .6 }); pot(e + .45, a + .4, .49, .2, 'bloom', C.teal); pot(e + .4, b - .4, .49, .2, 'bloom', C.yellow);
  /* the path, the customer and Jake */
  paving(e + 2.5, a + 1.35, 25.0 - e - 2.5 - 1.6, 1.25, .185, 0xf0c39a, .55); const Y = a + 1.95;
  person(e + 1.15, Y - .1, .49, 0, { shirt: C.yellow, hair: 0x8c3f22, longhair: 1, skin: 0xf9d6b8, pants: 0x2b6a78, r: [.2, -.42, 1.86], l: [.16, .3, .95] }); P.dog(e + 1.4, Y + .85, .49, 10, 0xb9743c);
  jake(e + 4.15, Y, .19, 180, { pose: 'walk', phase: 1.15, r: [.1, -.34, .74], l: [.3, .36, 1.5], hold: () => { box(-.18, -.48, .32, .56, .26, .26, C.red, { w: .7 }); box(-.18, -.48, .58, .56, .26, .05, tint(C.red, .8), { w: .5 }); path([[0, -.35, .62], [.02, -.35, .75], [.2, -.35, .75], [.22, -.35, .62]], 1.6, C.dark); } });
  /* yard */
  for (let i = 0; i < 2; i++) { const s = i ? a + 3.0 : 2.0, L = i ? 4.6 : a - .9; for (let k = 0; k <= L / .32; k++) box(23.2, s + k * .32, .17, .06, .16, .72, C.white, { w: .4 }); for (const v of [.35, .62]) box(23.18, s, v, .04, L, .07, C.white, { w: .3 }); }
  box(23.7, a + .75, .16, .12, .12, 1.05, C.wood2, { w: .5 }); box(23.5, a + .6, 1.2, .52, .42, .34, C.accent, { w: .6 }); line([24.02, a + .8, 1.5], [24.02, a + .8, 1.78], 1.6, C.yellow);
  P.bed(e + .15, y + .3, .17, .6, 2.4, 1.6); P.bed(e + 2.7, a + 2.8, .17, 3.2, .55, 1.8); P.oak(21.4, 3.2, .17, .72, 0xb08ad8); P.palm(18.2, 2.9, .17, 6.2); bush(19.3, 10.6, .17, .5, C.leaf2, C.bloom); P.agave(20.6, 9.8, .17, 1.0); P.hedge(e + .2, 11.6, .17, 5.8, .55, .7);
}
function home() {
  reseed(331); into('home'); const { x, y, s } = HOME; slabGround(x, y, s, s, 0xe6d9c4);
  at(x, y, 0, 0, () => {
    lawn(1.8, 1.8, 8.2, 10.6, .17); lawn(10.2, 9.4, 6.4, 3.4, .17); P.oak(3.6, 9.6, .17, .95); P.oak(8.0, 4.0, .17, 1.05, C.leaf3); P.palm(5.4, 3.0, .17, 7.2); P.cypress(2.3, 2.6, .17, 4.6); P.cypress(12.2, 11.3, .17, 3.6); P.palm(9.2, 10.9, .17, 6.2); P.hedge(1.9, 12.2, .17, 6.4, .5, .7, C.bloom);
    garage(); workshop(); frontDoor();
    lamp(24.6, 12.8, .16); P.bench(22.6, 17.2, .16, 0, C.accent); P.oak(22.4, 14.0, .16, .5, C.leaf3); P.oak(22.3, 21.2, .16, .5); person(22.95, 17.6, .1, 0, { pose: 'sit', shirt: C.teal, hat: 'straw', skin: 0xb97a50 });
  });
}

/* ---------- the hills, seen only when the whole town is in view ---------- */
function hills() {
  reseed(359); into('far');
  const at2 = (u, v, z) => [v + u / 1.732, v - u / 1.732, z], up = { w: 0, n: [0, 0, 1] }, slabOf = (x0, x1, y0, y1, z, c) => flat([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], c, up);
  flat([at2(-420, -134, -.12), at2(420, -134, -.12), at2(420, 300, -.12), at2(-420, 300, -.12)], 0xbcd98a, up);
  /* the beach and the sea go on past the ends of the town */
  for (const [a, b] of [[-420, -100], [100, 420]]) { slabOf(a, b, 34, 42.4, -.05, C.sand); slabOf(a, b, 42, 60, -.03, 0x8fdbe6); slabOf(a, b, 44.4, 60, -.02, 0x55bdd8); }
  slabOf(-420, 420, 50, 420, -.008, C.sea); for (let i = 0; i < 380; i++) { const x = rr(-80, 170), y = rr(52, 200), w = rr(.8, 2.2); path([[x, y, 0], [x + w * .5, y - .2, 0], [x + w, y, 0]], .8, chance(.7) ? 0xc9f0f6 : 0x1b6f96); }
  /* orchards and fields between the last street and the hills */
  for (const s of [-1, 1]) for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const u = s * (30 + r * 11 + c * 2.2) + rr(-.8, .8), v = -112 + r * 7.5 + c * 1.3 * (r % 2 ? 1 : .4); if (Math.abs(u) > (v + 121) * 1.732 + 5) ball(...at2(u, v, 1.1), 1.25, 1.25, 1.15, pick([C.leaf, C.leaf2, C.leaf3]), { sides: 7, rows: 4, w: .5, rough: .14 }); }
  for (const [u, v] of [[-78, -84], [84, -80], [-52, -103], [54, -101]]) { const w = 12, d = 9; flat([at2(u - w, v, -.06), at2(u, v - d * .75, -.06), at2(u + w, v, -.06), at2(u, v + d * .75, -.06)], pick([0xe3cf7a, 0x9fc65f, 0xd9b876]), { w: .6, n: [0, 0, 1] }); for (let i = 1; i < 7; i++) { const k = i / 7; line(at2(u - w + w * k, v - d * .75 * k, -.05), at2(u + w * k, v + d * .75 - d * .75 * k, -.05), .7, 0x7f8f3a); } }
  const ridge = (v, hgt, step, col, amp, dots) => {
    const top = []; for (let u = -230; u <= 230; u += step) top.push([u, hgt + Math.sin(u * .031 + v) * amp + Math.sin(u * .083 + v * 2) * amp * .45 + rr(-.6, .6)]);
    for (let i = 1; i < top.length; i++) { const [a, h] = top[i - 1], [b, k] = top[i]; flat([at2(a, v, -1), at2(b, v, -1), at2(b, v, k), at2(a, v, h)], col, { w: 0, glow: 1, n: [.4, .5, .7] }); line(at2(a, v, h), at2(b, v, k), 1.6); if (i % 3 === 0) line(at2(a, v, h - .4), at2(a + rr(3, 7), v, h * rr(.35, .6)), .8, tint(col, .68)); }
    for (let i = 0; i < dots; i++) { const a = rr(-150, 150), j = Math.floor((a + 230) / step), h = top[j][1]; ball(...at2(a, v + .6, rr(1.5, h * .8)), 1.5, 1.5, 1.2, pick([C.leaf2, C.leaf, C.leaf4]), { sides: 7, rows: 4, w: .5, rough: .15 }); }
  };
  ridge(-132, 34, 7, 0xb7cbe6, 6, 0); ridge(-124, 21, 6, 0x9cc0b4, 4.5, 0); ridge(-116, 13, 5, 0x9fc978, 3, 70);
}
export const aboutSteps = [campus, home, hills, ...farSteps];
