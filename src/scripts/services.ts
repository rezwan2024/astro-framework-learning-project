/*
  Motion for the three service pictures.

  - Each picture is "armed" at the start and switched "in" when it scrolls into view;
    the styles in services.css do the rest.
  - The before/after divider follows the mouse while it is anywhere on that card,
    but only between 36% and 44% of the picture's width (measured on the reference).
    It glides towards the mouse, and glides back to the middle when the mouse leaves.
*/
let started = false;
const MIN = 0.36;
const MAX = 0.44;
const REST = 0.398;

export function startServices() {
  if (started) return;
  started = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pictures = [...document.querySelectorAll<HTMLElement>('[data-svc]')];
  if (reduce || !('IntersectionObserver' in window)) return;

  pictures.forEach((el) => el.classList.add('is-armed'));
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.classList.toggle('is-in', entry.isIntersecting);
  }, { threshold: 0.3 });
  pictures.forEach((el) => observer.observe(el));

  document.querySelectorAll<HTMLElement>('[data-svc-slider]').forEach((slider) => {
    const card = slider.closest('a');
    if (!card || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let target = REST;
    let value = REST;
    let running = false;
    let inside = false;
    const step = () => {
      value += (target - value) * 0.14;
      slider.style.setProperty('--svc-split', value.toFixed(4));
      if (Math.abs(target - value) > 0.0004) requestAnimationFrame(step);
      else {
        running = false;
        // Back at rest with the mouse gone: let the divider drift by itself again.
        if (!inside) { slider.classList.remove('is-following'); slider.style.removeProperty('--svc-split'); }
      }
    };
    const go = () => { if (!running) { running = true; requestAnimationFrame(step); } };
    card.addEventListener('mousemove', (e) => {
      if (!inside) {
        // Start from where the drifting divider is right now, so there is no jump.
        value = parseFloat(getComputedStyle(slider).getPropertyValue('--svc-split')) || REST;
        inside = true;
        slider.classList.add('is-following');
      }
      const box = slider.getBoundingClientRect();
      target = Math.max(MIN, Math.min(MAX, (e.clientX - box.left) / box.width));
      go();
    });
    card.addEventListener('mouseleave', () => { inside = false; target = REST; go(); });
  });
}
