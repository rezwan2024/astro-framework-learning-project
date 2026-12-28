# Measuring a page

Use `tools/clone.mjs` (see `tools/README.md`) for the common work. For anything else, use the Playwright browser tools in a fresh, isolated context, so cookies and sign-ins do not mix in. Choose the most private option on cookie banners. Do not submit forms on the reference.

## What to read

1. **Boxes:** `getBoundingClientRect()` for every visible element in the section.
2. **Styles:** computed styles of each element and its `::before` and `::after`.
3. **Rules:** walk `document.styleSheets`, including nested `@media`, `@layer` and `@supports`. Hover rules, transitions and keyframes only show up here. Style files from another domain cannot be read this way: fetch them by their address instead.
4. **Animations now running:** `element.getAnimations({ subtree: true })` gives duration, easing and keyframes.
5. **Colors:** sample a screenshot on a grid.

## Motion over time

- For DOM elements: read `getBoundingClientRect()`, `opacity`, `transform`, `filter` and `clip-path` in every `requestAnimationFrame`, and write down the time.
- For canvas and WebGL: take pictures at fixed times and count changed pixels.
- For scroll stories: set the scroll position in small steps and note at which part of the scroll each element starts and ends.
- For autoplay: note the time of each change for at least two full rounds, once with the mouse away and once on it.

## Common traps

- Numbers read during an entrance animation are wrong. Scroll to the section and wait for it to settle.
- A scrollbar makes the page 1425 px wide in a 1440 px window. Compare with the same setting on both sites.
- An element that floats is "not stable" for the browser tool's hover. Move the mouse to its position instead.
- A dev server reloads the page when a file changes. Do not measure while saving files.
