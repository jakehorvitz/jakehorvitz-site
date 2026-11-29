// Pinned acceptance check for the 3D worlds rebuild. PINNED: do not edit.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const URL = process.env.SITE_URL || 'http://127.0.0.1:4321/';
const PROJECTS = ['Academic Master', 'Invisible Portal', 'Album Particles', 'Songsheet', 'JARVIS', 'Horvitz Pipeline',
  'Pi-kadelic Brain', 'Shavit Rootman', "Michael's Jarvis", 'Zero-Knowledge Client Intake', 'Campaign Analytics'];
const COPY = ['I build the tools you need and run the operations behind them.', 'Three agents. They draft, I send.',
  'Bartok', 'The Philosopher', 'Corrections and Reflections', 'Every one of these runs in production for a real user.',
  'One person, Claude Code, and a pipeline that does not let me skip steps.', 'Acceptance-verified loops',
  'Building something in music, entertainment, or AI? Email me.'];
const GL = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
}
const norm = (s) => s.replace(/\s+/g, ' ').replace(/[‘’]/g, "'").trim();

async function open(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [], failed = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('requestfailed', (r) => r.url().startsWith(URL) && failed.push(r.url()));
  page.on('response', (r) => r.url().startsWith(URL) && r.status() >= 400 && failed.push(r.status() + ' ' + r.url()));
  return { ctx, page, errors, failed };
}
const site = (page, k) => page.evaluate((k) => window.__site?.[k], k);
async function scrollThrough(page, steps = 60) {
  const seen = [];
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((f) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * f), i / steps);
    await page.waitForTimeout(120);
    const s = await site(page, 'scene');
    if (seen[seen.length - 1] !== s) seen.push(s);
  }
  return seen;
}

async function desktop(browser) {
  const { ctx, page, errors, failed } = await open(browser);
  await page.goto(URL, { waitUntil: 'commit' });
  const loaderSeen = await page.locator('[data-loader]').first().waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false);
  check('loader is shown on first paint', loaderSeen);
  await page.waitForFunction(() => window.__site?.ready === true, null, { timeout: 20000 });
  check('site becomes ready', true);
  check('loader is gone once ready', !(await page.locator('[data-loader]').first().isVisible().catch(() => false)));
  check('WebGL world is running', (await site(page, 'webgl')) === true && (await page.locator('canvas#world').count()) === 1);

  const scenes = await site(page, 'scenes');
  check('at least 6 named scenes', Array.isArray(scenes) && scenes.length >= 6, (scenes || []).join(' > '));
  check('starts on scene 0', (await site(page, 'scene')) === 0);
  const top = await page.screenshot();
  const seen = await scrollThrough(page);
  const inOrder = seen.every((s, i) => i === 0 || s === seen[i - 1] + 1);
  check('scrolling visits every scene in order', inOrder && seen[0] === 0 && seen[seen.length - 1] === scenes.length - 1, seen.join(','));
  const bottom = await page.screenshot();
  check('the picture changes as you travel', Buffer.compare(top, bottom) !== 0 && top.length > 20000 && bottom.length > 20000, `png ${top.length}/${bottom.length}`);
  check('page is tall enough to be a scroll journey', (await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)) >= 6);

  const mail = page.locator('a[href^="mailto:"]').last();
  check('email link is visible in the finale', await mail.isVisible());
  check('GitHub link present', (await page.locator('a[href*="github.com/jakehorvitz"]').count()) > 0);

  const text = norm(await page.evaluate(() => document.body.innerText));
  const html = norm(await page.evaluate(() => document.body.textContent));
  for (const c of COPY) check(`copy kept: "${c.slice(0, 44)}"`, html.toLowerCase().includes(c.toLowerCase()));
  check('real text is DOM text, not only canvas', text.length > 1500, `${text.length} chars`);

  const cards = page.locator('[data-project]');
  check('11 project controls', (await cards.count()) === 11, 'count=' + (await cards.count()));
  let opened = 0;
  for (const title of PROJECTS) {
    const card = page.locator('[data-project]', { hasText: title }).first();
    if (!(await card.count())) { check(`project present: ${title}`, false); continue; }
    await card.scrollIntoViewIfNeeded();
    await card.focus();
    const focused = await card.evaluate((el) => document.activeElement === el);
    await page.keyboard.press('Enter');
    const detail = page.locator('[data-project-detail]').first();
    const ok = await detail.waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
    const has = ok && norm(await detail.innerText()).toLowerCase().includes(title.toLowerCase());
    await page.keyboard.press('Escape');
    const closed = await detail.waitFor({ state: 'hidden', timeout: 4000 }).then(() => true, () => false);
    const back = await card.evaluate((el) => document.activeElement === el);
    const pass = focused && has && closed && back;
    if (pass) opened++;
    check(`project opens and closes by keyboard: ${title}`, pass, `focus=${focused} detail=${has} closed=${closed} focusBack=${back}`);
  }
  check('all 11 projects open', opened === 11);
  check('no console or page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  check('no missing local files', failed.length === 0, failed.slice(0, 3).join(' | '));
  await ctx.close();
}

async function reduced(browser) {
  const { ctx, page, errors } = await open(browser, { reducedMotion: 'reduce' });
  await page.goto(URL);
  await page.waitForFunction(() => window.__site?.ready === true, null, { timeout: 20000 });
  check('reduced motion is detected', (await site(page, 'reducedMotion')) === true);
  const html = norm(await page.evaluate(() => document.body.textContent)).toLowerCase();
  check('reduced motion keeps every project', PROJECTS.every((p) => html.includes(p.toLowerCase())));
  const a = await page.screenshot(); await page.waitForTimeout(700); const b = await page.screenshot();
  check('reduced motion page is still at rest', Buffer.compare(a, b) === 0);
  check('reduced motion has no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

async function phone(browser) {
  const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto(URL);
  await page.waitForFunction(() => window.__site?.ready === true, null, { timeout: 20000 });
  await scrollThrough(page, 20);
  check('phone: no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  check('phone: 11 projects', (await page.locator('[data-project]').count()) === 11);
  check('phone: email link reachable', await page.locator('a[href^="mailto:"]').last().isVisible());
  check('phone: no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

async function noWebgl() {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis'] });
  const { page, errors } = await open(browser);
  await page.goto(URL);
  const ready = await page.waitForFunction(() => window.__site?.ready === true, null, { timeout: 20000 }).then(() => true, () => false);
  check('no WebGL: page still becomes ready', ready);
  check('no WebGL: reports webgl false', (await site(page, 'webgl')) === false);
  const html = norm(await page.evaluate(() => document.body.innerText)).toLowerCase();
  check('no WebGL: projects still readable', PROJECTS.every((p) => html.includes(p.toLowerCase())));
  check('no WebGL: no uncaught errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await browser.close();
}

let browser;
(async () => {
  browser = await chromium.launch({ args: GL });
  await desktop(browser); await reduced(browser); await phone(browser);
  await browser.close(); browser = null;
  await noWebgl();
})()
  .catch((e) => check('acceptance script ran to completion', false, e.message.split('\n')[0]))
  .finally(async () => {
    await browser?.close();
    const failed = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
    process.exit(failed.length ? 1 : 0);
  });
