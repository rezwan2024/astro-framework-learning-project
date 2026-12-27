/*
  Growth story: turns the scroll position into the state of the chart.

  "p" is how far the section has been scrolled, from 0 (its top reaches the top of the screen)
  to 1 (its bottom reaches the bottom of the screen). Every moving part is a simple function of p.
  The numbers below were measured on the reference at 41 scroll positions:

    fix     0.32 to 0.57   the wavy line calms down and rises a little
    growth  0.584 to 0.862 the calm line bends into the growth curve
    system  0.30 to 0.58   the four boxes and the system tile rise into place
    each problem point i (0 to 3) is fixed during 0.37 + 0.05 i to 0.45 + 0.05 i
    each number i counts up during 0.66 + 0.04 i to 0.80 + 0.04 i

  Two things also move with time, not with scroll: the wave of the line and the small light travelling along it.
*/
const W = 740;
const STEP = 20; // one point of the line every 20px
const COLUMNS = [92.5, 277.5, 462.5, 647.5];
const MODULE_TOP = 407.6;
const AREA_BOTTOM = 386;
const COMET_SPEED = 138; // px per second

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* The restless line of step 1: three waves of different length and speed added together. */
const wave = (x: number, t: number) =>
  13 * Math.sin(x / 30 + t * 1.33) + 9 * Math.sin(x / 52 - t * 0.6 + 1.3) + 5 * Math.sin(x / 17 + t * 0.9 + 4);
/* The growth curve of step 3. */
const curve = (x: number) => 347 - 261 * Math.pow(x / W, 1.9);

