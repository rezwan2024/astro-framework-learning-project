# Mistakes and lessons

Newest at the top. Copy the first block to add one. "Rule" is the rule in `quality-rules.md` that prevents it.

<!--
## Short name of the mistake
- What happened:
- Why:
- Do this instead:
- Rule:
-->

## Floor shadows were too weak
- What happened: the shadow under each device was 2 to 3 times too light and too short. The user found it after seven earlier corrections.
- Why: it was drawn as one soft spot by eye, and only checked at normal contrast, where a few steps of gray do not show.
- Do this instead: run `tools/shade.mjs` at every size and moment, measure the depth, and build two layers from the numbers. Then enlarge every foot, also with the shadow made stronger: small gaps at the corners only show there.
- Rule: L3, L4, L5

## Displays had wrong corners and dull photos
- What happened: display corners were not smooth like the reference, and the photos looked dark beside it. Earlier checks had passed both.
- Why: the displays were compared while tilted, and photos were chosen because they fit the subject.
- Do this instead: straighten the display before comparing. Rate photos by number, then choose by feeling on the device.
- Rule: C1, C3, P11

## The device shook, and the fix was reported too early
- What happened: the base shook when the turn started. It was reported as fixed, and the user still saw it. Later the displays shook after the film ended, only on the MacBook.
- Why: single screenshots cannot show a jump, and the checks ran at another window size. The causes were the change from opening picture to film, a camera that carried the still base along, and an end picture that faded in over the film.
- Do this instead: see the user's problem in real playback at the user's window size first. Then fix it, and watch until some seconds after the end on all sizes.
- Rule: A9, A10, A11, V9

## The light sat in one spot
- What happened: after the light was made brighter, it lay in one fixed area instead of running around the whole side.
- Why: one lamp and one formula for all devices, set by eye from the user's screenshots.
- Do this instead: measure the light all around each object on the live page and build it from that table.
- Rule: L1, L2

## The light on 3D objects was judged too quickly
- What happened: the devices had the right shape and position, but their edges were flat grey where the reference glows almost white. The user saw it at once.
- Why: the check looked at shape and place. Brightness was measured at a few points only, and partly on saved pictures.
- Do this instead: on both live pages, enlarge each object and measure brightness across it: the outer edge, the middle, the shaded side and every rim.
- Rule: L1, V1, V4

## The user could not see the page for a long time
- What happened: the 3D devices and the film were made first, and the page was created only near the end. The user had to ask for the local link.
- Why: the page was seen as the last step, after the pictures.
- Do this instead: create the page and send its local address before any design work. Put drafts on it, and compare it with the reference after each part.
- Rule: SKILL.md step 3, `my-rules.md` (local link first)

## Icons were right but the wrong size
- What happened: in a finished footer, the LinkedIn and Instagram icons were smaller than the reference and the Perplexity icon was larger. It was found only later, with an overlay.
- Why: the check looked at the shape and color, not the size inside the icon box. Icon sets leave different empty space around an icon.
- Do this instead: compare the drawn part of each icon by number. The tool's `diff` command does this.
- Rule: I3, V1, V5

## A gradient was rebuilt in one color
- What happened: the ad picture had a violet background with a peach corner. Ours was only violet.
- Why: the color was judged from one point.
- Do this instead: sample about 25 points and rebuild every tone.
- Rule: M5

## Service icons in the wrong color
- What happened: Gmail, Drive and Sheets were shown in one color, and the Meta and Analytics icons had the wrong shape. The user had to say it more than once.
- Why: the overall picture was compared, not each small icon.
- Do this instead: use the full-color set and check each icon enlarged.
- Rule: I1, V1, V4

## Placeholder pictures and flat strips
- What happened: drawn people and plain color strips stood where the reference had photos.
- Why: pictures were left for later.
- Do this instead: find or make real pictures while building the section.
- Rule: P2, P3

## The hero picture needed about 14 rounds
- What happened: photo collages, then a low-poly 3D scene, were rejected. Crystals looked like boxes standing on the rock.
- Why: work started before finding out that the reference was one realistic 3D render with a pixel effect on top.
- Do this instead: look at the canvas, image files and script first. Settle one still picture with the user in small drafts. Animate only after that.
- Rule: P1, P4, P5

## The repeating animation was missed
- What happened: the intro was built, but not the soft pulse every 7 seconds and the slightly moving dots.
- Why: the recording was too short, and the picture looked still.
- Do this instead: record 20 seconds or more and measure changed pixels.
- Rule: A1, A3

## A correct part was broken while fixing another
- What happened: the middle crystal had the right height and was changed by accident.
- Why: no overlay check after the fix.
- Do this instead: change only what was asked, then overlay again.
- Rule: P9, P4

## Timings were guessed
- What happened: menu changes and the status dot did not feel the same.
- Why: times and easing were judged by eye.
- Do this instead: read the page's own CSS rules and sample frame by frame.
- Rule: M1, M4

## Different words on short labels
- What happened: buttons and status texts used replacement words the user found weaker.
- Why: all texts were treated as sentences that must be reworded.
- Do this instead: same words for short labels.
- Rule: T1

## Gaps between neighbours did not match
- What happened: single parts were right, but the space between them was not.
- Why: each element was measured alone, not against its neighbour.
- Do this instead: measure gaps between neighbours on both sites.
- Rule: B5, M2

## Wrong phone numbers
- What happened: phone sizes were read from a desktop page that was made narrow.
- Why: a script on the page had set widths at desktop size, and they stayed.
- Do this instead: open a new page at phone size.
- Rule: M3

## Two parts used the same class name
- What happened: `.story` was used in the menu and in the cards, so styles leaked.
- Why: the name was not searched for before it was used.
- Do this instead: search for the name first.
- Rule: B2

## A shader broke without a message
- What happened: a text replace changed the wrong line and the gradient disappeared.
- Why: the same line stood twice in the file, and a failed shader gives no error by itself.
- Do this instead: look at the console after each edit, and print a warning on failure.
- Rule: B3

## The comparison itself was wrong
- What happened: the reference was captured before its pictures had loaded.
- Why: the screenshot was taken right after the page opened.
- Do this instead: wait for all pictures on both sites.
- Rule: V3

## Text was one line shorter
- What happened: an own quote had 6 lines, the reference 7, so the box was lower.
- Why: the words were counted, not the lines.
- Do this instead: match the line count, not only the word count.
- Rule: T1, V5

## Large 3D renders came out black
- What happened: rendering in big strips crashed the graphics chip.
- Why: the saved file was used without looking at it.
- Do this instead: render in small tiles and look at the saved file before using it.
- Rule: P10
