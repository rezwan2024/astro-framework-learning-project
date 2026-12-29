# Pictures and animation

This is where most time is lost. Follow the order.

## Order of work

1. **Find out how the reference does it.** Look for `<canvas>`, `<video>`, `<img>`, Lottie or SVG. See which files load and read the section's script.
2. **Choose the same method** (table below).
3. **Settle one still picture first**, with small, fast drafts. Overlay it on the reference. For a big hero picture, show the user before going on.
4. **Then the intro**, in the same order of events.
5. **Then the idle motion** that repeats.
6. **Then phone size and "reduce motion".**

| The reference uses | Do this |
|---|---|
| Photo | Free-licence photo (Unsplash, Pexels, Pixabay), cropped and recolored to match |
| Realistic 3D picture | Own render: a ray-traced shader page, or Blender. Save as a picture |
| 3D picture with changing light | One render per light, mixed in the browser |
| Pixel or dither look | Small canvas, WebGL, ordered dither, few color steps, scaled up with sharp pixels |
| Real 3D object that turns | three.js, loaded near the section. Icons can be pushed out into solids |
| Moving color gradient | WebGL shader with the measured colors |
| Screenshot of a website or app | Own HTML page with invented content, saved as a picture at 2x or more |
| Simple movement | CSS transitions and keyframes |

## Pictures from an HTML page

Draw it in a file under the project's `tools/` folder, fill in real service icons from an open icon set, open it on the local server and save each block as a picture. Remove any helper page from `public/` afterwards, or it goes online.

## A film of a 3D object

This worked well for a product film of 3 to 4 seconds:

1. Save the reference film's frames at fixed times, to measure only. Open a blank page on the same address and move the film's time there.
2. Read the outline of one clear part in each frame, for example the black glass. Fit position, turn and tilt to it by calculation, and store them as keyframes. A side view may need a longer lens than the rest.
3. Measure the brightness around every edge and across every round surface, and fit a small smooth table per object to it (rows around the object, columns across). This matches better than lamps set up by eye or one formula for all, which leaves a bright spot in one place. Measure a second table when the object is first seen from the side.
   Corners: fit the curve too (rule C1), with an exponent of about 2.3 to 2.7. A miss of 0.2 px is visible.
4. Render own stills and film from the same scene, so the last frame and the still are equal.
5. Compare frame by frame: reference and own film at the same times, side by side. Look for blur too, and add none if the reference has none.
6. Texts on a tilted screen: compare their places too, not only the outline of the device.
7. Check the parts that must stand still. Measure their edges (left, right, top, bottom) in 20 or more film moments on both live pages: where the reference stays the same to the pixel, ours must too. A camera that comes closer for one part must not carry the still parts along, so give those their own fixed camera.
8. Check the light of the still parts over time too. A shade that jumps looks like a size that grows. `tools/live.mjs` shows it in red. After moving a part of a 3D object, measure its light again, because light fitted at the old place lands on the wrong part.
9. When the film ends, leave it on its last frame. Do not fade in a separate end picture: on a sharp screen the displays shook, because the picture was not exactly the same. Keep the end picture only for reduced motion and for a film that cannot play.
10. The change from opening picture to film must not be visible:
   - Cut the opening picture out of the finished film (its first frame), at the film's own size. Do not render a sharper one.
   - Give picture and film the same whole-pixel box in CSS: `round(..., 1px)` for size and place, `object-fit: fill` on both, no `scale` or `translate`.
   - Label the film's colors: `setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1`, and check with ffprobe that `color_transfer` is not "unknown". Without it the browser shows the film lighter than the picture.
   - Normal (1x) screens get their own film and pictures, at exactly the size shown on a large screen (1:1), so the browser shrinks neither of them.

## Choosing a photo

1. Write down first what the reference photo does: light (sun, soft, shade), brightness, colors, face and feeling, pose, how large the head is, what is behind.
2. Open at least 8 candidates, and rate them with `tools/flat.mjs photos`. Drop everything marked too dark or too pale, and everything smaller than twice the shown size.
3. Look at the rest next to the reference, large and at the real size. Choose for feeling first: a clear, happy face, real light on the skin, bright clothes.
4. Straighten light and color to the reference's numbers, then look at the skin again. It must still look natural.
5. Put it on the device and compare on the live page. A photo that is good alone can still look dull beside the others.

## Looking for free photos

Send one request at a time and wait between them. Several at once made two photo libraries refuse further searches. When a site refuses, stop and use what was already found. Never pretend to be another program to get around it.

## Before showing it

- Overlay in two colors: reference red, own picture green. Yellow means they agree.
- Look at each object enlarged to single pixels on both live pages: every corner, fine edge lines, holes, foot, floor shadow, and the pictures on its screens.
- Floor shadow (rules L3 to L5): measure its depth on the reference and fit a formula with two layers per object, left and right side on their own. The darkest line lies exactly at the foot, never a few pixels below it, and runs around its corners without a light gap. If the object turns, fit a second set for the start and change from one to the other.
- Compare the first frame, the middle, the end and the idle state.
