// PROPOSED acceptance check for round 3 (3D worlds v3). The owner has not approved it yet.
// A copy of the pinned scripts/accept-v2.mjs (spec docs/3d-worlds-v2/spec.md, items 1-13). Every check is
// unchanged except the ones listed here, each forced by one of the owner's round-3 notes
// (docs/3d-worlds-v3/feedback-3.md):
//
// CHANGED
// - SCENES: 14 -> 11 names. Notes 2, 4, 5 remove room-jarvis, how and campus. Check "1 scenes equals the 14
//   names" now reads "11 names"; check 1's scroll order uses the same list.
// - ROOMS: six -> five project rooms (note 2 removes the JARVIS room). "6 six project rooms" -> "6 five".
// - "3 opening shows the red-bass photo": note 1 turns the photo into particles. The photo now counts as shown
//   if either the <img> is visibly painted (opacity > 0.5, static modes) or a live particle canvas sampled from
//   assets/img/campaign/bass is on screen. The pinned version only measured the <img> box, so an invisible
//   <img> would have passed it; this version checks paint.
// - Check 7: "every scene 1-13" -> "every scene 1-10"; the neighbour-colour loop runs over 10 rooms (it was
//   hard-coded to 13 posters and 12 pairs). Thresholds unchanged.
// - Check 9: "campus room text present" is removed (note 5 removes the campus room). Contact checks unchanged.
// - Check 10: "still backdrops for all 13 rooms" -> "all 10 rooms" (stills >= 10).
//
// ADDED (each verifies a note; none relaxes an existing check)
// - 3 no 3D bass, no E/A/D/G or sound controls (note 1).
// - 3 scroll cue present at the opening and fades once scrolled (note 1).
// - 8b particle field (album room since round 3f): >= 20000 points, live, correlates with the red-bass photo (r >= 0.6).
// - 3 opening (round 3f): the one-stage band picture, with its silent loop on desktop.
// - 9 removed rooms and the "How I build" nav link are gone (notes 2, 4, 5).
// - 8b album player: no autoplay; Play starts the audio; pause stops it; end resets;
//   leaving the room pauses; the No Promises row highlights; an analyser draws from the audio (note 3).
// - 10 reduced / no WebGL: the opening is the still band picture, no loop, no particle canvas.
// - 11 phone: Play works with audio only and still requests no .mp4 (note 3 + existing phone rule).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const URL = process.env.SITE_URL || 'http://127.0.0.1:4331/';
const ORIGIN = new globalThis.URL(URL).origin;
const SCENES = ['loader', 'stage', 'agents', 'wall', 'room-academic', 'room-pipeline', 'room-songsheet',
  'room-vfx', 'room-claudex', 'album', 'contact'];
const ROOMS = [['academic', 'Academic Master'], ['pipeline', 'Horvitz Pipeline'],
  ['songsheet', 'Songsheet'], ['vfx', 'VFX Studio'], ['claudex', 'Claudex']];
const REMOVED = ['room-jarvis', 'how', 'campus'];
const AGENTS = ['bartok', 'jarvis', 'philosopher'];
const HEADLINE = 'I build the tools you need and run the operations behind them.';
const TRACKS = ['Feathering The Break', "It's Me Again", 'No Promises', 'Ay Dios Mio!'];
const SPOTIFY = 'https://open.spotify.com/album/36UPFN5p6rAQeGgXLT1TyU';
const APPLE = 'https://music.apple.com/us/album/corrections-and-reflections-feat-beau-chiasson-ep/1849159340';
const MAILTO = 'mailto:jakeharrisonhorvitz@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/jakehorvitz/';
const GITHUB = 'https://github.com/jakehorvitz';
const GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}
// Run a group of checks; if the body throws, record one clean FAIL instead of crashing.
async function group(name, fn) {
  try { await fn(); } catch (e) { check(`${name}: ran without error`, false, String(e.message || e).split('\n')[0].slice(0, 140)); }
}
const norm = (s) => String(s || '').replace(/\s+/g, ' ').replace(/[‘’]/g, "'").trim();
const lc = (s) => norm(s).toLowerCase();

async function open(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [], failed = [], requests = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => requests.push(r.url()));
  page.on('requestfailed', (r) => r.url().startsWith(ORIGIN) && failed.push(r.url()));
  page.on('response', (r) => r.url().startsWith(ORIGIN) && r.status() >= 400 && failed.push(r.status() + ' ' + r.url()));
  return { ctx, page, errors, failed, requests };
}
const site = (page, k) => page.evaluate((k) => window.__site?.[k], k).catch(() => undefined);
const ready = (page, t = 20000) => page.waitForFunction(() => window.__site?.ready === true, null, { timeout: t }).then(() => true, () => false);
const vis = (loc) => loc.first().isVisible().catch(() => false);
const sameOriginOnly = (reqs) => reqs.filter((u) => !/^(data:|blob:|about:)/.test(u) && !u.startsWith(ORIGIN));

