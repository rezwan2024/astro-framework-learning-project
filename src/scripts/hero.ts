/*
  Runs the hero in the browser.

  1. Sizes the scene (picture and labels) to the screen.
  2. Splits the heading into letters so they can appear one by one.
  3. Plays the intro once: the plain rock appears, a ray travels along a line,
     each crystal grows out of the rock as the ray touches it (its label
     switches on too), and the crystal's light then spreads over the rock.
  4. Afterwards keeps the picture alive: a soft pulse crosses it about every
     7 seconds, the streak's colors keep flowing and the glass shimmers.

  The picture itself is lit and drawn in hero-scene.ts.
*/
import { createScene } from './hero-scene';

/* How far the light has travelled (0 to 1) at each moment (ms), measured on the reference. */
const TRAVEL: [number, number][] = [
  [0, 0], [17, 0.0003], [483, 0.0946], [933, 0.2212], [1383, 0.3639], [1833, 0.5128],
  [2283, 0.6617], [2733, 0.8026], [3183, 0.9241], [3616, 1],
];
const TRAVEL_DELAY = 420;
/* The repeating pulse: measured on the reference, it returns about every 7 seconds. */
const PULSE_EVERY = 7000;
const PULSE_TAKES = 1500;
/* Seen in the reference's frames: the rock appears in about 0.7 s, a crystal grows in about 0.6 s,
   and its light then spreads over the rock for about 2.4 s. */
const LOAD_TAKES = 700;
const GROW_TAKES = 600;
const SPREAD_TAKES = 2400;
/* The x position (scene units) where the ray first meets each crystal: its left edge. */
const TOUCH_X = [126, 491, 1003];

function travelled(ms: number) {
  if (ms <= 0) return 0;
  for (let i = 1; i < TRAVEL.length; i++) {
    const [t1, v1] = TRAVEL[i];
    if (ms <= t1) {
      const [t0, v0] = TRAVEL[i - 1];
      return v0 + ((ms - t0) / (t1 - t0)) * (v1 - v0);
    }
  }
  return 1;
}

/* Scene size for a screen, from the reference: it follows the height, and the width on phones. */
function sceneScale(width: number, height: number) {
  const byHeight = height >= 900 ? 0.753 + 0.00095 * (height - 900) : 0.753 - 0.000665 * (900 - height);
  return Math.max(0.2, Math.min(byHeight, width / 1100, 1.2));
}

function splitLetters(el: HTMLElement) {
  const text = el.textContent?.trim() ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let c = 0;
  text.split(' ').forEach((word, w, words) => {
    const wordEl = document.createElement('span');
    wordEl.className = 'char-word';
    wordEl.setAttribute('aria-hidden', 'true');
    for (const letter of word) {
      const ch = document.createElement('span');
      ch.className = 'char';
      ch.style.setProperty('--c', String(c++));
      ch.textContent = letter;
      wordEl.appendChild(ch);
    }
    el.appendChild(wordEl);
    if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  el.setAttribute('data-char-split', '');
}

/* Draws the two halves of a label's outline, so each half can be drawn in from the bottom centre. */
function buildOutlines(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-hero-pill]').forEach((pill) => {
    const svg = pill.querySelector<SVGSVGElement>('[data-hero-outline]');
    if (!svg) return;
    const w = pill.offsetWidth;
    const h = pill.offsetHeight;
    const r = h / 2 - 0.5;
    const mid = w / 2;
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    const left = `M${mid} ${h - 0.5}H${r + 0.5}A${r} ${r} 0 0 1 ${r + 0.5} 0.5H${mid}`;
    const right = `M${mid} ${h - 0.5}H${w - r - 0.5}A${r} ${r} 0 0 0 ${w - r - 0.5} 0.5H${mid}`;
    svg.innerHTML = `<path class="hero__half" pathLength="1" d="${left}"></path><path class="hero__half" pathLength="1" d="${right}"></path>`;
  });
}

