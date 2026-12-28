#!/usr/bin/env node
/*
  Watches an animation on the reference and on the build while it REALLY plays, and compares every frame.
  Single screenshots miss small jumps. This finds parts that move or change on the build but stand still on the reference.

    node live.mjs <refUrl> <refSelector> <myUrl> <mySelector> --part 540,220,190,170 --out clone-notes/checks/hero/live

  See README.md, "Watching an animation live".
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const HELP = `node live.mjs <refUrl> <refSelector> <myUrl> <mySelector> [options]
  --part x,y,w,h     the piece to watch, in page pixels from the section's top left corner (default: the whole section)
  --for 6000         how long to record, in ms after the page has loaded
  --until 1.4        judge only the first seconds, for example until another object covers the piece
  --width 1440 --height 900 --scale 2     the window. --phone = 375 x 812 at scale 3
  --start 0.45       how long the opening picture and the film take to change over, for the jump measurement
  --mypart x,y,w,h   when the piece sits elsewhere on the build
  --still            for a picture that does not move: compares its brightness and color, point by point, once the page has settled
  --out <folder>`;
const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) { if (!args[i].startsWith('--')) { pos.push(args[i]); continue; } const n = args[i].slice(2); opt[n] = args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : true; }
if (pos.length < 4) { console.log(HELP); process.exit(args.length ? 1 : 0); }
const four = (name) => { if (typeof opt[name] !== 'string') return null; const v = opt[name].split(',').map(Number); if (v.length !== 4 || v.some((n) => !Number.isFinite(n))) throw new Error(`--${name} needs four numbers: x,y,w,h`); return v; };
const part = four('part'), mine = four('mypart') ?? part, time = Number(opt.for ?? 6000), until = Number(opt.until ?? Infinity);
const size = opt.phone ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: Number(opt.width ?? 1440), height: Number(opt.height ?? 900) }, deviceScaleFactor: Number(opt.scale ?? 2) };
const out = resolve(typeof opt.out === 'string' ? opt.out : 'clone-out'); mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const GRID = 2;   // both sites are compared at 2 points per page pixel

/* Runs inside the page: reads each frame of a <video> at the moment it is shown. */
const reader = ({ selector, piece, GRID }) => {
  const got = (window.__live = { times: [], frames: [], error: null });
  const wait = setInterval(() => {
    const root = document.querySelector(selector), v = root?.matches('video') ? root : root?.querySelector('video');
    if (!v?.requestVideoFrameCallback) return; clearInterval(wait);
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const read = (_, info) => {
      try {
        const a = root.getBoundingClientRect(), b = v.getBoundingClientRect(), fit = getComputedStyle(v).objectFit, [x, y, w, h] = piece ?? [0, 0, a.width, a.height];
        const k = fit === 'fill' ? null : (fit === 'cover' ? Math.max : Math.min)(b.width / v.videoWidth, b.height / v.videoHeight), kx = k ?? b.width / v.videoWidth, ky = k ?? b.height / v.videoHeight;
        const left = b.left + (b.width - v.videoWidth * kx) / 2, top = b.top + (b.height - v.videoHeight * ky) / 2;
        c.width = Math.round(w * GRID); c.height = Math.round(h * GRID); g.drawImage(v, (a.left + x - left) / kx, (a.top + y - top) / ky, w / kx, h / ky, 0, 0, c.width, c.height);
        const d = g.getImageData(0, 0, c.width, c.height).data, l = new Uint8Array(c.width * c.height); for (let i = 0; i < l.length; i++) l[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2] + 0.5;
        got.times.push(info.mediaTime); got.frames.push(l); got.w = c.width; got.h = c.height;
      } catch (e) { got.error = String(e); return; }
      v.requestVideoFrameCallback(read);
    };
    v.requestVideoFrameCallback(read);
  }, 2);
};
const shut = async (page) => page.context().close();
async function film(url, selector, piece) {
  const page = await (await browser.newContext(size)).newPage(); await page.addInitScript(reader, { selector, piece, GRID });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await into(page, selector); await page.waitForTimeout(time);
  const head = await page.evaluate(() => { const g = window.__live; return { times: g.times, w: g.w, h: g.h, error: g.error }; }), frames = [];
  for (let i = 0; i < head.times.length; i += 20) { const s = await page.evaluate((i) => window.__live.frames.slice(i, i + 20).map((f) => { let q = ''; for (let k = 0; k < f.length; k += 32768) q += String.fromCharCode(...f.subarray(k, k + 32768)); return btoa(q); }), i); frames.push(...s.map((x) => new Uint8Array(Buffer.from(x, 'base64')))); }
  await shut(page); return { ...head, frames };
}
const into = (page, selector) => page.locator(selector).first().evaluate((e) => { const b = e.getBoundingClientRect(); if (b.top > innerHeight * 0.8) scrollTo({ top: b.top + scrollY, behavior: 'instant' }); });

