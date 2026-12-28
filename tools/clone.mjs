#!/usr/bin/env node
/*
  Measures a page and compares a build with its reference. See README.md for examples.
  Uses the Google Chrome on this computer, in a clean window without the user's sign-ins.
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const HELP = `node clone.mjs <command> ...
  measure <url> <selector>                      boxes and styles of every visible element
  rules   <url> <selector>                      the page's own CSS rules and keyframes for that section
  colors  <url> <selector> [--grid 5]           colors on a grid of points
  motion  <url> <selector> [--every 150] [--for 20000]   how much changes between frames
  shot    <url> <selector> [--scale 4] [--hover <selector>]
  compare <refUrl> <refSelector> <myUrl> <mySelector> [--scale 2] [--hover <refSel> --myhover <mySel>]
Options for all: --phone   --out <folder>   --click <selector> (for example a cookie button)   --hide <selector>   --wait <ms>`;

const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) { pos.push(args[i]); continue; }
  const name = args[i].slice(2);
  opt[name] = args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : true;
}
const [cmd, ...rest] = pos;
const need = { measure: 2, rules: 2, colors: 2, motion: 2, shot: 2, compare: 4 }[cmd];
if (!need || rest.length < need) { console.log(HELP); process.exit(cmd ? 1 : 0); }
const number = (name, fallback) => {
  const n = Number(opt[name] ?? fallback);
  if (!(n > 0)) { console.error(`--${name} needs a number above 0`); process.exit(1); }
  return n;
};
const out = resolve(typeof opt.out === 'string' ? opt.out : 'clone-out');
mkdirSync(out, { recursive: true });
const save = (name, data) => { const f = join(out, name); writeFileSync(f, data); console.log('saved', f); };

const browser = await chromium.launch({ channel: 'chrome' });

/* Opens the page at the asked size, walks through it so lazy parts load, and settles on the section. */
async function open(url, selector, scale = 1) {
  const size = opt.phone ? { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } };
  const page = await (await browser.newContext({ ...size, deviceScaleFactor: scale })).newPage();
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(800);
  if (typeof opt.click === 'string') await page.locator(opt.click).first().click({ timeout: 4000 }).catch(() => console.log('nothing to click for', opt.click, 'on', url));
  await page.evaluate(async () => {
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 40000); y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
  });
  const section = page.locator(selector).first();
  if (!(await section.count())) throw new Error(`"${selector}" was not found on ${url}`);
  await section.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await section.evaluate((e) => Promise.race([
    Promise.all([document.fonts.ready, ...[...e.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))]),
    new Promise((r) => setTimeout(r, 10000)),
  ]));
  if (typeof opt.hide === 'string') await page.addStyleTag({ content: `${opt.hide} { visibility: hidden !important; }` });
  const broken = await section.evaluate((e) => [...e.querySelectorAll('img')].filter((i) => !i.naturalWidth).length);
  if (broken) console.log(`warning: ${broken} picture(s) did not load on ${url}`);
  await page.waitForTimeout(number('wait', 2000));
  return { page, section };
}
async function hover(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`cannot hover "${selector}"`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await page.waitForTimeout(900);
}
/* A blank page used to work on pictures. */
const studio = async () => (await browser.newContext()).newPage();
const src = (buffer) => `data:image/png;base64,${buffer.toString('base64')}`;

