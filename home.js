/* Front page. Sets up the menu, the copy button and, when the page is .live,
   the drawing and the camera that follows the scroll. The drawing itself is in assets/home/. */
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
root.classList.add('js');

/* ---------- small things ---------- */
const email = $('#email'), said = $('#said');
$$('[data-email]').forEach(a => { a.href = email.href; });
const copy = $('#copy');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', () => navigator.clipboard.writeText(email.textContent).then(
    () => { said.textContent = 'Address copied.'; copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; said.textContent = ''; }, 2500); },
    () => { copy.textContent = 'Press and hold the address'; }));
}
const burger = $('.burger'), menu = $('#menu');
const setMenu = on => { burger.setAttribute('aria-expanded', on); menu.classList.toggle('show', on); };
burger.hidden = false;
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('show')) { setMenu(false); burger.focus(); } });

/* the choice between moving and still is made as the page opens; start again if it changes */
for (const q of ['(prefers-reduced-motion: reduce)', '(min-height: 560px)']) {
  const m = matchMedia(q), first = m.matches;
  m.addEventListener('change', () => setTimeout(() => { if (m.matches !== first && !matchMedia('print').matches) location.reload(); }, 900));
}

if (root.classList.contains('live')) live();

async function live() {
  /* ---------- folding rows, one open at a time. The page has two sets: the services, and things Jake has made ---------- */
  function fold(box) {
    const rows = [...box.querySelectorAll('.row')], first = $$('.row').indexOf(rows[0]);
    let open = -2, byScroll = -1;
    const show = i => {
      if (i === open) return;
      open = i;
      rows.forEach((r, k) => { r.classList.toggle('open', k === i); r.querySelector('button').setAttribute('aria-expanded', k === i); });
    };
    rows.forEach((row, i) => {
      const h = row.querySelector('h3'), b = document.createElement('button'), body = row.querySelector('.body');
      b.type = 'button'; b.append(...h.childNodes); b.insertAdjacentHTML('beforeend', '<span class="sign" aria-hidden="true"></span>');
      h.append(b); body.id = 'row-' + (first + i + 1); b.setAttribute('aria-controls', body.id);
      b.addEventListener('click', () => show(open === i ? -1 : i));
    });
    show(0);
    return { rows, show, scrolled: i => { if (i !== byScroll) { byScroll = i; show(i); } } };
  }
  const offer = $('.offer'), made = $('.made'), services = fold(offer), works = fold(made);

  /* ---------- where the scroll is, in screens ---------- */
  const stage = $('.stage'), canvas = $('#town'), hero = $('.hero');
  const under = $('.under'), wires = $('.wires'), held = $('.held'), labels = $$('.under li');
  let W, H, unit, phone, view;
  const measure = () => { W = stage.clientWidth; unit = hero.offsetHeight / 1.5; H = unit; phone = W < 900; };
  measure();
  const now = () => scrollY / unit;

  /* the made scene sits between the third service row and the closing words, which start X screens later because of it */
  const X = 8.6, MADE = 12.55, STEP = 1.55, LAST = 11.6 + X, TURN = i => MADE + .85 + (i - 1) * STEP; /* TURN: when row i opens by itself */
  const REST = i => MADE + .1 + i * STEP; /* a good moment to stop at row i */

  /* links inside the page go to the right moment of the scroll */
  const SPOT = { services: 1.85, prices: 1.85, layers: 7.8, made: REST(0), write: 12.75 + X, jake: 12.75 + X, main: 0 };
  function go(id, smooth) {
    const t = SPOT[id]; if (t === undefined) return false;
    const far = Math.abs(t - now()) > 3;
    scrollTo({ top: t * unit, behavior: smooth && !far ? 'smooth' : 'instant' });
    if (id === 'prices') services.show(0); if (id === 'made') works.show(0);
    const f = { services: '#offer-title', prices: '#offer-title', layers: '.under .go', made: '#made-title', write: '#close-title', jake: '#close-title', main: '#main' }[id];
    $(f).focus({ preventScroll: true });
    return true;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href').slice(1); if (go(id, true)) { e.preventDefault(); history.replaceState(null, '', '#' + id); }
  });
  addEventListener('hashchange', () => go(location.hash.slice(1)));
  if (SPOT[location.hash.slice(1)]) { go(location.hash.slice(1)); addEventListener('load', () => go(location.hash.slice(1)), { once: true }); }

  /* faded-out words can still be reached with the Tab key, so bring them into view when that happens */
  addEventListener('focusin', e => {
    const box = e.target.closest('.offer, .under, .held'); if (!box || !box.classList.contains('away')) return;
    const t = box === held ? 12.75 + X : box === under ? 7.8 : box === made ? REST(Math.max(0, works.rows.findIndex(r => r.contains(e.target)))) : e.target.getAttribute('aria-controls') === 'row-3' ? 10.9 : e.target.getAttribute('aria-controls') === 'row-2' ? 4.4 : 1.85;
    scrollTo({ top: t * unit, behavior: 'instant' });
  });

  /* ---------- the camera ---------- */
  /* u v: point of the town to look at, in meters. ppm: pixels per meter. ax ay: where that point lands.
     t0 t1: fade at the top. l0 l1: fade at the left. Fractions of the screen, turned into pixels. */
  function shots() {
    const cap = (a, b) => Math.min(a, b);
    return phone ? {
      wide: { u: -19.5, v: 1, ppm: Math.max(12.8, W / 40), ax: .5, ay: .75, t0: .41, t1: .53, l0: -2, l1: -1 },
      desk: { u: -25.6, v: -2, ppm: cap(W / 23, H / 46), ax: .5, ay: .845, t0: .62, t1: .69, l0: -2, l1: -1 },
      shop: { u: -22.5, v: -1.2, ppm: cap(W / 20, H / 42), ax: .5, ay: .82, t0: .55, t1: .63, l0: -2, l1: -1 },
      tile: { u: -25.8, v: 0, ppm: cap(W / 41, H / 92), ax: .5, ay: .585, t0: -2, t1: -1, l0: -2, l1: -1 },
      web: { u: -46.2, v: -38.6 }, porch: { u: -38.6, v: -31.2 }, music: { u: -32, v: -26.8 }, stage: { u: -18.6, v: -38.6 }, trio: { u: 3, v: -17 },
      far: { u: -8, v: -1, ppm: Math.max(6.4, W / 64), ax: .5, ay: .82, t0: .52, t1: .64, l0: -2, l1: -1 },
      end: { u: -4, v: 1, ppm: Math.max(6, W / 70), ax: .5, ay: .86, t0: .6, t1: .72, l0: -2, l1: -1 },
    } : {
      wide: { u: 0, v: 0, ppm: W / 76, ax: .5, ay: .655, t0: .35, t1: .5, l0: -2, l1: -1 },
      desk: { u: -25.6, v: -3, ppm: cap(W / 38, H / 20), ax: .705, ay: .54, t0: -2, t1: -1, l0: .403, l1: .475 },
      shop: { u: -22.4, v: -1.8, ppm: cap(W / 35, H / 18.5), ax: .72, ay: .55, t0: -2, t1: -1, l0: .403, l1: .475 },
      tile: { u: -25.8, v: 0, ppm: cap(H / 62, W / 66), ax: .5, ay: .425, t0: -2, t1: -1, l0: -2, l1: -1 },
      ...Object.fromEntries([['web', -45.4, -37.6, 20.5], ['porch', -38.2, -31.2, 18], ['music', -31.6, -27, 19], ['stage', -17.6, -38, 24], ['trio', 3.2, -17.4, 17]].map(([n, u, v, m]) => [n, { u, v, ppm: cap(W / (m * 1.5), H / (m * .86)), ax: .71, ay: .55, t0: -2, t1: -1, l0: .403, l1: .475 }])),
      far: { u: -7, v: -3, ppm: W / 112, ax: .68, ay: .56, t0: -2, t1: -1, l0: .37, l1: .53 },
      end: { u: -4, v: -1, ppm: W / 134, ax: .5, ay: .74, t0: .46, t1: .6, l0: -2, l1: -1 },
    };
  }
  const PLACES = ['web', 'porch', 'music', 'stage', 'trio'];
  let S = shots();
  /* On a phone the words sit above the drawing. Measure them, and give the drawing whatever is left. */
  let need = 0, floor = 0, need2 = 0, floor2 = 0, listEnd = 0, closeEnd = 0, heroEnd = 0;
  const readText = () => {
    const intro = $('.intro'), ends = $('.ends');
    heroEnd = Math.max(intro.offsetTop + intro.offsetHeight, $('h1').offsetTop + $('h1').offsetHeight - 12) + 4;
    S = shots();
    const w = heroEnd / H; if (w > S.wide.t0) Object.assign(S.wide, { t0: w, t1: w + .13, ay: phone ? w + (1 - w) * .58 : Math.max(S.wide.ay, w + (1 - w) * .46) });
    dirty = true;
    if (!phone) {
      const c = (ends.offsetTop + ends.offsetHeight + 4) / H, r = (offer.offsetLeft + offer.offsetWidth + 3) / W;
      if (c > S.end.t0) Object.assign(S.end, { t0: c, t1: c + .12, ay: Math.max(S.end.ay, c + (1 - c) * .5) });
      for (const n of ['desk', 'shop', 'far', ...PLACES]) if (r > S[n].l0) { S[n].l1 += r - S[n].l0; S[n].l0 = r; }
      return;
    }
    need = offer.offsetTop + offer.offsetHeight + 4; if (!floor) floor = need;
    const list = made.querySelector('.rows'); need2 = made.offsetTop + list.offsetTop + list.offsetHeight + 4; if (!floor2) floor2 = need2;
    listEnd = under.querySelector('ol').offsetTop + under.querySelector('ol').offsetHeight; closeEnd = $('.about').offsetTop + $('.about').offsetHeight + 4;
    dirty = true;
  };
  function phoneShots() {
    const f = floor / H, rest = H - floor, soft = Math.min(.09 * H, rest * .4) / H, room = H - listEnd - 58;
    Object.assign(S.desk, { ppm: Math.max(9, Math.min(W / 21, rest / 16.5)), ay: f + rest / H * .56, t0: f, t1: f + soft });
    Object.assign(S.shop, { ppm: Math.max(9.5, Math.min(W / 19, rest / 16)), ay: f + rest / H * .55, t0: f, t1: f + soft });
    Object.assign(S.far, { ay: f + rest / H * .52, t0: f, t1: f + soft });
    /* how much of each place, in meters across and up, should show in what is left under the rows */
    const g = floor2 / H, left = H - floor2, fade2 = Math.min(.07 * H, left * .2) / H;
    PLACES.forEach((n, i) => Object.assign(S[n], { ppm: Math.max(8, Math.min(W / [17, 14, 15, 18, 13][i], left / [12.5, 9.5, 10.5, 13, 9][i])), ax: left < 260 ? .58 : .5, ay: g + left / H * .54, t0: g, t1: g + fade2, l0: -2, l1: -1 }));
    S.tile.ppm = Math.min(W / 40, (room - 24) / 45); S.tile.ay = (listEnd + 22 + 14 * S.tile.ppm) / H;
    const c = closeEnd / H; Object.assign(S.end, { t0: c, t1: c + Math.min(.1, (1 - c) * .4), ay: c + (1 - c) * .6 });
  }
  const TIMES = [[0, 'wide'], [.12, 'wide'], [1.45, 'desk'], [3.5, 'desk', 1.06], [4.2, 'shop'], [5.25, 'shop', 1.04], [6.15, 'tile'], [9.75, 'tile'], [10.7, 'far'], [11.6, 'far', 1.03],
    ...PLACES.flatMap((n, i) => [[MADE + i * STEP, n], [MADE + i * STEP + (i === 4 ? LAST - MADE - 4 * STEP : 1), n, 1.04]]), [12.6 + X, 'end'], [14 + X, 'end']];
  const ease = k => k * k * (3 - 2 * k), clamp = k => Math.max(0, Math.min(1, k)), ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
  function camera(t) {
    if (phone) phoneShots();
    let i = 1; while (i < TIMES.length - 1 && TIMES[i][0] < t) i++;
    const [t0, n0, z0 = 1] = TIMES[i - 1], [t1, n1, z1 = 1] = TIMES[i], a = S[n0], b = S[n1], k = ease(clamp((t - t0) / (t1 - t0))), m = n => a[n] + (b[n] - a[n]) * k;
    const ppm = Math.exp(Math.log(a.ppm * z0) + (Math.log(b.ppm * z1) - Math.log(a.ppm * z0)) * k);
    /* keep the pan in step with the zoom so the building does not swing */
    const kk = n0 === n1 ? k : Math.abs(b.ppm * z1 - a.ppm * z0) > .5 ? (1 / ppm - 1 / (a.ppm * z0)) / (1 / (b.ppm * z1) - 1 / (a.ppm * z0)) : k, q = n => a[n] + (b[n] - a[n]) * kk;
    /* hero text scrolls away, so its fade follows it up */
    const up = t < 1.45 ? t * H : 0;
    /* the left side clears before the first heading comes up; the top clears before the closing words appear */
    const L = t < 1.45 ? ramp(t, .75, 1.14) : k, T = phone && t < 1.45 ? ramp(t, .75, 1.14) : t > LAST ? ramp(t, LAST + .15, LAST + .55) : k, mix = (n, c) => a[n] + (b[n] - a[n]) * c;
    return { u: q('u'), v: q('v'), ppm, ax: m('ax') * W, ay: m('ay') * H, f: [mix('t0', T) * H - up * (1 - T), mix('t1', T) * H - up * (1 - T), mix('l0', L) * W, mix('l1', L) * W] };
  }
  const GAP = () => phone ? 6.4 : 7.6;
  function state(t) {
    const s = camera(t);
    s.town = 1 - ramp(t, 5.35, 5.95) + ramp(t, 9.8, 10.35); s.lift = 0;
    s.gap = GAP() * (ramp(t, 6.05, 7.3) - ramp(t, 8.8, 9.7));
    s.route = 1; s.inner = clamp((t - 1.2) / 3.6); s.tip = s.inner < 1 || s.town < .5;
    /* the five places come up out of the ground as the scene begins, and go back before it ends */
    s.main = ramp(t, 11.68, 12.4) * (1 - ramp(t, LAST + .05, LAST + .6));
    /* the pink line walks from place to place, and is gone before the closing scene */
    const p = view.stops; let a = 0, b = p[0], k = ramp(t, 11.8, MADE);
    for (let i = 1; i < 5; i++) if (t > MADE + (i - 1) * STEP) { a = p[i - 1]; b = p[i]; k = ramp(t, MADE + (i - 1) * STEP + .8, MADE + i * STEP + .1); }
    s.walk = a + (b - a) * k; s.trail = ramp(t, 11.7, 12) * (1 - ramp(t, LAST, LAST + .35));
    return s;
  }

  /* ---------- words that follow the scroll ---------- */
  function words(t) {
    services.scrolled(t < 3.55 ? 0 : t < 9 ? 1 : 2);
    let w = 0; while (w < 4 && t > TURN(w + 1)) w++; works.scrolled(w);
    /* each picture loads when its row is the next one up */
    if (t > 10.4) works.rows.forEach((r, i) => { if (i <= w + 1) r.classList.add('near'); });
    offer.classList.toggle('away', t < 1.1 || (t > 5.3 && t < 10.15) || t > 11.65);
    made.classList.toggle('away', t < 12.05 || t > LAST + .05);
    held.classList.toggle('away', t < 12.08 + X);
    under.classList.toggle('away', !(t > 6.0 && t < 9.75));
  }

  /* ---------- lines, labels and icons around the layers ---------- */
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, p = wires) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const leads = labels.map(() => ({ l: el('line', {}), c: el('circle', { r: 3 }) }));
  const ART = ['M-7 -11h14v22h-14z M-7 -7h14 M-7 6h14 M-1 8.500h2', 'M-10 -8h20v13h-11l-5 5v-5h-4z M-5 -3h10 M-5 1h6', 'M-10 -8h20v17h-20z M-10 -3h20 M-5 -11v5 M5 -11v5 M-4 3l3 3 5-6', 'M-11 -6h5l2-3h8l2 3h5v14h-22z M-4 1a4 4 0 1 0 8 0a4 4 0 1 0-8 0'];
  const SPOTS = [[2.6, 11.4, 9.2], [4.2, 4.2, 9.4], [10.4, 2.4, 9], [17.4, 3.6, 8]];
  const chips = SPOTS.map((p, i) => {
    const l = el('line', {}), g = el('g', {}); const w = 21, d = 5, a = (x, y, z = 0) => ((x - y) * .866).toFixed(1) + ' ' + ((x + y) * .5 + z).toFixed(1);
    el('path', { class: 'chip-side', d: `M${a(-w, w)}L${a(w, w)}L${a(w, -w)}L${a(w, -w, d)}L${a(w, w, d)}L${a(-w, w, d)}z` }, g); el('path', { class: 'chip', d: `M${a(-w, -w)}L${a(w, -w)}L${a(w, w)}L${a(-w, w)}z`, style: 'fill:' + ['#ffd9e8', '#d6f1ea', '#fff0bd', '#d9ebff'][i] }, g);
    el('path', { class: 'chip-art', d: ART[i], transform: 'matrix(.866 .5 -.866 .5 0 0)' }, g); return { p, l, g };
  });
  const TX = -24.4, TY = 5.4, TS = 19;
  function wiring(s, t, time) {
    const k = clamp(s.gap / GAP()), on = t > 5.9 && t < 9.85; if (!on) return;
    leads.forEach((o, i) => {
      const z = i ? -.9 - .35 * (i - 1) - i * s.gap : 0, left = i % 2 === 0, p = left ? view.screen(s, TX, TY + TS, z) : view.screen(s, TX + TS, TY, z), a = ramp(k, .25 + i * .15, .5 + i * .15);
      labels[i].style.opacity = a;
      if (phone) { o.l.style.display = o.c.style.display = 'none'; labels[i].style.transform = ''; return; }
      o.l.style.display = o.c.style.display = '';
      const r = labels[i].offsetWidth, m = W * .05694, edge = left ? m + r + 14 : W - m - r - 14, x = edge + (p[0] - edge) * a;
      labels[i].style.transform = `translateY(${(p[1] - 13).toFixed(1)}px)`;
      o.l.setAttribute('x1', edge); o.l.setAttribute('x2', x); o.l.setAttribute('y1', p[1]); o.l.setAttribute('y2', p[1]); o.c.setAttribute('cx', p[0]); o.c.setAttribute('cy', p[1]); o.l.style.opacity = a; o.c.style.opacity = a;
    });
    chips.forEach((c, i) => {
      const a = ramp(k, .3 + i * .1, .7 + i * .1), f = view.screen(s, TX + c.p[0], TY + c.p[1], 1.4), h = c.p[2] * (phone ? .9 : 1) * (.6 + .4 * a) + Math.sin(time * 1.2 + i * 1.7) * .12, b = view.screen(s, TX + c.p[0], TY + c.p[1], h);
      c.g.style.opacity = c.l.style.opacity = a; c.g.setAttribute('transform', `translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) scale(${phone ? .62 : 1})`);
      c.l.setAttribute('x1', f[0]); c.l.setAttribute('x2', b[0]); c.l.setAttribute('y1', f[1]); c.l.setAttribute('y2', b[1] + 8);
    });
  }

  words(now());
  addEventListener('scroll', () => words(now()), { passive: true });

  /* ---------- draw ---------- */
  if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
  let mod;
  try {
    mod = await import('./assets/home/view.js');
    view = await mod.createView(canvas, { small: phone });
  } catch (e) { console.error(e); }
  if (!view) { root.classList.remove('live'); return; }

  let q = Math.min(devicePixelRatio || 1, 2); if (!phone && q < 1.5) q = 1.5;
  let cw = 0, ch = 0;
  const fit = () => { measure(); S = shots(); const h = stage.clientHeight; if (cw !== W || ch !== h) { cw = W; ch = h; view.size(W, h, q); } readText(); dirty = true; };
  let dirty = true, cur = now(), clock = 3, last = performance.now(), paused = false, slow = 0, count = 0;
  fit(); floor = need; floor2 = need2; addEventListener('resize', fit); { const o = new ResizeObserver(readText); o.observe(offer); o.observe(made); }
  document.fonts && document.fonts.ready.then(readText);
  canvas.addEventListener('webglcontextlost', () => { root.classList.remove('live'); view = null; });

  const still = $('#still'); still.hidden = false;
  const pause = on => { paused = on; still.setAttribute('aria-pressed', on); };
  still.addEventListener('click', () => { pause(!paused); count = -1e9; });

  function frame(ts) {
    if (!view) return;
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (ts - last) / 1000), want = now(), moving = Math.abs(want - cur) > .0004 || (phone && (Math.abs(need - floor) > .5 || Math.abs(need2 - floor2) > .5));
    /* half the frame rate is plenty while only the little people move */
    if (!moving && !dirty && (paused || dt < .03)) return;
    /* on a slow machine draw fewer pixels, and if that is not enough let the little people rest */
    if (!dirty && count++ > 4) {
      slow = slow * .85 + dt * .15;
      if (slow > (moving ? .034 : .055)) { slow = .02; count = 0; if (q > 1) { q = Math.max(1, q * .75); view.size(cw, ch, q); } else if (!moving && !paused) pause(true); }
    }
    last = ts; if (!paused) clock += dt;
    cur = Math.abs(want - cur) > 2.5 ? want : cur + (want - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(want - cur) < .0004) cur = want;
    floor += (need - floor) * (1 - Math.exp(-dt * 7)); if (Math.abs(need - floor) < .5) floor = need;
    floor2 += (need2 - floor2) * (1 - Math.exp(-dt * 7)); if (Math.abs(need2 - floor2) < .5) floor2 = need2;
    dirty = false;
    const s = state(cur); view.draw(s, clock); wiring(s, cur, clock);
    if (!stage.classList.contains('drawn')) stage.classList.add('drawn');
  }
  requestAnimationFrame(frame);
  /* used by the script that saves the still pictures, and for checking */
  window.townTools = { view, state, settled: () => cur === now(), pause };
}
