/*
  Makes the hero pictures and films of /roomview from the 3D devices in render.html.

    node tools/roomview/render.mjs screens            the pictures on the device screens
    node tools/roomview/render.mjs draft /tmp/out     a few moments as PNG, to judge before the full run
    node tools/roomview/render.mjs                    stills and films into src/assets/roomview and public/films

  Needs Google Chrome, ffmpeg, and Playwright, which is not part of the site's packages:
    npm install --no-save playwright-core     (or set PLAYWRIGHT to a folder that has it)
*/
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { chromium } = createRequire(process.env.PLAYWRIGHT ? join(process.env.PLAYWRIGHT, 'x.js') : import.meta.url)('playwright-core');
const [mode = 'full', folder] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = createServer((q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
  try { const body = readFileSync(join(root, path)); r.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body); } catch { r.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}/tools/roomview/`;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const FPS = 60, k = 2;

async function open(page) { page.on('console', (m) => console.log(m.text())); page.on('pageerror', (e) => console.log('page error:', e.message)); await page.goto(base + 'render.html'); await page.waitForFunction(() => window.READY, null, { timeout: 30000 }); }
const frame = async (page, name, t, size = k, big = 1) => Buffer.from((await page.evaluate(async ([n, t, k, big]) => { window.draw(n, t, k); const c = window.grab(n, big); const b = await new Promise((r) => c.toBlob(r, 'image/png')); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, [name, t, size * big, big])), 'base64');

if (mode === 'screens') {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 1.5 });
  await page.goto(base + 'screens.html'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  for (const id of ['clock', 'call', 'smile', 'home', 'music', 'flowers']) await page.locator('#' + id).screenshot({ path: join(root, 'tools/roomview/screens', id + '.png') });
} else if (mode === 'draft') {
  mkdirSync(folder, { recursive: true }); const page = await browser.newPage(); await open(page);
  const times = process.env.TIMES ? JSON.parse(process.env.TIMES) : { wide: [0, 1.066, 1.333, 1.466, 1.733, 3.733], tall: [0, 0.75, 1.25, 1.625, 3] };
  for (const [name, list] of Object.entries(times)) for (const t of list) await sharp(await frame(page, name, t)).toFile(join(folder, `${name}-${String(Math.round(t * 1000)).padStart(4, '0')}.png`));
} else if (mode === 'probe') {   // to measure: which place of which device each pixel shows
  mkdirSync(folder, { recursive: true }); const page = await browser.newPage(); await open(page); await page.evaluate(() => window.probe(true));
  const times = process.env.TIMES ? JSON.parse(process.env.TIMES) : { wide: [9], tall: [9] };
  for (const [name, list] of Object.entries(times)) for (const t of list) writeFileSync(join(folder, `probe-${name}-${Math.round(t * 1000)}.png`), await frame(page, name, t, 1));
} else {
  const stills = join(root, 'src/assets/roomview'), out = join(root, 'public/films'); mkdirSync(stills, { recursive: true }); mkdirSync(out, { recursive: true });
  // Everything is written to a hidden folder first and moved into place when complete, so the open page never misses a file.
  const work = mkdtempSync(join(root, 'node_modules/.roomview-')), ready = [], temp = (folder, file) => { ready.push([join(work, file), join(folder, file)]); return join(work, file); };
  await Promise.all(['wide', 'tall'].map(async (name) => {
    const page = await browser.newPage(); await open(page); const { seconds, ahead = 0 } = await page.evaluate((n) => window.films[n], name);
    for (const [file, t] of [['end', 9]]) await sharp(await frame(page, name, t)).webp({ lossless: true }).toFile(temp(stills, `${name}-${file}.webp`));
    if (name === 'wide') for (const [file, t] of [['end', 9]]) await sharp(await frame(page, name, t, k, 1680 / 1260)).webp({ lossless: true }).toFile(temp(stills, `large-${file}.webp`));   // for screens above 1440px
    const sizes = name === 'wide' ? [['wide', ''], ['small', 'scale=1510:482:flags=lanczos,']] : [[name, '']];   // small = for normal screens, exactly the size it is shown at on a large screen
    // The color label (sRGB) matters: without it browsers guess, and show the film lighter than the pictures.
    const film = ([file, resize]) => ['-map', '0:v', '-vf', `${resize}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-movflags', '+faststart', temp(out, `roomview-${file}.mp4`)];
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', ...sizes.flatMap(film)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < Math.round(seconds * FPS); i++) if (!ff.stdin.write(await frame(page, name, i / FPS + ahead))) await once(ff.stdin, 'drain');
    ff.stdin.end(); const [code] = await once(ff, 'close'); if (code) throw new Error(`ffmpeg stopped with ${code}`);
    // The opening picture is the first frame of the finished film, so nothing jumps when the film takes over.
    for (const [file] of sizes) {
      const cut = spawn('ffmpeg', ['-loglevel', 'error', '-i', join(work, `roomview-${file}.mp4`), '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24', '-f', 'image2pipe', '-c:v', 'png', '-'], { stdio: ['ignore', 'pipe', 'inherit'] }), parts = [];
      cut.stdout.on('data', (d) => parts.push(d)); const [bad] = await once(cut, 'close'); if (bad) throw new Error(`ffmpeg stopped with ${bad}`);
      await sharp(Buffer.concat(parts)).webp({ lossless: true }).toFile(temp(stills, `${file}-start.webp`));
    }
    if (name === 'wide') await sharp(await frame(page, name, 9)).resize(1510, 482, { fit: 'fill', kernel: 'lanczos3' }).webp({ lossless: true }).toFile(temp(stills, 'small-end.webp'));
    console.log(name, 'done');
  }));
  for (const [from, to] of ready) renameSync(from, to);
  rmSync(work, { recursive: true });
}
await browser.close(); server.close();