/* Records what the screen itself shows: opening picture, film, fades and end picture together. */
async function screen(url, selector, piece) {
  const page = await (await browser.newContext(size)).newPage(); await page.addInitScript((q) => { window.__began = null; const wait = setInterval(() => { const root = document.querySelector(q), v = root?.matches('video') ? root : root?.querySelector('video'); if (!v) return; clearInterval(wait); v.addEventListener('durationchange', () => { if (v.duration > 0 && v.duration < 1e5) window.__long = v.duration; }); if (v.duration > 0) window.__long = v.duration; v.addEventListener('playing', () => { window.__began ??= (performance.timeOrigin + performance.now()) / 1000; }); if (!v.paused && v.readyState > 2) window.__began ??= (performance.timeOrigin + performance.now()) / 1000; }, 2); }, selector);
  const cdp = await page.context().newCDPSession(page), shots = [];
  cdp.on('Page.screencastFrame', (f) => { shots.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 }); await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await into(page, selector); await page.waitForTimeout(time); await cdp.send('Page.stopScreencast');
  const long = await page.evaluate(() => window.__long ?? null);   // some pages remove the film when it is over
  const b = await page.locator(selector).first().boundingBox(), began = (await page.evaluate(() => window.__began)) ?? shots[0][0]; await shut(page);
  // Time 0 = the moment the film starts. The last picture before it is kept, so a jump from the opening picture to the film shows too.
  const first = Math.max(0, shots.findLastIndex((f) => f[0] < began)); shots.splice(0, first);
  const [x, y, w, h] = piece ?? [0, 0, b.width, b.height], desk = await (await browser.newContext()).newPage(), frames = [], W = Math.round(w * GRID), H = Math.round(h * GRID);
  for (const [, data] of shots) frames.push(new Uint8Array(Buffer.from(await desk.evaluate(async ([data, x, y, w, h, W, H, wide]) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + data; await i.decode(); const k = i.naturalWidth / wide, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(i, x * k, y * k, w * k, h * k, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data; let q = ''; for (let p = 0; p < W * H; p++) q += String.fromCharCode(Math.round(0.299 * d[p * 4] + 0.587 * d[p * 4 + 1] + 0.114 * d[p * 4 + 2])); return btoa(q);
  }, [data, b.x + x, b.y + y, w, h, W, H, size.viewport.width]), 'base64')));
  await desk.context().close(); return { times: shots.map((s) => s[0] - began), stop: long, frames, w: W, h: H };
}

