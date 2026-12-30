/* Saves the still pictures used before the drawing loads, with reduced motion and without JavaScript.
   Run it again after changing the drawing:
     python3 -m http.server 8123        (in the site folder)
     node assets/home/make-stills.mjs   (needs Playwright with Chromium) */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = new URL('.', import.meta.url).pathname, site = process.argv[2] || 'http://localhost:8123/';
const NO = [-2, -1, -2, -1], base = { town: 1, lift: 0, gap: 0, route: 1, inner: 1, tip: false, f: NO };
const ALL = { main: 1, about: 1, walk: 1, trail: 1, sea: 1, up: 1, over: 1, tips: [0, 0, 0] };
const JOBS = [
  /* name, page size, scale, quality, camera (null takes the page's own opening view) */
  ['hero.webp', 1440, 900, 1.5, .74, null],
  ['hero-s.webp', 390, 844, 2, .74, null],
  ['company.webp', 1000, 827, 1.5, .74, { u: -25, v: -1.6, ppm: 34, ax: 500, ay: 430 }],
  ['layers.webp', 867, 1000, 1.5, .8, { u: -25.9, v: 0, ppm: 20, ax: 433, ay: 310, town: 0, gap: 7.6, tip: true }],
  ['made.webp', 1000, 827, 1.5, .74, { u: -20.5, v: -29.5, ppm: 16.6, ax: 500, ay: 420, main: 1, walk: 1, trail: 1 }],
  ['me.webp', 1000, 827, 1.5, .74, { u: 28.5, v: -34.5, ppm: 23, ax: 500, ay: 420, ...ALL, sea: 0, over: 0 }],
  ['district.webp', 1600, 800, 1.25, .72, { u: -16, v: -21, ppm: 10.7, ax: 800, ay: 400, f: [0, 90, -2, -1], ...ALL, whole: 1 }],
  ['og.jpg', 1200, 630, 1.5, .9, { u: -14, v: -16, ppm: 8.6, ax: 600, ay: 400, f: [185, 275, -2, -1], ...ALL, whole: 1 }],
];
/* add a file name at the end to make only that one */
const only = JOBS.filter(j => !process.argv[3] || j[0] === process.argv[3]);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
/* the picture people see when the link is shared: the headline over the whole town */
const share = async town => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } }); await page.goto(site + 'assets/home/OFL-geist.txt');
  await page.setContent(`<style>@font-face{font-family:A;src:url(${site}assets/home/geist-serif.woff2)}@font-face{font-family:B;src:url(${site}assets/home/geist-sans.woff2);font-weight:100 900}
    *{margin:0}body{width:1200px;height:630px;position:relative;background:linear-gradient(#e3f1fc,#f4fafe 45%,#fff 90%);color:#17181c}img{position:absolute;inset:0;width:1200px;height:630px}
    h1{position:absolute;left:62px;top:44px;font:400 82px/1 A;letter-spacing:-.045em}p{position:absolute;left:760px;top:58px;width:400px;font:400 25px/1.36 B;letter-spacing:-.01em}b{font-weight:580}</style>
    <img src="${town}"><h1>You do the work.<br>I build the rest.</h1><p><b>Jake Horvitz</b><br>Websites, AI tools and consulting for small home-service companies</p>`);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); await page.screenshot({ path: here + 'og.jpg', type: 'jpeg', quality: 84 }); await page.close(); console.log('og.jpg');
};
const one = async (w, h, jobs) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(site); await page.waitForFunction('window.townTools', null, { timeout: 90000 }); await page.evaluate('townTools.view.more()');
  for (const [name, w, h, k, quality, cam] of jobs) {
    const data = await page.evaluate(({ name, w, h, k, quality, cam, base }) => {
      const { view, state } = window.townTools, c = document.getElementById('town'); view.size(w, h, k); view.draw(cam ? { ...base, ...cam } : state(0), 7.4); return c.toDataURL(name === 'og.jpg' ? 'image/png' : 'image/webp', quality);
    }, { name, w, h, k, quality, cam, base });
    if (name === 'og.jpg') { await share(data); continue; }
    const buf = Buffer.from(data.split(',')[1], 'base64'); writeFileSync(here + name, buf); console.log(name, Math.round(buf.length / 1024) + ' KB');
  }
};
await Promise.all([one(1440, 900, only.filter(j => j[0] !== 'hero-s.webp')), only.some(j => j[0] === 'hero-s.webp') && one(390, 844, only.filter(j => j[0] === 'hero-s.webp'))]);
await browser.close();
