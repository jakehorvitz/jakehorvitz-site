/* The town. Block A (left) is the home-service company with its roof off, block B (right) is a
   customer's house being painted and planted. Everything else is the neighborhood around them. */
import * as D from './draw.js';
import * as P from './props.js';
const { into, at, box, flat, line, path, limb, ball, cyl, turn, taper, wall, slab, rect, arch, disc, rnd, rr, pick, chance, tint, vary, reseed, pen, solid } = D;
const { C, person, bush, pot, win, door, lamp } = P;

export const TILE = { x: -24.4, y: 5.4, s: 19 };          /* block A, the part that lifts out */
const BX = 5.6, BY = -24;                                   /* corner of block B */

/* ---------- ground ---------- */
function ground(x, y, w, d, col, z = 0, o) { flat([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], col, { w: 0, n: [0, 0, 1], ...o }); }
export function slabGround(x, y, w, d, inner, s = 1.8) { /* a block: curb, sidewalk with joints, then its middle */
  box(x, y, -.3, w, d, .45, C.walk, { w: .8 });
  for (let u = 1.8; u < w - .2; u += 1.8) { line([x + u, y, .155], [x + u, y + s, .155], .35, 0xb9a88f); line([x + u, y + d - s, .155], [x + u, y + d, .155], .35, 0xb9a88f); }
  for (let v = 1.8; v < d - .2; v += 1.8) { line([x, y + v, .155], [x + s, y + v, .155], .35, 0xb9a88f); line([x + w - s, y + v, .155], [x + w, y + v, .155], .35, 0xb9a88f); }
  if (inner !== undefined) flat([[x + s, y + s, .165], [x + w - s, y + s, .165], [x + w - s, y + d - s, .165], [x + s, y + d - s, .165]], inner, { w: .5, n: [0, 0, 1] });
}
export const lawn = (x, y, w, d, z = .18) => { ground(x, y, w, d, C.grass, z, { w: .4 }); for (let i = 0; i < w - .5; i += 1.2) ground(x + i, y, Math.min(.6, w - i), d, 0x98c661, z + .012); P.tufts(x + w / 2, y + d / 2, z, Math.min(w, d) / 2 - .2, Math.round(w * d * .16)); };
export function paving(x, y, w, d, z, col = 0xe9c9a4, s = .9) { ground(x, y, w, d, col, z, { w: .5 }); for (let u = s; u < w; u += s) line([x + u, y, z + .01], [x + u, y + d, z + .01], .3, 0xa9835f); for (let v = s; v < d; v += s) line([x, y + v, z + .01], [x + w, y + v, z + .01], .3, 0xa9835f); }

/* ---------- block A: the company ---------- */
const desk = (x, y, w, d, col = C.wood) => { box(x, y, .97, w, d, .07, col, { w: .6 }); for (const a of [x + .05, x + w - .11]) for (const b of [y + .05, y + d - .11]) box(a, b, .25, .06, .06, .72, C.dark, { w: .4 }); };
function chair(x, y, deg, col) { at(x, y, .25, deg, () => { cyl(0, 0, 0, .24, .04, C.dark, { sides: 7, w: .5 }); limb([0, 0, 0], [0, 0, .42], .035, .035, C.dark); box(-.24, -.24, .42, .48, .48, .08, col, { w: .55 }); box(-.3, -.22, .55, .06, .44, .5, col, { w: .55 }); }); }
function screen(x, y, z, deg, w = .75, art = 0) { at(x, y, z, deg, () => { box(-.1, -.12, 0, .2, .24, .03, C.dark, { w: .4 }); box(-.03, -.03, 0, .05, .06, .22, C.dark, { w: 0 }); box(-.02, -w / 2, .16, .05, w, .48, C.dark, { w: .6 }); const p = (u, v, o = .035) => [o, u, v]; const q = (u, v, a, b, c, o) => flat([p(u, v, o), p(u + a, v, o), p(u + a, v + b, o), p(u, v + b, o)], c, { w: 0, glow: 1 });
  q(-w / 2 + .03, .19, w - .06, .42, 0xffffff, .034); if (!art) { q(-w / 2 + .03, .38, w - .06, .23, C.sky, .04); q(-w / 2 + .1, .38, w * .3, .1, C.tile, .046); q(-w / 2 + .1, .24, w * .3, .06, C.accent, .046); q(.02, .29, w * .3, .025, 0x8a86a0, .046); q(.02, .24, w * .24, .025, 0x8a86a0, .046); } else for (let i = 0; i < 4; i++) { q(-w / 2 + .08, .5 - i * .09, .05, .05, pick([C.accent, C.teal, C.yellow]), .046); q(-w / 2 + .17, .505 - i * .09, w * rr(.35, .65), .035, 0x8a86a0, .046); } }); }
const mug = (x, y, z, c) => cyl(x, y, z, .045, .1, c, { sides: 7, w: .4 });
const papers = (x, y, z, n = 3) => { for (let i = 0; i < n; i++) at(x + rr(-.1, .1), y + rr(-.1, .1), z + .006 * i, rr(-30, 30), () => { flat([[-.11, -.15, 0], [.11, -.15, 0], [.11, .15, 0], [-.11, .15, 0]], 0xffffff, { w: .35 }); for (let k = 0; k < 3; k++) line([-.07, -.08 + k * .07, .005], [.07, -.08 + k * .07, .005], .25); }); };
const paintCan = (x, y, z, c, s = 1) => { cyl(x, y, z, .12 * s, .24 * s, C.steel, { sides: 9, top: c, w: .5 }); flat([[x + .06, y + .125 * s, z + .05], [x - .08, y + .125 * s, z + .05], [x - .08, y + .125 * s, z + .17 * s], [x + .06, y + .125 * s, z + .17 * s]], c, { w: 0 }); };
const crate = (x, y, z, w, d, h, c = 0xd9a766) => { box(x, y, z, w, d, h, c, { w: .6 }); line([x + w * .5, y, z + h + .005], [x + w * .5, y + d, z + h + .005], .6, 0xa9763f); line([x + w * .5, y + d + .005, z + h], [x + w * .5, y + d + .005, z + h * .6], .6, 0xa9763f); };

function bass(x, y, z, deg, k = 1) { /* Jake's red bass on a stand, facing local +x */
  at(x, y, z, deg, () => {
    path([[-.12, -.2, 0], [0, 0, .42], [-.12, .2, 0]], 1.1, C.dark); path([[0, 0, .3], [.22, 0, 0]], 1.1, C.dark);
    const b = [[0, .02], [.13, 0], [.21, .07], [.22, .19], [.15, .3], [.15, .38], [.21, .46], [.22, .58], [.16, .62], [.09, .55], [.05, .5], [-.05, .5], [-.1, .56], [-.19, .7], [-.23, .64], [-.2, .5], [-.15, .4], [-.15, .3], [-.21, .2], [-.21, .08], [-.13, .01]];
    const o = .07, f = (r, a, c, w) => { const m = [0, .28]; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; flat([[a, m[0], m[1] + .14], [a, p[0], p[1] + .14], [a, q[0], q[1] + .14]], c, { w: 0, n: [.5, .5, .7] }); if (w) line([a, p[0], p[1] + .14], [a, q[0], q[1] + .14], w); } };
    f(b, 0, 0x8c1420, .8); f(b, o, 0xe0202c, .8);
    for (let i = 0; i < b.length; i++) { const p = b[i], q = b[(i + 1) % b.length]; flat([[0, p[0], p[1] + .14], [0, q[0], q[1] + .14], [o, q[0], q[1] + .14], [o, p[0], p[1] + .14]], 0xb0182a, { w: 0 }); }
    flat([[o + .01, -.08, .3], [o + .01, .09, .28], [o + .01, .12, .52], [o + .01, .02, .6], [o + .01, -.07, .5]], C.white, { w: .35 });
    box(o, -.05, .42, .03, .1, .06, C.dark, { w: 0 }); box(o, -.06, .28, .03, .12, .04, C.steel, { w: .3 });
    box(.035, -.03, .6, .05, .06, .88, 0xd8a566, { w: .55 }); for (let i = 0; i < 9; i++) line([.09, -.03, .72 + i * .08], [.09, .03, .72 + i * .08], .35);
    box(.03, -.05, 1.48, .05, .1, .2, 0xe0202c, { w: .55 }); for (let i = 0; i < 4; i++) box(.04, .05, 1.5 + i * .045, .02, .05, .02, C.steel, { w: 0 }); for (const y of [-.015, .015]) line([.1, y, .3], [.1, y, 1.5], .25, 0xffffff);
  }, k);
}
function sofa(x, y, w, col) { box(x, y, .25, .85, w, .38, col, { w: .7 }); box(x, y, .25, .22, w, .8, col, { w: .7 }); box(x, y - .18, .25, .85, .2, .58, col, { w: .7 }); box(x, y + w, .25, .85, .2, .58, col, { w: .7 }); for (let i = 0; i < 2; i++) box(x + .24, y + .04 + i * w / 2, .63, .58, w / 2 - .08, .12, tint(col, 1.12), { w: .55 }); box(x + .24, y + .1, .75, .14, .42, .36, C.yellow, { w: .5 }); }
function shelf(f, a, u, z, w, rows, fill) { for (let i = 0; i < rows; i++) { slab(f, a, u, z + i * .55, w, .05, .34, C.wood, { w: .5 }); fill(i, z + i * .55 + .05); } for (const s of [u, u + w - .05]) slab(f, a, s, z, .05, rows * .55 - .2, .34, C.wood2, { w: .45 }); }