export function startGrowth(section: HTMLElement) {
  const $ = <T extends Element>(selector: string) => section.querySelector<T>(selector)!;
  const $$ = <T extends Element>(selector: string) => [...section.querySelectorAll<T>(selector)];
  const chart = $<HTMLElement>('[data-gs-chart]');
  const line = $<SVGPathElement>('[data-gs-line]');
  const glowLine = $<SVGPathElement>('[data-gs-glow-line]');
  const area = $<SVGPathElement>('[data-gs-area]');
  const grid = $<SVGGElement>('[data-gs-grid]');
  const bracket = $<SVGGElement>('[data-gs-system]');
  const systemBox = $<HTMLElement>('[data-gs-system-html]');
  const glow = $<HTMLElement>('[data-gs-glow]');
  const comet = $<SVGCircleElement>('[data-gs-comet]');
  const total = $<HTMLElement>('[data-gs-total]');
  const conns = $$<SVGLineElement>('[data-gs-conn]');
  const leaks = $$<SVGGElement>('[data-gs-leak]');
  const stages = $$<HTMLElement>('[data-gs-stage]');
  const leakLabels = $$<HTMLElement>('[data-gs-leak-label]');
  const metrics = $$<HTMLElement>('[data-gs-metric]');
  const modules = $$<HTMLElement>('[data-gs-module]');
  const pillars = $$<HTMLElement>('[data-gs-pillar]');
  const fills = $$<HTMLElement>('[data-gs-fill]');
  const panels = $$<HTMLElement>('[data-gs-panel]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let step = 0;
  const showStep = (next: number) => {
    if (next === step) return;
    step = next;
    panels.forEach((panel, i) => {
      panel.dataset.active = String(i === step);
      if (i === step) panel.removeAttribute('aria-hidden'); else panel.setAttribute('aria-hidden', 'true');
    });
    pillars.forEach((pillar, i) => pillar.toggleAttribute('data-current', i === step));
  };

  /* The chart is 740px wide. On narrower screens it is shrunk to fit; --fit-zoom tells the styles by how much. */
  const fit = () => {
    const room = chart.parentElement!.clientWidth - parseFloat(getComputedStyle(chart.parentElement!).paddingLeft) * 2;
    chart.style.setProperty('--fit-zoom', String(Math.min(1, room / W)));
  };

  const draw = (p: number, seconds: number) => {
    const fix = ease(range(p, 0.32, 0.57));
    const growth = ease(range(p, 0.584, 0.862));
    const system = ease(range(p, 0.3, 0.58));
    const calm = reduce ? 0 : mix(1, 0.12, fix) * (1 - growth);
    const base = mix(352, 292, fix);
    const yAt = (x: number) => mix(base + calm * wave(x, seconds), curve(x), growth);

    // The line: a smooth curve through one point every 20px.
    const ys: number[] = [];
    for (let x = 0; x <= W; x += STEP) ys.push(yAt(x));
    let d = `M0 ${ys[0].toFixed(2)}`;
    for (let i = 0; i < ys.length - 1; i++) {
      const before = ys[Math.max(0, i - 1)], after = ys[Math.min(ys.length - 1, i + 2)];
      const c1 = ys[i] + (ys[i + 1] - before) / 6, c2 = ys[i + 1] - (after - ys[i]) / 6;
      const x = i * STEP;
      d += `C${(x + STEP / 3).toFixed(2)} ${c1.toFixed(2)} ${(x + (STEP * 2) / 3).toFixed(2)} ${c2.toFixed(2)} ${x + STEP} ${ys[i + 1].toFixed(2)}`;
    }
    line.setAttribute('d', d);
    glowLine.setAttribute('d', d);
    area.setAttribute('d', `${d}L${W} ${AREA_BOTTOM}L0 ${AREA_BOTTOM}Z`);
    area.setAttribute('opacity', mix(0.25, 1, growth).toFixed(3));
    glowLine.setAttribute('opacity', mix(0.15, 0.5, growth).toFixed(3));
    glow.style.opacity = mix(0.35, 1, growth).toFixed(3);

    const columnsIn = ease(range(p, 0.04, 0.24));
    grid.setAttribute('opacity', columnsIn.toFixed(3));
    stages.forEach((stage) => { stage.style.opacity = columnsIn.toFixed(3); });

    bracket.setAttribute('opacity', system.toFixed(3));
    systemBox.style.opacity = system.toFixed(3);
    systemBox.style.transform = `translateY(${(40 * (1 - system)).toFixed(2)}px)`;

    COLUMNS.forEach((x, i) => {
      const y = yAt(x);
      const fixed = ease(range(p, 0.37 + 0.05 * i, 0.45 + 0.05 * i));
      const done = fixed >= 0.999;
      const white = range(fixed, 0.8, 1);
      const color = `rgb(255 ${Math.round(mix(122, 255, white))} ${Math.round(mix(102, 255, white))})`;

      const leak = leaks[i];
      leak.setAttribute('transform', `translate(${x} ${y.toFixed(2)})`);
      leak.setAttribute('opacity', (1 - growth).toFixed(3));
      const ring = leak.firstElementChild as SVGCircleElement, core = leak.lastElementChild as SVGCircleElement;
      const pulse = reduce ? 9 : 9 + 3 * Math.sin(seconds * 4 + i * 0.9);
      ring.setAttribute('r', mix(pulse, 9, fixed).toFixed(2));
      ring.setAttribute('opacity', (0.35 * (1 - fixed)).toFixed(3));
      ring.setAttribute('stroke', color);
      core.setAttribute('r', mix(3.5, 3, fixed).toFixed(2));
      core.setAttribute('fill', color);

      leakLabels[i].style.setProperty('--y', `${y.toFixed(2)}px`);
      leakLabels[i].style.opacity = (1 - range(fixed, 0.5, 0.8)).toFixed(3);

      const conn = conns[i];
      conn.setAttribute('y1', (y + 8).toFixed(2));
      conn.setAttribute('y2', mix(y + 8, MODULE_TOP, fixed).toFixed(2));
      conn.setAttribute('opacity', fixed > 0 ? '1' : '0');
      conn.setAttribute('stroke', done ? 'rgb(140 255 153 / 0.45)' : 'rgb(255 255 255 / 0.18)');
      modules[i].dataset.on = String(done);

      const metric = metrics[i];
      const shown = ease(range(p, 0.66 + 0.04 * i, 0.8 + 0.04 * i));
      metric.style.setProperty('--y', `${(y - 64).toFixed(2)}px`);
      metric.style.opacity = shown.toFixed(3);
      const value = Number(metric.dataset.value) * shown;
      metric.firstElementChild!.textContent = `${metric.dataset.prefix}${value.toFixed(Number(metric.dataset.decimals))}${metric.dataset.suffix}`;
    });

    const cometX = reduce ? W * 0.6 : (seconds * COMET_SPEED) % W;
    comet.setAttribute('cx', cometX.toFixed(1));
    comet.setAttribute('cy', yAt(cometX).toFixed(1));
    comet.setAttribute('opacity', Math.pow(range(p, 0.34, 0.49), 1.5).toFixed(3));

    pillars.forEach((pillar, i) => {
      pillar.style.setProperty('--lit', mix(0.15, 1, ease(range(p, 0.33 * i, 0.33 * i + 0.235))).toFixed(3));
      fills[i].style.transform = `scaleX(${range(p, 0.33 * i, 0.33 * (i + 1)).toFixed(4)})`;
    });
    total.style.transform = `scaleX(${p.toFixed(4)})`;
    showStep(p < 0.33 ? 0 : p < 0.64 ? 1 : 2);
  };

  const progress = () => {
    const box = section.getBoundingClientRect();
    return clamp(-box.top / (box.height - window.innerHeight));
  };

  /* Draw only while the section is on screen. */
  let running = false;
  let frame = 0;
  const loop = (now: number) => {
    draw(progress(), now / 1000);
    if (running) frame = requestAnimationFrame(loop);
  };
  fit();
  draw(progress(), 0);
  new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (running) frame = requestAnimationFrame(loop);
  }).observe(section);
  window.addEventListener('resize', fit);

  /* Entrance: the chart is wiped in from left to right when the section first comes into view. */
  if (reduce) section.classList.add('is-seen');
  else {
    chart.classList.add('is-waiting');
    section.addEventListener('revealed', () => {
      section.classList.add('is-seen');
      chart.classList.add('is-in');
      window.setTimeout(() => chart.classList.remove('is-waiting', 'is-in'), 2150);
    }, { once: true });
  }
}
