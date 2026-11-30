// Screenshot every scene at desktop and phone size. Usage: node shots.mjs <outdir> [url] [only-scenes-comma]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const out = process.argv[2];
const URL = process.argv[3] || 'http://127.0.0.1:4323/';
const only = process.argv[4] ? process.argv[4].split(',') : null;
const fs = await import('node:fs');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function run(label, opts) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.goto(URL);
  await page.waitForFunction(() => window.__site?.ready === true, null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  const scenes = await page.evaluate(() => window.__site.scenes);
  for (let i = 1; i < scenes.length; i++) {
    if (only && !only.includes(scenes[i])) continue;
    await page.evaluate((name) => {
      const el = document.querySelector(`#journey > [data-scene="${name}"]`);
      const span = Math.max(0, el.offsetHeight - innerHeight);
      window.scrollTo(0, name === 'stage' ? 0 : el.offsetTop + span * 0.35);
    }, scenes[i]);
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${out}/${String(i).padStart(2, '0')}-${scenes[i]}${label}.jpg`, type: 'jpeg', quality: 82 });
    if (scenes[i] === 'stage' && !label) {
      for (const f of [0.22, 0.45]) {
        await page.evaluate((f) => { const el = document.querySelector('#journey > [data-scene="stage"]'); window.scrollTo(0, (el.offsetHeight - innerHeight) * f); }, f);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${out}/${f === 0.45 ? 'stage-scattered' : 'stage-scattered-early'}.jpg`, type: 'jpeg', quality: 82 });
      }
      await page.mouse.move(1000, 400); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
      await page.mouse.move(1010, 380, { steps: 5 }); await page.waitForTimeout(700);
      await page.screenshot({ path: `${out}/stage-pointer.jpg`, type: 'jpeg', quality: 82 });
      await page.mouse.move(5, 5);
    }
    if (scenes[i] === 'album' && !label) {
      await page.click('[data-play]'); await page.waitForTimeout(3500);
      await page.screenshot({ path: `${out}/album-playing.jpg`, type: 'jpeg', quality: 82 });
      await page.click('[data-play]');
    }
  }
  console.log(label || 'desktop', 'errors:', errs.slice(0, 5));
  await ctx.close();
}
await run('', { viewport: { width: 1440, height: 900 } });
await run('-phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await browser.close();