function pegboard(a, u, z, w, h) { /* tools on the back wall */
  const p = wall('y', a), k = (pts, c, o = .05) => flat(pts.map(([x, y]) => p(u + x, z + y, o)), c, { w: .5 });
  slab('y', a, u, z, w, h, .03, 0xf6dcae, { w: .7 }); pen(.6, () => { for (let i = 1; i < w / .16; i++) for (let j = 1; j < h / .16; j++) line(p(u + i * .16, z + j * .16, .035), p(u + i * .16 + .02, z + j * .16, .035), .5, 0xc79f62); });
  const hammer = (x, y) => { k([[x, y], [x + .06, y], [x + .06, y + .42], [x, y + .42]], C.wood2); k([[x - .1, y + .42], [x + .16, y + .42], [x + .16, y + .53], [x - .1, y + .53]], C.dark); };
  const wrench = (x, y, c) => { k([[x, y], [x + .06, y], [x + .06, y + .4], [x, y + .4]], c); k([[x - .05, y + .38], [x + .11, y + .38], [x + .13, y + .54], [x + .06, y + .46], [x, y + .46], [x - .07, y + .54]], c); };
  const saw = (x, y) => { k([[x, y], [x + .75, y + .1], [x + .75, y + .16], [x, y + .28]], C.steel); k([[x - .22, y - .03], [x, y], [x, y + .28], [x - .22, y + .26]], C.orange); };
  const roller = (x, y, c) => { k([[x, y], [x + .05, y], [x + .05, y + .3], [x, y + .3]], C.dark); k([[x - .14, y + .34], [x + .2, y + .34], [x + .2, y + .48], [x - .14, y + .48]], c); };
  const brush = (x, y, c) => { k([[x, y], [x + .05, y], [x + .05, y + .22], [x, y + .22]], C.wood2); k([[x - .05, y + .22], [x + .1, y + .22], [x + .1, y + .4], [x - .05, y + .4]], c); };
  const driver = (x, y, c) => { k([[x, y + .2], [x + .07, y + .2], [x + .07, y + .4], [x, y + .4]], c); k([[x + .025, y], [x + .045, y], [x + .045, y + .2], [x + .025, y + .2]], C.steel); };
  const shears = (x, y) => { k([[x, y], [x + .06, y], [x + .12, y + .3], [x + .06, y + .3]], C.accent); k([[x + .16, y], [x + .22, y], [x + .14, y + .3], [x + .08, y + .3]], C.accent); k([[x + .05, y + .3], [x + .17, y + .3], [x + .19, y + .55], [x + .11, y + .4], [x + .03, y + .55]], C.steel); };
  hammer(.25, .75); hammer(.58, .72); wrench(.9, .78, C.red); wrench(1.14, .76, C.blue); wrench(1.38, .8, C.steel); saw(1.92, .92); saw(1.95, .52);
  roller(.3, .12, C.yellow); roller(.75, .12, C.teal); brush(1.1, .16, C.accent); brush(1.32, .16, C.orange); brush(1.54, .16, C.blue); driver(2.85, .9, C.red); driver(3.0, .9, C.yellow); driver(3.15, .9, C.leaf); shears(3.02, .22); wrench(3.4, .3, C.orange); hammer(3.5, .82);
}
function blockA() {
  reseed(11); into('A'); const { x: X, y: Y, s: S } = TILE;
  at(X, Y, 0, 0, () => {
    box(0, 0, -.9, S, S, .5, 0xb8694a, { w: .9 }); box(0, 0, -.4, S, S, .55, C.walk, { w: .9 });
    for (let i = 0; i < 60; i++) { const s = rnd() < .5, u = rr(.3, S - .3), z = rr(-.85, -.45); const p = s ? [u, S + .01, z] : [S + .01, u, z]; line(p, s ? [u + .16, S + .01, z] : [S + .01, u + .16, z], .5, 0x8a4630); }
    /* paths and yard */
    paving(13.5, 1, 4.4, 16.4, .16, 0xdcd2d6, 1.1); paving(4.2, 12.7, 1.8, 6.1, .17, 0xf0c39a, .6); lawn(.5, 12.9, 3.6, 5.6); lawn(6.1, 12.9, 7.2, 5.6);
    P.bed(1.2, 12.75, .17, 2.8, .7, 1.4); P.bed(6.2, 12.75, .17, 6.8, .7, 1.4);
    /* floor and rooms */
    const x0 = 1.4, y0 = 1.2, x1 = 13.4, y1 = 12.6; box(x0, y0, .1, x1 - x0, y1 - y0, .15, 0xf2cf9d, { w: .8 });
    const boards = (a, b, c, d, col, ink) => { ground(a, b, c, d, col, .262, { w: .4 }); for (let v = .45; v < d; v += .45) { line([a, b + v, .268], [a + c, b + v, .268], .3, ink); for (let k = 0; k < c / 2.2; k++) { const u = rr(.2, c - .2); line([a + u, b + v - .45, .268], [a + u, b + v, .268], .3, ink); } } };
    boards(1.6, 1.4, 6.3, 5, 0xeebc82, 0xa66e3c); boards(1.6, 6.6, 5.3, 5.8, 0xf3c991, 0xa66e3c); boards(7.1, 6.6, 6.1, 5.8, 0xe9b47c, 0xa66e3c);
    ground(8.1, 1.4, 5.1, 5, 0xd9dbe6, .262, { w: .4 }); for (let i = 1; i < 5; i++) { line([8.1 + i, 1.4, .27], [8.1 + i, 6.4, .27], .3, 0x9593aa); line([8.1, 1.4 + i, .27], [13.2, 1.4 + i, .27], .3, 0x9593aa); }
    /* back walls, full height */
    const H = 3.3, wc = 0xffedcf, wx = 0xbfe3e0;
    box(x0 - .2, y0 - .2, .15, x1 - x0 + .2, .25, H, wc, { w: .9, l: 0xfff3da }); box(x0 - .2, y0 - .2, .15, .25, y1 - y0 + .2, H, wx, { w: .9 });
    for (let i = 0; i < 27; i++) ball(x0 + i * .45, y0 - .08, H + .22, .24, .26, .14, i % 3 ? C.tile : C.tile2, { sides: 7, rows: 4, w: .55 }); for (let i = 1; i < 26; i++) ball(x0 - .08, y0 + i * .45, H + .22, .26, .24, .14, i % 3 ? C.tile : C.tile2, { sides: 7, rows: 4, w: .55 });
    slab('y', y0 + .05, x0 + .05, .25, x1 - x0 - .05, .16, .04, C.white, { w: .4 }); slab('x', x0 + .05, y0 + .05, .25, y1 - y0 - .05, .16, .04, C.white, { w: .4 });
    /* cut-down front walls and partitions, cut face in warm red so the section reads */
    const cut = 0xe2714c, low = (x, y, w, d, c = 0xffd9a8, h = .85) => box(x, y, .15, w, d, h + .1, c, { top: cut, w: .9 });
    low(x0 - .2, y1 - .1, 3.0, .22); low(x0 + 4.5, y1 - .1, x1 - x0 - 4.5, .22); low(x1 - .1, y0 - .2, .22, 1.9); low(x1 - .1, y0 + 5, .22, y1 - y0 - 5);
    low(7.95, y0, .14, 3.1, 0xfff0d4, .95); low(x0, 6.4, 3.4, .14, 0xfff0d4, .95); low(7.0, 6.4, 6.4, .14, 0xfff0d4, .95); low(6.95, 6.5, .14, 1.4, 0xfff0d4, .95); low(6.95, 10, .14, 2.6, 0xfff0d4, .95);
    for (const [x, y] of [[x0 + 2.8, y1 - .14], [x0 + 4.2, y1 - .14]]) box(x, y, .15, .3, .3, 2.5, 0xffd9a8, { w: .7, top: cut }); box(x0 + 2.75, y1 - .16, 2.65, 1.8, .34, .3, C.teal, { w: .7 }); /* door frame */
    for (const [y] of [[y0 + 1.7], [y0 + 4.8]]) box(x1 - .14, y, .15, .3, .3, 2.7, 0xffd9a8, { w: .7, top: cut }); for (let i = 0; i < 5; i++) box(x1 - .1, y0 + 2, 2.35 + i * .13, .2, 2.8, .12, i % 2 ? 0xd9dbe6 : 0xf3f4f8, { w: .45 }); /* rolled-up loading door */
    for (const u of [6.4, 8.4, 10.4]) { slab('y', y1 + .12, u, .3, 1.5, .5, .05, 0xffc58a, { w: .5 }); P.vine(u + .75, y1 + .5, .3, .3, .6, u === 8.4 ? C.yellow : C.bloom); }
    /* office: website on the screen, job board on the wall */
    win('y', y0 + .05, 1.9, 1.2, 1.1, 1.5, { arch: true }); win('x', x0 + .05, 2.3, 1.3, 1.1, 1.4, { arch: true }); win('x', x0 + .05, 4.3, 1.3, 1.1, 1.4, { arch: true });
    { const p = wall('y', y0 + .05); slab('y', y0 + .05, 3.4, 1.25, 3.2, 1.55, .05, C.white, { w: .8 }); for (let i = 0; i < 7; i++) line(p(3.5 + i * .5, 1.35, .06), p(3.5 + i * .5, 2.5, .06), .35); for (let i = 0; i < 4; i++) line(p(3.5, 1.35 + i * .38, .06), p(6.5, 1.35 + i * .38, .06), .35); slab('y', y0 + .05, 3.5, 2.56, 1.5, .14, .06, C.accent, { w: 0 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if (chance(.72)) flat(rect(p, 3.56 + i * .5, 1.42 + j * .38, .36, .24, .07), pick([0xffe27a, 0xffb0cb, 0xa9e0c4, 0xa9d4f7, 0xffc58a]), { w: .4 }); }
    desk(3.4, 2.3, 2.6, .95, 0xfff6e6); screen(4.2, 2.5, 1.04, 90, .85, 0); screen(5.15, 2.5, 1.04, 90, .75, 1); box(4.0, 2.86, 1.04, .5, .17, .025, C.dark, { w: .3 }); mug(5.7, 3, 1.04, C.accent); papers(5.45, 2.95, 1.045);
    chair(4.35, 3.75, 270, C.teal); person(4.35, 3.72, .25, 270, { pose: 'sit', shirt: C.yellow, hair: 0x2b2028, skin: 0xb97a50, pants: 0x35477d, bun: 1, r: [.52, -.12, .86], l: [.52, .12, .86], lean: .06 });
    person(5.75, 4.15, .25, 235, { shirt: C.blue, skin: 0xf6c9a4, hair: 0x8c5a2f, r: [.42, -.05, 1.1], l: [.2, .2, 1.05], pants: 0x4d4a68 }); /* pointing at the plan for the day */
    ground(2.9, 3.1, 3.4, 2.3, 0xe05a7b, .275, { w: .6 }); ground(3.1, 3.3, 3.0, 1.9, 0xffc7a3, .28, { w: .4 }); ground(3.35, 3.55, 2.5, 1.4, 0xe05a7b, .285, { w: .4 });
    pot(2.05, 1.85, .25, .28, 'tall', C.teal); box(2, 5.2, .25, .5, 1.1, 1.1, C.steel, { w: .7 }); for (let i = 1; i < 4; i++) line([2.51, 5.25, .25 + i * .28], [2.51, 6.25, .25 + i * .28], .5); pot(2.25, 5.5, 1.35, .13, 'bush', C.yellow); papers(2.25, 6, 1.36, 2);
    /* workshop */
    pegboard(y0 + .05, 8.5, 1.45, 3.75, 1.5); box(8.4, 1.35, 1.02, 3.9, .85, .1, C.wood, { w: .7 }); for (const x of [8.45, 12.15]) box(x, 1.4, .25, .1, .75, .78, C.wood2, { w: .5 }); box(8.6, 1.4, .55, 3.5, .7, .05, C.wood2, { w: .45 });
    [C.accent, C.yellow, C.teal, C.orange, C.blue, C.leaf].forEach((c, i) => paintCan(8.9 + i * .34, 1.75, .6, c)); crate(11.1, 1.5, .6, .7, .5, .34); paintCan(11.9, 1.7, 1.12, C.accent); paintCan(11.6, 1.65, 1.12, C.teal); box(9.3, 1.6, 1.12, .9, .16, .1, 0xe9c48c, { w: .5 }); box(8.6, 1.55, 1.12, .4, .3, .26, C.red, { w: .6 }); line([8.7, 1.7, 1.42], [8.9, 1.7, 1.42], 1.2);
    person(9.9, 2.75, .25, 270, { apron: C.teal, shirt: 0xffffff, skin: 0x8a5636, hair: 0x2b2028, r: [.55, -.1, .95], l: [.5, .22, .93], lean: .1, pants: 0x35477d });
    P.ladder([12.75, 1.45, .25], [12.95, 1.35, 3.0], [.45, 0, 0], 9); for (let i = 0; i < 4; i++) limb([8.35 + i * .1, 5.9 + (i % 2) * .1, .25], [8.3 + i * .12, 6.25, 2.0 + i * .12], .025, .02, C.wood2); taper([8.2, 5.7, 8.5, 5.95], .25, [8.25, 5.75, 8.45, 5.9], .55, C.steel, { w: .5 });
    /* green mower, stacked bags, crates */
    box(9.4, 4.7, .38, .95, .6, .3, C.leaf, { w: .7 }); box(9.6, 4.8, .68, .4, .4, .2, C.dark, { w: .5 }); for (const [a, b] of [[9.55, 4.62], [10.2, 4.62], [9.55, 5.28], [10.2, 5.28]]) D.wheel(a, b, .39, .14, .08, C.dark, C.yellow); limb([9.4, 4.8, .6], [8.8, 4.8, 1.15], .02, .02, C.dark); limb([9.4, 5.2, .6], [8.8, 5.2, 1.15], .02, .02, C.dark); limb([8.8, 4.8, 1.15], [8.8, 5.2, 1.15], .025, .025, C.red);
    for (let i = 0; i < 3; i++) ball(11.6, 5.7, .4 + i * .2, .42, .3, .13, i % 2 ? 0xe9d3a4 : 0xcfe0a6, { sides: 9, w: .6 }); crate(12.3, 5.5, .25, .7, .6, .5); crate(12.4, 5.55, .75, .5, .45, .4, C.yellow);
    person(12.1, 3.9, .25, 0, { pose: 'walk', phase: 1.1, shirt: C.orange, hat: 'cap', hatc: C.teal, r: [.42, -.2, 1.12], l: [.42, .2, 1.12], skin: 0xe0a578, hold: () => crate(.3, -.28, 1.05, .5, .56, .36) });
    /* front office: phone, sofa, the bass */
    box(3.6, 8.3, .25, .7, 2.7, .95, C.teal, { w: .8, r: tint(C.teal, 1.1) }); box(3.5, 8.2, 1.2, .95, 2.9, .07, C.white, { w: .7 }); for (let i = 0; i < 7; i++) line([4.31, 8.4 + i * .4, .3], [4.31, 8.4 + i * .4, 1.15], .4); screen(3.85, 9.0, 1.27, 180, .6, 1); box(3.75, 10.1, 1.27, .24, .2, .07, C.red, { w: .5 }); pot(4.15, 10.75, 1.27, .11, 'bloom', C.accent); papers(4.1, 9.75, 1.28, 2); mug(4.2, 8.45, 1.27, C.yellow);
    chair(3.0, 9.6, 0, C.accent); person(3.0, 9.6, .25, 0, { pose: 'sit', shirt: 0xe94f64, hair: 0x5a3825, longhair: 1, skin: 0xf6c9a4, headset: 1, pants: 0x35477d, r: [.55, -.18, .98], l: [.16, .19, 1.32], hold: null });
    { const p = wall('x', x0 + .05); win('x', x0 + .05, 7.1, 1.3, 1.3, 1.4, { arch: true }); slab('x', x0 + .05, 9.0, 1.5, 1.4, 1.0, .05, C.wood, { w: .7 }); flat(rect(p, 9.1, 1.6, 1.2, .8, .06), 0x9ed8f0, { w: .4 }); flat([p(9.1, 1.6, .07), p(10.3, 1.6, .07), p(10.3, 1.85, .07), p(9.1, 1.8, .07)], C.sea, { w: .3 }); flat([p(9.3, 1.82, .075), p(9.75, 2.2, .075), p(10.2, 1.84, .075)], C.violet, { w: .3 }); ball(1.55, 10.05, 2.22, .02, .08, .08, C.yellow, { sides: 6, rows: 4, w: .3 }); }
    sofa(1.65, 7.4, 1.5, C.violet); bass(1.95, 11.45, .25, 22, 1.18); box(1.6, 10.3, .25, .45, .62, .62, C.dark, { w: .7 }); flat(rect(wall('x', 2.05), 10.36, .32, .5, .42, .01), 0x6b6480, { w: .5 }); /* amp */
    ground(2.3, 7.3, 1.1, 1.6, 0xf8c23a, .275, { w: .5 }); pot(6.35, 7.1, .25, .3, 'tall', C.accent); pot(6.3, 11.9, .25, .24, 'agave', C.blue);
    person(5.6, 10.1, .25, 180, { shirt: C.teal, hair: 0xb8b2bd, skin: 0xf9d6b8, pants: 0xcbb58c, r: [.4, -.12, 1.1] }); P.dog(6.0, 10.8, .25, 200, 0xb9743c);
    /* estimate table: plan and paint chips */
    box(9.0, 8.3, 1.0, 2.5, 1.35, .08, 0xfff6e6, { w: .8 }); for (const a of [9.15, 11.25]) for (const b of [8.45, 9.45]) limb([a, b, .25], [a, b, 1], .04, .05, C.wood2); ground(9.3, 8.5, 1.3, .9, 0x9fd0f2, 1.09, { w: .5 }); for (const [a, b, c, d] of [[9.45, 8.62, .5, .4], [9.95, 8.62, .5, .65], [9.45, 9.02, .5, .25]]) path([[a, b, 1.095], [a + c, b, 1.095], [a + c, b + d, 1.095], [a, b + d, 1.095]], .6, 0xffffff, true); [C.accent, C.orange, C.yellow, C.teal, C.blue, C.violet].forEach((c, i) => ground(10.78 + (i % 2) * .27, 8.5 + Math.floor(i / 2) * .27, .22, .22, c, 1.092, { w: .35 })); mug(11.3, 9.4, 1.08, C.teal);
    chair(9.7, 10.35, 270, C.orange); person(9.7, 10.35, .25, 270, { pose: 'sit', shirt: C.violet, hair: 0xd9a24a, skin: 0xf9d6b8, r: [.55, -.15, .9], l: [.5, .2, .9] }); chair(11.0, 7.6, 90, C.orange); person(11.0, 7.6, .25, 90, { pose: 'sit', shirt: 0x6cb04a, hair: 0x2b2028, skin: 0x6c4229, r: [.5, -.12, .9], l: [.35, .2, 1.0] }); person(8.45, 8.9, .25, 0, { shirt: 0xffffff, vest: C.orange, hat: 'hard', skin: 0xe0a578, r: [.55, -.15, 1.05], l: [.3, .2, 1.05] });
    box(12.55, 10.4, .25, .7, 1.7, .9, 0xfff0d4, { w: .7 }); box(12.6, 10.6, 1.15, .35, .4, .45, C.dark, { w: .6 }); mug(12.95, 11.2, 1.15, C.accent); mug(12.8, 11.45, 1.15, C.blue); pot(12.85, 11.85, 1.15, .11, 'bush', C.accent); pot(12.75, 7.1, .25, .3, 'tall', C.yellow); ground(8.7, 7.9, 3.3, 2.7, 0x8fcdb8, .275, { w: .5 }); ground(8.9, 8.1, 2.9, 2.3, 0xb7e2d0, .28, { w: .35 });
    /* yard: truck being loaded */
    at(15.7, 6.9, .17, 90, () => P.pickup(C.teal, () => { crate(-2.4, -.7, .86, .6, .6, .45); crate(-2.35, .1, .86, .5, .6, .4, C.yellow); bush(-1.3, -.45, .84, .4, C.leaf, C.bloom); bush(-1.35, .4, .84, .36, C.leaf3); paintCan(-.75, -.6, .84, C.accent, 1.3); paintCan(-.75, .3, .84, C.yellow, 1.3); paintCan(-.75, -.1, .84, C.blue, 1.3); P.ladder([-2.5, .78, 1.55], [1, .78, 1.9], [0, .34, 0], 10); }));
    person(14.55, 5.3, .17, 0, { shirt: C.yellow, skin: 0x8a5636, hat: 'cap', hatc: C.accent, r: [.5, -.16, 1.25], l: [.5, .16, 1.25], hold: () => crate(.4, -.24, 1.2, .42, .48, .34) }); person(15.6, 4.9, .95, 180, { shirt: 0x4aa3df, hat: 'straw', skin: 0xe0a578, r: [.38, -.2, .85], l: [.38, .2, .85], lean: .16 });
    crate(14, 2.2, .17, .7, .7, .55); crate(14.1, 2.95, .17, .6, .6, .5, C.yellow); crate(14.1, 2.3, .72, .5, .5, .4, C.yellow); bush(14.3, 1.5, .17, .35, C.leaf2); P.bike(17.2, 2.4, .17, 90, C.accent);
    person(16.9, 11.2, .17, 200, { shirt: C.accent, skin: 0xf6c9a4, hair: 0x8c5a2f, l: [.36, .1, 1.1], r: [.34, -.05, 1.08], hold: () => { box(.34, -.14, 1.02, .04, .28, .36, C.wood, { w: .5 }); flat([[.33, -.11, 1.05], [.33, .11, 1.05], [.33, .11, 1.32], [.33, -.11, 1.32]], 0xffffff, { w: .3, n: [.4, .4, .8] }); } });
    /* street edge planting, small on purpose so the tile lifts cleanly */
    for (let i = 0; i < 6; i++) bush(18.45, 1 + i * 1.5, .16, .36, i % 2 ? C.leaf : C.leaf2, i % 2 ? undefined : pick([C.bloom, C.yellow])); for (let i = 0; i < 3; i++) P.agave(18.45, 14.6 + i * 1.3, .16, 1.1);
    P.oak(2.3, 16.4, .17, .62); P.oak(11.6, 16.2, .17, .58, C.leaf3); P.palm(7.6, 17.2, .17, 3.6, { r: 1.5 }); P.hedge(.6, 18.2, .17, 3.4, .5, .55); P.hedge(6.3, 18.2, .17, 6.6, .5, .55); lamp(6.3, 14.2, .17); P.bench(9.6, 14.3, .18, 90, C.accent); person(9.6, 14.3, .1, 90, { pose: 'sit', shirt: C.orange, r: [.36, -.06, .92], l: [.36, .06, .92] }); P.cypress(.75, 1.1, .15, 4.2); P.cypress(.7, 10.4, .15, 3.6); person(5.1, 16.4, .17, 270, { pose: 'walk', phase: 2, shirt: C.navy, longhair: 1, pants: C.accent });
    box(3.1, 14.6, .17, .1, 1.7, 1.15, C.white, { w: .7, r: C.white }); flat(rect(wall('x', 3.2), 14.75, .45, 1.4, .75, .01), C.accent, { w: .5 }); { const p = wall('x', 3.2); flat([p(15.05, .55, .02), p(15.85, .55, .02), p(15.85, .82, .02), p(15.45, 1.1, .02), p(15.05, .82, .02)], C.white, { w: .3 }); }
  });
}

/* ---------- block B: the customer's house ---------- */
function blockB() {
  reseed(23); into('B'); const S = 18.4;
  slabGround(BX - .2, BY, 25, 24 - 5.4, undefined);
  at(BX, BY, 0, 0, () => {
    lawn(1.2, 1, 3.2, 16.4, .17); lawn(7.3, 1, 1.9, 16.4, .17); lawn(10.7, 1, 12.5, 16.4, .17); paving(4.4, 11.6, 2.9, 6.8, .2, 0xe8d8cf, 1.1); paving(9.2, 11.6, 1.5, 6.4, .2, 0xf0c39a, .55);
    /* two-story part, half in the new coral paint */
    const old = 0xdfe6e2, neu = 0xff9a76, h = 6.1; box(2.6, 3.4, .16, 5.6, 8, h, old, { w: .9, r: neu });
    const f = wall('y', 11.4); const edge = [[2.6, .2]], top = h + .14; edge.length = 0;
    flat([f(4.9, .2, .012), f(8.2, .2, .012), f(8.2, top, .012), f(5.0, top, .012), f(5.1, 5.2, .012), f(5.35, 4.6, .012), f(5.2, 3.7, .012), f(5.5, 3.1, .012), f(5.2, 1.6, .012)].reverse(), neu, { w: 0, n: [0, 1, 0] });
    flat([f(4.3, 4.9, .013), f(5.4, 4.8, .013), f(5.35, 5.25, .013), f(4.4, 5.35, .013)], neu, { w: 0, n: [0, 1, 0] }); flat([f(4.2, 3.3, .013), f(5.4, 3.25, .013), f(5.4, 3.65, .013), f(4.25, 3.7, .013)], neu, { w: 0, n: [0, 1, 0] });
    box(4.55, 11.3, .18, 2.6, .16, 2.5, C.teal, { w: .7 }); for (let i = 1; i < 5; i++) line([4.55, 11.47, .18 + i * .5], [7.15, 11.47, .18 + i * .5], .5); for (let i = 0; i < 4; i++) flat(rect(wall('y', 11.46), 4.7 + i * .62, 2.2, .45, .3, .01), C.glass, { w: .4 });
    win('y', 11.4, 3.05, 3.9, .95, 1.5, { shut: undefined }); win('y', 11.4, 6.1, 3.9, 1.2, 1.5, { shut: C.teal, flow: true }); win('x', 8.2, 9.2, 4.0, 1, 1.45, { shut: C.teal }); win('x', 8.2, 5.2, 4.0, 1, 1.45, { shut: C.teal });
    P.roof(2.6, 3.4, 8.2, 11.4, h + .3, { over: .55, step: .33 }); box(3.6, 4.6, h, .9, .9, 2.4, neu, { w: .7 }); P.roof(3.6, 4.6, 4.5, 5.5, h + 2.5, { over: .15, plain: 1, step: .3 });
    /* low wing with an arched porch */
    box(8.2, 3.4, .16, 6.4, 5.4, 3.2, neu, { w: .9 }); P.roof(8.2, 3.4, 14.6, 8.8, 3.55, { over: .1, gable: 'x', wallc: neu, step: .33 });
    win('x', 14.6, 4.4, 1.2, 1, 1.5, { shut: C.teal, arch: true }); win('x', 14.6, 6.8, 1.2, 1, 1.5, { shut: C.teal, arch: true }); win('y', 8.8, 11.9, 1.1, 1.7, 1.4, { arch: false }); door('y', 8.8, 9.45, .3, 1.1, 2.3, C.accent);
    box(8.2, 8.8, .16, 6.4, 2.2, .16, 0xf0c39a, { w: .7 }); for (const x of [8.3, 10.3, 12.3, 14.2]) { box(x, 10.6, .32, .34, .34, 2.4, C.white, { w: .7 }); } box(8.2, 10.55, 2.72, 6.4, .42, .34, C.white, { w: .8 });
    { const z = 3.1; flat([[8.1, 11.25, z], [14.75, 11.25, z], [14.75, 8.8, 3.6], [8.1, 8.8, 3.6]], C.tile, { w: .8 }); for (let i = 1; i < 20; i++) line([8.1 + i * .33, 11.25, z + .01], [8.1 + i * .33, 8.8, 3.61], .45, 0x8e3420); for (let i = 0; i < 20; i++) ball(8.27 + i * .33, 11.27, z - .02, .15, .12, .1, C.tile2, { sides: 6, rows: 4, w: .4 }); }
    P.vine(14.7, 11.0, .2, .55, 3.3); P.vine(8.35, 11.7, .2, .4, 2.7); pot(11.0, 10.6, .32, .26, 'bloom'); pot(9.0, 10.3, .32, .22, 'agave', C.blue);
    person(10.0, 10.0, .32, 70, { shirt: C.yellow, hair: 0xb8b2bd, skin: 0xf9d6b8, longhair: 1, pants: C.blue, r: [.3, -.25, 1.55] }); P.dog(10.75, 10.0, .32, 60, 0xffffff);
    /* scaffold with painters */
    const px = 2.5; for (const x of [px, px + 2.1]) for (const y of [11.75, 12.65]) limb([x, y, .17], [x, y, 5.1], .035, .035, 0x6c7488, { sides: 5, w: .6 }); for (const z of [2.2, 3.55]) { box(px - .1, 11.72, z, 2.3, .98, .08, C.wood, { w: .6 }); limb([px, 12.65, z + .95], [px + 2.1, 12.65, z + .95], .028, .028, 0x6c7488, { sides: 5 }); } line([px, 12.65, .2], [px + 2.1, 12.65, 2.2], 1.2, 0x6c7488); line([px + 2.1, 12.65, 2.3], [px, 12.65, 3.5], 1.2, 0x6c7488); line([px + 2.1, 11.75, .2], [px + 2.1, 12.65, 2.2], 1.2, 0x6c7488);
    const W = { shirt: 0xffffff, pants: 0xffffff, hat: 'cap' }; person(4.25, 12.25, 3.63, 270, { ...W, hatc: C.accent, skin: 0xe0a578, r: [.4, -.12, 1.75], l: [.35, .22, 1.2], hold: () => { limb([.4, -.12, 1.7], [.58, -.1, 2.0], .02, .02, C.dark); limb([.6, -.28, 2.02], [.6, .1, 2.02], .07, .07, neu, { caps: true, sides: 8 }); } }); person(3.2, 12.2, 2.28, 290, { ...W, hatc: C.teal, skin: 0x8a5636, r: [.45, -.05, 1.35] }); paintCan(3.6, 12.3, 3.63, neu, 1.2); paintCan(2.8, 12.4, 3.63, neu, 1.2); paintCan(4.3, 12.3, 2.28, neu, 1.2);
    P.ladder([8.1, 13.0, .2], [8.0, 11.5, 5.3], [.5, 0, 0], 14); person(8.3, 12.55, 1.9, 270, { ...W, hatc: C.yellow, skin: 0xf6c9a4, r: [.5, -.1, 1.6], l: [.35, .22, 1.1] });
    ground(1.6, 12.9, 2.7, 1.7, 0xf6f1e4, .19, { w: .6 }); paintCan(2, 13.6, .19, neu, 1.5); paintCan(2.6, 13.3, .19, neu, 1.5); paintCan(2.5, 14.0, .19, C.teal, 1.5); person(3.6, 14.4, .19, 200, { ...W, pose: 'kneel', hatc: C.blue, r: [.45, -.1, .5] });
    /* garden crew */
    P.bed(11.2, 11.7, .18, 5.6, 1.0, 1.6); P.bed(15.4, 3.6, .18, 1.1, 6.4, 1.4); person(12.6, 14.3, .18, 200, { hat: 'straw', shirt: C.leaf, skin: 0xb97a50, pose: 'kneel', r: [.5, -.1, .3], l: [.45, .15, .35] }); ground(11.4, 13.5, 1.1, .9, C.soil, .195, { w: .5 }); pot(11.4, 14.8, .18, .2, 'bloom'); pot(11.9, 15.1, .18, .2, 'bloom'); pot(12.4, 15.3, .18, .2, 'bloom'); P.oak(16.6, 13.8, .18, .5, C.leaf3); turn(16.6, 13.8, .17, [[.75, 0], [.5, .16]], C.soil, { sides: 11, w: .5 });
    person(15.6, 14.5, .18, 300, { shirt: C.orange, hat: 'straw', skin: 0xe0a578, r: [.45, -.15, .95], l: [.4, .15, 1.25], hold: () => { limb([.55, -.2, .1], [.4, .2, 1.5], .022, .022, C.wood2); flat([[.5, -.32, .05], [.66, -.1, .05], [.66, -.12, .4], [.52, -.3, .4]], C.steel, { w: .5 }); } });
    at(13.6, 16.3, .18, 20, () => { D.wheel(.75, -.05, .2, .2, .1, C.dark, C.steel); taper([-.25, -.25, .45, .25], .32, [-.45, -.38, .75, .38], .68, C.accent, { w: .7 }); ball(.1, 0, .7, .45, .28, .2, C.soil, { rough: .1, sides: 8, w: .5 }); P.flowers(-.2, -.2, .82, .6, .4, 7); for (const s of [-.3, .3]) limb([.4, s * .6, .4], [-1.2, s, .7], .025, .025, C.wood2); person(-1.35, 0, 0, 0, { pose: 'walk', phase: 2.3, shirt: 0x4aa3df, hat: 'cap', hatc: C.orange, r: [.25, -.3, .72], l: [.25, .3, .72] }); });
    P.hedge(17.6, 11.6, .18, .7, 6, .75); P.palm(1.6, 1.6, .18, 7.5); P.palm(20.4, 6.0, .18, 6.2); P.oak(19.6, 13.9, .18, .95); bush(1.7, 8, .18, .6, C.leaf2, C.bloom); bush(1.6, 9.6, .18, .5, C.leaf3); bush(1.7, 16.3, .18, .45, C.leaf, C.yellow); P.agave(8.2, 16.8, .18, 1.3); P.agave(3.4, 16.9, .18, 1.2); bush(7.9, 14.8, .18, .4, C.leaf2, C.yellow);
    box(8.0, 17.6, .18, .12, .12, 1.1, C.white, { w: .5 }); box(7.85, 17.4, 1.28, .42, .56, .32, C.teal, { w: .6 }); P.bench(17, 9.8, .18, 0, C.teal); lamp(11.3, 17.9, .16);
    /* pool behind */
    box(17.6, 1.4, .1, 5.6, 3.0, .12, C.white, { w: .7 }); ground(17.9, 1.7, 5, 2.4, 0x5cc4e2, .23, { w: .6 }); for (let i = 0; i < 9; i++) { const x = rr(18.1, 22), y = rr(1.9, 3.9); path([[x, y, .24], [x + .25, y + .06, .24], [x + .5, y, .24]], .5, 0xffffff); } P.parasol(23, 5.2, .18, C.orange, 1.1);
  });
}

/* ---------- streets and the rest of the neighborhood ---------- */
const PITCH = 36, HALF = 5.4;
function streets() {
  into('road'); reseed(5); const E = 34;
  flat([[-118, -118, -.02], [118, -118, -.02], [118, E, -.02], [-118, E, -.02]], C.road, { w: 0, n: [0, 0, 1] });
  for (let i = -3; i <= 3; i++) {
    const c = i * PITCH; into('road' + i);
    for (const ax of [0, 1]) for (let j = -3; j <= (ax ? 0 : 3); j++) { /* ax 0: street along x at y=c; ax 1: along y at x=c */
      if (!ax && i > 0) continue; const m = j * PITCH, P2 = (u, v, z) => ax ? [c + v, u, z] : [u, c + v, z];
      const q = (u, v, a, b, col, z = 0) => flat([P2(u, v, z), P2(u + a, v, z), P2(u + a, v + b, z), P2(u, v + b, z)], col, { w: 0, n: [0, 0, 1] });
      const end = ax && j === 0 ? 30 : 36; for (let u = 7.2; u < end - 7.4; u += 2.4) q(m + u, -.08, 1.3, .16, 0xffd45c);
      for (const s of [-1, 1]) { q(m + 6.5, s > 0 ? 3.42 : -5.2, end - 13, 1.78, 0xa9d8c0); line(P2(m + 6.5, s * 3.42, 0), P2(m + end - 6.5, s * 3.35, 0), .5, 0xffffff); }
      for (const e of ax && j === 0 ? [4.3] : [4.3, 36 - 6.1]) for (let k = 0; k < 8; k++) q(m + e, -3.4 + k * .88, 1.8, .5, 0xfffaf0, .004);
      if (chance(.8)) { const a = rr(9, 25), d = []; for (let k = 0; k < 10; k++) d.push(P2(m + a + Math.cos(k * .628) * .4, 1.6 + Math.sin(k * .628) * .4, .006)); flat(d, 0x9d98aa, { w: .5, n: [0, 0, 1] }); }
      for (let k = 0; k < 3; k++) { const a = rr(8, 27), b = rr(-3, 3); path([P2(m + a, b, .004), P2(m + a + .8, b + .12, .004), P2(m + a + 1.6, b - .05, .004)], .35, 0x8f8a9e); }
    }
  }
}
const GEN = {
  homes(w, d) { const n = 2, a = w / n, b = d / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) at(i * a, j * b, .17, 0, () => { lawn(.3, .3, a - .6, b - .6, .01); const hw = rr(5, 7), hd = rr(4.6, 6.2), x = rr(1, a - hw - 1.4), y = rr(1, b - hd - 2.6); P.house(x, y, .01, hw, hd, chance(.45) ? 2 : 1); garden(a, b, x, y, hw, hd); }); },
  shops(w, d) { let x = .2; while (x < w - 4) { const s = Math.min(rr(5, 7.5), w - x); if (w - x - s < 3) { P.house(x, d - 9, .17, w - x - .2, 8, 2, { shop: pick([C.accent, C.teal, C.orange, C.blue]), flat: chance(.4) }); break; } P.house(x, d - 9, .17, s, 8, chance(.3) ? 3 : 2, { shop: pick([C.accent, C.teal, C.orange, C.blue, C.red]), flat: chance(.35) }); x += s; } x = .2; while (x < w - 8) { const s = rr(6, 8); P.house(x, .6, .17, s, 7, 2, { flat: chance(.3) }); x += s + 1.4; } P.oak(w - 4, 4, .17, 1.1); for (let i = 0; i < 4; i++) pot(2 + i * 5, d + .5, .16, .3, pick(['bloom', 'tall', 'agave'])); },
  park(w, d) { lawn(0, 0, w, d, .17); paving(0, d / 2 - 1, w, 2, .19, 0xf0cfa4, 1); paving(w / 2 - 1, 0, 2, d, .192, 0xf0cfa4, 1); P.fountain(w / 2, d / 2, .19); for (let i = 0; i < 9; i++) { const a = rr(1.5, w - 1.5), b = rr(1.5, d - 1.5); if (Math.abs(a - w / 2) < 2.6 || Math.abs(b - d / 2) < 2.6) continue; chance(.7) ? P.oak(a, b, .17, rr(.8, 1.2), pick([C.leaf, C.leaf3, C.leaf2, 0xb08ad8])) : P.palm(a, b, .17, rr(5, 8)); } for (let i = 0; i < 4; i++) P.bench(w / 2 + (i % 2 ? 2 : -2), d * (.2 + .2 * i), .18, i % 2 ? 180 : 0); for (let i = 0; i < 6; i++) person(rr(2, w - 2), d / 2 + rr(-.8, .8), .19, pick([0, 180]), { pose: 'walk', phase: rr(0, 6) }); },
  court(w, d) { ground(1, 1, w - 2, d - 2, 0x4f9bd0, .18, { w: .7 }); ground(2.4, 2.4, w - 4.8, d - 4.8, 0x57b387, .19, { w: 1, ink: 0xffffff }); for (const v of [d * .33, d / 2, d * .67]) line([2.4, v, .2], [w - 2.4, v, .2], 1, 0xffffff); line([w * .5, 2.4, .2], [w * .5, d - 2.4, .2], 1, 0xffffff); for (let i = 0; i < 7; i++) person(rr(3, w - 3), rr(3, d - 3), .19, rr(0, 360), { pose: 'walk', phase: rr(0, 6), shorts: 1 }); for (let i = 0; i < 5; i++) P.palm(.5, 1 + i * d / 5, .17, rr(5, 7)); },
};
function garden(a, b, x, y, hw, hd) { for (let i = 0; i < 5; i++) { const u = rr(.8, a - .8), v = chance(.6) ? rr(y + hd + .7, b - .7) : rr(.7, b - .7); if (u > x - 1 && u < x + hw + 1 && v > y - .8 && v < y + hd + .9) continue; const k = rnd(); k < .2 ? P.palm(u, v, 0, rr(4, 7)) : k < .4 ? P.oak(u, v, 0, rr(.6, .95), pick([C.leaf, C.leaf2, C.leaf3, 0xb08ad8])) : k < .5 ? P.cypress(u, v, 0, rr(3, 4.5)) : bush(u, v, 0, rr(.4, .7), pick([C.leaf, C.leaf2]), chance(.6) ? pick([C.bloom, C.yellow, C.orange]) : undefined); } if (chance(.5)) P.hedge(.3, b - .7, 0, a * .4, .5, .6, chance(.4) ? C.bloom : undefined); }
function sidewalkTrees(x, y, w, d, skip) { for (const [f, L] of [[0, w], [1, d]]) for (let t = 3; t < L - 2; t += 5.4) { if (skip && skip(f, t)) continue; const p = f ? [x + w - .7, y + t] : [x + t, y + d - .7]; ground(p[0] - .45, p[1] - .45, .9, .9, C.soil, .165, { w: .5 }); chance(.45) ? P.palm(p[0], p[1], .16, rr(4.5, 7)) : chance(.5) ? lamp(p[0], p[1], .16) : P.oak(p[0], p[1], .16, rr(.55, .75), pick([C.leaf, C.leaf3, 0xb08ad8])); } }
function block(i, j, type) { reseed(100 + i * 17 + j * 131); into('b' + i + '_' + j); const x = i * PITCH + HALF, y = j * PITCH + HALF, s = PITCH - 2 * HALF; slabGround(x, y, s, s, type === 'homes' ? 0xe6d5bb : C.stone); at(x + 1.8, y + 1.8, 0, 0, () => GEN[type](s - 3.6, s - 3.6)); sidewalkTrees(x, y, s, s); }

/* the corner behind the crossing: mission church, plaza and market */
function plaza() {
  reseed(41); into('b-1_-1'); const x = -30.6, y = -30.6, s = 25.2; slabGround(x, y, s, s, 0xf2cfa5);
  at(x, y, 0, 0, () => {
    paving(1.8, 1.8, 21.6, 21.6, .17, 0xf5d3a8, 1.2); P.fountain(17.2, 17.4, .18);
    box(3, 5, .17, 8, 13, 6.2, 0xfff3dc, { w: .9 }); P.roof(3, 5, 11, 18, 6.5, { gable: 'y', wallc: 0xfff3dc, over: .3, step: .4 }); door('y', 18, 6.2, .2, 1.8, 3.2, C.wood2); flat(D.disc(0, 0, 0, .9, 12).map(p => [7 + p[0], 18.03, 5.6 + p[1]]), C.white, { w: .7 }); flat(D.disc(0, 0, 0, .7, 12).map(p => [7 + p[0], 18.05, 5.6 + p[1]]), C.glass, { w: .5 }); for (let i = 0; i < 6; i++) line([7, 18.07, 5.6], [7 + Math.cos(i * 1.047) * .7, 18.07, 5.6 + Math.sin(i * 1.047) * .7], .5);
    P.tower(.4, 15.4, .17, 3.0, 9.4, 0xfff3dc); P.tower(10.6, 15.4, .17, 3.0, 9.4, 0xfff3dc); for (let i = 0; i < 4; i++) win('x', 11, 6 + i * 2.3, 2.4, 1, 2.2, { arch: true });
    box(11.2, 5, .17, 9, 4.4, 3.2, 0xffe3b8, { w: .8 }); P.roof(11.2, 5, 20.2, 9.4, 3.5, { gable: 'x', wallc: 0xffe3b8, over: .3, step: .4 }); for (let i = 0; i < 4; i++) flat(arch(wall('y', 9.4), 12 + i * 2.05, .2, 1.4, 2.4, .02), 0x8a5a4c, { w: .6 });
    P.tent(14.2, 20.6, .18, 2.8, 2.6, C.accent); P.tent(17.4, 20.6, .18, 2.8, 2.6, C.teal); P.tent(20.6, 20.6, .18, 2.6, 2.6, C.orange); P.tent(20.9, 13.6, .18, 2.6, 2.6, C.blue); P.tent(20.9, 10.4, .18, 2.6, 2.6, C.yellow);
    P.palm(14.6, 11.4, .18, 6.5); P.palm(18.9, 11.6, .18, 7.4); P.palm(12.2, 19.8, .18, 4.6, { r: 1.7 }); P.oak(5, 21.6, .18, .7, 0xb08ad8); P.oak(21.8, 6, .17, 1.05); P.cafe(8.2, 21.4, .18, C.teal); P.cafe(10.9, 22.4, .18, C.accent); P.vine(11.4, 10, .18, .5, 2.6);
    for (let i = 0; i < 12; i++) person(rr(13, 20), rr(19.2, 20.3), .18, pick([0, 180, 90, 40]), { pose: chance(.6) ? 'walk' : 'stand', phase: rr(0, 6), longhair: chance(.4), hat: chance(.25) ? 'straw' : undefined }); person(17.2, 19.6, .18, 270, {}); for (let i = 0; i < 3; i++) bush(2 + i, 19.4, .18, .4, C.leaf2, C.bloom);
  });
}
/* the corner in front: park with a coffee cart */
function frontPark() {
  reseed(57); into('b0_0'); const x = HALF, y = HALF, s = 25.2; slabGround(x, y, s, s);
  at(x, y, 0, 0, () => {
    lawn(1.8, 1.8, 21.6, 21.6, .17); const pth = [[1.4, 1.4], [4, 3], [6, 6], [10, 9], [16, 10], [24, 10]]; for (let i = 0; i < 5; i++) { const [a, b] = pth[i], [c, d] = pth[i + 1], l = Math.hypot(c - a, d - b), nx = -(d - b) / l, ny = (c - a) / l; flat([[a + nx, b + ny, .195], [c + nx, d + ny, .195], [c - nx, d - ny, .195], [a - nx, b - ny, .195]], 0xf4d3a6, { w: .4, n: [0, 0, 1] }); }
    P.fountain(9.2, 4.0, .18); P.cafe(3.4, 6.6, .18, C.accent); P.cafe(5.4, 9.2, .18, C.teal); P.cafe(3.2, 10.6, .18, C.orange); box(1.9, 13, .18, 2, 3.4, 1.05, C.teal, { w: .8 }); box(1.8, 12.9, 1.23, 2.2, 3.6, .1, C.white, { w: .6 }); for (const [a, b] of [[1.9, 13], [3.8, 13], [1.9, 16.3], [3.8, 16.3]]) limb([a, b, 1.3], [a, b, 2.5], .04, .04, C.white); taper([1.5, 12.6, 4.3, 16.8], 2.5, [2.6, 13.7, 3.2, 15.7], 3.1, C.accent); person(2.6, 14.6, .18, 0, { apron: C.accent, shirt: 0xffffff }); person(4.7, 14.9, .18, 180, {}); person(5.3, 15.2, .18, 180, {});
    for (const [a, b, k, c] of [[13, 5, 1, C.leaf], [17.4, 4.2, .9, 0xb08ad8], [8.4, 13.4, 1, C.leaf3], [13.6, 14.6, 1.1, C.leaf2], [20, 14, 1, C.leaf], [19, 19.5, 1.1, C.leaf3], [6, 19.6, 1, C.leaf], [22, 5.6, .9, C.leaf2], [12, 20.4, 1, 0xb08ad8]]) P.oak(a, b, .18, k, c); P.palm(14.8, 7.6, .18, 6.2); P.oak(2.6, 20.6, .18, .8);
    for (const [a, b, r] of [[7.6, 7.8, 220], [12.6, 11.4, 270], [17, 8.2, 90]]) P.bench(a, b, .19, r); person(12.6, 11.4, .1, 270, { pose: 'sit', longhair: 1 }); P.dog(10.6, 11.6, .18, 40, 0x8c5a2f); person(9.6, 11.6, .18, 0, { shirt: C.yellow, r: [.4, -.2, 1.3], shorts: 1 }); ground(16, 12, 2.6, 2, 0xe94f64, .195, { w: .6 }); person(16.8, 12.6, -.2, 90, { pose: 'sit' }); person(17.8, 12.7, -.2, 90, { pose: 'sit', longhair: 1 }); box(17.1, 13.4, .2, .5, .36, .3, C.wood, { w: .5 });
    P.hedge(1.8, 23, .18, 8, .6, .7, C.bloom); P.hedge(22.8, 12, .18, .6, 9, .7); for (let i = 0; i < 5; i++) bush(rr(6, 21), rr(16, 22), .18, rr(.4, .6), C.leaf2, pick([C.bloom, C.yellow, C.orange])); P.flowers(6.6, 1.9, .18, 6, 1.1, 50); P.bike(1.0, 4.4, .16, 80, C.blue); P.bike(1.0, 5.4, .16, 80, C.accent); lamp(.8, .9, .15); lamp(.7, 11, .15); lamp(11, .8, .15); P.flowers(4.4, 5.2, .18, 1.2, 1.2, 14);
  });
}
/* rest of block A beside the tile, a house being framed, and gardens toward the beach */
function aroundA() {
  reseed(71); into('a2'); box(-30.6, 5.4, -.3, 6.1, 25.2, .44, C.walk, { w: .7 }); box(-24.4, 24.5, -.3, 19, 6.1, .44, C.walk, { w: .7 }); ground(-24.4, 5.4, 19, 19, 0xd9b28a, -.01);
  lawn(-30, 6, 5.2, 24, .16); lawn(-24.2, 25, 18.2, 5, .16);
  for (let i = 0; i < 4; i++) P.palm(-29, 8 + i * 6, .16, rr(5, 7)); P.oak(-26.4, 11, .16, .8); P.oak(-26.6, 21, .16, .9, 0xb08ad8); P.house(-29.6, 13.6, .16, 4.6, 5, 1, { col: 0xf9c99a });
  /* small vegetable garden, kept low */
  for (let i = 0; i < 6; i++) { box(-23.2 + i * 2.6, 25.8, .16, 1.9, 3, .26, C.wood, { w: .6, top: C.soil }); for (let k = 0; k < 8; k++) k % 3 ? bush(-22.8 + i * 2.6 + (k % 2) * .9, 26.1 + Math.floor(k / 2) * .7, .4, .22, pick([C.leaf, C.leaf3, C.leaf2]), chance(.4) ? pick([C.red, C.orange, C.yellow]) : undefined) : P.agave(-22.8 + i * 2.6 + (k % 2) * .9, 26.1 + Math.floor(k / 2) * .7, .4, .5, 0xa6cf5e); } person(-15.9, 27.4, .16, 180, { hat: 'straw', pose: 'kneel', r: [.45, -.1, .4] }); person(-8, 27, .16, 240, { hat: 'straw', shirt: C.accent });
}
function framing() { /* new house going up on the block beside the park */
  reseed(83); into('b1_0'); const x = 36 + HALF, y = HALF; slabGround(x, y, 25.2, 25.2, 0xe6cda6); at(x + 2, y + 3, .17, 0, () => {
    box(0, 0, 0, 9, 8, .3, C.stone, { w: .7 }); const st = (a, b, z, h) => box(a, b, z, .12, .12, h, 0xf0c27c, { w: .5 }); for (const f of [0, 1]) { const z = .3 + f * 2.8; for (let i = 0; i <= 14; i++) { st(i * .63, 0, z, 2.6); st(i * .63, 7.85, z, 2.6); } for (let i = 1; i <= 12; i++) { st(0, i * .63, z, 2.6); st(8.85, i * .63, z, 2.6); } for (const b of [0, 7.85]) box(0, b, z + 2.6, 9, .14, .16, 0xe3ae62, { w: .6 }); for (const a of [0, 8.85]) box(a, 0, z + 2.6, .14, 8, .16, 0xe3ae62, { w: .6 }); if (!f) box(.1, .1, 3.0, 8.6, 5, .1, 0xf6d49a, { w: .5 }); }
    for (let i = 0; i <= 10; i++) { limb([i * .9, 0, 5.9], [i * .9, 4, 7.6], .06, .06, 0xe3ae62, { sides: 4 }); limb([i * .9, 8, 5.9], [i * .9, 4, 7.6], .06, .06, 0xe3ae62, { sides: 4 }); } limb([0, 4, 7.6], [9, 4, 7.6], .08, .08, 0xe3ae62, { sides: 4 });
    for (const [a, b, z, r] of [[3, 3, 3.1, 40], [6, 2, 3.1, 200], [10.5, 5, 0, 120], [4, 9.5, 0, 270], [11, 9, 0, 180]]) person(a, b, z, r, { hat: 'hard', vest: C.orange }); for (let i = 0; i < 5; i++) box(10.4, .6 + i * .3, 0, 5, .24, .2 + (i % 2) * .2, 0xf0c27c, { w: .5 }); }); P.oak(x + 20, y + 5, .17, 1.1); P.oak(x + 19, y + 18, .17, 1); P.palm(x + 6, y + 20, .17, 6); P.house(x + 9, y + 15, .17, 7, 6, 1); sidewalkTrees(x, y, 25.2, 25.2);
}
function beach() {
  reseed(91); into('beach'); const L = -100, R = 100;
  box(L, 30.6, -.3, R - L, 3.2, .42, 0xf4d3a6, { w: .7 }); for (let i = L; i < R; i += 2.2) line([i, 30.6, .125], [i, 33.8, .125], .3, 0xb58a5e); box(L, 33.8, -.3, R - L, .35, .75, C.white, { w: .7 });
  ground(L, 34.1, R - L, 9, C.sand, -.05); const pts = []; for (let x = L; x <= R; x += 2) pts.push([x, 42 + Math.sin(x * .16) * .9 + Math.sin(x * .41) * .4]);
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; for (const [o, col, z] of [[0, 0xffffff, -.03], [.5, 0x8fdbe6, -.025], [2.4, 0x55bdd8, -.02], [6, C.sea, -.015]]) flat([[a, b + o, z], [c, d + o, z], [c, 120, z], [a, 120, z]], col, { w: 0, n: [0, 0, 1] }); line([a, b, 0], [c, d, 0], .6); line([a, b + 2.4, 0], [c, d + 2.4, 0], .5, 0xffffff); }
  for (let i = 0; i < 420; i++) { const x = rr(-75, 40), y = rr(46, 100), w = rr(.5, 1.4); path([[x, y, 0], [x + w * .5, y - .16, 0], [x + w, y, 0]], .6, chance(.7) ? 0xc9f0f6 : 0x1b6f96); }
  for (let i = 0; i < 26; i++) { const x = -74 + i * 5.2; if (x > -11 && x < 60 && i % 2) continue; into(x > -70 && x < -40 ? 'beachpalms' : 'beach'); /* these make way for the campus */ P.palm(x, 32.2, .1, rr(6, 9), { r: 1.8, fronds: 13 }); }
  into('beach'); for (let i = 0; i < 16; i++) { const x = -66 + i * 5 + rr(-1, 1); if (Math.abs(x + 34) < 3) continue; P.parasol(x, rr(36.5, 40), -.05, pick([C.accent, C.teal, C.yellow, C.blue, C.orange]), 1.3); const y = rr(37, 40); ground(x + 1.6, y, .8, 1.9, pick(P.SHIRTS), -.03, { w: .5 }); person(x + 2.6, y + .5, -.45, 90, { pose: 'sit' }); if (chance(.7)) person(x - 1.6, rr(36, 41), -.05, rr(0, 360), { pose: 'walk', phase: rr(0, 6), shorts: 1 }); }
  at(-46, 37, 0, 0, () => { for (const a of [0, 1.7]) for (const b of [0, 1.7]) limb([a, b, 0], [a + .1, b + .1, 1.7], .07, .06, C.wood2); box(-.2, -.2, 1.7, 2.2, 2.2, .14, C.white, { w: .6 }); box(.1, .1, 1.84, 1.6, 1.4, 1.5, C.sky, { w: .7 }); taper([-.2, -.2, 2, 1.9], 3.34, [.5, .5, 1.3, 1.2], 3.9, C.accent); });
  /* the pier */
  const x = -36; for (let i = 0; i < 13; i++) for (const a of [0, 1.6, 3.2]) limb([x + a, 40 + i * 3, -.05], [x + a, 40 + i * 3, 1.9], .14, .12, C.wood2, { w: .5 }); box(x - .3, 33.8, 1.9, 4, 43, .22, 0xd9a766, { w: .8 }); taper([x - .3, 31, x + 3.7, 34], .1, [x - .3, 33.9, x + 3.7, 34], 2.1, 0xd9a766, { w: .6 }); for (let i = 0; i < 60; i++) line([x - .3, 34 + i * .7, 2.13], [x + 3.7, 34 + i * .7, 2.13], .3, 0x8a5a3c); box(x - 3, 66, 1.9, 10, 9, .22, 0xd9a766, { w: .8 }); for (let i = 0; i < 9; i++) for (const a of [-2.6, 1, 6.6]) limb([x + a, 66.4 + (i % 4) * 2.6, -.05], [x + a, 66.4 + (i % 4) * 2.6, 1.9], .14, .12, C.wood2, { w: .5 });
  for (const e of [x - .25, x + 3.6]) { for (let i = 0; i < 17; i++) line([e, 34.5 + i * 1.9, 2.1], [e, 34.5 + i * 1.9, 3.1], .8, C.white); line([e, 34.2, 3.1], [e, 66, 3.1], 1, C.white); line([e, 34.2, 2.65], [e, 66, 2.65], .6, C.white); }
  P.house(x - 2, 67, 2.12, 5.4, 4, 1, { col: 0xffffff }); P.house(x + 1, 47, 2.12, 2.4, 4.6, 1, { col: 0xffe3b8 }); for (let i = 0; i < 9; i++) person(x + rr(.3, 1), 37 + i * 3.1, 2.12, pick([90, 270]), { pose: 'walk', phase: rr(0, 6) }); for (let i = 0; i < 6; i++) lamp(x + 3.2, 36 + i * 5.4, 2.12);
}
/* things parked at the curb */
function corners() { /* planted corners, bus stop and a few working trucks */
  into('corner'); reseed(37);
  for (const [x, y] of [[5.7, -7.2], [5.9, 7.6], [-7.6, -7.4], [-7.2, -6.1], [6.2, 27], [-34, 5.8]]) { box(x, y, .15, 1.2, 1.2, .5, C.teal, { w: .6, top: C.soil }); bush(x + .6, y + .6, .55, .55, C.leaf2, pick([C.bloom, C.yellow, C.orange])); }
  at(-29.4, -6.3, .16, 0, () => { for (const a of [0, 3.4]) box(a, 0, 0, .08, .08, 2.4, C.dark, { w: .5 }); for (const a of [0, 3.4]) box(a, -1.2, 0, .08, .08, 2.4, C.dark, { w: .5 }); box(-.2, -1.4, 2.4, 3.9, 1.7, .12, C.accent, { w: .7 }); P.bench(1.7, -.8, 0, 90, C.wood); person(1.3, -.8, -.08, 90, { pose: 'sit' }); person(2.6, .1, 0, 90, { r: [.35, -.05, 1.15] }); flat([[.1, -1.18, .4], [3.4, -1.18, .4], [3.4, -1.18, 2.2], [.1, -1.18, 2.2]], C.glass, { a: .4, w: .4 }); });
  at(-9.4, -2.5, 0, 180, () => P.van(C.yellow, C.teal)); at(20.6, -36 + 2.5, 0, 0, () => P.van(C.teal, C.white)); at(2.55, -11.4, 0, 270, () => P.pickup(C.orange, () => { for (let i = 0; i < 4; i++) bush(-2.2 + i * .5, i % 2 ? .4 : -.4, .84, .38, pick([C.leaf, C.leaf3])); }));
  at(29, 2.5, 0, 180, () => P.pickup(0x6cb04a, () => { P.ladder([-2.5, -.2, 1.4], [1, -.2, 1.95], [0, .36, 0], 9); paintCan(-1, .5, .84, C.accent, 1.4); }));
}
function parked() { into('parked'); reseed(3); const cols = [C.blue, C.yellow, 0xffffff, C.red, 0x7fc4c9, C.orange, 0x8fb7e8, 0xf4e3c0, C.leaf]; const put = (x, y, r, i) => at(x, y, 0, r, () => P.car(cols[i % cols.length]));
  [[17.6, 2.55, 0], [23.6, 2.55, 180], [22, -2.55, 180], [29, -2.55, 0], [-20, -2.55, 0], [-27, 2.55, 0], [-18, 2.55, 180], [-2.55, -14, 90], [2.55, -21, 270], [-2.55, -26, 270], [2.55, 24.6, 270], [2.55, 29.4, 90], [-2.55, 25.6, 90], [38.55, 12, 90], [33.45, -14, 90], [38.55, -22, 270], [-33.45, 14, 90], [-38.55, 22, 270], [-33.45, -18, 90], [14, -33.45, 0], [22, -38.55, 180], [-14, -33.45, 0], [-22, -38.55, 180], [50, -2.55, 0], [48, 2.55, 0], [-48, 2.55, 0], [-52, -2.55, 180], [-2.55, -50, 90], [2.55, -56, 270]].forEach(([x, y, r], i) => put(x, y, r, i)); }

