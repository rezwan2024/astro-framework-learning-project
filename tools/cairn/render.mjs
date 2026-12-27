/*
  Runs render.html in Chrome and saves the layers of the /animation picture to src/assets/animation/.

  Playwright is only needed for this script, so it is not part of the site's packages:
    npm install --no-save playwright
    node tools/cairn/render.mjs                    full quality, slow
    node tools/cairn/render.mjs --draft /tmp/out   small and grainy, to judge the picture first
*/
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const draft = process.argv.includes('--draft');
const out = draft ? process.argv.at(-1) : here('../../src/assets/animation');
const only = process.env.VIEW ? [process.env.VIEW] : ['wide', 'tall'];
const samples = Number(process.env.SAMPLES ?? (draft ? 60 : 84));
const START = 2.0; // Which lamp the still picture uses, counted from 0. The page starts here too.
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => console.log(m.text()));
page.on('pageerror', (e) => console.log(e.message));
await page.goto('file://' + here('./render.html'));
const info = await page.evaluate(() => window.INFO);
console.log(info.gpu, info.stones.map((n) => n.toFixed(2)).join(' '));

// Removes single bright grains: no pixel may be brighter than its second brightest neighbor.
function clean(px, w, h) {
  const out = px.slice();
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let c = 0; c < 3; c++) {
    let a = 0, b = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue;
      const v = px[((y + j) * w + x + i) * 3 + c];
      if (v > a) { b = a; a = v; } else if (v > b) b = v;
    }
    const k = (y * w + x) * 3 + c;
    if (px[k] > b) out[k] = b;
  }
  return out;
}

const enc = (v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2));
// The same film curve as the page's shader (src/scripts/cairn.ts), so the still and the canvas match.
const film = (x) => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);

for (const view of only) {
  const still = [];
  let size;
  for (const [i, name] of info.layers.entries()) {
    if (process.env.LAYERS && !process.env.LAYERS.split(',').includes(name)) continue;
    const t = Date.now();
    const r = await page.evaluate((a) => window.renderLayer(...a), [view, name, samples, draft ? 60 : 260, draft ? 0.4 : 1]);
    const px = clean(new Float32Array(new Uint8Array(Buffer.from(r.data, 'base64')).buffer), r.w, r.h);
    size = { width: r.w, height: r.h, channels: 3 };
    const save = (buf, file) => sharp(buf, { raw: size }).webp({ quality: 91, smartSubsample: true }).toFile(`${out}/${view}-${file}.webp`);
    const layer = Buffer.alloc(px.length);
    for (let k = 0; k < px.length; k++) layer[k] = enc(px[k] / info.RANGE);
    await save(layer, name);
    const weight = i === 0 ? 1 : Math.max(0, 1 - Math.abs(i - 1 - START));
    if (weight) for (let k = 0; k < px.length; k++) still[k] = (still[k] ?? 0) + weight * px[k];
    console.log(view, name, ((Date.now() - t) / 1000).toFixed(1) + ' s');
  }
  const pic = Buffer.alloc(still.length);
  for (let k = 0; k < still.length; k++) pic[k] = enc(film(still[k]));
  await sharp(pic, { raw: size }).webp({ quality: 92, smartSubsample: true }).toFile(`${out}/${view}-still.webp`);
}
await browser.close();
