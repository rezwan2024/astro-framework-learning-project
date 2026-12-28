# Measuring a page

Measure with Playwright MCP in an isolated context (see `playwright.md`). `tools/clone.mjs` gives the common numbers and overlay pictures faster and can be used beside it. Choose the most private option on cookie banners. Do not submit forms on the reference.

## What to read

| What | How | Tool command |
|---|---|---|
| Boxes | `getBoundingClientRect()` for every visible element in the section | `measure` |
| Styles | Computed styles of each element and its `::before` and `::after` | `measure` |
| Rules | Walk `document.styleSheets`, including nested `@media`, `@layer` and `@supports`. Hover rules, transitions and keyframes only show up here | `rules` |
| Running animations | `element.getAnimations({ subtree: true })` gives duration, easing and keyframes | by hand |
| Colors | Sample a screenshot on a grid | `colors` |
| Small parts, enlarged | Screenshot of one element at scale 4 | `shot` |

Style files from another domain cannot be read through `document.styleSheets`. Fetch them by their address instead.

## Motion over time

- For DOM elements: read `getBoundingClientRect()`, `opacity`, `transform`, `filter` and `clip-path` in every `requestAnimationFrame`, and write down the time.
- For canvas and WebGL: take pictures at fixed times and count changed pixels (tool command `motion`).
- For scroll stories: set the scroll position in small steps and note at which part of the scroll each element starts and ends.
- For autoplay: note the time of each change for at least two full rounds, once with the mouse away and once on it.

## Common traps

- Numbers read during an entrance animation are wrong. Scroll to the section and wait for it to settle.
- A scrollbar makes the page 1425 px wide in a 1440 px window. Compare with the same setting on both sites.
- An element that floats is "not stable" for the browser tool's hover. Move the mouse to its position instead.
- A dev server reloads the page when a file changes. Do not measure while saving files.

## Two small traps

- To zoom a live page without losing sharpness or place: window with `deviceScaleFactor: 2`, hide the scrollbar and keep the page width, then set `transform: scale(8) translate(-x px, -y px)` with origin `0 0` on the body and take a screenshot with `scale: 'device'`. That is 16 times. Use the same x and y on both pages.
- Playwright saves screenshots at normal size unless `scale: 'device'` is given. For enlarged pairs, use it together with `deviceScaleFactor: 4`.
- A replacement font with larger letters: draw it smaller with `size-adjust` in `@font-face` (Inter for SF Pro: 97%). The font size in the styles then stays equal to the reference, and only letter spacing is left to tune.