/* Outer edges of the drawn thing, finer than one pixel, along the middle of the piece. */
function edges({ w, h }, f) {
  const row = (y) => { let s = 0, n = 0; for (let x = Math.floor(w * 0.44); x < w * 0.56; x++, n++) s += f[y * w + x]; return s / n; }, col = (x) => { let s = 0, n = 0; for (let y = Math.floor(h * 0.6); y < h * 0.72; y++, n++) s += f[y * w + x]; return s / n; };
  const find = (at, from, step, count) => { const back = at(from); let a = back; for (let i = 1; i < count; i++) { const b = at(from + step * i); if (Math.abs(b - back) > 26) { const t = (26 - Math.abs(a - back)) / (Math.abs(b - back) - Math.abs(a - back)); return (from + step * (i - 1 + t)) / GRID; } a = b; } return null; };
  return { bottom: find(row, h - 1, -1, h), left: find(col, 0, 1, w), right: find(col, w - 1, -1, w) };
}
/* How far a whole frame moved against the first one, in parts of a pixel, and how its contrast changed. Finds a jump that edges alone do not show. */
function moved({ w, h }, a, b) {
  const M = Array.from({ length: 4 }, () => new Float64Array(5));
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, r = [(a[i + 1] - a[i - 1]) / 2, (a[i + w] - a[i - w]) / 2, 1, a[i], b[i] - a[i]]; for (let p = 0; p < 4; p++) for (let q = 0; q < 5; q++) M[p][q] += r[p] * r[q]; }
  for (let p = 0; p < 4; p++) { let k = p; for (let q = p + 1; q < 4; q++) if (Math.abs(M[q][p]) > Math.abs(M[k][p])) k = q; [M[p], M[k]] = [M[k], M[p]]; if (Math.abs(M[p][p]) < 1e-6) return { x: 0, y: 0, contrast: 1 }; for (let q = 0; q < 4; q++) if (q !== p) { const f = M[q][p] / M[p][p]; for (let c = p; c < 5; c++) M[q][c] -= f * M[p][c]; } }
  return { x: -M[0][4] / M[0][0] / GRID, y: -M[1][4] / M[1][1] / GRID, contrast: 1 + M[3][4] / M[3][3] };
}
const change = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
const show = (v) => (v === null || v === undefined ? '-' : v.toFixed(2)).padStart(8);