/* ---------- the plates under the building ---------- */
function plates() {
  const s = TILE.s, X = TILE.x, Y = TILE.y; reseed(13);
  into('p1'); at(X, Y, 0, 0, () => { box(0, 0, -.35, s, s, .35, 0xdff2fb, { w: .9 }); const dots = (a, b, st = .55, c = 0x2c6da8, r = .1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / st); for (let i = 0; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; cyl(x, y, 0, r, .07, c, { sides: 7, w: .35 }); } }; const loop = (q, st, c, r) => q.forEach((p, i) => dots(p, q[(i + 1) % q.length], st, c, r));
    loop([[.7, .7], [s - .7, .7], [s - .7, s - .7], [.7, s - .7]], .62, 0x2c6da8, .11); loop([[2, 2], [13, 2], [13, 12.4], [2, 12.4]], .5, C.accent, .11); dots([2, 6.4], [13, 6.4], .5, C.accent, .08); dots([7.6, 2], [7.6, 12.4], .5, C.accent, .08); loop([[14.4, 4], [16.8, 4], [16.8, 9.4], [14.4, 9.4]], .5, C.teal, .1); dots([4.8, 13], [4.8, 18], .5, C.orange, .1);
    for (const [a, b, c] of [[4, 4, C.yellow], [10, 4, C.teal], [4.4, 9.4, C.accent], [10, 9.4, C.orange]]) { box(a - .9, b - .7, 0, 1.8, 1.4, .3, c, { w: .8 }); flat([[a - .6, b - .4, .31], [a + .6, b - .4, .31], [a + .6, b + .4, .31], [a - .6, b + .4, .31]], 0xffffff, { w: .4 }); } });
  into('p2'); at(X, Y, 0, 0, () => { box(0, 0, -.35, s, s, .35, 0xfff1c7, { w: .9 }); const cs = [C.accent, C.orange, C.teal, C.blue]; for (let i = 0; i < 22; i++) for (let j = 0; j < 22; j++) { const x = .85 + i * .824, y = .85 + j * .824, v = Math.sin(i * .5) + Math.cos(j * .43 + i * .2); const on = v > .75; cyl(x, y, 0, on ? .27 : .15, on ? .16 : .06, on ? cs[(i + j) % 4] : 0xe0a93a, { sides: 8, w: on ? .5 : .3 }); } });
  into('p3'); at(X, Y, 0, 0, () => { box(0, 0, -.35, s, s, .35, 0xf9dcea, { w: .9 }); const cs = [C.tile, C.teal, C.yellow, C.blue, C.accent, C.leaf, C.violet]; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const h = .35 + Math.max(0, Math.sin(i * .9 + j * .4) + rr(-.3, .6)) * .8; box(1 + i * 1.44, 1 + j * 1.44, 0, .95, .95, h, cs[(i * 3 + j * 5 + (i * j) % 3) % 7], { w: .7 }); } });
}

