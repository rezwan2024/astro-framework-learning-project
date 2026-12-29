/* Plays the opening film once. The film then stays on its last frame: changing to a picture there made the displays shake.
   The end picture is only for visitors who get no film. The layers and their fades are in src/styles/roomview.css. */
const film = document.querySelector<HTMLElement>('[data-film]');
const video = film?.querySelector('video');

if (film && video) {
  const show = (state: 'playing' | 'ended') => (film.dataset.state = state);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    show('ended'); // no movement: go straight to the last picture
  } else {
    video.addEventListener('playing', () => show('playing'), { once: true });
    video.addEventListener('error', () => show('ended'), { once: true });
    const start = () => {
      // The same choice as for the pictures in Hero.astro: phone, normal screen, sharp screen.
      const size = matchMedia('(max-width: 734px)').matches ? 'tall' : matchMedia('(max-resolution: 1.4dppx)').matches ? 'small' : 'wide';
      video.src = video.dataset[size]!;
      video.play().catch(() => show('ended')); // some phones block films when saving power
    };
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });
  }
}
