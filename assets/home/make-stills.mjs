/* Saves the still pictures used before the drawing loads, with reduced motion and without JavaScript.
   Run it again after changing the drawing:
     python3 -m http.server 8123        (in the site folder)
     node assets/home/make-stills.mjs   (needs Playwright with Chromium) */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = new URL('.', import.meta.url).pathname, site = process.argv[2] || 'http://localhost:8123/';
const NO = [-2, -1, -2, -1], base = { town: 1, lift: 0, gap: 0, route: 1, inner: 1, tip: false, f: NO };
const JOBS = [
  /* name, page size, scale, quality, camera (null takes the page's own opening view) */
  ['hero.webp', 1440, 900, 1.5, .74, null],
  ['hero-s.webp', 390, 844, 2, .74, null],
  ['company.webp', 1000, 827, 1.5, .74, { u: -25, v: -1.6, ppm: 34, ax: 500, ay: 430 }],
  ['layers.webp', 867, 1000, 1.5, .8, { u: -25.9, v: 0, ppm: 20, ax: 433, ay: 310, town: 0, gap: 7.6, tip: true }],
  ['made.webp', 1000, 827, 1.5, .74, { u: -20.5, v: -29.5, ppm: 16.6, ax: 500, ay: 420, main: 1, walk: 1, trail: 1 }],
  ['district.webp', 1600, 800, 1.25, .72, { u: -4, v: -4, ppm: 12.2, ax: 800, ay: 400, f: [0, 130, -2, -1] }],
];
/* add a file name at the end to make only that one */
const only = JOBS.filter(j => !process.argv[3] || j[0] === process.argv[3]);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const one = async (w, h, jobs) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(site); await page.waitForFunction('window.townTools', null, { timeout: 90000 });
  for (const [name, w, h, k, quality, cam] of jobs) {
    const data = await page.evaluate(({ w, h, k, quality, cam, base }) => {
      const { view, state } = window.townTools, c = document.getElementById('town'); view.size(w, h, k); view.draw(cam ? { ...base, ...cam } : state(0), 7.4); return c.toDataURL('image/webp', quality);
    }, { w, h, k, quality, cam, base });
    const buf = Buffer.from(data.split(',')[1], 'base64'); writeFileSync(here + name, buf); console.log(name, Math.round(buf.length / 1024) + ' KB');
  }
};
await Promise.all([one(1440, 900, only.filter(j => j[0] !== 'hero-s.webp')), one(390, 844, only.filter(j => j[0] === 'hero-s.webp'))]);
await browser.close();
