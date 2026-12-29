# Quality rules

Collected from the user's reviews. The user's wishes are in `my-rules.md`; here is how to reach them. Letters are topics, so new rules can be added at the end of a topic without changing the other numbers.

## S. Start of a section

- **S1.** Read all rule files and the section's checklist lines again. Memory of the rules is not enough.
- **S2.** Hover and click every element on the reference, not samples. Write down the ones that do not react too.
- **S3.** Know the user's bar: it should look the same at a glance and still hold when enlarged.

## M. Measuring

- **M1.** Read the page's own CSS rules and keyframes for the section, including `@media` and `@layer` blocks and `::before` / `::after`.
- **M2.** Measure position, size, padding, gap, font size, line height, weight, letter spacing and color of every element, at desktop and phone width. Small text is often fluid (`clamp()`), so both widths matter.
- **M3.** Measure the phone layout on a **fresh load** at phone size. Resizing a desktop page leaves widths behind that scripts have set.
- **M4.** Never estimate a time, an easing or a color by eye.
- **M5.** Sample every gradient or colored background on a grid of points. Rebuild all tones, for example the warm corner of a violet gradient.
- **M6.** Colors and brightness inside pictures and screens count too. Compare them in a net of fields with `tools/flat.mjs`. A color distance under 3 is not visible.
- **M7.** The box of a picture can be right while the object inside it has the wrong size. Measure what is drawn inside, at every width.

## T. Text and fonts

- **T1.** Short labels: same words. Sentences: own words, same length, same line breaks.
- **T2.** With a replacement font, tune weight and letter spacing until text darkness and word widths match. Compare a few words by number.
- **T3.** Keep fonts, weights and spacing as tokens in one file, so the font can be changed later in one place.

## C. Corners

- **C1.** Modern devices and app tiles use an even curve (superellipse), not a quarter circle. Fit radius and curve by number.
- **C2.** Tiles near a round screen edge do not have one corner size. The corner beside the screen's own corner is larger, so the gap stays even around the bend. The other corners are smaller. Measure each corner on its own.
- **C3.** Straighten a tilted display before comparing it (`tools/flat.mjs`). Tilted, a wrong corner or a text that is 7% too large looks almost right.

## I. Icons and logos

- **I1.** Known services: real icons in original, full colors. One color only if the reference shows it so.
- **I2.** Take them from open libraries, never from the reference's files. Good sources: "logos" by Gil Barbara (CC0, `@iconify-json/logos`, `-2020` names for the classic Google icons), Simple Icons (CC0), Phosphor (MIT), LobeHub (MIT), selfh.st (check each licence).
- **I3.** Interface icons: the same set, weight and size as the reference. Check arrow tips, line ends and thickness enlarged. Compare the size of the drawn part, not of its box, because icon sets leave different empty space around an icon.
- **I4.** Own logo and invented company marks: same size, weight, color and letter style as the reference.
- **I5.** List every source and licence in a `CREDITS.md`.

## P. Pictures

- **P1.** First find out how the reference's picture is made (canvas, image files, script), then use the same method. Answer a realistic render with a realistic render.
- **P2.** Never placeholders, flat color blocks or simple drawings.
- **P3.** Same subject, shapes, composition, position, brightness and colors, at 90 to 95% likeness. Search several free libraries and many candidates.
- **P4.** Lay your picture over the reference in the same coordinates and check each object's position and size.
- **P5.** Parts that belong together must look connected. Nothing may seem placed on top, with a gap under it.
- **P6.** Pictures of websites inside cards: same color family, layout and level of detail, with invented content.
- **P7.** Save a picture for a small pixel canvas at that canvas's exact size. Letting the browser shrink it gives speckles.
- **P8.** For a tilted object (phone, laptop), read the corners from a two-color overlay, not by eye.
- **P9.** Do not change a part the user did not mention while fixing another.
- **P10.** Open every saved picture file and look at it before using it. Render large pictures in small tiles, because big ones can come out black.
- **P11.** Rate free photos by number against the reference (brightness, color, sharpness), then choose by eye on the device, next to the others. The steps are in `references/pictures-and-animation.md`.

