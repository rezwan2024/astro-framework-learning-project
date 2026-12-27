/*
  Shared "appear on scroll" helper for every section below the hero.

  Mark an element with data-scroll-reveal and it rises out of a blur when it scrolls into view.
  Mark a heading with data-char-reveal="scroll" and its letters appear one by one.
  Put data-reveal-group on a section and everything marked inside it starts together,
  when the section itself comes into view. The styles are in global.css.

  Each element gets the class "is-revealed" once, and an event "revealed" is sent on a group,
  so a section's own script can start its extra motion at the same moment.
*/
let started = false;

/* Puts every letter of an element in its own span, numbered with --c for the stagger. Returns the next number. */
export function splitLetters(el: HTMLElement, from = 0) {
  const text = el.textContent?.trim() ?? '';
  el.textContent = '';
  let c = from;
  text.split(' ').forEach((word, w, words) => {
    const wordEl = document.createElement('span');
    wordEl.className = 'char-word';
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
  return c;
}

export function startReveal() {
  if (started) return;
  started = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marked = '[data-scroll-reveal], [data-char-reveal="scroll"]';

  // Split the letters of scroll headings. A heading may name its word spans with data-char-target.
  document.querySelectorAll<HTMLElement>('[data-char-reveal="scroll"]').forEach((heading) => {
    const targets = heading.querySelectorAll<HTMLElement>('[data-char-target]');
    let c = 0;
    if (targets.length) targets.forEach((t) => { c = splitLetters(t, c); });
    else {
      heading.setAttribute('aria-label', heading.textContent?.trim() ?? '');
      splitLetters(heading);
    }
  });

  const show = (el: Element) => {
    if (el.matches('[data-reveal-group]')) {
      el.querySelectorAll(marked).forEach((child) => child.classList.add('is-revealed'));
      el.dispatchEvent(new CustomEvent('revealed'));
    } else el.classList.add('is-revealed');
  };
  const targets = [
    ...document.querySelectorAll('[data-reveal-group]'),
    ...[...document.querySelectorAll(marked)].filter((el) => !el.closest('[data-reveal-group]')),
  ];
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(show);
    return;
  }
  // The html attribute switches on the hidden starting state in the styles.
  document.documentElement.setAttribute('data-scroll-reveal', '');
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      show(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
  targets.forEach((el) => observer.observe(el));
}
