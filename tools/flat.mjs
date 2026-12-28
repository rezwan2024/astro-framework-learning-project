#!/usr/bin/env node
/*
  Looks straight at a picture, screen or tile on two LIVE pages and compares corners, colors and brightness.
  A display that is turned in 3D is straightened first, so every corner and line can be compared like a flat drawing.

    node flat.mjs <refUrl> <refSelector> <myUrl> <mySelector> --corners "x,y x,y x,y x,y" --mycorners "..." --out clone-notes/checks/hero/flat
    node flat.mjs photos <refUrl> <refSelector> --corners "..." --files "a.jpg b.jpg" --out clone-notes/checks/hero/photos

  See README.md, "Corners, colors and photos".
*/
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const HELP = `node flat.mjs <refUrl> <refSelector> <myUrl> <mySelector> [options]
node flat.mjs photos <refUrl> <refSelector> --files "a.jpg b.jpg" [options]
  --corners "x,y x,y x,y x,y"   the four corners of the piece in page pixels from the section's top left corner: top left, top right,
                     bottom right, bottom left, where the straight sides would meet. Left out = the whole element
  --mycorners "..."  the same on the build, when it sits elsewhere
  --edge 0.08        how much around the piece is shown too (share of its size)
  --radius 0.22      size of the corner pieces that are enlarged (share of its size)
  --wait 6500        wait after loading, until animations have ended
  --width 1885 --height 942 --scale 2     the window
  --out <folder>`;
const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) { pos.push(args[i]); continue; } const n = args[i].slice(2); opt[n] = args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : true; }
const photos = pos[0] === 'photos'; if (photos) pos.shift();
if (pos.length < (photos ? 2 : 4)) { console.log(HELP); process.exit(args.length ? 1 : 0); }
const quad = (v) => { if (typeof v !== 'string') return null; const q = v.trim().split(/\s+/).map((p) => p.split(',').map(Number)); if (q.length !== 4 || q.flat().length !== 8 || q.flat().some((n) => !Number.isFinite(n))) throw new Error('corners need four points: "x,y x,y x,y x,y"'); return q; };
const refQuad = quad(opt.corners), myQuad = quad(opt.mycorners) ?? refQuad, scale = Number(opt.scale ?? 2), N = 1000, edge = Number(opt.edge ?? 0.08), radius = Number(opt.radius ?? 0.22);
const out = resolve(typeof opt.out === 'string' ? opt.out : 'clone-out'); mkdirSync(out, { recursive: true });
setTimeout(() => { console.log('stopped: longer than 100 seconds'); process.exit(1); }, 100000).unref();
const browser = await chromium.launch({ channel: 'chrome' });