async function report(name, A, B) {
  if (!A.frames.length || !B.frames.length) { console.log(`\n${name}: nothing recorded`, A.error ?? '', B.error ?? ''); return; }
  const lines = [`${name}: ${A.frames.length} frames on the reference, ${B.frames.length} on the build`, '   time | reference: bottom    left   right  change | build: bottom    left   right  change'], pick = (S, t) => { let i = 0; while (i + 1 < S.times.length && S.times[i + 1] <= t + 1e-4) i++; return i; };
  const all = [...new Set(B.times.map((t) => t.toFixed(3)))].map(Number).filter((t) => t <= until), spread = { A: {}, B: {} }; let before = [A.frames[0], B.frames[0]];
  for (const t of all) { const a = A.frames[pick(A, t)], b = B.frames[pick(B, t)], p = edges(A, a), q = edges(B, b);
    for (const [S, e] of [['A', p], ['B', q]]) for (const k in e) if (e[k] !== null) { const r = (spread[S][k] ??= [e[k], e[k]]); r[0] = Math.min(r[0], e[k]); r[1] = Math.max(r[1], e[k]); }
    lines.push(`${t.toFixed(3).padStart(7)} | ${show(p.bottom)}${show(p.left)}${show(p.right)}${show(change(a, before[0]))} | ${show(q.bottom)}${show(q.left)}${show(q.right)}${show(change(b, before[1]))}`); before = [a, b]; }
  const text = ['bottom', 'left', 'right'].map((k) => { const m = (r) => (r ? r[1] - r[0] : 0), a = m(spread.A[k]), b = m(spread.B[k]); return `  ${k}: moves ${a.toFixed(2)}px on the reference, ${b.toFixed(2)}px on the build${b > a + 0.25 ? '   <-- LOOK HERE' : ''}`; });
  if (name === 'screen') {   // after the film has ended nothing should move or change any more
    const rest = (S) => { if (!S.stop) return null; let i = S.times.findLastIndex((t) => t < S.stop - 0.05); if (i < 0) return null; const z = { x: 0, y: 0, light: 0 }; for (let k = i + 1; k < S.frames.length; k++) { const d = moved(S, S.frames[i], S.frames[k]); z.x = Math.max(z.x, Math.abs(d.x)); z.y = Math.max(z.y, Math.abs(d.y)); z.light = Math.max(z.light, change(S.frames[i], S.frames[k])); } return z; }, a = rest(A), b = rest(B), say = (m) => (m ? `${m.x.toFixed(3)}px sideways, ${m.y.toFixed(3)}px up or down, difference ${m.light.toFixed(1)}` : 'no film found');
    text.push(`  after the film ended: reference ${say(a)}`, `                        build     ${say(b)}${b && (b.x > 0.02 || b.y > 0.02 || b.light > 0.5) ? '   <-- LOOK HERE' : ''}`);
  }
  if (name === 'screen') {   // the moment when the film takes over from the opening picture
    const upTo = Number(opt.start ?? 0.45), jump = (S) => { let m = { x: 0, y: 0, contrast: 1, light: 0 }; S.frames.forEach((f, i) => { if (S.times[i] > upTo) return; const d = moved(S, S.frames[0], f); m = { x: Math.max(m.x, Math.abs(d.x)), y: Math.max(m.y, Math.abs(d.y)), contrast: Math.abs(d.contrast - 1) > Math.abs(m.contrast - 1) ? d.contrast : m.contrast, light: Math.max(m.light, change(S.frames[0], f)) }; }); return m; }, a = jump(A), b = jump(B);
    const say = (m) => `${m.x.toFixed(3)}px sideways, ${m.y.toFixed(3)}px up or down, contrast x${m.contrast.toFixed(3)}, difference ${m.light.toFixed(1)}`; text.push(`  jump in the first ${upTo}s: reference ${say(a)}`, `                          build     ${say(b)}${b.light > 0.3 && (b.y > a.y + 0.05 || b.x > a.x + 0.05 || b.light > a.light + 2) ? '   <-- LOOK HERE' : ''}`);
  }
  writeFileSync(join(out, `${name}.txt`), lines.join('\n') + '\n'); console.log(`\n${lines[0]}\n${text.join('\n')}\n  every frame: ${join(out, name + '.txt')}`);
  // Map of change: how much each point changes over the whole time. Dark = changes. Left reference, right build, then only what changes more on the build (red).
  const map = (S) => { const lo = new Uint8Array(S.w * S.h).fill(255), hi = new Uint8Array(S.w * S.h); S.frames.forEach((f, i) => { if (S.times[i] <= until) for (let p = 0; p < f.length; p++) { if (f[p] < lo[p]) lo[p] = f[p]; if (f[p] > hi[p]) hi[p] = f[p]; } }); return Array.from(hi, (v, i) => Math.max(0, v - lo[i])); };
  const page = await (await browser.newContext()).newPage(), url = await page.evaluate(([a, b, f, g, w, h]) => {
    const c = document.createElement('canvas'); c.width = w * 5 + 32; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#f0f'; x.fillRect(0, 0, c.width, h);
    const put = (n, color) => { const d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const [r, q, l] = color(i); d.data.set([r, q, l, 255], i * 4); } x.putImageData(d, n * (w + 8), 0); };
    put(0, (i) => [f[i], f[i], f[i]]); put(1, (i) => [g[i], g[i], g[i]]); const k = (v) => 255 - Math.min(255, v * 4); put(2, (i) => [k(a[i]), k(a[i]), k(a[i])]); put(3, (i) => [k(b[i]), k(b[i]), k(b[i])]); put(4, (i) => { const v = Math.min(255, Math.max(0, b[i] - a[i] - 4) * 6); return [255, 255 - v, 255 - v]; });
    return c.toDataURL('image/png'); }, [map(A), map(B), [...A.frames[0]], [...B.frames[0]], A.w, A.h]);
  writeFileSync(join(out, `${name}-map.png`), Buffer.from(url.split(',')[1], 'base64')); await page.context().close(); console.log(`  map of change: ${join(out, name + '-map.png')}  (reference, build, change on reference, change on build, only on the build)`);
}