// Scroll top to bottom, recording scene order and the scroll fraction range of each scene.
async function scrollThrough(page, steps = 150) {
  const seen = [], first = {}, last = {};
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f);
    await page.waitForTimeout(110);
    const s = await site(page, 'scene');
    if (seen[seen.length - 1] !== s) seen.push(s);
    if (typeof s === 'number') { if (!(s in first)) first[s] = f; last[s] = f; }
  }
  return { seen, first, last };
}
let RANGE = null;
const scrollToF = (page, f) => page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), f);
// Go to the middle of a scene using the ranges measured by the full scroll. Falls back to false if unknown.
async function goScene(page, idx) {
  if (!RANGE || !(idx in RANGE.first)) return false;
  await scrollToF(page, (RANGE.first[idx] + RANGE.last[idx]) / 2);
  await page.waitForTimeout(450);
  return true;
}
const sceneBlock = (page, name) => page.locator(`[data-scene="${name}"]`).first();
const centre = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, w: innerWidth, vis: r.width > 0 && r.height > 0 }; }).catch(() => null);
const inMiddleThird = (c) => c && c.x >= c.w / 3 && c.x <= (2 * c.w) / 3;

// Open a project detail from a control (by 'click' or 'key'); verify title, close with Escape, focus return.
async function openClose(page, ctl, title, how) {
  const detail = page.locator('[data-project-detail]').first();
  if (how === 'key') { await ctl.focus().catch(() => {}); await page.keyboard.press('Enter'); }
  else await ctl.click({ timeout: 4000 }).catch(() => {});
  const shown = await detail.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
  const has = shown && lc(await detail.innerText().catch(() => '')).includes(title.toLowerCase());
  await page.waitForTimeout(1500);
  const info = { shown, has };
  info.mid = inMiddleThird(await centre(page.locator('[data-project-screen]:visible').first().or(page.locator('[data-project-screen]').first())));
  await page.keyboard.press('Escape');
  info.closed = await detail.waitFor({ state: 'hidden', timeout: 4000 }).then(() => true, () => false);
  info.back = await ctl.evaluate((el) => document.activeElement === el || el.contains(document.activeElement)).catch(() => false);
  return info;
}

// Round 3f (owner: "put this as the starting thing instead of the particles switch em"): the opening shows the
// one-stage band picture; the red-bass particle field lives in the album room. Is the band picture painted at the opening?
async function openingPhoto(page) {
  return page.evaluate(() => {
    const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.width > 200 && r.height > 150 && r.bottom > 0 && r.top < innerHeight; };
    const opacity = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
    const img = [...document.querySelectorAll('[data-scene="stage"] [data-stage-photo] img')].some((el) => /album\/band\.jpg/.test(el.currentSrc || el.src) && el.naturalWidth > 0 && onScreen(el) && opacity(el) > 0.5);
    const v = document.querySelector('[data-scene="stage"] [data-stage-photo] video');
    return { img, video: v ? { paused: v.paused, t: v.currentTime, muted: v.muted, src: v.currentSrc.split('/').pop() } : null };
  });
}
// Correlate the rendered particle field with the photo it claims to be (luminance on a 32x20 grid,
// right 60% and top 75% of the frame, away from the feathered edge and the floor gradient).
async function particleCorrelation(page) {
  const box = await page.evaluate(() => { const c = document.querySelector('[data-scene="album"] canvas[data-particles]'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left, y: Math.max(0, r.top), w: r.width, h: Math.min(r.height, innerHeight) }; });
  if (!box || box.w < 100) return 0;
  await page.waitForTimeout(2600);
  const png = await page.screenshot({ clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
  return page.evaluate(async ({ b64 }) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const shot = await load('data:image/png;base64,' + b64);
    const el = document.querySelector('[data-scene="album"] [data-band-poster]');
    const photo = await load(el.currentSrc || el.src);
    const W = 32, H = 20, x0 = 0.4, y1 = 0.75;
    const grid = (draw) => { const c = document.createElement('canvas'); c.width = 400; c.height = 250; const g = c.getContext('2d'); draw(g, c); const d = g.getImageData(0, 0, c.width, c.height).data; const out = [];
      for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) { let s = 0, n = 0; const xa = Math.floor((x0 + (1 - x0) * gx / W) * c.width), xb = Math.floor((x0 + (1 - x0) * (gx + 1) / W) * c.width), ya = Math.floor(y1 * gy / H * c.height), yb = Math.floor(y1 * (gy + 1) / H * c.height);
        for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const i = (y * c.width + x) * 4; s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } out.push(s / n); } return out; };
    const a = grid((g, c) => g.drawImage(shot, 0, 0, c.width, c.height));
    const [px, py] = getComputedStyle(el).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const b = grid((g, c) => { const sc = Math.max(c.width / photo.naturalWidth, c.height / photo.naturalHeight); const dw = photo.naturalWidth * sc, dh = photo.naturalHeight * sc; g.drawImage(photo, (c.width - dw) * px, (c.height - dh) * py, dw, dh); });
    const m = (v) => v.reduce((p, q) => p + q, 0) / v.length; const ma = m(a), mb = m(b);
    let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
    return saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
  }, { b64: png.toString('base64') });
}