export function startHero(hero: HTMLElement) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = hero.querySelector<HTMLCanvasElement>('[data-hero-render]');
  const path = hero.querySelector<SVGPathElement>('[data-hero-line]');
  const heading = hero.querySelector<HTMLElement>('[data-char-reveal]');
  const vectors = hero.querySelector<HTMLElement>('[data-hero-vectors]');
  const pills = [...hero.querySelectorAll<HTMLElement>('[data-hero-pill]')];
  const stems = [...hero.querySelectorAll<HTMLElement>('[data-hero-stem]')];

  const resize = () => {
    const s = sceneScale(window.innerWidth, Math.max(hero.offsetHeight, window.innerHeight));
    hero.style.setProperty('--scene-scale', String(s));
    hero.style.setProperty('--pill-scale', String(1 / s));
    stems.forEach((stem) => stem.style.setProperty('--pill-gap', `${30 / s}px`));
  };
  resize();
  window.addEventListener('resize', resize);

  // A label lights up while the mouse is over the crystal under it.
  const setActive = (index: number) => pills.forEach((pill, i) => pill.toggleAttribute('data-active', i === index));
  hero.addEventListener('mousemove', (e) => {
    if (!vectors) return;
    const box = vectors.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 1440;
    const y = ((e.clientY - box.top) / box.height) * 709;
    let hit = -1;
    pills.forEach((pill, i) => {
      const dx = x - Number(pill.dataset.x);
      const dy = y - (Number(pill.dataset.y) + 85);
      if (pill.hasAttribute('data-on') && Math.abs(dx) < 115 && Math.abs(dy) < 100) hit = i;
    });
    setActive(hit);
  });
  hero.addEventListener('mouseleave', () => setActive(-1));

  if (heading) splitLetters(heading);
  buildOutlines(hero);

  if (!canvas || !path) {
    hero.dataset.story = 'done';
    hero.dataset.intro = 'play';
    return;
  }

  const length = path.getTotalLength();
  const pointAt = (f: number): [number, number] => {
    const p = path.getPointAtLength(length * Math.max(0, Math.min(1, f)));
    return [p.x, p.y];
  };

  const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

  Promise.all([load(canvas.dataset.src ?? ''), load(canvas.dataset.rock ?? ''), load(canvas.dataset.mask ?? ''), document.fonts?.ready]).then(([picture, rock, mask]) => {
    buildOutlines(hero);

    // For each label, find how far along the line the ray is when it passes the label.
    const whenAt = (x: number) => {
      let lo = 0;
      let hi = 1;
      for (let n = 0; n < 24; n++) {
        const mid = (lo + hi) / 2;
        if (pointAt(mid)[0] < x) lo = mid; else hi = mid;
      }
      return hi;
    };
    const passAt = pills.map((pill) => whenAt(Number(pill.dataset.x)));
    // Each crystal grows from the point where the ray meets it, a little before its label switches on.
    const touchAt = TOUCH_X.map(whenAt);
    const from = touchAt.flatMap((f) => pointAt(f));
    const scene = createScene(canvas, picture, rock, mask, from, canvas.dataset.line ?? '', length);

    // When each crystal was touched (ms). From then it grows, and its light spreads over the rock.
    const touched: number[] = pills.map(() => 0);
    const switchOn = (f: number, now: number) => {
      pills.forEach((pill, i) => {
        if (f >= touchAt[i] && !touched[i]) touched[i] = now;
        if (f >= passAt[i] && !pill.hasAttribute('data-on')) {
          pill.setAttribute('data-on', '');
          stems[i]?.setAttribute('data-on', '');
        }
      });
    };
    const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

    hero.dataset.story = 'playing';
    hero.dataset.intro = 'play';

    if (reduce) {
      switchOn(1, 1);
      scene?.draw({ load: 1, tip: [-999, -999, 0], crystals: [1, 1, 1], spread: [900, 900, 900], pulse: -9999, time: 0, lineProgress: 1 });
      return;
    }

    let visible = true;
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);

    const start = performance.now();
    let introEnd = 0;
    let last = 0;
    const frame = (now: number) => {
      requestAnimationFrame(frame);
      const f = travelled(now - start - TRAVEL_DELAY);
      const moving = f < 1;
      const settling = touched.some((t) => !t || now - t < SPREAD_TAKES);
      if (!moving && !settling && !introEnd) introEnd = now;

      // After the intro: a pulse leaves the left edge every 7 seconds and takes 1.5 seconds to cross.
      let pulseF = -1;
      if (introEnd) {
        const since = (now - introEnd) % PULSE_EVERY;
        const waited = PULSE_EVERY - PULSE_TAKES;
        if (since > waited) pulseF = (since - waited) / PULSE_TAKES;
      }
      const busy = moving || settling || pulseF >= 0;
      // Full speed while something moves, 20 frames a second for the slow shimmer.
      if (!visible || (!busy && now - last < 50)) return;
      last = now;

      switchOn(f, now);
      const head = pointAt(f);
      scene?.draw({
        load: Math.min(1, (now - start) / LOAD_TAKES),
        tip: [head[0], head[1], moving ? Math.min(1, f * 12) * Math.min(1, (1 - f) * 10) : 0],
        crystals: touched.map((t) => (t ? easeOut((now - t) / GROW_TAKES) : 0)),
        spread: touched.map((t) => (t ? easeOut((now - t) / SPREAD_TAKES) * 620 : 0)),
        pulse: pulseF >= 0 ? pointAt(pulseF)[0] : -9999,
        time: now,
        lineProgress: f,
      });
    };
    requestAnimationFrame(frame);
  });
}
