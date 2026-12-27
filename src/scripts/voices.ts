/*
  Testimonials: the tabs that change by themselves, and the swipe row on small screens.

  Tabs: the chosen tab has aria-selected="true" and its panel has data-active. The thin blue line under the tab
  is a CSS animation that lasts 6 seconds; when it ends, the next tab is chosen. So the line itself is the timer.
  It only runs while the section is on screen (class "is-running").
*/
export function startVoices(section: HTMLElement) {
  const tabs = [...section.querySelectorAll<HTMLButtonElement>('[data-voices-tab]')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-voices-panel]')];

  const show = (index: number) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panels.forEach((panel, i) => panel.toggleAttribute('data-active', i === index));
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    // when this tab's line has filled, move on to the next tab (and back to the first after the last)
    tab.addEventListener('animationend', (event) => {
      if ((event as AnimationEvent).animationName === 'voices-progress') show((i + 1) % tabs.length);
    });
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = (i + step + tabs.length) % tabs.length;
      show(next);
      tabs[next].focus();
    });
  });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    new IntersectionObserver(([entry]) => section.classList.toggle('is-running', entry.isIntersecting), { threshold: 0.2 }).observe(section);
  }

  /* The swipe row: same idea as the success stories. The row scrolls by itself; this keeps the counter and buttons right. */
  const row = section.querySelector<HTMLElement>('[data-swipe-row]');
  const count = section.querySelector<HTMLElement>('[data-swipe-count]');
  const prev = section.querySelector<HTMLButtonElement>('[data-swipe-prev]');
  const next = section.querySelector<HTMLButtonElement>('[data-swipe-next]');
  if (!row || !count || !prev || !next) return;
  const cards = [...row.children] as HTMLElement[];
  const target = (i: number) => cards[i].offsetLeft - cards[0].offsetLeft;
  const max = () => row.scrollWidth - row.clientWidth;
  const current = () => {
    if (row.scrollLeft >= max() - 1) return cards.length - 1;
    let best = 0;
    cards.forEach((_, i) => { if (Math.abs(target(i) - row.scrollLeft) < Math.abs(target(best) - row.scrollLeft)) best = i; });
    return best;
  };
  const update = () => {
    const i = current();
    count.textContent = `${i + 1} / ${cards.length}`;
    prev.disabled = i === 0;
    next.disabled = i === cards.length - 1;
  };
  const go = (step: number) => {
    const i = Math.min(cards.length - 1, Math.max(0, current() + step));
    row.scrollTo({ left: Math.min(target(i), max()), behavior: 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  row.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
