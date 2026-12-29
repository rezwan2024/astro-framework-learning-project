# The measuring tool

Four scripts. `clone.mjs` has seven commands. `live.mjs` watches animations and pictures on both sites at once, and `flat.mjs` compares corners, colors and photos. `shade.mjs` finds soft shadows. See below. Of the seven commands of `clone.mjs`, the first five look at one site and the last two compare the reference with the build.

First time on a computer: `cd ~/Projects/clone-design-skill/tools && npm install`. It uses the installed Google Chrome in a clean window.

Always give `--out` a folder that is not published, so pictures of the reference do not end up online. The usual place is `clone-notes/checks/<section>` in the project.

```bash
T=~/.claude/skills/clone-design/tools/clone.mjs
node $T measure https://example.com ".pricing" --out clone-notes/checks/pricing
node $T rules   https://example.com ".pricing" --out clone-notes/checks/pricing
node $T colors  https://example.com ".pricing .card" --grid 5
node $T motion  https://example.com ".hero canvas" --every 150 --for 20000 --out clone-notes/checks/pricing
node $T shot    https://example.com ".pricing .icon" --scale 4 --out clone-notes/checks/pricing
node $T compare https://example.com ".pricing" http://localhost:4321 ".pricing" --out clone-notes/checks/pricing
node $T diff    https://example.com ".pricing" http://localhost:4321 ".pricing" --out clone-notes/checks/pricing
```

| Option | Use |
|---|---|
| `--phone` | Fresh load at 375 x 812 |
| `--click "<selector>"` | Click something first, for example the "Reject" button of a cookie bar |
| `--hover "<selector>"` | Compare or capture with the mouse on it. In `compare`, add `--myhover` when your class name differs |
| `--hide "<selector>"` | Hide floating parts that cover the section, for example `".cookie-bar, .popup"` |
| `--wait 4000` | Wait longer before measuring, for long entrance animations |

## The `diff` command

It reads every text, icon, picture and visible box in the section on both sites, pairs them up, and writes only the differences to `diff.txt` (`diff-phone.txt` with `--phone`), largest first. Values are shown as reference -> build.

| It compares | What |
|---|---|
| Texts | Place, width, height, number of lines, font size, weight, line height, letter spacing, color, letter case |
| Icons and pictures | Place, box size, **size of the drawn part inside the box**, colors |
| Boxes (buttons, cards, tiles) | Place, size, background, corners, border |

- Texts with the same words are paired by their words. Own sentences are paired by place, and their width is not compared.
- `--ignore weight,spacing` hides font weight and letter spacing. Use it with a replacement font, after widths and darkness were tuned. Other names: `x y w h lines size lineHeight color case colors bg radius border drawnW drawnH`.
- `--tolerance 2` allows 2 pixels instead of 1.
- "Only on the reference" and "Only on the build" list elements without a partner: missing, moved far away, or made in another way (for example a logo as a picture on one site and as text on the other).
- Before changing code for a surprising line, look at that element on both sites. The pairing can be wrong.
- It cannot judge what a photo, drawing or canvas shows, and it sees one moment only. Pairs and `motion` stay necessary.

## Watching an animation live: `live.mjs`

Single screenshots miss small jumps. This script opens both pages at the same time, lets the animation really play, and reads every frame.

```bash
L=~/.claude/skills/clone-design/tools/live.mjs
node $L https://example.com ".hero video" http://localhost:4321 ".film video" --part 540,230,190,160 --out clone-notes/checks/hero/live
node $L https://example.com ".hero" http://localhost:4321 ".hero" --still --out clone-notes/checks/hero/still
```

Always give `--part` with a small piece. Recording a whole large section for many seconds fills the memory and the script stops.

It writes two reports. `film` reads a `<video>` frame by frame. `screen` records what the page shows, with opening pictures and fades, and also works for canvas and CSS animation.