// ---------- desktop ----------
async function desktop(browser) {
  const { ctx, page, errors, failed, requests } = await open(browser);
  const t0 = Date.now();
  await page.goto(URL, { waitUntil: 'commit' });
  const loaderSeen = await page.locator('[data-loader]').first().waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false);
  const isReady = await ready(page);
  const tReady = Date.now() - t0;

  await group('1 loader', async () => {
    check('1 loader is shown on first paint', loaderSeen);
    check('1 site becomes ready', isReady);
    check('1 loader is gone once ready', isReady && !(await vis(page.locator('[data-loader]'))));
    check('1 WebGL canvas#world is running', (await site(page, 'webgl')) === true && (await page.locator('canvas#world').count()) === 1);
    const scenes = await site(page, 'scenes');
    check('1 scenes equals the 11 names in order', JSON.stringify(scenes) === JSON.stringify(SCENES), Array.isArray(scenes) ? scenes.join('>') : 'no __site.scenes');
    check('1 starts on scene 0', (await site(page, 'scene')) === 0);
    RANGE = await scrollThrough(page);
    const { seen } = RANGE;
    const inOrder = seen.length > 0 && seen.every((s, i) => i === 0 || s === seen[i - 1] + 1);
    check('1 scrolling top to bottom visits every scene index in order', inOrder && seen[0] === 0 && seen[seen.length - 1] === SCENES.length - 1, seen.join(','));
  });

  await group('2 removed', async () => {
    const html = lc(await page.evaluate(() => document.body.textContent));
    check('2 no "LIVE TONIGHT"', !html.includes('live tonight'));
    check('2 no "I taught myself to code to solve my own problems"', !html.includes('i taught myself to code to solve my own problems'));
    check('2 no request for assets/img/strip/', !requests.some((u) => u.includes('assets/img/strip/')));
    const head = await page.evaluate(() => [...document.querySelectorAll('[data-scene="stage"] img, [data-backdrop="stage"], [data-scene="stage"]')]
      .some((el) => /headshot/i.test((el.currentSrc || el.src || '') + (getComputedStyle(el).backgroundImage || '') + (el.className || ''))));
    check('2 no headshot image in the opening', !head && (await sceneBlock(page, 'stage').count()) > 0, 'needs [data-scene="stage"]');
  });

  await group('3 opening', async () => {
    await goScene(page, 1);
    const stage = sceneBlock(page, 'stage');
    check('3 opening has the headline', (await stage.count()) > 0 && lc(await stage.innerText().catch(() => '')).includes(HEADLINE.toLowerCase()));
    await scrollToF(page, 0); await page.waitForTimeout(300);
    const shown = await openingPhoto(page);
    check('3 opening shows the one-stage band picture (assets/img/album/band.jpg)', shown.img, JSON.stringify(shown));
    await page.waitForTimeout(1500);
    const loop = (await openingPhoto(page)).video;
    check('3 opening band loop plays silently under the headline', !!loop && !loop.paused && loop.t > 0.3 && loop.muted && loop.src === 'band.mp4', JSON.stringify(loop));
    const noBass = await page.evaluate(() => !document.querySelector('[data-bass], .stage-instrument, [data-string], [data-fret-string], .bass-sound')
      && ![...document.querySelectorAll('[data-scene="stage"] button')].some((b) => /^(E|A|D|G|Sound (on|off))$/.test(b.textContent.trim())));
    check('3 no 3D bass model, E/A/D/G or sound controls in the opening', noBass);
    const cue = page.locator('[data-scene="stage"] [data-scroll-cue]').first();
    const cueVisible = (await cue.count()) > 0 && /scroll/i.test(await cue.innerText().catch(() => '')) && (await cue.evaluate((el) => +getComputedStyle(el).opacity).catch(() => 0)) > 0.8;
    await scrollToF(page, 0.02); await page.waitForTimeout(1100);
    const cueGone = (await cue.evaluate((el) => +getComputedStyle(el).opacity).catch(() => 1)) < 0.05;
    await scrollToF(page, 0); await page.waitForTimeout(900);
    const cueBack = (await cue.evaluate((el) => +getComputedStyle(el).opacity).catch(() => 0)) > 0.8;
    check('3 scroll cue shows at the opening and fades once the visitor scrolls', cueVisible && cueGone && cueBack, `visible=${cueVisible} fades=${cueGone} returns=${cueBack}`);
    const html = norm(await page.evaluate(() => document.body.textContent));
    check('3 opening paragraph says "Thirteen projects"', /Thirteen projects, all built solo/.test(html) && !/Ten projects/.test(html));
  });

  await group('4 agents', async () => {
    const agents = AGENTS.map((a) => page.locator(`[data-agent="${a}"]`).first());
    const present = (await Promise.all(agents.map((l) => l.count()))).every((n) => n === 1);
    check('4 three agents present', present);
    if (!present || !RANGE || !(2 in RANGE.first)) { check('4 agents pop up one at a time in order', false, present ? 'agents scene not reached' : 'missing [data-agent]'); return; }
    await scrollToF(page, RANGE.first[2]); await page.waitForTimeout(500);
    const isIn = () => page.evaluate((ag) => ag.map((a) => document.querySelector(`[data-agent="${a}"]`)?.classList.contains('is-in')), AGENTS);
    const start = await isIn();
    check('4 none has is-in at the start of the agents room', start.every((v) => v === false), start.join(','));
    const order = [], firstAt = {}; let oneAtATime = true, prev = 0;
    const N = 36, f0 = RANGE.first[2], f1 = RANGE.last[3] ?? RANGE.last[2];
    for (let i = 0; i <= N; i++) {
      await scrollToF(page, f0 + ((f1 - f0) * i) / N); await page.waitForTimeout(160);
      const s = await isIn();
      s.forEach((v, k) => { if (v && !(AGENTS[k] in firstAt)) { firstAt[AGENTS[k]] = i; order.push(AGENTS[k]); } });
      const n = s.filter(Boolean).length;
      if (n > prev + 1) oneAtATime = false;
      prev = Math.max(prev, n);
    }
    check('4 scrolling adds is-in in order bartok, jarvis, philosopher', order.join() === AGENTS.join(), order.join(',') || 'none');
    check('4 agents arrive one at a time', oneAtATime && new Set(Object.values(firstAt)).size === 3, JSON.stringify(firstAt));
  });

  await group('5 wall', async () => {
    const count = await page.locator('[data-project]').count();
    check('5 wall has 13 project controls', count === 13, 'count=' + count);
    const focusable = await page.evaluate(() => [...document.querySelectorAll('[data-project]')].filter((e) => e.tabIndex >= 0).length);
    check('5 all 13 are keyboard focusable', focusable === 13, 'focusable=' + focusable);
    const slugs = await page.evaluate(() => [...document.querySelectorAll('[data-project]')].map((e) => e.getAttribute('data-project')));
    check('5 slugs include vfx and claudex', slugs.includes('vfx') && slugs.includes('claudex'), slugs.join(','));
    const titles = Object.fromEntries(ROOMS);
    for (const slug of ['vfx', 'claudex', 'academic']) {
      for (const how of ['click', 'key']) {
        const ctl = page.locator(`[data-project="${slug}"]`).first();
        const screen = page.locator(`[data-project-screen="${slug}"]`).first();
        if (!(await ctl.count()) || !(await screen.count())) { check(`5 wall ${slug} by ${how}`, false, 'missing [data-project] or [data-project-screen]'); continue; }
        await goScene(page, 3);
        const before = await centre(screen);
        const detail = page.locator('[data-project-detail]').first();
        if (how === 'key') { await ctl.focus().catch(() => {}); await page.keyboard.press('Enter'); } else await ctl.click({ timeout: 4000 }).catch(() => {});
        const shown = await detail.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
        await page.waitForTimeout(1800);
        const front = await screen.evaluate((el) => el.classList.contains('is-front')).catch(() => false);
        const after = await centre(screen);
        const has = shown && lc(await detail.innerText().catch(() => '')).includes(titles[slug].toLowerCase());
        await page.keyboard.press('Escape');
        const closed = await detail.waitFor({ state: 'hidden', timeout: 4000 }).then(() => true, () => false);
        const back = await ctl.evaluate((el) => document.activeElement === el || el.contains(document.activeElement)).catch(() => false);
        const fromSide = before && !inMiddleThird(before);
        check(`5 wall ${slug} by ${how}`, front && fromSide && inMiddleThird(after) && has && closed && back,
          `is-front=${front} fromSide=${!!fromSide} toMiddle=${!!inMiddleThird(after)} title=${has} closed=${closed} focusBack=${back}`);
      }
    }
  });

  await group('6 rooms', async () => {
    const order = await page.evaluate(() => [...document.querySelectorAll('[data-room]')].map((e) => e.getAttribute('data-room')));
    check('6 five project rooms exist in order', order.join() === ROOMS.map((r) => r[0]).join(), order.join(',') || 'none');
    for (const [slug, title] of ROOMS) {
      const room = page.locator(`[data-room="${slug}"]`).first();
      if (!(await room.count())) { check(`6 room ${slug}`, false, 'missing [data-room]'); continue; }
      await room.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(500);
      const shots = await room.evaluate((el) => [...el.querySelectorAll('img')].filter((i) => !i.closest('[data-backdrop]') && !/assets\/backdrops\//.test(i.currentSrc || i.src))
        .filter((i) => i.complete && i.naturalWidth >= 200).length);
      const hasTitle = lc(await room.innerText().catch(() => '') + ' ' + (await room.textContent().catch(() => ''))).includes(title.toLowerCase());
      const btn = page.locator(`[data-room-open="${slug}"]`).first();
      let opens = false;
      if (await btn.count()) {
        await btn.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(300);
        const r = await openClose(page, btn, title, 'click'); opens = r.shown && r.has && r.closed;
      }
      check(`6 room ${slug}: screenshot, title, opens right detail`, shots >= 1 && hasTitle && opens, `screens=${shots} title=${hasTitle} opens=${opens}`);
    }
  });

  await group('7 backdrops', async () => {
    const info = await page.evaluate(async (scenes) => {
      const out = [];
      for (const s of scenes) {
        const el = document.querySelector(`[data-backdrop="${s}"]`);
        if (!el) { out.push({ s, missing: true }); continue; }
        const tag = el.tagName;
        const poster = tag === 'VIDEO' ? el.getAttribute('poster') : (el.currentSrc || el.getAttribute('src'));
        const videoSrc = tag === 'VIDEO' ? (el.getAttribute('src') || el.getAttribute('data-src') || el.querySelector('source')?.getAttribute('src') || '') : '';
        out.push({ s, tag, poster, videoSrc, muted: el.muted || el.hasAttribute('muted'), loop: el.loop || el.hasAttribute('loop'),
          inline: el.hasAttribute('playsinline') || el.playsInline });
      }
      return out;
    }, SCENES.slice(1));
    const abs = (u) => new globalThis.URL(u, URL).href;
    let allPresent = true, allLoad = true, vidOk = true, sizeOk = true; const bad = []; const colours = [];
    for (const b of info) {
      if (b.missing) { allPresent = false; bad.push(b.s + ':missing'); colours.push(null); continue; }
      const posterUrl = b.poster ? abs(b.poster) : '';
      const underDir = (u) => u && abs(u).startsWith(ORIGIN + '/assets/backdrops/');
      const r = await page.evaluate(async ({ poster, scene }) => {
        const sizeOf = async (u) => { try { const r = await fetch(u, { method: 'HEAD' }); if (!r.ok) return null; const n = r.headers.get('content-length'); return n ? +n : -1; } catch { return null; } };
        const out = { poster: null, jpg: await sizeOf(`assets/backdrops/${scene}.jpg`), mp4: await sizeOf(`assets/backdrops/${scene}.mp4`), hsl: null };
        if (poster) {
          out.poster = await new Promise((res) => {
            const img = new Image(); img.onload = () => {
              try {
                const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 24, 24);
                const d = g.getImageData(0, 0, 24, 24).data; let R = 0, G = 0, B = 0; const n = d.length / 4;
                for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
                R /= n * 255; G /= n * 255; B /= n * 255;
                const mx = Math.max(R, G, B), mn = Math.min(R, G, B), L = (mx + mn) / 2, dl = mx - mn;
                const S = dl === 0 ? 0 : dl / (1 - Math.abs(2 * L - 1));
                let H = 0; if (dl) { if (mx === R) H = ((G - B) / dl) % 6; else if (mx === G) H = (B - R) / dl + 2; else H = (R - G) / dl + 4; H = (H * 60 + 360) % 360; }
                out.hsl = { H, S, L }; res(true);
              } catch { res(false); }
            }; img.onerror = () => res(false); img.src = poster;
          });
        }
        return out;
      }, { poster: posterUrl, scene: b.s });
      const posterLoads = !!r.poster && underDir(b.poster);
      if (!posterLoads) { allLoad = false; bad.push(b.s + ':poster'); }
      colours.push(r.hsl);
      if (b.tag === 'VIDEO') {
        if (!(b.muted && b.loop && b.inline && b.poster && (!b.videoSrc || underDir(b.videoSrc)))) { vidOk = false; bad.push(b.s + ':video-attrs'); }
      } else if (b.tag !== 'IMG') { allLoad = false; bad.push(b.s + ':tag'); }
      for (const n of [r.jpg, r.mp4]) if (n !== null && n > 3 * 1024 * 1024) { sizeOk = false; bad.push(b.s + ':>3MB'); }
      if (r.jpg === null && r.mp4 === null) { sizeOk = false; bad.push(b.s + ':no-file'); }
    }
    check('7 every scene 1-10 has a [data-backdrop]', allPresent, bad.filter((x) => x.endsWith('missing')).join(','));
    check('7 every backdrop poster/still loads from assets/backdrops/', allLoad && allPresent, bad.filter((x) => /poster|tag/.test(x)).join(','));
    check('7 videos are muted, loop, playsinline and have a poster', vidOk && allPresent, bad.filter((x) => x.endsWith('video-attrs')).join(','));
    check('7 no backdrop file over 3 MB', sizeOk && allPresent, bad.filter((x) => /3MB|no-file/.test(x)).join(','));
    const dist = []; let colourOk = colours.length === SCENES.length - 1 && colours.every(Boolean);
    if (colourOk) for (let i = 0; i < SCENES.length - 2; i++) {
      const a = colours[i], b = colours[i + 1];
      const dh = Math.min(Math.abs(a.H - b.H), 360 - Math.abs(a.H - b.H));
      const grey = a.S < 0.12 || b.S < 0.12;
      const ok = grey ? Math.abs(a.L - b.L) >= 0.2 : dh >= 25;
      if (!ok) { colourOk = false; dist.push(`${SCENES[i + 1]}/${SCENES[i + 2]}`); }
    }
    check('7 neighbouring rooms differ in dominant colour (>=25deg hue, or >=0.2 lightness if grey)', colourOk, dist.join(', ') || (colours.every(Boolean) ? '' : 'posters not sampled'));
  });

  await group('8 album', async () => {
    const album = sceneBlock(page, 'album');
    const txt = (await album.count()) ? lc(await album.textContent()) : '';
    check('8 album room has "Corrections and Reflections"', txt.includes('corrections and reflections'));
    check('8 album room has the four tracks', TRACKS.every((t) => txt.includes(t.toLowerCase())));
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href));
    check('8 Spotify and Apple Music listening links present', links.includes(SPOTIFY) && links.includes(APPLE));
    const cover = await page.evaluate(() => [...document.querySelectorAll('img')].some((i) => /assets\/img\/album\//.test(i.currentSrc || i.src) && !i.hasAttribute('data-photo') && !!i.closest('[data-scene="album"], #album')));
    check('8 album cover image present', cover);
    const photos = page.locator('[data-photo]');
    const n = await photos.count();
    const sizes = [];
    for (let i = 0; i < n; i++) {
      const p = photos.nth(i);
      await p.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(150);
      sizes.push(await p.evaluate((el) => (el.tagName === 'IMG' ? Math.max(el.naturalWidth, el.naturalHeight) : 0)).catch(() => 0));
    }
    check('8 at least four [data-photo], each at least 2000 px on its long side', sizes.filter((s) => s >= 2000).length >= 4 && sizes.length >= 4, sizes.join(',') || 'none');
  });

  await group('9 removed rooms and contact', async () => {
    const contact = sceneBlock(page, 'contact');
    const gone = await page.evaluate((names) => names.filter((n) => document.querySelector(`[data-scene="${n}"], [data-backdrop="${n}"]`)), REMOVED);
    const howLink = await page.evaluate(() => [...document.querySelectorAll('nav a')].some((a) => /how i build/i.test(a.textContent) || a.hash === '#how'));
    const jarvisWall = await page.evaluate(() => !!document.querySelector('[data-project="jarvis"]') && !!document.querySelector('[data-project="pipeline"]'));
    check('9 JARVIS, How I build and campus rooms are gone; nav has no How I build link; JARVIS and pipeline stay on the wall', gone.length === 0 && !howLink && jarvisWall, `left=${gone.join(',')} howLink=${howLink} wall=${jarvisWall}`);
    const kt = (await contact.count()) ? lc(await contact.textContent()) : '';
    check('9 contact room text present', kt.includes('building something in music, entertainment, or ai? email me.'));
    const hrefs = await contact.evaluate((el) => [...el.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))).catch(() => []);
    check('9 contact mailto unchanged', hrefs.includes(MAILTO), hrefs.join(' '));
    check('9 contact LinkedIn unchanged', hrefs.includes(LINKEDIN));
    check('9 contact GitHub unchanged', hrefs.includes(GITHUB));
  });

  await group('8b album player', async () => {
    const before = await page.evaluate(() => { const a = document.querySelector('[data-preview]'); return a ? { paused: a.paused, t: a.currentTime } : null; });
    check('8b album audio never autoplays', !!before && before.paused && before.t === 0, JSON.stringify(before));
    const idx = SCENES.indexOf('album');
    if (!(await goScene(page, idx))) await sceneBlock(page, 'album').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    const field = await page.evaluate(() => window.__site?.particles || null);
    const corr = await particleCorrelation(page);
    check('8b album particle field is live, dense (>= 20000 points) and reads as the photo (r >= 0.6)', !!field?.live && field.count >= 20000 && /campaign\/bass/.test(field.src || '') && corr >= 0.6,
      `live=${field?.live} count=${field?.count} r=${corr.toFixed(2)}`);
    const btn = page.locator('[data-scene="album"] [data-play]').first();
    const label = (await btn.count()) ? norm(await btn.innerText()) : '';
    const poster = await page.evaluate(() => { const i = document.querySelector('[data-band-poster]'); return !!i && /assets\/img\/campaign\/bass\.jpg/.test(i.currentSrc || i.src) && i.naturalWidth >= 1280; });
    const caption = lc(await sceneBlock(page, 'album').textContent());
    check('8b red-bass photo and one "Play No Promises" control; "The real photos" caption', label === 'Play No Promises' && poster && caption.includes('the real photos'), `label="${label}" poster=${poster}`);
    const state = () => page.evaluate(() => { const a = document.querySelector('[data-preview]'); const v = document.querySelector('[data-band] video');
      const m = document.querySelector('[data-band-meter]'); let bars = 0;
      if (m) { const g = m.getContext('2d'); const d = g.getImageData(0, 0, m.width, Math.max(1, m.height - 4)).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) bars++; }
      return { t: a.currentTime, paused: a.paused, vPaused: v ? v.paused : null, vT: v ? v.currentTime : null, vSrc: v ? v.currentSrc : '', pressed: document.querySelector('[data-play]').getAttribute('aria-pressed'),
        row: document.querySelector('[data-track="no-promises"]')?.classList.contains('is-playing'), time: document.querySelector('[data-play-time]')?.textContent.trim(), bars }; });
    await btn.click();
    await page.waitForTimeout(2600);
    const on = await state();
    check('8b Play starts the audio (no video in the album room)', !on.paused && on.t > 1 && on.vPaused === null && on.pressed === 'true', JSON.stringify(on));
    check('8b while playing, the No Promises row is highlighted and elapsed time shows', on.row === true && /^0:0[1-9]/.test(on.time || ''), `row=${on.row} time=${on.time}`);
    check('8b an analyser on the audio draws the level line', on.bars > 20, `bars=${on.bars}`);
    await btn.click(); await page.waitForTimeout(500);
    const off = await state(); await page.waitForTimeout(600); const off2 = await state();
    check('8b pressing again pauses the audio', off.paused && off.pressed === 'false' && Math.abs(off2.t - off.t) < 0.01, JSON.stringify(off));
    // The test server (python http.server) has no Range support, so the media cannot seek; run the rest of
    // the preview at 16x instead to reach its natural end.
    await page.evaluate(() => { document.querySelector('[data-preview]').playbackRate = 16; });
    await btn.click(); await page.waitForTimeout(3600);
    await page.evaluate(() => { document.querySelector('[data-preview]').playbackRate = 1; });
    const end = await state();
    check('8b when the preview ends, the control resets', end.paused && end.pressed === 'false' && end.t < 0.5 && !end.row && norm(await btn.innerText()) === 'Play No Promises', JSON.stringify(end));
    await btn.click(); await page.waitForTimeout(1200);
    await goScene(page, 3); await page.waitForTimeout(800);
    const away = await state();
    check('8b scrolling out of the album room pauses the music', away.paused && away.vPaused !== false, JSON.stringify(away));
  });

  await group('13 contrast', async () => {
    const bad = []; let measured = 0;
    for (let idx = 1; idx < SCENES.length; idx++) {
      const name = SCENES[idx];
      const block = sceneBlock(page, name);
      if (!(await block.count())) { bad.push(`${name}:missing`); continue; }
      if (!(await goScene(page, idx))) await block.scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(250);
      const els = await block.evaluateHandle((el) => [...el.querySelectorAll('p, li, figcaption, dd')]
        .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return (e.innerText || '').trim().length > 12 && r.width > 20 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && cs.visibility !== 'hidden' && cs.display !== 'none'; })
        .slice(0, 5));
      const n = await els.evaluate((a) => a.length);
      if (!n) { bad.push(`${name}:no-visible-text`); continue; }
      for (let k = 0; k < n; k++) {
        const h = await els.evaluateHandle((a, k) => a[k], k);
        const m = await h.evaluate((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
          return { x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(r.width, innerWidth - Math.max(0, r.left)), h: Math.min(r.height, innerHeight - Math.max(0, r.top)), color: cs.color }; });
        if (m.w < 4 || m.h < 4) { bad.push(`${name}#${k}:offscreen`); continue; }
        await page.addStyleTag({ content: '[data-scene], [data-scene] * { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; text-decoration-color: transparent !important; }' }).then(async (tag) => {
          await page.waitForTimeout(60);
          const png = await page.screenshot({ clip: { x: m.x, y: m.y, width: m.w, height: m.h } });
          await tag.evaluate((t) => t.remove());
          const ratio = await page.evaluate(async ({ b64, color }) => {
            const img = new Image(); await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = 'data:image/png;base64,' + b64; });
            const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
            const d = g.getImageData(0, 0, c.width, c.height).data; let R = 0, G = 0, B = 0; const cnt = d.length / 4;
            for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; }
            const bg = [R / cnt, G / cnt, B / cnt];
            const mm = color.match(/[\d.]+/g).map(Number); const a = mm.length > 3 ? mm[3] : 1;
            const fg = [0, 1, 2].map((i) => mm[i] * a + bg[i] * (1 - a));
            const lum = (v) => { const [r, g2, b] = v.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g2 + 0.0722 * b; };
            const l1 = lum(fg), l2 = lum(bg); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          }, { b64: png.toString('base64'), color: m.color });
          measured++;
          if (ratio < 4.5) bad.push(`${name}#${k}:${ratio.toFixed(2)}`);
        });
      }
    }
    check('13 body text contrast >= 4.5:1 against its backdrop in every room', bad.length === 0 && measured >= 13, `measured=${measured} ${bad.slice(0, 6).join(' ')}`);
  });

  await group('12 desktop', async () => {
    check('12 no console or page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    check('12 no missing local files', failed.length === 0, failed.slice(0, 3).join(' | '));
    const foreign = sameOriginOnly(requests);
    check('12 every request is same-origin', foreign.length === 0, foreign.slice(0, 3).join(' | '));
    check('12 first interactive under 4 s', isReady && tReady < 4000, `${tReady} ms`);
  });
  await ctx.close();
}

