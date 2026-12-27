/*
  The sentence in part 3. Timings were measured on the reference, frame by frame:

  - both lines of the sentence start together; inside a line each word starts 33 ms after the one before;
  - a word goes from 18% to full strength in about 90 ms, flashing blue and orange on the way
    (its colour rises for 110 ms and fades back to dark over the next 200 ms), with a touch of blur;
  - 650 ms after the start the boxes open: each grows from its icon to its full width in 480 ms
    while its label is uncovered from the left. A second box in the same line follows 210 ms later.
*/
const WORD_GAP = 33;
const WORD_IN = 90;
const COLOR_UP = 110;
const COLOR_DOWN = 200;
const TAGS_AT = 650;
const TAG_GAP = 210;
const TAG_TAKES = 480;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startWho(section: HTMLElement) {
  const items = [...section.querySelectorAll<HTMLElement>('[data-who-item]')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!items.length || reduce) return;

  const tags = [...section.querySelectorAll<HTMLElement>('[data-who-tag]')];
  const labels = tags.map((tag) => tag.querySelector<HTMLElement>('.who__tag-label')!);

  // A box closed to just its icon: icon width plus the box's own padding and border.
  const closedWidth = (tag: HTMLElement) => {
    const style = getComputedStyle(tag);
    const icon = tag.querySelector('svg')!.getBoundingClientRect().width;
    return icon + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) * 2;
  };
  const close = () => tags.forEach((tag, i) => {
    tag.style.width = `${closedWidth(tag)}px`;
    labels[i].style.setProperty('--reveal', '1');
    labels[i].style.clipPath = 'inset(0 100% 0 0)';
  });
  section.classList.add('is-enhanced');
  close();

  section.addEventListener('revealed', () => {
    // Which line is each piece on? Pieces whose middles are within 15px of each other share a line
    // (a box sits a few pixels lower than a plain word, so their top edges cannot be compared).
    const middle = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    const lines: HTMLElement[][] = [];
    [...items].sort((a, b) => middle(a) - middle(b) || 0).forEach((el) => {
      const line = lines.find((l) => Math.abs(middle(l[0]) - middle(el)) < 15);
      if (line) line.push(el); else lines.push([el]);
    });
    const placeInLine = new Map<HTMLElement, number>();
    // Inside a line the pieces keep their reading order.
    lines.forEach((line) => items.filter((el) => line.includes(el)).forEach((el, n) => placeInLine.set(el, n)));
    const lineIndex = (el: HTMLElement) => lines.findIndex((l) => l.some((item) => item === el || item.contains(el)));
    const tagStart = tags.map((tag) => {
      const sameLine = tags.filter((other) => lineIndex(other) === lineIndex(tag));
      return TAGS_AT + sameLine.indexOf(tag) * TAG_GAP;
    });
    // Full widths, measured with the boxes open for an instant.
    tags.forEach((tag) => { tag.style.width = ''; });
    const fullWidth = tags.map((tag) => tag.getBoundingClientRect().width);
    const shut = tags.map(closedWidth);
    tags.forEach((tag, i) => { tag.style.width = `${shut[i]}px`; });

    const start = performance.now();
    const frame = (now: number) => {
      const t = now - start;
      let busy = false;
      items.forEach((el) => {
        const local = t - (placeInLine.get(el) ?? 0) * WORD_GAP;
        const strength = 0.18 + 0.82 * easeOut(clamp(local / WORD_IN));
        const color = local < COLOR_UP ? clamp(local / COLOR_UP) : 1 - easeOut(clamp((local - COLOR_UP) / COLOR_DOWN));
        el.style.opacity = strength.toFixed(3);
        el.style.setProperty('--reveal', color.toFixed(3));
        el.style.filter = `blur(${(2 * Math.sin(Math.PI * clamp(local / 180))).toFixed(2)}px)`;
        if (local < COLOR_UP + COLOR_DOWN) busy = true;
      });
      tags.forEach((tag, i) => {
        const p = easeInOut(clamp((t - tagStart[i]) / TAG_TAKES));
        tag.style.width = `${shut[i] + (fullWidth[i] - shut[i]) * p}px`;
        labels[i].style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;
        labels[i].style.setProperty('--reveal', (1 - clamp((t - tagStart[i] - TAG_TAKES * 0.5) / 400)).toFixed(3));
        if (t < tagStart[i] + TAG_TAKES + 300) busy = true;
      });
      if (busy) requestAnimationFrame(frame);
      else {
        // Finished: drop the fixed widths so the boxes follow the text if the screen is resized.
        items.forEach((el) => { el.style.opacity = '1'; el.style.filter = ''; el.style.removeProperty('--reveal'); });
        tags.forEach((tag, i) => { tag.style.width = ''; labels[i].style.clipPath = ''; labels[i].style.removeProperty('--reveal'); });
      }
    };
    requestAnimationFrame(frame);
  }, { once: true });
}