## L. Light and shadow

- **L1.** Measure brightness across every object on both live pages: outer edge, middle, shaded side, every rim. A difference above about 8 of 255 is visible on a smooth surface.
- **L2.** Build light from a measured table around the object, not from one bright spot or one formula for all.
- **L3.** Shadows are often only 2 to 30 steps darker than the page. Judge them only with the contrast stretched (`tools/shade.mjs`), then at normal contrast.
- **L4.** An object on a floor has a short dark shadow where it touches and a long faint one to the sides. The same goes for cards and buttons: look for more than one layer.
- **L5.** When an object turns, its light and its shadow change too, and the long shadow can move to the other side. Compare the start, several moments of the turn, and the end.
- **L6.** After moving or resizing an object, measure its light and shadow again.

## A. Animation

- **A1.** An animated part can have two phases: an intro that plays once, and an idle motion that repeats. Record at least 20 seconds after it settles.
- **A2.** For canvas, WebGL and video, CSS tells nothing. Capture frames at fixed times and compare the pixels: where, how much, how often.
- **A3.** A picture that looks still may move a little. Measure the changed pixels every 150 ms.
- **A4.** Match the order of events, not only the style: what appears first, what touches what, what follows.
- **A5.** If an animation belongs to a picture, the picture needs the same parts in the same places.
- **A6.** Record your build the same way and compare the numbers.
- **A7.** Check autoplay: time per step, whether hover pauses it, what happens after the last step.
- **A8.** Respect the "reduce motion" setting.
- **A9.** List the parts that stand still on the reference, and prove on the build that their edges and their light do not change in any frame (`tools/live.mjs`).
- **A10.** A shake sits mostly where one thing replaces another: opening picture to film, film to end picture. Both must have the same pixels, the same whole-pixel box and the same color label, or there must be no change at all.
- **A11.** Let it really play, from the page load until at least 3 seconds after the end. Single screenshots do not count.

## B. Building

- **B1.** Build from the measured numbers.
- **B2.** Before naming a CSS class, search the other style files for the same name.
- **B3.** After every shader edit, check the browser console. Make the code print a warning when a shader does not build.
- **B4.** Load heavy libraries such as three.js only when the section comes near the screen.
- **B5.** Gaps between neighbours, button sizes and widths are built from the start, not left for later.

## V. Checking

- **V1.** List every visible element, then check each one enlarged as a pair: about 4 times for layout and text, and to single pixels (16 times) for pictures and 3D objects.
- **V2.** Check every state: still, each hover, each slide or tab, open and closed, keyboard focus, phone.
- **V3.** Wait until all pictures are loaded on both sites before a screenshot.
- **V4.** V1 counts inside pictures and screens too: every icon, text, tile and edge in them.
- **V5.** Compare section height and element positions as numbers. Aim for a difference under 1 pixel. Use the `diff` command, on desktop and phone, and deal with every line it prints.
- **V6.** Run the project's build and type check after the last change, not before it.
- **V7.** While the user may have the page open, never leave it broken: create a new picture before its import, and write files elsewhere and move them into place when complete.
- **V8.** When one mistake is found, search all other sections for the same one.
- **V9.** Run every check at each of the user's window sizes and on the phone (list in `my-rules.md`), with normal (1x) and sharp (2x) pixels. A flaw can show on one of them only.
- **V10.** After the last fix, repeat all checks on the final version, not only the one for the fix. A new render changes everything in it.

## R. Reporting

- **R1.** Say what still differs and why, before the user finds it.
- **R2.** Attach the pair pictures.
- **R3.** Say what you did not check.
- **R4.** One section, then stop, unless told otherwise.
