# My rules

This is your file. Write here in your own words, in any order. Claude reads it before every section, and these rules win over the other rule files.

**How to add a rule:** copy the example line, change the words, save. You can also tell Claude "add this to clone design: ...". Claude puts a new rule under its topic, or makes an old rule clearer when it already says the same.

Example: `- 2026-12-29: Buttons must always have the same height as the reference. Why: small buttons look cheap.`

## How we work together

- 2026-12-27: Read all rules at the start of every section. Why: the same kinds of mistakes came back.
- 2026-12-27, 12-29: When I give only a link, do not build the full page at once. Review it, build one section, then stop for my review, unless I say to do several in a row.
- 2026-12-29: Give me the local link first. Start the local server, make the new page (it may still be almost empty), send me its full address, and only then begin the design work. Why: I want to open the page and watch it grow with my own eyes, as a person, while you work.
- 2026-12-29: After each section I check it myself, as a person, and send corrections one by one. Fix the first one completely, compare again on the live pages, show me the pair, then wait for the next. A section is finished only when I say so. Why: my eyes find things a tool does not.
- 2026-12-29: When I report a problem, first see the same problem yourself in the real browser, in real playback, at my window size. Only then fix it. Why: a fix was reported twice while I still saw the base shake.
- 2026-12-29: My screenshots only show an example of the problem, never the full list. Find and list all issues of that kind first, fix them one by one, then recheck everything, not only what was fixed. Why: I sent pictures of a few places and the first answer looked only at those.
- 2026-12-27: Do not push or publish until I say so. Show me on the local server first. I say it in normal words, such as "push", "go live" or "publish it". There is no fixed command, so do not ask me for one.
- 2026-12-29: When the design work for the day is fully done, close the isolated Playwright browser by yourself. Do not ask me, and do not wait for me to say it. Why: I should not have to remind you, and a forgotten browser keeps running on my Mac.
- 2026-12-29: I practice a section, an animation or a full page every day. In `~/Projects/astro-practice`, each finished practice design gets its own page and a new entry at the top of `src/data/practice.ts` (name, url, short summary), so it shows in the table on `/design-challange`. Why: all practice work should be found in one place. This does not replace the rule about pushing: still wait for my word.

## How to check

- 2026-12-29: Always check, work and fix from the real pages, the reference and the local page, both live in the isolated Playwright browser. Study the reference first, compare during the whole work and again after every fix. Never judge from saved picture files or from my screenshots alone. Why: a saved picture can be old and does not show what I see on the page. Mistakes are also easier to fix while they are small.
- 2026-12-27, 12-29: Every design must be pixel perfect, zoomed in and zoomed out, without me saying it again. Compare every small part before telling me it is done: go to the highest zoom, until single pixels show, not a fixed number of times, then look at the same place at normal size.
- 2026-12-29: Take the time to look properly, never hurry a check or a choice. A design needs human feeling: emotion, clearness, brightness. On every live check, enlarge every part, one by one, and also measure its brightness on both pages. Why: opening the browser alone is not enough, and a hurried check only means more corrections later.
- 2026-12-29: Check on all my screens, every time. Chrome on a 1920 wide normal screen, page area about 1885 x 942 (`--width 1885 --height 942 --scale 1`). MacBook Air M1, sharp screen, about 1440 x 718 (`--width 1440 --height 718 --scale 2`). And the phone. Why: one shake showed only on the big screen, another one only on the MacBook.
- 2026-12-29: Use a script whenever eyes or screenshots are not enough, and always both, script and eyes. A new script that helped goes into this skill. Now: `tools/live.mjs` for animations and pictures, `tools/flat.mjs` for corners, colors and photos, `tools/shade.mjs` for shadows. Why: screenshots at single moments missed a base that shook, and earlier checks had passed wrong corners and shadows.

## What must match

- 2026-12-27: Match gaps, button sizes and text widths by measuring.
- 2026-12-27: Short labels such as buttons, menu items and status texts use the same words as the reference.
- 2026-12-27, 12-29: Pick colors from the live reference page to the exact value, with every tone of a gradient, also inside pictures. Colors have no copyright. Why: small color differences were still visible.
- 2026-12-27: Icons of known services (Gmail, Drive, Sheets, Calendar, Google Ads, Analytics, Meta, Slack and others) must be the real icons in their original colors, also inside pictures.
- 2026-12-29: Every corner on displays, tiles and pictures must be smooth and the same as the reference.
- 2026-12-29: 3D objects and pictures must have the same light as the reference, in top quality: clear bright edges, shine, soft shade and reflections. The light spreads smoothly around the whole side, like on a real device, with no bright spot in one fixed area. Why: with less light our devices looked flat and dull, and later the light sat only in one place.
- 2026-12-29: Every shadow must match in all areas, still and while things move. Why: the floor shadows under the devices were too weak and too short.
- 2026-12-27, 12-29: Animation must match too: the same start, the same speed, and the part that repeats afterwards. What stands still on the reference stands still on ours, with no shake or change of size when the movement starts, while it runs, or some seconds after it ends.

## Pictures

- 2026-12-27: No placeholder pictures, no flat color boxes. Pictures must look 90 to 95% like the reference.
- 2026-12-29: Free photos must be bright, clear, sharp and of high quality, never dark, dull or blurry, and they must show feeling. Take time: compare many, next to the reference, and choose the best. Why: our photos looked dark beside the reference.
- 2026-12-29: Photos of people: choose people who look like the people in the reference picture. I do not want photos of people from Asian countries. Go by what the photo page says about place and origin, never guess where someone is from by their face.
