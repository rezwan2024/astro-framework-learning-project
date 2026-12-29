#!/usr/bin/env node
/*
  Finds soft shadows and glows that the eye almost misses, on two LIVE pages. A floor shadow is often only 2 to 30 steps darker than
  a white page. This script stretches those few steps over the full range, so both shadows become clearly visible, and measures them.

    node shade.mjs <refUrl> <refSelector> <myUrl> <mySelector> --part 0,400,1200,120 --out clone-notes/checks/hero/shade

  See README.md, "Soft shadows".
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const HELP = `node shade.mjs <refUrl> <refSelector> <myUrl> <mySelector> [options]
  --part x,y,w,h     the piece to look at, in page pixels from the section's top left corner (default: the whole section)
  --page             count --part from the page's top left corner. Use it when the two sections do not begin at the same place
  --mypart x,y,w,h   when the piece sits elsewhere on the build
  --range 40         how many steps from the background count as shadow. Everything further away is an object
  --cell 12          size of one field in the net, in page pixels
  --at 0.2,1,2       also stop the film at these seconds and compare the shadow there
  --wait 6500        wait after loading, until animations have ended
  --width 1885 --height 942 --scale 1     the window. --phone = 375 x 812 at scale 3
  --out <folder>`;
const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) { pos.push(args[i]); continue; } const n = args[i].slice(2); opt[n] = args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : true; }
if (pos.length < 4) { console.log(HELP); process.exit(args.length ? 1 : 0); }
const four = (n) => { if (typeof opt[n] !== 'string') return null; const v = opt[n].split(',').map(Number); if (v.length !== 4 || v.some((x) => !Number.isFinite(x))) throw new Error(`--${n} needs four numbers: x,y,w,h`); return v; };
const part = four('part'), mine = four('mypart') ?? part, range = Number(opt.range ?? 40), cell = Number(opt.cell ?? 12), times = typeof opt.at === 'string' ? opt.at.split(',').map(Number) : [];
const size = opt.phone ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: Number(opt.width ?? 1885), height: Number(opt.height ?? 942) }, deviceScaleFactor: Number(opt.scale ?? 1) }, scale = size.deviceScaleFactor;
const out = resolve(typeof opt.out === 'string' ? opt.out : 'clone-out'); mkdirSync(out, { recursive: true });
setTimeout(() => { console.log('stopped: longer than 100 seconds'); process.exit(1); }, 100000).unref();
const browser = await chromium.launch({ channel: 'chrome' });

async function look(url, selector, p) {
  const page = await (await browser.newContext(size)).newPage(), shots = [], missed = [];
  await page.goto(url, { waitUntil: 'load' }); const el = page.locator(selector).first(); await el.scrollIntoViewIfNeeded();
  // The films are kept by hand: some pages take the <video> away when it has ended
  if (times.length) await page.waitForFunction((s) => { const r = document.querySelector(s), v = r?.matches('video') ? r : r?.querySelector('video'); if (v && v.readyState >= 2) { window.__film = v; return true; } return false; }, selector, { timeout: 15000 }).catch(() => {});
  const shot = async () => { const b = opt.page ? await page.evaluate(() => ({ x: -scrollX, y: -scrollY, width: innerWidth, height: innerHeight })) : await el.boundingBox(); if (!b) throw new Error(`${selector} is not visible on ${url}`); const [x, y, w, h] = p ?? [0, 0, b.width, b.height]; return (await page.screenshot({ clip: { x: b.x + x, y: b.y + y, width: w, height: h }, scale: 'device' })).toString('base64'); };
  for (const t of times) {
    const ok = await page.evaluate(async (t) => { const v = window.__film; if (!v?.isConnected) return false; v.pause(); if (Math.abs(v.currentTime - t) > 0.001) await new Promise((r) => { v.addEventListener('seeked', r, { once: true }); v.currentTime = t; setTimeout(r, 3000); }); await new Promise((r) => setTimeout(r, 250)); return Math.abs(v.currentTime - t) < 0.05; }, t);
    if (!ok) missed.push(t); shots.push(await shot());
  }
  if (times.length) await page.evaluate(() => window.__film?.play()?.catch(() => {}));
  await page.waitForTimeout(Number(opt.wait ?? 6500)); shots.push(await shot()); await page.context().close(); return { shots, missed };
}
const [A, B] = await Promise.all([look(pos[0], pos[1], part), look(pos[2], pos[3], mine)]), bench = await browser.newPage(), text = [];
for (const [n, s] of [['reference', A], ['build', B]]) if (s.missed.length) text.push(`${n}: the film could not be stopped at ${s.missed.join(', ')} s. Do not trust these moments.`);
for (const [i, name] of [...times.map((t) => `${t}s`), 'end'].entries()) {
  const r = await bench.evaluate(async ([a, b, range, cell]) => {
    const px = async (s) => { const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height); };
    const [A, B] = await Promise.all([a, b].map(px)), W = Math.min(A.width, B.width), H = Math.min(A.height, B.height), at = (I, x, y) => { const p = (y * I.width + x) * 4; return [I.data[p], I.data[p + 1], I.data[p + 2]]; };
    // Background = the most frequent color
    const bg = [A, B].map((I) => { const m = new Map(); for (let p = 0; p < I.data.length; p += 4) { const k = (I.data[p] << 16) | (I.data[p + 1] << 8) | I.data[p + 2]; m.set(k, (m.get(k) ?? 0) + 1); } const k = [...m].sort((x, y) => y[1] - x[1])[0][0]; return [k >> 16, (k >> 8) & 255, k & 255]; });
    const c = document.createElement('canvas'), gap = 8; c.width = W; c.height = H * 3 + gap * 2; const g = c.getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, c.height);
    const pics = [0, 1, 2].map(() => g.createImageData(W, H)), cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), net = Array.from({ length: cols * rows }, () => [0, 0, 0, [0, 0, 0], [0, 0, 0]]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = (y * W + x) * 4, v = [at(A, x, y), at(B, x, y)], d = v.map((k, i) => k.map((t, j) => bg[i][j] - t)), deep = d.map((k) => (k[0] + k[1] + k[2]) / 3);
      [0, 1].forEach((i) => { d[i].forEach((t, j) => (pics[i].data[q + j] = 255 - (t / range) * 255)); pics[i].data[q + 3] = 255; });
      const object = d.some((k) => k.some((t) => Math.abs(t) > range)), diff = deep[1] - deep[0], s = Math.min(255, Math.abs(diff) * (510 / range));
      const o = object ? [150, 150, 150] : diff < 0 ? [255, 255 - s, 255 - s] : [255 - s, 255 - s, 255]; o.forEach((t, j) => (pics[2].data[q + j] = t)); pics[2].data[q + 3] = 255;
      if (!object) { const n = net[Math.floor(y / cell) * cols + Math.floor(x / cell)]; n[0]++; n[1] += deep[0]; n[2] += deep[1]; d.forEach((k, i) => k.forEach((t, j) => (n[3 + i][j] += t))); }
    }
    pics.forEach((p, i) => g.putImageData(p, 0, i * (H + gap)));
    return { png: c.toDataURL('image/png').split(',')[1], bg, cols, rows, net: net.map(([n, a, b, x, y]) => (n < (cell * cell) / 3 ? null : [a / n, b / n, x.map((t) => t / n), y.map((t) => t / n)])) };
  }, [A.shots[i], B.shots[i], range, Math.round(cell * scale)]);
  writeFileSync(join(out, `shade-${name}.png`), Buffer.from(r.png, 'base64'));
  const used = r.net.map((n, k) => n && { x: (k % r.cols) * cell, y: Math.floor(k / r.cols) * cell, n }).filter((n) => n && (n.n[0] > 0.3 || n.n[1] > 0.3)), sum = (f) => used.reduce((t, u) => t + f(u.n), 0) / (used.length || 1);
  text.push(`== ${name}`, `background: reference rgb(${r.bg[0]}), build rgb(${r.bg[1]})`, `shadow fields ${used.length}   average depth: reference ${sum((n) => n[0]).toFixed(2)}, build ${sum((n) => n[1]).toFixed(2)}   average difference ${sum((n) => Math.abs(n[0] - n[1])).toFixed(2)} steps${sum((n) => Math.abs(n[0] - n[1])) > 1 ? '   <-- LOOK HERE' : ''}`);
  for (const [label, dir] of [['too light on the build', -1], ['too dark on the build', 1]]) { const l = used.filter((u) => (u.n[1] - u.n[0]) * dir > 1).sort((p, q) => (q.n[1] - q.n[0]) * dir - (p.n[1] - p.n[0]) * dir); text.push(`${label}: ${l.length} fields`, ...l.slice(0, 10).map((u) => `  at ${u.x},${u.y}: reference ${u.n[0].toFixed(1)} (red ${u.n[2][0].toFixed(1)}, green ${u.n[2][1].toFixed(1)}, blue ${u.n[2][2].toFixed(1)})   build ${u.n[1].toFixed(1)} (red ${u.n[3][0].toFixed(1)}, green ${u.n[3][1].toFixed(1)}, blue ${u.n[3][2].toFixed(1)})`)); }
  text.push('');
}
writeFileSync(join(out, 'shade.txt'), text.join('\n')); console.log(text.join('\n') + `Pictures are in ${out}  (top: reference, middle: build, bottom: red = shadow missing on the build, blue = too much, gray = objects)`);
await browser.close();
