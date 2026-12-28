# Notes for Astro

Check the current Astro docs for details: https://docs.astro.build

- Build sections as `.astro` files. Use a React island only where the part keeps state, such as a mega menu.
- One folder per section: `src/components/<section>/`, with `src/styles/<section>.css` and `src/scripts/<section>.ts`.
- All texts in `src/data/site.ts`. All colors, sizes and easing in `src/styles/global.css`.
- One shared scroll-reveal script for the whole page, not one per section.
- Give a cloned site its own port, so it does not clash with other projects.
- Start the server with `npx astro dev --background`. Check it with `npx astro dev status`.
- Before a report: `npm run build` and `npx astro check`.
- Load heavy scripts with `await import()` when the section comes near the screen.
- Add `<meta name="robots" content="noindex, nofollow">` and a `robots.txt` that blocks everything.
- An imported picture that is missing for a moment stops the page (`ImageNotFound`), and the running dev server can keep showing the error after the file is there. Save the file that imports it again, and the page loads.
