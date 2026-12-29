/*
  Every practice design on this site, newest first.
  The table on /design-challange is made from this list.

  To add a new design: build its page in src/pages/, then copy one block below to the
  top of the list and change the three lines. Nothing else has to be edited.
*/
export type PracticeDesign = {
  name: string;
  /* The page's address on this site. src/pages/animation.astro becomes /animation. */
  url: string;
  /* One or two short sentences: what it is, and what was practiced. */
  summary: string;
};

export const practiceDesigns: PracticeDesign[] = [
  {
    name: 'Olive RoomView home display',
    url: '/roomview',
    summary: 'Opening section of a product page for a made-up home display. Five 3D devices that turn in a short film, with custom light and shadows.',
  },
  {
    name: 'Stillstack glass stones',
    url: '/animation',
    summary: 'Animation for a made-up web studio. A stack of glass stones with light that moves across it, made with custom artwork.',
  },
  {
    name: 'Praxis agency home page',
    url: '/',
    summary: 'Full page for a made-up growth agency, rebuilt from a reference design. Mega menu, 3D hero and scroll animations.',
  },
];
