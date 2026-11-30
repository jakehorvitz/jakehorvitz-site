// Pinned acceptance check for the rooms rebuild (3D worlds v2). PINNED: do not edit.
// Implements spec docs/3d-worlds-v2/spec.md "Acceptance" items 1-13.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const URL = process.env.SITE_URL || 'http://127.0.0.1:4331/';
const ORIGIN = new globalThis.URL(URL).origin;
const SCENES = ['loader', 'stage', 'agents', 'wall', 'room-academic', 'room-jarvis', 'room-pipeline', 'room-songsheet',
  'room-vfx', 'room-claudex', 'album', 'how', 'campus', 'contact'];
const ROOMS = [['academic', 'Academic Master'], ['jarvis', 'JARVIS'], ['pipeline', 'Horvitz Pipeline'],
  ['songsheet', 'Songsheet'], ['vfx', 'VFX Studio'], ['claudex', 'Claudex']];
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
    check('1 scenes equals the 14 names in order', JSON.stringify(scenes) === JSON.stringify(SCENES), Array.isArray(scenes) ? scenes.join('>') : 'no __site.scenes');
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
    const bass = await page.evaluate(() => [...document.querySelectorAll('img,video,[style*="url("]')].some((el) => {
      const src = (el.currentSrc || el.src || el.getAttribute('poster') || '') + (getComputedStyle(el).backgroundImage || '');
      const r = el.getBoundingClientRect();
      return /campaign\/bass/.test(src) && r.width > 200 && r.height > 150 && r.bottom > 0 && r.top < innerHeight && (el.tagName !== 'IMG' || el.naturalWidth > 0);
    }));
    check('3 opening shows the red-bass photo (assets/img/campaign/bass)', bass);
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
    check('6 six project rooms exist in order', order.join() === ROOMS.map((r) => r[0]).join(), order.join(',') || 'none');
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
    check('7 every scene 1-13 has a [data-backdrop]', allPresent, bad.filter((x) => x.endsWith('missing')).join(','));
    check('7 every backdrop poster/still loads from assets/backdrops/', allLoad && allPresent, bad.filter((x) => /poster|tag/.test(x)).join(','));
    check('7 videos are muted, loop, playsinline and have a poster', vidOk && allPresent, bad.filter((x) => x.endsWith('video-attrs')).join(','));
    check('7 no backdrop file over 3 MB', sizeOk && allPresent, bad.filter((x) => /3MB|no-file/.test(x)).join(','));
    const dist = []; let colourOk = colours.length === 13 && colours.every(Boolean);
    if (colourOk) for (let i = 0; i < 12; i++) {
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

  await group('9 campus and contact', async () => {
    const campus = sceneBlock(page, 'campus'), contact = sceneBlock(page, 'contact');
    const ct = (await campus.count()) ? lc(await campus.textContent()) : '';
    check('9 campus room text present', ct.includes('campus ambassador') && ct.includes("tokin' jew"));
    const kt = (await contact.count()) ? lc(await contact.textContent()) : '';
    check('9 contact room text present', kt.includes('building something in music, entertainment, or ai? email me.'));
    const hrefs = await contact.evaluate((el) => [...el.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))).catch(() => []);
    check('9 contact mailto unchanged', hrefs.includes(MAILTO), hrefs.join(' '));
    check('9 contact LinkedIn unchanged', hrefs.includes(LINKEDIN));
    check('9 contact GitHub unchanged', hrefs.includes(GITHUB));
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
  check(`10 ${label}: still backdrops for all 13 rooms`, stills >= 13, 'stills=' + stills);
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
    check('11 phone: no .mp4 requested', !requests.some((u) => /\.mp4(\?|$)/.test(u)), requests.filter((u) => /\.mp4/.test(u)).slice(0, 2).join(' '));
    check('11 phone: no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    const foreign = sameOriginOnly(requests);
    check('12 phone: every request is same-origin', foreign.length === 0, foreign.slice(0, 3).join(' | '));
  });
  await ctx.close();
}

async function noWebgl() {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis'] });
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
  browser = await chromium.launch({ args: GL });
  await desktop(browser); await reduced(browser); await phone(browser);
  await browser.close(); browser = null;
  await noWebgl();
})()
  .catch((e) => check('acceptance script ran to completion', false, String(e.message || e).split('\n')[0]))
  .finally(async () => {
    await browser?.close().catch(() => {});
    const failed = results.filter((r) => !r.ok);
    console.log(`\nACCEPT V2 ${failed.length ? 'FAIL' : 'PASS'} (${failed.length ? failed.length : results.length}/${results.length})`);
    process.exit(failed.length ? 1 : 0);
  });