async function look(url, selector, q) {
  const page = await (await browser.newContext({ viewport: { width: Number(opt.width ?? 1885), height: Number(opt.height ?? 942) }, deviceScaleFactor: scale })).newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.locator(selector).first().scrollIntoViewIfNeeded(); await page.waitForTimeout(Number(opt.wait ?? 6500));
  const b = await page.locator(selector).first().boundingBox(); if (!b) throw new Error(`${selector} is not visible on ${url}`);
  const c = (q ?? [[0, 0], [b.width, 0], [b.width, b.height], [0, b.height]]).map(([x, y]) => [(b.x + x) * scale, (b.y + y) * scale]);
  const shot = (await page.screenshot({ scale: 'device' })).toString('base64'); await page.context().close(); return { shot, c };
}
const bench = await browser.newPage(); await bench.goto('about:blank');
await bench.evaluate(() => {
  const load = async (b64, type = 'image/png') => createImageBitmap(await (await fetch(`data:${type};base64,${b64}`)).blob());
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const linear = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const lab = (r, g, b) => { const [R, G, B] = [r, g, b].map(linear), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  // Straightens the four-cornered piece c into a square of size n with a border of m
  window.flat = async ({ shot, c }, n, m) => {
    const im = await load(shot), [k, g] = canvas(im.width, im.height); g.drawImage(im, 0, 0); const src = g.getImageData(0, 0, im.width, im.height).data, W = im.width, H = im.height;
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = c, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, d = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / d, K = (dx1 * sy - sx * dy1) / d;
    const A = x1 - x0 + G * x1, B = x3 - x0 + K * x3, D = y1 - y0 + G * y1, E = y3 - y0 + K * y3, S = n + 2 * m, [o, q] = canvas(S, S), pic = q.createImageData(S, S), w = (t) => { t = Math.abs(t); return t < 1 ? 1.5 * t ** 3 - 2.5 * t * t + 1 : t < 2 ? -0.5 * t ** 3 + 2.5 * t * t - 4 * t + 2 : 0; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = (i + 0.5 - m) / n, v = (j + 0.5 - m) / n, z = G * u + K * v + 1, px = (A * u + B * v + x0) / z - 0.5, py = (D * u + E * v + y0) / z - 0.5, ix = Math.floor(px), iy = Math.floor(py); let r = 0, gg = 0, b = 0;
      for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) { const t = w(px - ix - x) * w(py - iy - y), p = (Math.min(H - 1, Math.max(0, iy + y)) * W + Math.min(W - 1, Math.max(0, ix + x))) * 4; r += src[p] * t; gg += src[p + 1] * t; b += src[p + 2] * t; }
      const p = (j * S + i) * 4; pic.data[p] = r; pic.data[p + 1] = gg; pic.data[p + 2] = b; pic.data[p + 3] = 255;
    }
    q.putImageData(pic, 0, 0); return o;
  };
  window.photo = async (b64, type) => { const im = await load(b64, type), s = Math.min(im.width, im.height), [o, g] = canvas(1000, 1000); g.imageSmoothingQuality = 'high'; g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 1000, 1000); o.real = `${im.width} x ${im.height}`; return o; };
  // Brightness 0-100, color strength, contrast, share of very dark and very light places, sharpness, and an 8 x 8 net of colors
  window.stats = (c, m = 0) => {
    const n = c.width - 2 * m, d = c.getContext('2d').getImageData(m, m, n, n).data, L = [], cells = Array.from({ length: 64 }, () => [0, 0, 0, 0]); let color = 0, sharp = 0, count = 0;
    for (let y = 1; y < n - 1; y += 2) for (let x = 1; x < n - 1; x += 2) { const p = (y * n + x) * 4, [l, a, b] = lab(d[p], d[p + 1], d[p + 2]); L.push(l); color += Math.hypot(a, b); count++; const at = (q) => 0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]; sharp += Math.abs(4 * at(p) - at(p - 4) - at(p + 4) - at(p - n * 4) - at(p + n * 4)); const cell = cells[Math.floor((y / n) * 8) * 8 + Math.floor((x / n) * 8)]; cell[0] += d[p]; cell[1] += d[p + 1]; cell[2] += d[p + 2]; cell[3]++; }
    L.sort((a, b) => a - b); const q = (t) => L[Math.floor(t * (L.length - 1))];
    return { bright: L.reduce((a, b) => a + b) / L.length, color: color / count, contrast: q(0.95) - q(0.05), dark: L.filter((l) => l < 20).length / L.length * 100, light: L.filter((l) => l > 80).length / L.length * 100, sharp: sharp / count, cells: cells.map((s) => s.slice(0, 3).map((v) => Math.round(v / s[3]))) };
  };
  window.apart = (a, b) => { const [p, q] = [lab(...a), lab(...b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  window.sheet = (list, wide, cell, gap = 6) => { const rows = Math.ceil(list.length / wide), [o, g] = canvas(wide * (cell + gap), rows * (cell + gap)); g.fillStyle = '#f0f'; g.fillRect(0, 0, o.width, o.height); g.imageSmoothingEnabled = list[0].length < 2; list.forEach(([c, x = 0, y = 0, s = c.width], i) => g.drawImage(c, x, y, s, s, (i % wide) * (cell + gap), Math.floor(i / wide) * (cell + gap), cell, cell)); return o; };
});
const save = async (name, handle) => writeFileSync(join(out, name), Buffer.from((await handle.evaluate((c) => c.toDataURL('image/png'))).split(',')[1], 'base64'));
const row = (name, s) => `${name.padEnd(28)} brightness ${s.bright.toFixed(1).padStart(5)}   color ${s.color.toFixed(1).padStart(5)}   contrast ${s.contrast.toFixed(1).padStart(5)}   very dark ${s.dark.toFixed(0).padStart(3)}%   very light ${s.light.toFixed(0).padStart(3)}%   sharpness ${s.sharp.toFixed(1).padStart(5)}`;
const m = Math.round(N * edge), text = [];

if (photos) {
  const ref = await look(pos[0], pos[1], refQuad), files = String(opt.files).trim().split(/\s+/), a = await bench.evaluateHandle(([s, n]) => window.flat(s, n, 0), [ref, N]), base = await bench.evaluate((c) => window.stats(c), a), list = [];
  for (const f of files) { const h = await bench.evaluateHandle(([b, t]) => window.photo(b, t), [readFileSync(f).toString('base64'), extname(f) === '.png' ? 'image/png' : extname(f) === '.webp' ? 'image/webp' : 'image/jpeg']), s = await bench.evaluate((c) => ({ ...window.stats(c), real: c.real }), h); list.push({ f, h, s, far: Math.abs(s.bright - base.bright) * 1.5 + Math.abs(s.color - base.color) + Math.abs(s.contrast - base.contrast) * 0.5 + Math.max(0, s.dark - base.dark) }); }
  list.sort((x, y) => x.far - y.far);
  text.push(row('reference', base), ...list.map((x) => `${row(basename(x.f), x.s)}   ${x.s.real}   distance ${x.far.toFixed(1)}${x.s.bright < base.bright - 5 ? '   <-- TOO DARK' : ''}${x.s.color < base.color - 8 ? '   <-- TOO PALE' : ''}`), '', 'Smaller distance = light and color closer to the reference. It says nothing about the face, the feeling or the pose: look at photos.png.');
  await save('photos.png', await bench.evaluateHandle((hs) => window.sheet(hs.map((c) => [c]), Math.min(5, hs.length), 380), [a, ...list.map((x) => x.h)]));
} else {
  const [A, B] = await Promise.all([look(pos[0], pos[1], refQuad), look(pos[2], pos[3], myQuad)]), [a, b] = await Promise.all([A, B].map((s) => bench.evaluateHandle(([s, n, m]) => window.flat(s, n, m), [s, N, m]))), [p, q] = await Promise.all([a, b].map((h) => bench.evaluate(([c, m]) => window.stats(c, m), [h, m])));
  await save('pair.png', await bench.evaluateHandle(([a, b]) => window.sheet([[a, 0], [b, 0]], 2, a.width, 10), [a, b]));
  await save('corners.png', await bench.evaluateHandle(([a, b, s]) => { const e = a.width - s; return window.sheet([[a, 0, 0, s], [a, e, 0, s], [a, e, e, s], [a, 0, e, s], [b, 0, 0, s], [b, e, 0, s], [b, e, e, s], [b, 0, e, s]], 4, 480); }, [a, b, Math.round(N * (radius + edge))]));
  const far = await bench.evaluate(([p, q]) => p.map((c, i) => window.apart(c, q[i])), [p.cells, q.cells]);
  text.push(row('reference', p), row('build', q), '', 'Color distance in an 8 x 8 net (below 3 = the eye sees no difference, above 10 = clearly another color):');
  for (let y = 0; y < 8; y++) text.push('  ' + far.slice(y * 8, y * 8 + 8).map((v) => v.toFixed(0).padStart(4)).join(''));
  text.push('', `average ${(far.reduce((x, y) => x + y) / 64).toFixed(1)}`, '', 'Colors, reference -> build:');
  far.map((v, i) => [v, i]).filter(([v]) => v > 5).sort((x, y) => y[0] - x[0]).slice(0, 12).forEach(([v, i]) => text.push(`  row ${(i >> 3) + 1}, column ${(i % 8) + 1}: rgb(${p.cells[i]}) -> rgb(${q.cells[i]})`));
}
writeFileSync(join(out, photos ? 'photos.txt' : 'flat.txt'), text.join('\n') + '\n'); console.log(text.join('\n') + `\n\nPictures are in ${out}`);
await browser.close();