const readElements = (root) => {
  const keep = ['display', 'position', 'color', 'backgroundColor', 'backgroundImage', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textTransform', 'padding', 'margin', 'gap', 'border', 'borderRadius', 'boxShadow', 'opacity', 'transform', 'filter', 'transition', 'animation'];
  const dull = new Set(['none', 'normal', '0px', 'auto', 'static', 'rgba(0, 0, 0, 0)', '1', 'all', 'none 0s ease 0s 1 normal none running']);
  const style = (e, pseudo) => { const c = getComputedStyle(e, pseudo), o = {}; for (const k of keep) if (c[k] && !dull.has(c[k]) && !c[k].startsWith('0px none')) o[k] = c[k]; return o; };
  const base = root.getBoundingClientRect(), r = (n) => Math.round(n * 100) / 100, list = [];
  for (const e of [root, ...root.querySelectorAll('*')]) {
    const b = e.getBoundingClientRect(), c = getComputedStyle(e);
    if (!b.width || !b.height || c.visibility === 'hidden') continue;
    const text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join(' ').trim();
    const item = { tag: e.tagName.toLowerCase(), class: e.getAttribute('class') ?? '', text: text.slice(0, 80), x: r(b.left - base.left), y: r(b.top - base.top), w: r(b.width), h: r(b.height), style: style(e) };
    for (const p of ['::before', '::after']) if (!['none', 'normal'].includes(getComputedStyle(e, p).content)) item[p] = style(e, p);
    list.push(item);
  }
  return list;
};

const readRules = (root) => {
  const all = [root, ...root.querySelectorAll('*')], found = [], frames = {}, blocked = [];
  const hits = (selector) => selector.split(/,(?![^(]*\))/).some((part) => {
    const plain = part.replace(/::[\w-]+(\([^)]*\))?/g, '').replace(/:(hover|focus-visible|focus-within|focus|active|visited)/g, '').trim() || '*';
    try { return all.some((e) => e.matches(plain)); } catch { return false; }
  });
  const walk = (rules, wrap) => {
    for (const rule of rules) {
      if (rule instanceof CSSKeyframesRule) frames[rule.name] = rule.cssText;
      else if (rule instanceof CSSStyleRule) {
        if (hits(rule.selectorText)) found.push([...wrap, rule.cssText].join('  >>  '));
        else if (rule.cssRules?.length) walk(rule.cssRules, wrap);
      } else if (rule.cssRules) walk(rule.cssRules, [...wrap, rule.cssText.split('{')[0].trim()]);
    }
  };
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules, []); } catch { blocked.push(sheet.href); } }
  const used = Object.entries(frames).filter(([name]) => found.some((f) => f.includes(name))).map(([, text]) => text);
  return { found, used, blocked };
};

