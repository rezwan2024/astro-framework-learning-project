/*
  "Our approach": the six tabs.

  The chosen tab has aria-selected="true"; its panel is the only one not hidden.
  The blue line on the chosen tab is a 6 second CSS animation, and its end is the signal to move to the next tab.
  The 3D object is loaded separately (it is a large piece of code) once the section is close to the screen;
  the tabs work without it.
*/
export function startApproach(section: HTMLElement) {
  const tabs = [...section.querySelectorAll<HTMLButtonElement>('[data-approach-tab]')];
  const panels = [...section.querySelectorAll<HTMLElement>('[data-approach-panel]')];
  const canvas = section.querySelector<HTMLCanvasElement>('[data-approach-visual]');
  let visual: { show: (index: number) => void } | undefined;
  let current = 0;

  const show = (index: number) => {
    if (index === current) return;
    current = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
    visual?.show(index);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('animationend', (event) => {
      if ((event as AnimationEvent).animationName === 'approach-progress') show((i + 1) % tabs.length);
    });
    tab.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const next = (i + step + tabs.length) % tabs.length;
      show(next);
      tabs[next].focus();
    });
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver(([entry]) => {
    if (!reduce) section.classList.toggle('is-running', entry.isIntersecting);
  }, { threshold: 0.2 }).observe(section);

  /* Fetch the 3D code when the section is within one screen of the viewport. */
  if (canvas) {
    const loader = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      const { startApproachVisual } = await import('./approach-visual');
      visual = startApproachVisual(canvas, current);
    }, { rootMargin: '100% 0px' });
    loader.observe(section);
  }
}
