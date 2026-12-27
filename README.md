# Astro framework learning project

A practice project for learning Astro with React. The company "Praxis", its clients, people, quotes and numbers are all made up.
Search engines are asked not to list the site (`public/robots.txt` and a tag in `src/layouts/Base.astro`).

- `npm run dev` or `npx astro dev --background` starts the local server at http://localhost:4322/
- `npm run build` checks that the site builds.
- The live site is https://astro-framework-learning-project.buddy-modules-update-worker.workers.dev/ (Cloudflare Workers, static files only).
  A push to GitHub does not publish by itself: build first, then upload the `dist` folder with `cf deploy ./dist`.

Where things are:

- `src/pages/index.astro` is the home page.
- `src/layouts/Base.astro` is the page shell with the header.
- `src/components/header/` is the header and mega menu (a React island).
- `src/data/site.ts` holds the text. `public/images/` holds the pictures.
- `src/styles/global.css` holds colors, the font and shared styles.

## Font

The site uses the free Figtree font everywhere, also when deployed. Its weights are tuned in
`src/styles/global.css` (`--fw-regular`, `--fw-medium`).
