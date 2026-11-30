import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(process.argv[2] || 'http://127.0.0.1:4323/');
await page.waitForFunction(() => window.__site?.ready === true);
for (const href of ['#agents', '#projects', '#album', '#contact']) {
  await page.click(`.nav-links a[href="${href}"]`);
  await page.waitForTimeout(3500);
  console.log(href, await page.evaluate((h) => ({ y: scrollY, top: document.querySelector(h).offsetTop, scene: window.__site.scenes[window.__site.scene] }), href));
}
await browser.close();
