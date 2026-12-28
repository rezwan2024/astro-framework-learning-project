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
  diff    <refUrl> <refSelector> <myUrl> <mySelector> [--tolerance 1] [--ignore weight,spacing]   lists what differs, element by element
Options for all: --phone   --out <folder>   --click <selector> (for example a cookie button)   --hide <selector>   --wait <ms>`;

const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) { pos.push(args[i]); continue; }
  const name = args[i].slice(2);
  opt[name] = args[i + 1] !== undefined && !args[i + 1].startsWith('--') ? args[++i] : true;
}
const [cmd, ...rest] = pos;
const need = { measure: 2, rules: 2, colors: 2, motion: 2, shot: 2, compare: 4, diff: 4 }[cmd];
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

/*
  For "diff": every text block, picture and visible box of a section, in numbers.
  A text block is the nearest ancestor that is not inline, so a heading split into letter spans counts as one text.
*/
const readItems = (root) => {
  const base = root.getBoundingClientRect(), r = (n) => Math.round(n * 100) / 100, items = [];
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const box = (b) => ({ x: r(b.left - base.left), y: r(b.top - base.top), w: r(b.width), h: r(b.height) });
  const union = (rects) => {
    rects = rects.filter((q) => q.width && q.height);
    if (!rects.length) return null;
    const left = Math.min(...rects.map((q) => q.left)), top = Math.min(...rects.map((q) => q.top));
    return { left, top, width: Math.max(...rects.map((q) => q.right)) - left, height: Math.max(...rects.map((q) => q.bottom)) - top };
  };
  const ctx = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const hex = (value) => {
    if (value.startsWith('url(')) return 'gradient';
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1);
    const d = [...ctx.getImageData(0, 0, 1, 1).data];
    return '#' + (d[3] === 255 ? d.slice(0, 3) : d).map((v) => v.toString(16).padStart(2, '0')).join('');
  };
  const cut = (t) => t.replace(/\s+/g, ' ').trim().slice(0, 60);

  for (const e of root.querySelectorAll('*')) {
    const tag = e.tagName.toLowerCase();
    if (e.ownerSVGElement) continue;
    const b = e.getBoundingClientRect();
    if (!b.width || !b.height || !seen(e)) continue;
    const c = getComputedStyle(e);
    if (['svg', 'img', 'canvas', 'video'].includes(tag)) {
      const item = { kind: 'picture', tag, name: cut(e.getAttribute('aria-label') || e.getAttribute('alt') || ''), ...box(b) };
      if (tag === 'svg') {
        const shapes = [...e.querySelectorAll('path,circle,rect,line,polygon,polyline,ellipse,use,text')].filter((s) => {
          const k = getComputedStyle(s);
          return !s.closest('defs,clipPath,mask,symbol,pattern') && (k.fill !== 'none' || k.stroke !== 'none') && k.visibility !== 'hidden' && k.display !== 'none';
        });
        const drawn = union(shapes.map((s) => s.getBoundingClientRect()));
        if (drawn) { item.drawnW = r(drawn.width); item.drawnH = r(drawn.height); }
        item.colors = [...new Set(shapes.flatMap((s) => { const k = getComputedStyle(s); return [k.fill, k.stroke]; }).filter((v) => v !== 'none').map(hex))].filter((v) => v.length < 9 || !v.endsWith('00')).sort().slice(0, 8).join(' ');
      }
      if (tag === 'img') { item.src = e.currentSrc || e.src; item.fit = c.objectFit; item.filtered = c.filter !== 'none'; }
      items.push(item);
      continue;
    }
    // Icons that are not pictures in the code: a mask on a coloured element, or a letter of an icon font in ::before or ::after.
    const masked = (c.maskImage || c.webkitMaskImage || 'none') !== 'none';
    const glyph = !e.children.length && !e.textContent.trim() && ['::before', '::after'].some((q) => !['none', 'normal', '""'].includes(getComputedStyle(e, q).content));
    if (masked || glyph) {
      items.push({ kind: 'picture', tag: 'icon', name: cut(e.getAttribute('aria-label') || ''), ...box(b), colors: hex(masked ? c.backgroundColor : c.color) });
      continue;
    }
    const bg = hex(c.backgroundColor), edge = parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none';
    if (c.backgroundImage !== 'none' || !(bg.length === 9 && bg.endsWith('00')) || edge) {
      items.push({ kind: 'box', name: cut(e.innerText || ''), ...box(b), bg: c.backgroundImage !== 'none' ? 'picture or gradient' : bg, radius: (c.borderTopLeftRadius.endsWith('%') ? parseFloat(c.borderTopLeftRadius) / 100 * b.width : parseFloat(c.borderTopLeftRadius)) >= Math.min(b.width, b.height) / 2 - 0.5 ? 'fully round' : c.borderTopLeftRadius, border: edge ? `${c.borderTopWidth} ${hex(c.borderTopColor)}` : 'none' });
    }
  }

  const blocks = new Map(), walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.data.trim() || n.parentElement.closest('svg,script,style,noscript') || !seen(n.parentElement)) continue;
    let block = n.parentElement;
    while (block !== root && /^(inline|contents)/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!blocks.has(block)) blocks.set(block, []);
    blocks.get(block).push(n);
  }
  for (const nodes of blocks.values()) {
    const range = document.createRange(), rects = [];
    let words = '', last = null;
    for (const n of nodes) {
      range.selectNodeContents(n);
      const own = [...range.getClientRects()].filter((q) => q.width);
      // Letters or words in separate spans: a visible gap or a new line between two pieces is a space.
      const em = parseFloat(getComputedStyle(n.parentElement).fontSize);
      if (last && own[0] && (own[0].left - last.right > em * 0.15 || Math.abs(own[0].top - last.top) > em / 2)) words += ' ';
      words += n.data;
      if (own.length) last = own[own.length - 1];
      rects.push(...own);
    }
    const drawn = union(rects);
    if (!drawn) continue;
    // Style of the longest piece, so one small coloured word does not speak for the whole text.
    const c = getComputedStyle(nodes.reduce((m, n) => (n.data.trim().length > m.data.trim().length ? n : m)).parentElement);
    const tops = [...new Set(rects.filter((q) => q.width).map((q) => Math.round(q.top + q.height / 2)))].sort((p, q) => p - q);
    items.push({ kind: 'text', name: cut(words), ...box(drawn), lines: tops.filter((t, i) => !i || t - tops[i - 1] > parseFloat(c.fontSize) / 2).length,
      size: r(parseFloat(c.fontSize)), weight: +c.fontWeight, lineHeight: c.lineHeight === 'normal' ? 'normal' : r(parseFloat(c.lineHeight)), spacing: c.letterSpacing === 'normal' ? 0 : r(parseFloat(c.letterSpacing)), color: hex(c.color), case: c.textTransform });
  }
  return items;
};

/* Pairs each item of A with the nearest free item of B that passes "same" and lies within "limit". */
function pairUp(A, B, same, limit) {
  const found = [], usedA = new Set(), usedB = new Set(), pairs = [];
  A.forEach((p, i) => B.forEach((q, j) => {
    if (!same(p, q)) return;
    const d = Math.min(Math.hypot(p.x - q.x, p.y - q.y), Math.hypot(p.x + p.w / 2 - q.x - q.w / 2, p.y + p.h / 2 - q.y - q.h / 2));
    if (d <= limit(p, q)) found.push([d, i, j]);
  }));
  found.sort((p, q) => p[0] - q[0]);
  for (const [, i, j] of found) if (!usedA.has(i) && !usedB.has(j)) { usedA.add(i); usedB.add(j); pairs.push([A[i], B[j]]); }
  return { pairs, restA: A.filter((_, i) => !usedA.has(i)), restB: B.filter((_, j) => !usedB.has(j)) };
}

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
  } else if (cmd === 'diff') {
    const tol = number('tolerance', 1), ignore = new Set(typeof opt.ignore === 'string' ? opt.ignore.split(',') : []);
    const [a, b] = await Promise.all([open(rest[0], rest[1]), open(rest[2], rest[3])]);
    const [A, B] = await Promise.all([a, b].map((s) => s.section.evaluate(readItems)));
    // Small pictures in <img> (icons): the file is fetched and its drawn part measured by the see-through edge.
    const work = await studio(), measured = new Map();
    const measure = async (site, items) => Promise.all(items.filter((i) => i.tag === 'img' && i.src && Math.max(i.w, i.h) <= 96).map(async (item) => {
      const id = `${item.src}|${item.w}x${item.h}|${item.fit}`;
      if (!measured.has(id)) measured.set(id, (async () => {
        try {
          let url = item.src;
          if (!url.startsWith('data:')) {
            const answer = await site.page.context().request.get(url, { timeout: 8000 });
            url = `data:${(answer.headers()['content-type'] || 'image/png').split(';')[0]};base64,${(await answer.body()).toString('base64')}`;
          }
          return await work.evaluate(async ({ url, w, h, fit }) => {
            const img = new Image(); img.src = url; await img.decode();
            const k = 8, cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
            const c = new OffscreenCanvas(cw, ch).getContext('2d');
            let dw = cw, dh = ch;
            if (fit !== 'fill' && img.naturalWidth && img.naturalHeight) {
              const f = (fit === 'cover' ? Math.max : Math.min)(cw / img.naturalWidth, ch / img.naturalHeight);
              dw = img.naturalWidth * f; dh = img.naturalHeight * f;
            }
            c.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
            const d = c.getImageData(0, 0, cw, ch).data, bins = new Map();
            let x0 = cw, y0 = ch, x1 = -1, y1 = -1, solid = 0;
            for (let p = 0; p < d.length; p += 4) {
              if (d[p + 3] > 24) { const x = p / 4 % cw, y = Math.floor(p / 4 / cw); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
              if (d[p + 3] > 200) {
                solid++;
                const key = d[p] >> 4 << 8 | d[p + 1] >> 4 << 4 | d[p + 2] >> 4, bin = bins.get(key) || bins.set(key, [0, 0, 0, 0]).get(key);
                bin[0]++; bin[1] += d[p]; bin[2] += d[p + 1]; bin[3] += d[p + 2];
              }
            }
            if (x1 < 0) return null;
            const colors = [...bins.values()].filter((bin) => bin[0] / solid >= 0.1).map((bin) => '#' + [1, 2, 3].map((i) => Math.round(bin[i] / bin[0]).toString(16).padStart(2, '0')).join('')).sort().join(' ');
            return { drawnW: Math.round((x1 - x0 + 1) / k * 100) / 100, drawnH: Math.round((y1 - y0 + 1) / k * 100) / 100, colors };
          }, { url, w: item.w, h: item.h, fit: item.fit });
        } catch { return null; }
      })());
      const drawn = await measured.get(id);
      if (drawn) { item.drawnW = drawn.drawnW; item.drawnH = drawn.drawnH; if (!item.filtered) item.colors = drawn.colors; }
    }));
    await Promise.all([measure(a, A), measure(b, B)]);
    const LIMIT = { x: tol, y: tol, w: tol, h: tol, drawnW: tol, drawnH: tol, size: 0.25, lineHeight: 0.5, spacing: 0.1, weight: 0, lines: 0 };
    const WORD = { x: 'left', y: 'top', w: 'width', h: 'height', drawnW: 'drawn width', drawnH: 'drawn height', size: 'font size', weight: 'font weight', lineHeight: 'line height', spacing: 'letter spacing', lines: 'lines', color: 'color', case: 'letter case', colors: 'colors', bg: 'background', radius: 'corners', border: 'border' };
    const round = (n) => Math.round(n * 100) / 100;
    const channels = (h) => (h.length === 7 ? h + 'ff' : h).slice(1).match(/../g).map((v) => parseInt(v, 16));
    const closeColor = (p, q) => /^#/.test(p) && /^#/.test(q) ? channels(p).every((v, i) => Math.abs(v - channels(q)[i]) <= 8) : p === q;
    const closeText = (p, q) => { const x = String(p).split(' '), y = String(q).split(' '); return x.length === y.length && x.every((v, i) => closeColor(v, y[i]) || parseFloat(v) === parseFloat(y[i]) && /px$/.test(v) && /px$/.test(y[i])); };
    const kinds = (list, kind) => list.filter((i) => i.kind === kind);
    const key = (t) => t.name.toLowerCase();
    const label = (item, all) => {
      if (item.kind === 'text') return `text "${item.name}"`;
      let name = item.name;
      if (!name) {
        const texts = kinds(all, 'text').map((t) => [Math.hypot(t.x + t.w / 2 - item.x - item.w / 2, t.y + t.h / 2 - item.y - item.h / 2), t.name]).sort((p, q) => p[0] - q[0])[0];
        name = texts ? `near "${texts[1]}"` : '';
      } else name = `"${name}"`;
      return `${item.kind === 'picture' ? item.tag : 'box'} ${name}`.trim();
    };

    const groups = [
      [pairUp(kinds(A, 'text'), kinds(B, 'text'), (p, q) => key(p) === key(q), () => Infinity), ['x', 'y', 'w', 'h', 'lines', 'size', 'weight', 'lineHeight', 'spacing', 'color', 'case']],
    ];
    // Texts with other words (own sentences) are paired by place. Their width may differ, so it is not compared.
    groups.push([pairUp(groups[0][0].restA, groups[0][0].restB, () => true, () => 40), ['x', 'y', 'h', 'lines', 'size', 'weight', 'lineHeight', 'spacing', 'color', 'case']]);
    // A picture is only paired with one of a similar size, so a wide logo is never compared with a small icon beside it.
    const alike = (p, q) => { const f = (p.w * p.h) / (q.w * q.h); return f > 0.4 && f < 2.5; };
    groups.push([pairUp(kinds(A, 'picture'), kinds(B, 'picture'), alike, (p, q) => Math.max(16, Math.max(p.w, p.h, q.w, q.h) / 2)), ['x', 'y', 'w', 'h', 'drawnW', 'drawnH', 'colors']]);
    groups.push([pairUp(kinds(A, 'box'), kinds(B, 'box'), () => true, (p, q) => Math.max(16, Math.max(p.w, p.h, q.w, q.h) / 4)), ['x', 'y', 'w', 'h', 'bg', 'radius', 'border']]);

    const lines = []; let compared = 0;
    for (const [{ pairs }, keys] of groups) for (const [p, q] of pairs) {
      compared++;
      const out = []; let score = 0;
      for (const k of keys) {
        if (ignore.has(k) || p[k] === undefined || q[k] === undefined) continue;
        if (typeof p[k] === 'number' && typeof q[k] === 'number') {
          const d = q[k] - p[k];
          if (Math.abs(d) > LIMIT[k]) { out.push(`${WORD[k]} ${p[k]} -> ${q[k]} (${d > 0 ? '+' : ''}${round(d)})`); score = Math.max(score, k === 'lines' ? 50 : k === 'weight' ? 0.5 : Math.abs(d)); }
        } else if (!closeText(p[k], q[k])) { out.push(`${WORD[k]} ${p[k] || 'none'} -> ${q[k] || 'none'}`); score = Math.max(score, 5); }
      }
      if (out.length) lines.push([score, `${label(p, A)}${p.kind === 'text' && key(p) !== key(q) ? ` (build: "${q.name}")` : ''}  at ${Math.round(p.x)},${Math.round(p.y)}\n    ${out.join('\n    ')}`]);
    }
    lines.sort((p, q) => q[0] - p[0]);
    const texts = groups[0][0].pairs.length + groups[1][0].pairs.length, fontOnly = lines.filter((l) => /font weight|letter spacing/.test(l[1])).length;
    const tip = texts > 4 && fontOnly > texts * 0.6 && !ignore.has('weight') ? ['Most texts differ in font weight or letter spacing. With a replacement font that is expected, when widths and darkness were tuned: add --ignore weight,spacing to see the rest more clearly.'] : [];
    const restA = [...groups[1][0].restA, ...groups[2][0].restA, ...groups[3][0].restA], restB = [...groups[1][0].restB, ...groups[2][0].restB, ...groups[3][0].restB];
    const list = (items, all) => items.map((i) => `  ${label(i, all)}  at ${Math.round(i.x)},${Math.round(i.y)}, ${i.w} x ${i.h}`);
    const text = [
      `Values are: reference -> build. Places are measured from the top left corner of the section.`,
      `${compared} pairs compared, ${lines.length} differ. Without a partner: ${restA.length} on the reference, ${restB.length} on the build.`,
      ...tip, '', ...lines.map((l) => l[1]),
      '', `Only on the reference (missing, moved far, or paired wrongly):`, ...list(restA, A),
      '', `Only on the build:`, ...list(restB, B),
    ].join('\n');
    save(`diff${opt.phone ? '-phone' : ''}.txt`, text);
    console.log(text.split('\n').slice(0, 2 + tip.length).join('\n'));
    console.log(lines.slice(0, 12).map((l) => l[1]).join('\n'));
    if (lines.length > 12) console.log(`... and ${lines.length - 12} more in the file`);
    console.log('Read the whole file. The command pairs elements by text and place, so check a surprising line by eye before changing code.');
  }
} catch (error) {
  console.error('Failed:', error.message.split('\n')[0]);
  process.exitCode = 1;
} finally {
  await browser.close();
}
