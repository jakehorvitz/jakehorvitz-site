// Exercise controls the acceptance check samples only partly: all 13 wall dialogs, every nav link, the scroll cue link.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const URL = process.argv[2] || 'http://127.0.0.1:4323/';
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto(URL);
await page.waitForFunction(() => window.__site?.ready === true);
await page.waitForTimeout(800);
const out = [];
const n = await page.locator('[data-project]').count();
for (let i = 0; i < n; i++) {
  const ctl = page.locator('[data-project]').nth(i);
  const name = (await ctl.innerText()).replace(/\s+/g, ' ').replace(/^\d+ /, '').replace(' ↗', '').trim();
  await page.evaluate(() => document.querySelector('#projects').scrollIntoView());
  await page.waitForTimeout(300);
  await ctl.click();
  const shown = await page.locator('[data-project-detail]').waitFor({ state: 'visible', timeout: 4000 }).then(() => true, () => false);
  const title = shown ? (await page.locator('#project-dialog-title').innerText().catch(() => '')).trim() : '';
  const nav = await page.locator('.car-controls').count();
  await page.keyboard.press('Escape');
  const closed = await page.locator('[data-project-detail]').waitFor({ state: 'hidden', timeout: 4000 }).then(() => true, () => false);
  out.push(`${shown && closed && title.toLowerCase() === name.toLowerCase() ? 'OK  ' : 'BAD '} dialog ${name} -> "${title}" carousels=${nav}`);
}
for (const href of ['#agents', '#projects', '#album', '#contact', '#top']) {
  await page.click(`.nav-links a[href="${href}"], .mark[href="${href}"]`);
  await page.waitForTimeout(1600);
  const where = await page.evaluate(() => window.__site.scenes[window.__site.scene]);
  const current = await page.evaluate(() => document.querySelector('.nav-links a[aria-current]')?.getAttribute('href') || null);
  out.push(`nav ${href} -> scene ${where}, aria-current ${current}`);
}
await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(900);
await page.click('[data-scroll-cue]'); await page.waitForTimeout(1600);
out.push(`scroll cue -> scene ${await page.evaluate(() => window.__site.scenes[window.__site.scene])}`);
out.push(`errors: ${JSON.stringify(errors)}`);
console.log(out.join('\n'));
await browser.close();
