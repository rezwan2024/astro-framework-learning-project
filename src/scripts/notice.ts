/*
  The announcement card: shows it, draws its orange squares, and handles the close button.

  The squares sit on a grid of 3px cells. Whether a cell gets a square depends on how far right it is
  (more squares to the right) and on a fixed 4 x 4 pattern of thresholds, so the squares thin out evenly.
  A few squares are redrawn a little lighter or darker every moment, which makes the field twinkle.
*/
const KEY = 'notice-dismissed';
const CELL = 3;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function startNotice(card: HTMLElement) {
  let dismissed = false;
  try { dismissed = localStorage.getItem(KEY) === '1'; } catch { /* storage may be blocked; then the card simply shows */ }
  if (dismissed) return;

  const dots = card.querySelector<HTMLCanvasElement>('[data-notice-dots]');
  const glow = card.querySelector<HTMLCanvasElement>('[data-notice-glow]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;

  if (dots && glow) {
    const paint = () => {
      const w = card.clientWidth, h = card.clientHeight;
      dots.width = w * 2; dots.height = h * 2; glow.width = w; glow.height = h;
      const c = dots.getContext('2d')!, g = glow.getContext('2d')!;
      c.setTransform(2, 0, 0, 2, 0, 0);
      const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
      /* How dense the squares are at a cell, from 0 (none) to 1 (every cell). The edge leans: it starts further left at the top. */
      const density = (col: number, row: number) => {
        const x = col / cols, y = row / rows;
        return Math.max(0, Math.min(1, (x - (0.64 + 0.17 * y)) / 0.42));
      };
      const square = (col: number, row: number) => {
        const d = density(col, row);
        c.clearRect(col * CELL, row * CELL, CELL, CELL);
        if (d * 16 <= BAYER[(col % 4) + (row % 4) * 4] + 0.5) return;
        const spark = Math.random();
        c.fillStyle = spark > 0.985 ? '#f8cdb8' : spark > 0.9 ? '#d9683a' : spark > 0.82 ? '#b5522c' : '#ee6a35';
        c.fillRect(col * CELL, row * CELL, 2, 2);
      };
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) square(col, row);
      // a soft warm light behind the dense part
      const light = g.createRadialGradient(w * 0.9, h * 0.45, 0, w * 0.9, h * 0.45, w * 0.32);
      light.addColorStop(0, 'rgba(245, 110, 50, 0.3)'); light.addColorStop(1, 'rgba(245, 110, 50, 0)');
      g.fillStyle = light; g.fillRect(0, 0, w, h);
      window.clearInterval(timer);
      if (!reduce) timer = window.setInterval(() => {
        for (let i = 0; i < 40; i++) square(Math.floor(cols * (0.5 + Math.random() * 0.5)), Math.floor(Math.random() * rows));
      }, 120);
    };
    paint();
    window.addEventListener('resize', paint);
  }

  // let the browser draw the hidden state first, then open: that makes the slide-in play
  requestAnimationFrame(() => requestAnimationFrame(() => card.setAttribute('data-open', '')));

  card.querySelector('[data-notice-close]')?.addEventListener('click', () => {
    card.removeAttribute('data-open');
    window.clearInterval(timer);
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  });
}
