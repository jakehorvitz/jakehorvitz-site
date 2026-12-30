/* Draws the town with WebGL2. No libraries. The depth buffer sorts everything front to back. */
import { groups, Group } from './draw.js';
import { steps, wideSteps, movers, ROUTE, INNER, ribbon, TILE } from './town.js';
import { placeSteps, WALK, STOPS, MAIN, SEA, SEASTOP, UP, UPSTOPS, OVER, DECK, CAMPUS, HOME } from './places.js';

const LIGHT = (v => v.map(x => x / Math.hypot(...v)))([-.42, .74, 1.0]);
const ACCENT = [0.784, 0.094, 0.373];
const PROJ = `uniform vec4 uCam;uniform vec4 uAt;uniform vec3 uOff;uniform vec2 uRot;
vec3 place(vec3 p){return vec3(p.x*uRot.x-p.y*uRot.y,p.x*uRot.y+p.y*uRot.x,p.z)+uOff;}
vec4 proj(vec3 w){return vec4((((w.x-w.y)*.8660254-uCam.x)*uCam.z+uAt.x)/uAt.z*2.-1.,1.-(((w.x+w.y)*.5-w.z-uCam.y)*uCam.z+uAt.y)/uAt.w*2.,-(w.x+w.y+w.z)/420.,1.);}`;
const SHADERS = {
  tri: [`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec4 c;${PROJ}
uniform mat4 uSun;out vec3 vN;out vec4 vC;out vec3 vS;flat out float vG;
void main(){vec3 w=place(p);gl_Position=proj(w);vN=vec3(n.x*uRot.x-n.y*uRot.y,n.x*uRot.y+n.y*uRot.x,n.z);vC=c;vG=n.w;vS=(uSun*vec4(p+n.xyz*.05,1.)).xyz*.5+.5;}`,
  `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vN;in vec4 vC;in vec3 vS;flat in float vG;uniform sampler2DShadow uMap;uniform float uShade;uniform vec3 uL;out vec4 o;
void main(){vec3 n=normalize(vN);float d=dot(n,uL),s=1.;
if(uShade>0.&&all(greaterThan(vS,vec3(0.)))&&all(lessThan(vS,vec3(1.)))){float t=uShade;s=(texture(uMap,vec3(vS.xy+vec2(-t,-t),vS.z-.0012))+texture(uMap,vec3(vS.xy+vec2(t,-t),vS.z-.0012))+texture(uMap,vec3(vS.xy+vec2(-t,t),vS.z-.0012))+texture(uMap,vec3(vS.xy+vec2(t,t),vS.z-.0012)))*.25;}
float lit=smoothstep(.0,.12,d)*s;
vec3 dark=mix(vec3(.72,.67,.82),vec3(.80,.75,.88),clamp(n.z*.6+n.x*.4,0.,1.));
vec3 light=mix(vec3(.90,.90,.93),vec3(1.03,1.02,.99),smoothstep(.35,.8,d));
vec3 c=vC.rgb*mix(dark,light,lit);if(vG>.5)c=vC.rgb;o=vec4(min(c,1.)*vC.a,vC.a);}`],
  line: [`#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 c;${PROJ}
uniform vec2 uPen;out vec4 vC;out float vD;flat out float vH;
void main(){vec4 A=proj(place(a)),B=proj(place(b));vec2 h=uAt.zw*uPen.y*.5,d=(B.xy-A.xy)*h;float l=length(d);d=l>.001?d/l:vec2(1.,0.);
float w=c.a*3.1875*uPen.x*uPen.y,k=min(1.,w/.9);w=max(w,.9)*.5;float s=gl_VertexID%2==0?-1.:1.,e=gl_VertexID<2?-1.:1.;
vec4 P=gl_VertexID<2?A:B;vec2 off=vec2(-d.y,d.x)*s*(w+.7)+d*e*w*.6;P.xy+=off/h;P.z-=.00022;gl_Position=P;vC=vec4(c.rgb,k);vD=s*(w+.7);vH=w;}`,
  `#version 300 es
precision highp float;in vec4 vC;in float vD;flat in float vH;out vec4 o;void main(){float a=clamp(vH+.5-abs(vD),0.,1.)*vC.a;o=vec4(vC.rgb*a,a);}`],
  sun: [`#version 300 es
layout(location=0) in vec3 p;uniform mat4 uSun;void main(){gl_Position=uSun*vec4(p,1.);}`, `#version 300 es
precision mediump float;void main(){}`],
  rib: [`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec2 q;${PROJ}out vec2 v;void main(){gl_Position=proj(place(p));v=q;}`,
  `#version 300 es
precision highp float;in vec2 v;uniform vec4 uCol;uniform vec2 uTo;out vec4 o;void main(){if(v.x>uTo.x)discard;float e=abs(v.y),f=fwidth(v.y);float edge=smoothstep(uTo.y-f,uTo.y+f,e);float a=1.-smoothstep(1.-f,1.,e);vec3 c=mix(uCol.rgb,vec3(1.),edge);o=vec4(c*a,a)*uCol.a;}`],
  fade: [`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`,
  `#version 300 es
precision highp float;uniform vec4 uF;uniform vec4 uG;uniform vec3 uH;out vec4 o;void main(){vec2 p=vec2(gl_FragCoord.x,uH.y-gl_FragCoord.y)/uH.z;
float a=smoothstep(uF.x,uF.y,p.y)*smoothstep(uF.z,uF.w,p.x)*uH.x;a*=1.-smoothstep(uG.x,uG.y,p.y);o=vec4(a);}`],
};
const sunMatrix = (cx, cy, R) => {
  const f = LIGHT, r = [f[1], -f[0], 0], l = Math.hypot(...r); r[0] /= l; r[1] /= l; const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], D = R * 2.2, dot = a => a[0] * cx + a[1] * cy;
  return new Float32Array([r[0] / R, u[0] / R, -f[0] / D, 0, r[1] / R, u[1] / R, -f[1] / D, 0, r[2] / R, u[2] / R, -f[2] / D, 0, -dot(r) / R, -dot(u) / R, dot(f) / D, 1]);
};