/* ---------- moving things. Each entry is its own group ---------- */
export const movers = [];
function moving() {
  D.anyYaw(true); into('van'); pen(1, () => P.van()); into('drone'); at(0, 0, 0, 0, () => P.drone(), 1.35); D.anyYaw(false);
  const cars = [[C.yellow, 1], [0x7fc4c9, 0], [C.red, 0], [0xffffff, 1], [C.orange, 0], [C.blue, 1]];
  /* axis 'x' or 'y', lane offset, direction, speed m/s, start */
  [['x', 0, -1.7, -1, 5.2, 10], ['y', 0, -1.7, 1, 4.6, -60], ['y', -36, 1.7, -1, 5, 30], ['x', -36, 1.7, 1, 5.5, -20], ['y', 36, 1.7, -1, 5, -10], ['x', -72, 1.7, 1, 5, 20]].forEach(([ax, c, o, dir, v, s], i) => { const n = 'car' + i; into(n); at(0, 0, 0, ax === 'x' ? (dir > 0 ? 0 : 180) : (dir > 0 ? 90 : 270), () => P.car(cars[i][0])); movers.push({ n, ax, c: c + o, dir, v, s, lo: -95, hi: ax === 'y' ? 26 : 95 }); });
  reseed(19); const lanes = [['x', 5.72, 1], ['x', -5.75, -1], ['y', 5.8, -1], ['y', -5.8, 1], ['x', 5.95, -1], ['y', 6.0, 1], ['x', -6.05, 1], ['x', 5.6, 1], ['y', 5.6, -1], ['x', -29.7, 1], ['y', 42.3, 1], ['x', 32.2, 1], ['x', 31.6, -1], ['x', 32.8, 1]];
  lanes.forEach(([ax, c, dir], i) => { const o = { shirt: pick(P.SHIRTS), longhair: chance(.4), hat: chance(.25) ? pick(['straw', 'cap']) : undefined, pose: 'walk', skin: pick([0xf6c9a4, 0xe0a578, 0xb97a50, 0x8a5636]), hair: pick([0x2b2028, 0x5a3825, 0xd9a24a]), pants: pick([0x35477d, 0xcbb58c, 0x2b6a78]), shoe: 0xffffff }, pet = i % 4 === 1; for (let f = 0; f < 8; f++) { into('w' + i + '_' + f); at(0, 0, .16, ax === 'x' ? (dir > 0 ? 0 : 180) : (dir > 0 ? 90 : 270), () => { person(0, 0, 0, 0, { ...o, phase: f / 8 * Math.PI * 2 }); if (pet) { P.dog(1.1, .45, 0, 0, 0xffffff, f / 8 * Math.PI * 4); line([.25, .25, .95], [.9, .45, .6], .5); } }); } const lim = ax === 'y' ? (c < 0 ? [-60, 4.6] : [-40, 29]) : c > 30 ? [-70, 40] : [-60, 60]; movers.push({ n: 'w' + i + '_', frames: 8, ax, c, dir, v: 1.15, s: rr(0, 60), lo: lim[0], hi: lim[1] }); });
  [['x', -4.3, -1, C.accent], ['y', 4.3, -1, C.blue], ['x', 4.3, 1, C.yellow]].forEach(([ax, c, dir, col], i) => { into('car' + (6 + i)); at(0, 0, 0, ax === 'x' ? (dir > 0 ? 0 : 180) : 270, () => { P.bike(0, 0, 0, 0, col); person(-.14, 0, .42, 0, { pose: 'sit', hat: 'hard', lean: .14, r: [.42, -.18, .64], l: [.42, .18, .64], shirt: col }); }); movers.push({ n: 'car' + (6 + i), ax, c, dir, v: 3, s: 34 + i * 22, lo: -70, hi: ax === 'y' ? 28 : 70 }); });
  reseed(29); [[-20, 62, 25], [-52, 58, -10], [-10, 54, 40], [-62, 74, 10], [-48, 88, 30]].forEach(([x, y, r], i) => { into('boat' + i); at(0, 0, 0, r, () => P.boat(i === 2 ? C.accent : C.white, i !== 2), 1.15); movers.push({ n: 'boat' + i, boat: 1, x, y }); });
}