// Shared text-readable + stillness assertions for the static fallbacks (item 10).
async function staticChecks(page, label, requests) {
  const blocks = await page.evaluate((scenes) => scenes.slice(1).map((s) => {
    const el = document.querySelector(`[data-scene="${s}"]`);
    return el ? { s, len: (el.textContent || '').trim().length } : { s, len: -1 };
  }), SCENES);
  const missing = blocks.filter((b) => b.len < 20).map((b) => b.s);
  check(`10 ${label}: every room's text is present`, missing.length === 0, missing.join(','));
  const hidden = [];
  for (const b of blocks) {
    if (b.len < 20) continue;
    const loc = sceneBlock(page, b.s);
    await loc.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(120);
    const ok = await loc.evaluate((el) => { let e = el, op = 1; while (e) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; op *= +cs.opacity; e = e.parentElement; } const r = el.getBoundingClientRect(); return op > 0.8 && r.width > 10 && r.height > 10; }).catch(() => false);
    if (!ok) hidden.push(b.s);
  }
  check(`10 ${label}: every room's text is readable (visible)`, hidden.length === 0 && missing.length === 0, hidden.join(','));
  const playing = await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused && !v.ended).length);
  check(`10 ${label}: no video plays`, playing === 0, 'playing=' + playing);
  check(`10 ${label}: no .mp4 requested`, !requests.some((u) => /\.mp4(\?|$)/.test(u)), requests.filter((u) => /\.mp4/.test(u)).slice(0, 2).join(' '));
  const stills = await page.evaluate(() => [...document.querySelectorAll('[data-backdrop]')].filter((e) => e.tagName === 'IMG' ? e.complete && e.naturalWidth > 0 : !!e.getAttribute('poster')).length);
  check(`10 ${label}: still backdrops for all 10 rooms`, stills >= SCENES.length - 1, 'stills=' + stills);
  await scrollToF(page, 0); await page.waitForTimeout(300);
  const op = await openingPhoto(page);
  const canvases = await page.locator('canvas[data-particles]').count();
  check(`10 ${label}: opening is the still band picture (no loop), and no particle field anywhere`, op.img && !op.video && canvases === 0, JSON.stringify({ ...op, canvases }));
}