try {
  if (cmd === 'measure') {
    const { section } = await open(...rest);
    const list = await section.evaluate(readElements);
    save('measure.json', JSON.stringify(list, null, 1));
    console.log(`${list.length} elements, section is ${list[0]?.w} x ${list[0]?.h}`);
  } else if (cmd === 'rules') {
    const { section } = await open(...rest);
    const { found, used, blocked } = await section.evaluate(readRules);
    save('rules.css.txt', [...found, '', '/* keyframes */', ...used].join('\n'));
    console.log(`${found.length} rules, ${used.length} keyframes`);
    if (blocked.length) console.log('style files the browser would not read, fetch them by address:\n ' + blocked.join('\n '));
  } else if (cmd === 'colors') {
    const { section } = await open(...rest);
    const n = Math.round(number('grid', 5)), page = await studio();
    const rows = await page.evaluate(async ({ url, n }) => {
      const img = new Image(); img.src = url; await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0);
      return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => {
        const d = c.getImageData(Math.floor((x + 0.5) / n * img.width), Math.floor((y + 0.5) / n * img.height), 1, 1).data;
        return '#' + [...d].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
      }));
    }, { url: src(await section.screenshot()), n });
    console.log(rows.map((r) => r.join(' ')).join('\n'));
  } else if (cmd === 'motion') {
    const every = number('every', 150), total = number('for', 20000);
    const { page, section } = await open(...rest);
    const box = await section.boundingBox(), view = page.viewportSize();
    const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y) };
    clip.width = Math.min(view.width, box.x + box.width) - clip.x; clip.height = Math.min(view.height, box.y + box.height) - clip.y;
    const work = await studio(), start = Date.now(), lines = [];
    await work.evaluate(() => { window.last = null; });
    for (let i = 0; Date.now() - start < total; i++) {
      const t = Date.now() - start, url = src(await page.screenshot({ clip }));
      const change = await work.evaluate(async (url) => {
        const img = new Image(); img.src = url; await img.decode();
        const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0);
        const now = c.getImageData(0, 0, img.width, img.height).data, old = window.last; window.last = now;
        if (!old) return null;
        let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let p = 0; p < now.length; p += 4) if (Math.abs(now[p] - old[p]) + Math.abs(now[p + 1] - old[p + 1]) + Math.abs(now[p + 2] - old[p + 2]) > 24) {
          n++; const x = p / 4 % img.width, y = Math.floor(p / 4 / img.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        return { percent: n / (now.length / 4) * 100, area: n ? `${x0},${y0} to ${x1},${y1}` : '-' };
      }, url);
      if (change) lines.push({ t, ...change });
      await page.waitForTimeout(Math.max(0, start + (i + 1) * every - Date.now()));
    }
    if (!lines.length) throw new Error('too short: make --for larger');
    save('motion.txt', lines.map((l) => `${String(l.t).padStart(6)} ms  ${l.percent.toFixed(2).padStart(6)}%  ${l.area}`).join('\n'));
    const p = lines.map((l) => l.percent).sort((a, b) => a - b);
    console.log(`${lines.length} steps of about ${Math.round(lines.at(-1).t / lines.length)} ms. Changed pixels: middle ${p[p.length >> 1].toFixed(2)}%, highest ${p.at(-1).toFixed(2)}%, steps without change ${p.filter((v) => v === 0).length}`);
  } else if (cmd === 'shot') {
    const { page, section } = await open(rest[0], rest[1], number('scale', 4));
    if (typeof opt.hover === 'string') await hover(page, opt.hover);
    save('shot.png', await section.screenshot());
  } else if (cmd === 'compare') {
    const scale = number('scale', 2);
    const [a, b] = await Promise.all([open(rest[0], rest[1], scale), open(rest[2], rest[3], scale)]);
    if (typeof opt.hover === 'string') await Promise.all([hover(a.page, opt.hover), hover(b.page, typeof opt.myhover === 'string' ? opt.myhover : opt.hover)]);
    const [boxA, boxB] = await Promise.all([a, b].map((s) => s.section.evaluate((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; })));
    console.log(`reference ${boxA.w.toFixed(2)} x ${boxA.h.toFixed(2)}   build ${boxB.w.toFixed(2)} x ${boxB.h.toFixed(2)}   difference ${(boxB.w - boxA.w).toFixed(2)} x ${(boxB.h - boxA.h).toFixed(2)}`);
    const [imgA, imgB] = await Promise.all([a.section.screenshot(), b.section.screenshot()]);
    save('reference.png', imgA); save('build.png', imgB);
    const work = await studio();
    const made = await work.evaluate(async ([ua, ub]) => {
      const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
      const [x, y] = [await load(ua), await load(ub)], w = Math.max(x.width, y.width), h = Math.max(x.height, y.height);
      const draw = (cw, ch, f) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; f(c.getContext('2d')); return c.toDataURL('image/png'); };
      const grey = (img) => { const c = new OffscreenCanvas(w, h).getContext('2d'); c.filter = 'grayscale(1)'; c.drawImage(img, 0, 0); return c.getImageData(0, 0, w, h).data; };
      const wide = x.width < 900;
      const pair = draw(wide ? x.width + y.width + 12 : w, wide ? h : x.height + y.height + 12, (c) => {
        c.fillStyle = '#f00'; c.fillRect(0, 0, 1e5, 1e5); c.drawImage(x, 0, 0);
        if (wide) c.drawImage(y, x.width + 12, 0); else c.drawImage(y, 0, x.height + 12);
      });
      const overlay = draw(w, h, (c) => { const ga = grey(x), gb = grey(y), d = c.createImageData(w, h); for (let p = 0; p < d.data.length; p += 4) { d.data[p] = ga[p]; d.data[p + 1] = gb[p]; d.data[p + 3] = 255; } c.putImageData(d, 0, 0); });
      return { pair, overlay };
    }, [src(imgA), src(imgB)]);
    for (const [name, url] of Object.entries(made)) save(`${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log('pair.png: reference first (top or left), build second. overlay.png: reference red, build green, equal parts yellow.\nOpen the pictures and look at them. A pair nobody looked at is not checked.');
  }
} catch (error) {
  console.error('Failed:', error.message.split('\n')[0]);
  process.exitCode = 1;
} finally {
  await browser.close();
}
