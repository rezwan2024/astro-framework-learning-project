# Astro framework learning project

A practice project for learning Astro with React. The company "Praxis", its clients, people, quotes and numbers are all made up.
Search engines are asked not to list the site (`public/robots.txt` and a tag in `src/layouts/Base.astro`).

- `npm run dev` or `npx astro dev --background` starts the local server at http://localhost:4322/
- `npm run build` checks that the site builds.
- The live site is https://astro-framework-learning-project.buddy-modules-update-worker.workers.dev/ (Cloudflare Workers, static files only).
  Every push to `main` is built and published by Cloudflare on its own.

Where things are:

- `src/pages/index.astro` is the home page.
- `src/pages/animation.astro` is a separate practice page (`/animation`) for a made-up studio, "Stillstack", with its own artwork:
  - `tools/cairn/` renders the glass stones as separate light layers and saves them in `src/assets/animation/`.
  - `src/components/animation/CairnHero.astro` makes the phone and desktop files, and `src/scripts/cairn.ts` moves the light.
- `src/pages/roomview.astro` is a separate practice page (`/roomview`) for a made-up home display, "Olive RoomView". It is built one section at a time:
  - `tools/roomview/` renders the 3D devices. The stills go to `src/assets/roomview/`, the films to `public/films/`.
  - `src/components/roomview/` holds the sections, `src/data/roomview.ts` the words, `src/styles/roomview.css` the styles.
  - `src/scripts/roomview-hero.ts` plays the opening film once.
- `src/pages/design-challange.astro` is the list of all practice designs (`/design-challange`).
  Its rows come from `src/data/practice.ts`. Every new design gets its own page and one entry at the top of that list.
- `src/layouts/Base.astro` is the page shell with the header.
- `src/components/header/` is the header and mega menu (a React island).
- `src/data/site.ts` holds the text. `public/images/` holds the pictures.
- `src/styles/global.css` holds colors, the font and shared styles.

## Font

The site uses the free Figtree font everywhere, also when deployed. Its weights are tuned in
`src/styles/global.css` (`--fw-regular`, `--fw-medium`).