/* thick line on the ground, for the route. z can be a function of the point. Returns floats: x y z distance side */
export function ribbon(pts, w, z, r = 1.4) {
  const q = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, l1 / 2, l2 / 2); const s = [b[0] + (a[0] - b[0]) / l1 * k, b[1] + (a[1] - b[1]) / l1 * k], e = [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k]; for (let t = 0; t <= 8; t++) { const u = t / 8, v = 1 - u; q.push([v * v * s[0] + 2 * u * v * b[0] + u * u * e[0], v * v * s[1] + 2 * u * v * b[1] + u * u * e[1]]); } } q.push(pts[pts.length - 1]);
  const up = typeof z === 'function' ? z : () => z; const out = [], L = [0]; for (let i = 1; i < q.length; i++) L[i] = L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
  const nrm = i => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; };
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], m = nrm(i - 1), n = nrm(i), A = [a[0] + m[0], a[1] + m[1], up(a), L[i - 1], 1], B = [a[0] - m[0], a[1] - m[1], up(a), L[i - 1], -1], C2 = [b[0] + n[0], b[1] + n[1], up(b), L[i], 1], D2 = [b[0] - n[0], b[1] - n[1], up(b), L[i], -1]; out.push(...A, ...B, ...C2, ...B, ...D2, ...C2); }
  return { data: new Float32Array(out), len: L[L.length - 1], pts: q, at: d => { let i = 1; while (i < q.length - 1 && L[i] < d) i++; const t = Math.max(0, Math.min(1, (d - L[i - 1]) / (L[i] - L[i - 1] || 1))); return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t, Math.atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0])]; } };
}
const tx = TILE.x, ty = TILE.y;
export const ROUTE = [[tx + 17.2, ty + 13.4], [1.75, ty + 13.4], [1.75, 1.75], [12, 1.75], [12, -8.2]].map((p, i) => i === 0 ? [tx + 15.9, ty + 13.4] : p);
export const INNER = [[3.9, 11.5], [5.1, 11.5], [5.1, 7.4], [5.9, 7.4], [5.9, 4.9], [7.4, 4.9], [11.2, 4.4], [13.9, 4.4], [13.9, 13.4], [16.2, 13.4]].map(([a, b]) => [tx + a, ty + b]);

/* build in small steps so the page never freezes. The shops at -2, -1 make way for the main street in places.js */
export const steps = [blockA, blockB, streets, plaza, frontPark, aroundA, plates, moving, parked, corners, beach, framing,
  () => block(-2, 0, 'homes'), () => block(-2, -1, 'shops'), () => block(-1, -2, 'homes'), () => block(0, -2, 'shops'), () => block(1, -1, 'homes'), () => block(-2, -2, 'park'),
  () => block(-3, -1, 'homes'), () => block(-1, -3, 'court'), () => block(2, 0, 'homes')];
/* only wide screens ever see these */
export const wideSteps = [() => block(-3, 0, 'park'), () => block(-2, -3, 'homes'), () => block(-3, -2, 'shops')];
/* and these are seen only in the last look at the whole town */
export const farSteps = [() => block(1, -2, 'homes'), () => block(0, -3, 'homes'), () => block(-3, -3, 'park')];