/* A picture that does not move: real screenshots of both pages after they have settled, compared in a net of small fields. */
async function still() {
  const shot = async (url, selector, piece) => {
    const page = await (await browser.newContext(size)).newPage(); await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await into(page, selector); await page.waitForTimeout(time);
    const b = await page.locator(selector).first().boundingBox(), [x, y, w, h] = piece ?? [0, 0, b.width, b.height], data = await page.screenshot({ clip: { x: b.x + x, y: b.y + y, width: w, height: h }, scale: 'device' }); await shut(page); return { data: data.toString('base64'), w, h };
  };
  const [a, b] = await Promise.all([shot(pos[0], pos[1], part), shot(pos[2], pos[3], mine)]); if (Math.abs(a.w - b.w) > 1 || Math.abs(a.h - b.h) > 1) console.log(`size differs: ${a.w.toFixed(1)} x ${a.h.toFixed(1)} on the reference, ${b.w.toFixed(1)} x ${b.h.toFixed(1)} on the build`);
  const page = await (await browser.newContext()).newPage(), r = await page.evaluate(async ([p, q, w, h]) => {
    const c = document.createElement('canvas'), k = Math.min(2, 1200 / w), W = (c.width = Math.round(w * k)), H = Math.round(h * k); c.width = W * 3 + 16; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, H);
    for (const [i, s] of [[0, p], [1, q]]) { const m = new Image(); m.src = 'data:image/png;base64,' + s; await m.decode(); g.drawImage(m, i * (W + 8), 0, W, H); }
    const A = g.getImageData(0, 0, W, H).data, B = g.getImageData(W + 8, 0, W, H).data, D = g.createImageData(W, H), l = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    for (let i = 0; i < A.length; i += 4) { const d = l(B, i) - l(A, i), v = Math.min(255, Math.abs(d) * 5); D.data.set(d > 0 ? [255, 255 - v, 255 - v, 255] : [255 - v, 255 - v, 255, 255], i); } g.putImageData(D, 2 * (W + 8), 0);
    const X = 16, Y = Math.max(4, Math.round((16 * H) / W)), rows = []; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const s = [0, 0, 0, 0, 0, 0]; let n = 0; for (let j = Math.floor((y * H) / Y); j < Math.floor(((y + 1) * H) / Y); j++) for (let i = Math.floor((x * W) / X); i < Math.floor(((x + 1) * W) / X); i++, n++) { const o = (j * W + i) * 4; for (let c = 0; c < 3; c++) { s[c] += A[o + c]; s[c + 3] += B[o + c]; } } rows.push({ x: Math.round(((x + 0.5) * w) / X), y: Math.round(((y + 0.5) * h) / Y), a: s.slice(0, 3).map((v) => Math.round(v / n)), b: s.slice(3).map((v) => Math.round(v / n)) }); }
    return { rows, url: c.toDataURL('image/png') }; }, [a.data, b.data, a.w, a.h]);
  await page.context().close(); const l = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], list = r.rows.map((f) => ({ ...f, light: l(f.b) - l(f.a), color: Math.max(...f.a.map((v, i) => Math.abs(v - f.b[i]))) })).sort((p, q) => q.color - p.color);
  const line = (f) => `  at ${f.x},${f.y}: reference rgb ${f.a.join(' ')}, build rgb ${f.b.join(' ')}, ${f.light >= 0 ? 'lighter' : 'darker'} by ${Math.abs(f.light).toFixed(0)}`; writeFileSync(join(out, 'still.txt'), list.map(line).join('\n') + '\n'); writeFileSync(join(out, 'still-map.png'), Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(`picture: ${list.length} fields, average difference ${(list.reduce((s, f) => s + f.color, 0) / list.length).toFixed(1)} of 255. Largest:\n${list.slice(0, 8).map(line).join('\n')}\n  all fields: ${join(out, 'still.txt')}\n  map: ${join(out, 'still-map.png')}  (reference, build, difference: red = lighter on the build, blue = darker)`);
}

try {
  if (opt.still) await still(); else {
  const [rf, mf] = await Promise.all([film(pos[0], pos[1], part), film(pos[2], pos[3], mine)]); await report('film', rf, mf);
  const rs = await screen(pos[0], pos[1], part), ms = await screen(pos[2], pos[3], mine); await report('screen', rs, ms); }
} catch (e) { console.error('stopped:', e.message); process.exitCode = 1; } finally { await browser.close(); }
