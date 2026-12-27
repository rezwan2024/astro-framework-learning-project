/*
  Resource hub: the stack of funding cards.

  Each card has a place in the stack, written in its data-slot attribute:
  "0" is the front, "1" to "3" sit behind it, "back" waits out of sight, "exit" is the front card flying off.
  The styles in hub.css say what each place looks like, so this script only changes the attribute.

  Every 3.2 seconds the front card leaves and the others move up one place.
  The timer waits while the mouse is on the tile, while the tile is off screen, and for people who asked for less motion.
  Clicking a card behind the front one brings it forward at once.
*/
const EVERY = 3200;
const EXIT_TAKES = 460;
const DEAL_TAKES = 900;
const PLACES = ['0', '1', '2', '3'];

export function startFunding(tile: HTMLElement) {
  const stack = tile.querySelector<HTMLElement>('[data-hub-stack]');
  if (!stack) return;
  /* The cards in stack order, front first. */
  let order = [...stack.querySelectorAll<HTMLElement>('.fcard')];
  let hovered = false;
  let visible = false;
  let timer = 0;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const place = () => order.forEach((card, i) => { card.dataset.slot = PLACES[i] ?? 'back'; });

  /* Moves the stack forward by a number of cards. */
  const advance = (steps = 1) => {
    const leaving = order.slice(0, steps);
    order = [...order.slice(steps), ...leaving];
    place();
    leaving.forEach((card) => {
      card.dataset.slot = 'exit';
      window.setTimeout(() => {
        // Jump to the back of the stack without an animation, ready to come round again.
        card.classList.add('is-snapping');
        card.dataset.slot = 'back';
        void card.offsetWidth;
        card.classList.remove('is-snapping');
        place();
      }, EXIT_TAKES);
    });
  };

  const schedule = () => {
    window.clearTimeout(timer);
    if (reduce || hovered || !visible) return;
    timer = window.setTimeout(() => { advance(); schedule(); }, EVERY);
  };

  tile.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  tile.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  stack.addEventListener('click', (event) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>('.fcard');
    const steps = card ? order.indexOf(card) : 0;
    if (steps > 0 && steps < PLACES.length) { advance(steps); schedule(); }
  });

  /* The cards are dealt in, one after another, when the section first scrolls into view. */
  const deal = () => {
    stack.classList.add('is-dealing', 'is-ready');
    window.setTimeout(() => stack.classList.remove('is-dealing'), DEAL_TAKES);
  };
  stack.setAttribute('data-js', '');
  const group = tile.closest('[data-reveal-group]');
  if (tile.classList.contains('is-revealed') || !group) deal();
  else group.addEventListener('revealed', deal, { once: true });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, { threshold: 0.2 }).observe(tile);
}
