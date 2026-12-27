/*
  "Why" section: starts the grid's entrance and runs the counting numbers and the gauge.

  When the section scrolls into view, the grid gets the class "is-in": the CSS then draws the chart,
  brings in the squares, the tiles and the logos. This script counts the numbers up and swings the gauge's needle;
  ticks light up as the needle passes them. When the counting is done the grid gets "is-lit",
  which switches on the glowing highlights.
*/
const COUNT_TAKES = 1600;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function startWhy(section: HTMLElement) {
  const grid = section.querySelector<HTMLElement>('[data-why-grid]');
  if (!grid) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // everything is already in its final state

  const counters = [...grid.querySelectorAll<HTMLElement>('[data-count]')];
  const needle = grid.querySelector<SVGGElement>('.why-gauge__needle');
  const ticks = [...grid.querySelectorAll<SVGLineElement>('[data-tick]')];
  const sweep = Number(needle?.dataset.needle ?? 0);
  const write = (el: HTMLElement, value: number) => {
    el.textContent = `${el.dataset.prefix ?? ''}${Math.round(value).toLocaleString('en-US')}${el.dataset.suffix ?? ''}`;
  };

  grid.setAttribute('data-anim', '');
  counters.forEach((el) => write(el, 0));

  const run = () => {
    grid.classList.add('is-in');
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_TAKES);
      const e = easeOut(t);
      counters.forEach((el) => write(el, Number(el.dataset.count) * e));
      if (needle) needle.style.transform = `rotate(${-180 + sweep * e}deg)`;
      // a tick lights up once the needle has reached its angle
      ticks.forEach((tick, i) => tick.classList.toggle('is-passed', (i * 180) / 22 <= sweep * e + 0.5));
      if (t < 1) requestAnimationFrame(frame);
      else grid.classList.add('is-lit');
    };
    requestAnimationFrame(frame);
  };
  section.addEventListener('revealed', () => window.setTimeout(run, 240), { once: true });
}