async function reduced(browser) {
  const { ctx, page, errors, requests } = await open(browser, { reducedMotion: 'reduce' });
  await group('10 reduced', async () => {
    await page.goto(URL);
    check('10 reduced: site becomes ready', await ready(page));
    check('10 reduced motion is detected', (await site(page, 'reducedMotion')) === true);
    await staticChecks(page, 'reduced motion', requests);
    await scrollToF(page, 0.5); await page.waitForTimeout(300);
    const a = await page.screenshot(); await page.waitForTimeout(700); const b = await page.screenshot();
    check('10 reduced: no camera travel, page is still at rest', Buffer.compare(a, b) === 0);
    check('10 reduced: no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  });
  await ctx.close();
}

async function phone(browser) {
  const { ctx, page, errors, requests } = await open(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await group('11 phone', async () => {
    await page.goto(URL);
    check('11 phone: site becomes ready', await ready(page));
    await scrollThrough(page, 40);
    check('11 phone: no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const n = await page.locator('[data-project]').count();
    let reach = 0; const off = [];
    for (let i = 0; i < n; i++) {
      const c = page.locator('[data-project]').nth(i);
      await c.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(80);
      const ok = await c.evaluate((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 10 && r.height > 10 && r.left >= -1 && r.right <= innerWidth + 1 && cs.visibility !== 'hidden' && cs.display !== 'none'; }).catch(() => false);
      if (ok) reach++; else off.push(i);
    }
    check('11 phone: all 13 projects reachable', n === 13 && reach === 13, `count=${n} reachable=${reach}`);
    const play = page.locator('[data-scene="album"] [data-play]').first();
    await play.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(300);
    await play.tap().catch(() => play.click());
    await page.waitForTimeout(2200);
    const ph = await page.evaluate(() => { const a = document.querySelector('[data-preview]'); return { t: a.currentTime, paused: a.paused, videos: document.querySelectorAll('[data-band] video').length }; });
    check('11 phone: Play No Promises plays the audio over the still photo (no video)', !ph.paused && ph.t > 0.8 && ph.videos === 0, JSON.stringify(ph));
    check('11 phone: no .mp4 requested', !requests.some((u) => /\.mp4(\?|$)/.test(u)), requests.filter((u) => /\.mp4/.test(u)).slice(0, 2).join(' '));
    check('11 phone: no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    const foreign = sameOriginOnly(requests);
    check('12 phone: every request is same-origin', foreign.length === 0, foreign.slice(0, 3).join(' | '));
  });
  await ctx.close();
}

async function noWebgl() {
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--disable-gpu', '--disable-3d-apis'] });
  const { ctx, page, errors, requests } = await open(browser);
  await group('10 no-webgl', async () => {
    await page.goto(URL);
    check('10 no WebGL: page still becomes ready', await ready(page));
    check('10 no WebGL: reports webgl false', (await site(page, 'webgl')) === false);
    const len = (await page.evaluate(() => document.body.innerText)).length;
    check('10 no WebGL: page is not blank', len > 1500, `${len} chars`);
    await staticChecks(page, 'no WebGL', requests);
    check('10 no WebGL: no uncaught errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  });
  await ctx.close(); await browser.close();
}

let browser;
(async () => {
  browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: GL });
  await desktop(browser); await reduced(browser); await phone(browser);
  await browser.close(); browser = null;
  await noWebgl();
})()
  .catch((e) => check('acceptance script ran to completion', false, String(e.message || e).split('\n')[0]))
  .finally(async () => {
    await browser?.close().catch(() => {});
    const failed = results.filter((r) => !r.ok);
    console.log(`\nACCEPT V3 ${failed.length ? 'FAIL' : 'PASS'} (${failed.length ? failed.length : results.length}/${results.length})`);
    process.exit(failed.length ? 1 : 0);
  });