- `film.txt` and `screen.txt`: for every moment, where the bottom, left and right edge of the piece are (parts of a pixel) and how much the piece changed since the moment before.
- "LOOK HERE" appears when an edge moves more on the build than on the reference.
- `film-map.png` and `screen-map.png`, five fields: reference, build, what changes on the reference, what changes on the build, and in **red what changes only on the build**. Red on a part that should be calm is a mistake, also when its edges stand still: then it is light or color that jumps. Moving parts with other content (an own photo) are red by nature.
- "jump in the first 0.45s" says how far the piece moves, and how its brightness changes, when the film takes over from the opening picture. It must be as small as on the reference.
- "after the film ended" says what still changes when the film is over. Record long enough: `--for` at least the film's length plus 3 seconds. Leave out `--until`, or it does not matter for this line.
- **Run it at the user's own window size first**, and with `--scale 1` as well as `--scale 2`. A jump can be invisible at 1440 on a sharp screen and a full pixel at 1920 on a normal one. The size of a screenshot from the user tells the size of their window.
- `--part x,y,w,h` is counted from the top left corner of the selector. Give both selectors the same thing, usually the video itself, because the section around it can be larger. Look at the first two fields of the map: they must show the same piece.
- `--until 1.4` stops judging before another object covers the piece. `--phone`, `--width`, `--height` for other sizes.
- `--still` compares a picture without motion: brightness and color in a net of fields, and a map (red = lighter, blue = darker on the build).

## Limits

- `measure`, `colors` and `compare` look at the settled state after scrolling. Record intros separately, frame by frame.
- `rules` cannot read style files from another domain. It prints their addresses.
- Moving parts differ between two pictures by nature. Check them with `motion` on both sites.
- Use smaller selectors for enlarged pairs. A whole page at scale 4 is too large.
- Sites that block automated browsers need the Playwright browser tools instead.

## Soft shadows: `shade.mjs`

A soft shadow is often only 2 to 30 steps darker than a white page (of 255). The eye and normal screenshots miss a wrong one. This script opens both live pages and stretches these few steps over the full range from white to black.

```bash
H=~/.claude/skills/clone-design/tools/shade.mjs
node $H https://example.com ".hero" http://localhost:4321 ".film" --page --part 230,690,1425,60 --cell 5 --at 0.1,1,2 --out clone-notes/checks/hero/shade
```

- `shade-end.png`, three fields: reference, build, difference. Red = shadow missing on the build, blue = too much, gray = objects.
- `shade.txt`: the average depth on both sites, and the fields with the largest difference. "LOOK HERE" appears above 1 step on average. A thin line along an object's edge comes from different edge pixels and counts too, so open the picture before you decide.
- `--page` counts the piece from the page's corner. Use it when the two sections do not begin at the same place. Look at the picture first: both sites must show the same piece.
- `--at` also stops the film at these seconds. Shadows must be right during the movement too.
- Run it at every window size of the user and with `--phone`.

## Corners, colors and photos: `flat.mjs`

A display that is turned in 3D hides wrong corners and wrong sizes. This script opens both live pages, straightens the piece into a flat square, and puts both next to each other.

```bash
F=~/.claude/skills/clone-design/tools/flat.mjs
node $F https://example.com ".hero video" http://localhost:4321 ".film video" --corners "310,95 520,60 505,330 290,350" --mycorners "..." --out clone-notes/checks/hero/flat-home
node $F photos https://example.com ".hero video" --corners "..." --files "a.jpg b.jpg c.jpg" --out clone-notes/checks/hero/photos
```

- `pair.png`: reference and build, straightened. Compare round corners, the gap between tile and screen edge, text size, icon size, line thickness.
- `corners.png`: the four corners enlarged. First row reference, second row build.
- `flat.txt`: brightness, color strength, contrast, sharpness, and the color distance in an 8 x 8 net. Under 3 the eye sees no difference.
- `photos` rates candidate photos against the reference picture: too dark, too pale, too flat. The numbers only sort out bad ones. The choice needs eyes: feeling, face, pose, clean cut-out.
- The four corners are the points where the straight sides would meet. With an own 3D scene, calculate them from the scene instead of reading them off.