export function supported() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }

export async function createView(canvas, { small = false, tick = () => new Promise(r => setTimeout(r)) } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = {};
  for (const [k, [vs, fs]] of Object.entries(SHADERS)) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } prog[k] = { p, u };
  }
  const mesh = {};
  const upload = g => {
    const m = { box: g.box, tri: g.tri.n, glass: g.glass.n, line: g.line.n };
    const tv = d => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); return v; };
    if (m.tri) m.tv = tv(g.tri.done()); if (m.glass) m.gv = tv(g.glass.done());
    if (m.line) { m.lv = gl.createVertexArray(); gl.bindVertexArray(m.lv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.line.done(), gl.STATIC_DRAW); [[0, 3, gl.FLOAT, false, 0], [1, 3, gl.FLOAT, false, 12], [2, 4, gl.UNSIGNED_BYTE, true, 24]].forEach(([l, n, t, z, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, z, 32, o); gl.vertexAttribDivisor(l, 1); }); }
    return m;
  };
  const build = async list => { for (const s of list) {
    s(); for (const n in groups) { const g = groups[n]; if (g instanceof Group && !mesh[n]) mesh[n] = upload(g); delete groups[n]; }
    await tick();
  } };
  await build([...steps, ...placeSteps, ...(small ? [] : wideSteps)]);
  const statics = Object.keys(mesh).filter(n => mesh[n] && !/^(A|p\d|van|drone|car\d|w\d+_\d|boat\d)$/.test(n));

  /* the two route lines, the walk past the five places, and the lines that go on from it: to the campus and the sea, up to the last three places, over to the painted house.
     After those, wider copies for when the whole town is small on the screen */
  const w2 = small ? 2.5 : 1.35;
  const rib = [ribbon(ROUTE, .95, .19, 2.2), ribbon(INNER, .3, .305, .5), ribbon(WALK, .7, .19, 1.6), ribbon(SEA, .7, DECK, 1.6), ribbon(UP, .7, .19, 1.6), ribbon(OVER, .7, .19, 1.6), ...[ROUTE, WALK, SEA, UP, OVER].map(p => ribbon(p, w2, p === SEA ? DECK : .2, 2.2))].map(r => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, r.data, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); return { ...r, v, n: r.data.length / 5 }; });
  const along = (r, list) => list.map(([x, y]) => { let best = 0, near = 1e9; for (let d = 0; d <= r.len; d += .25) { const [a, b] = r.at(d), l = Math.hypot(a - x, b - y); if (l < near) { near = l; best = d; } } return best / r.len; });
  const stops = along(rib[2], STOPS), seaStop = along(rib[3], [SEASTOP])[0], upStops = along(rib[4], UPSTOPS);
  const headData = s => new Float32Array([[-1.1, -1.15], [1.35, 0], [-1.1, 1.15]].flatMap(([a, b]) => [a * s, b * s, 0, 0, 0]).concat([[-1.45, -1.6], [2.05, 0], [-1.45, 1.6]].flatMap(([a, b]) => [a * s, b * s, -.006, 0, 5])));
  const head = gl.createVertexArray(); gl.bindVertexArray(head); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, headData(1), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
  const none = gl.createVertexArray();

  /* shadows never change, so they are drawn into two maps once: the town and, finer, the company */
  const shadow = (cx, cy, R, size, names) => {
    const tex = gl.createTexture(), fb = gl.createFramebuffer(), m = sunMatrix(cx, cy, R); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.viewport(0, 0, size, size); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(prog.sun.p); gl.uniformMatrix4fv(prog.sun.u.uSun, false, m);
    for (const n of names) if (mesh[n] && mesh[n].tri) { gl.bindVertexArray(mesh[n].tv); gl.drawArrays(gl.TRIANGLES, 0, mesh[n].tri); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { tex, m, t: .6 / size };
  };
  const big = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), small ? 2048 : 4096), R = small ? 48 : 78;
  const mapTown = shadow(small ? 0 : -6, small ? 0 : -6, R, big, [...statics.filter(n => n !== 'main' && n !== 'trio'), 'A']), mapA = shadow(TILE.x + 9.5, TILE.y + 9.5, 17, small ? 1536 : 2048, ['A']), mapMain = shadow(MAIN.x + 12.6, MAIN.y + 12.6, 21, small ? 1536 : 2048, ['main']), mapPlaza = shadow(-18, -18, 21, small ? 1536 : 2048, ['b-1_-1', 'trio']);

  /* the places for the last part of the page are built only when the reader gets near them */
  let extra = null, asked = null;
  const more = () => asked || (asked = import('./about.js').then(async m => {
    await build([...m.aboutSteps, ...(small ? wideSteps : [])]);
    const s = small ? 1536 : 2048; extra = { campus: shadow(CAMPUS.x + 12.6, CAMPUS.y + 12.6, 25, s, ['campus']), home: shadow(HOME.x + 12.6, HOME.y + 12.6, 21, s, ['home']), far: Object.keys(mesh).filter(n => mesh[n] && !statics.includes(n) && /^(b|far)/.test(n) && !/^boat/.test(n)) };
    return true;
  }));
  const OLD = ['b-2_0', 'b-1_-2', 'beachpalms'];

  let W = 1, H = 1, dpr = 1;
  const size = (w, h, d) => { W = w; H = h; dpr = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); };
  const van = rib[0].pts;

  /* s: u v (what to look at) ppm (pixels per meter) ax ay (where it lands) and the scene switches */
  function draw(s, time) {
    const cam = [s.u, s.v, s.ppm], pen = Math.max(.5, Math.min(1.9, s.ppm * .043)) * (s.ppm < 14 ? .8 : 1);
    const set = (P, off = [0, 0, 0], yaw = 0) => { gl.uniform4f(P.u.uCam, cam[0], cam[1], cam[2], 0); gl.uniform4f(P.u.uAt, s.ax, s.ay, W, H); gl.uniform3f(P.u.uOff, ...off); gl.uniform2f(P.u.uRot, Math.cos(yaw), Math.sin(yaw)); };
    const L = (0 - s.ax) / s.ppm + s.u, Rr = (W - s.ax) / s.ppm + s.u, T = ((s.f[0] > 0 ? s.f[0] : 0) - s.ay) / s.ppm + s.v, B = (H - s.ay) / s.ppm + s.v;
    const seen = (m, x = 0, y = 0, z = 0) => { const a = (x - y) * .866, b = (x + y) * .5 - z; return m.box[2] + a > L && m.box[0] + a < Rr && m.box[3] + b > T && m.box[1] + b < B; };
    const paint = (items, map) => {
      let P = prog.tri; gl.useProgram(P.p); gl.uniform1i(P.u.uMap, 0); gl.uniform3f(P.u.uL, ...LIGHT); gl.uniform1f(P.u.uShade, map ? map.t : 0); if (map) { gl.bindTexture(gl.TEXTURE_2D, map.tex); gl.uniformMatrix4fv(P.u.uSun, false, map.m); } else gl.bindTexture(gl.TEXTURE_2D, mapA.tex);
      set(P); gl.disable(gl.BLEND); gl.depthMask(true);
      for (const [n, off, yaw] of items) { const m = mesh[n]; if (!m || !m.tri) continue; if (off) set(P, off, yaw); gl.bindVertexArray(m.tv); gl.drawArrays(gl.TRIANGLES, 0, m.tri); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      for (const [n, off, yaw] of items) { const m = mesh[n]; if (!m || !m.glass) continue; if (off) set(P, off, yaw); gl.bindVertexArray(m.gv); gl.drawArrays(gl.TRIANGLES, 0, m.glass); }
      P = prog.line; gl.useProgram(P.p); set(P); gl.uniform2f(P.u.uPen, pen, dpr);
      for (const [n, off, yaw] of items) { const m = mesh[n]; if (!m || !m.line) continue; if (off) set(P, off, yaw); gl.bindVertexArray(m.lv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m.line); }
      gl.depthMask(true);
    };
    const route = (i, to, off = [0, 0, 0], tip, alpha = 1) => {
      if (to <= 0) return; const P = prog.rib, r = rib[i], d = to * r.len; gl.useProgram(P.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); set(P, off); gl.uniform4f(P.u.uCol, ...ACCENT, alpha); gl.uniform2f(P.u.uTo, d, i === 1 ? .62 : .72); gl.bindVertexArray(r.v); gl.drawArrays(gl.TRIANGLES, 0, r.n);
      if (tip) { const [x, y, a] = r.at(d); const P0 = [off[0] + x, off[1] + y, off[2] + (i === 1 ? .33 : .22)]; const k = tip; gl.uniform2f(P.u.uTo, 99, 2); set(P, P0, a); gl.uniform2f(P.u.uRot, Math.cos(a) * k, Math.sin(a) * k); gl.bindVertexArray(head); gl.uniform2f(P.u.uTo, 99, -1); gl.drawArrays(gl.TRIANGLES, 3, 3); gl.uniform2f(P.u.uTo, 99, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.depthMask(true);
    };
    const fade = (f, g, a) => { const P = prog.fade; gl.useProgram(P.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_ALPHA); gl.uniform4f(P.u.uF, ...f); gl.uniform4f(P.u.uG, ...g); gl.uniform3f(P.u.uH, a, canvas.height, dpr); gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); };
    const NO = [-2, -1, -2, -1], NG = [1e6, 2e6, -2, -1];

    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const lifted = s.town < .999 || s.lift > .001;
    if (s.town > .002) {
      /* s.main 0: the town as in the other scenes. 1: the five places have come up out of the ground, and the old shops have gone down */
      const up = s.main || 0, rise = extra ? s.about || 0 : 0, own = n => n === 'main' || n === 'trio' || (up > 0 && n === 'b-1_-1') || (up === 1 && n === 'b-2_-1') || (rise === 1 && OLD.includes(n));
      paint(statics.filter(n => !own(n) && seen(mesh[n])).map(n => n === 'b-2_-1' ? [n, [0, 0, -15 * up], 0] : OLD.includes(n) ? [n, [0, 0, -15 * rise], 0] : [n, [0, 0, 0], 0]), mapTown);
      if (rise > 0) { if (s.whole) paint(extra.far.filter(n => seen(mesh[n])).map(n => [n]), null); for (const n of ['campus', 'home']) if (seen(mesh[n])) paint([[n, [0, 0, -(n === 'campus' ? 21 : 9) * (1 - rise)], 0]], extra[n]); }
      if (up > 0) { if (seen(mesh.main)) paint([['main', [0, 0, -15 * (1 - up)], 0]], mapMain); if (seen(mesh['b-1_-1'])) paint([['b-1_-1'], ['trio', [0, 0, -5 * (1 - up)], 0]], mapPlaza); } if (!lifted) paint([['A']], mapA);
      const live = [];
      for (const m of movers) {
        if (m.boat) { live.push([m.n, [m.x + Math.sin(time * .1 + m.x) * 2, m.y, Math.sin(time * 1.1 + m.y) * .08], Math.sin(time * .5 + m.x) * .05]); continue; }
        const span = m.hi - m.lo, d = ((m.s + time * m.v) % span + span) % span, a = m.dir > 0 ? m.lo + d : m.hi - d, off = m.ax === 'x' ? [a, m.c, 0] : [m.c, a, 0], n = m.frames ? m.n + (Math.floor(time * 7 + m.s) % 8) : m.n;
        if (mesh[n] && seen(mesh[n], off[0], off[1])) live.push([n, off, 0]);
      }
      const v = vanAt(time); live.push(['van', [v[0], v[1], 0], v[2]]);
      live.push(['drone', [1.6 + Math.sin(time * .35) * 2.4, -1.8 + Math.cos(time * .27) * 1.8, 5.2 + Math.sin(time * 1.4) * .22], .6 + Math.sin(time * .3) * .35]);
      const z = s.tips || [1, 1, 1], big = s.whole || 0; route(0, s.route, undefined, 1 - big); if (s.trail > 0) { route(2, s.walk || 0, undefined, .85 * z[0], s.trail); route(3, s.sea || 0, undefined, .85 * z[1]); route(4, s.up || 0, undefined, .85 * z[2]); route(5, s.over || 0, undefined, 0); }
      if (big > 0) [[6, s.route], [7, s.walk], [8, s.sea], [9, s.up], [10, s.over]].forEach(([i, k]) => route(i, k || 0, undefined, 0, big)); paint(live, null);
      if (s.town < .999) fade(NO, NG, s.town);
    }
    if (lifted) {
      gl.clear(gl.DEPTH_BUFFER_BIT); const z = s.lift;
      paint([['p3', [0, 0, z - 1.6 - 3 * s.gap], 0], ['p2', [0, 0, z - 1.25 - 2 * s.gap], 0], ['p1', [0, 0, z - .9 - s.gap], 0]], null); paint([['A', [0, 0, z], 0]], mapA); route(1, s.inner, [0, 0, z], s.tip === false ? 0 : .42);
    } else route(1, s.inner, [0, 0, 0], s.tip === false ? 0 : .42);
    fade(s.f, s.g || NG, 1);
  }
  /* the van drives the route, waits, backs out and comes home */
  const back = ribbon([[12, -7.6], [12, -1.75], [-1.75, -1.75], [-1.75, van[0][1]], [van[0][0], van[0][1]]], 1, 0, 2.2);
  function vanAt(t) {
    const go = rib[0].len - .5, home = back.len, v = 5, T = [go / v, 3, home / v, 4], all = T.reduce((a, b) => a + b); t = (t + 3.2) % all; const ease = k => k * k * (3 - 2 * k) * .35 + k * .65;
    if (t < T[0]) return rib[0].at(ease(t / T[0]) * go); t -= T[0]; if (t < T[1]) return rib[0].at(go); t -= T[1];
    if (t < T[2]) { const d = ease(t / T[2]) * home, p = back.at(d); if (d < 3.4) return [p[0], p[1], -Math.PI / 2]; const k = Math.min(1, (d - 3.4) / 3.6); return [p[0], p[1], k < 1 ? -Math.PI / 2 - k * Math.PI / 2 : p[2]]; } t -= T[2];
    const k = Math.min(1, t / 2.6); return [van[0][0], van[0][1], Math.PI - Math.PI * k];
  }
  return { draw, size, gl, stops, seaStop, upStops, more, screen: (s, x, y, z) => [((x - y) * .8660254 - s.u) * s.ppm + s.ax, ((x + y) * .5 - z - s.v) * s.ppm + s.ay] };
}
