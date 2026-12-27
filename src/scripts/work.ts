/*
  Part 5, Success stories: the swipe row on phones and tablets.

  The row itself scrolls and snaps with CSS alone. This script only:
  - shows which card is in view ("2 / 3"),
  - moves one card back or forward when an arrow button is pressed,
  - switches a button off at the first or the last card.
*/
export function startWork(section: HTMLElement) {
  const list = section.querySelector<HTMLElement>('[data-work-list]');
  const count = section.querySelector<HTMLElement>('[data-work-count]');
  const prev = section.querySelector<HTMLButtonElement>('[data-work-prev]');
  const next = section.querySelector<HTMLButtonElement>('[data-work-next]');
  if (!list || !count || !prev || !next) return;
  const items = [...list.children] as HTMLElement[];

  /* Where the row must scroll to so that card number i sits at the left. */
  const target = (i: number) => items[i].offsetLeft - items[0].offsetLeft;
  const max = () => list.scrollWidth - list.clientWidth;

  /* The card in view: the one whose resting place is nearest to where the row is now. */
  const current = () => {
    if (list.scrollLeft >= max() - 1) return items.length - 1;
    let best = 0;
    items.forEach((_, i) => {
      if (Math.abs(target(i) - list.scrollLeft) < Math.abs(target(best) - list.scrollLeft)) best = i;
    });
    return best;
  };

  const update = () => {
    const i = current();
    count.textContent = `${i + 1} / ${items.length}`;
    prev.disabled = i === 0;
    next.disabled = i === items.length - 1;
  };

  const go = (step: number) => {
    const i = Math.min(items.length - 1, Math.max(0, current() + step));
    list.scrollTo({ left: Math.min(target(i), max()), behavior: 'smooth' });
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
