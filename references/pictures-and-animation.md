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

## Before showing it

- Overlay in two colors: reference red, own picture green. Yellow means they agree.
- Look at each object enlarged.
- Compare the first frame, the middle, the end and the idle state.
