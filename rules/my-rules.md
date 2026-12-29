# My rules

This is your file. Write here in your own words, in any order. Claude reads it before every section, and these rules win over the other rule files.

**How to add a rule:** copy the example line, change the words, save. You can also tell Claude "add this to clone design: ...".

Example: `- 2026-12-29: Buttons must always have the same height as the reference. Why: small buttons look cheap.`

## Rules for every project

- 2026-12-27: Read all rules at the start of every section. Why: the same kinds of mistakes came back.
- 2026-12-27: Compare every small part, enlarged, before telling me it is done. I should not have to find it.
- 2026-12-27: Match the reference's colors closely, with every tone of a gradient. Colors have no copyright.
- 2026-12-27: Icons of known services (Gmail, Drive, Sheets, Calendar, Google Ads, Analytics, Meta, Slack and others) must be the real icons in their original colors, also inside pictures.
- 2026-12-27: Short labels such as buttons, menu items and status texts use the same words as the reference.
- 2026-12-27: No placeholder pictures, no flat color boxes. Pictures must look 90 to 95% like the reference.
- 2026-12-27: Animation must match too: the same start, the same speed, and the part that repeats afterwards.
- 2026-12-27: Match gaps, button sizes and text widths by measuring.
- 2026-12-27: Build one section, then stop for my review, unless I say to do several in a row.
- 2026-12-27: Do not push or publish until I say so. Show me on the local server first. I say it in normal words, such as "push", "go live" or "publish it". There is no fixed command, so do not ask me for one.
- 2026-12-29: Always use Playwright MCP in an isolated browser: study the reference first, compare after the work, fix, then compare again.
- 2026-12-29: When I give only a link, do not build the full page at once. Review it, then go section by section.

## New rules (add below)

- 2026-12-29: I practice a section, an animation or a full page every day. In `~/Projects/astro-practice`, each finished practice design gets its own page and a new entry at the top of `src/data/practice.ts` (name, url, short summary), so it shows in the table on `/design-challange`. Why: all practice work should be found in one place. This does not replace the rule about pushing: still wait for my word.
- 2026-12-29: When the design work for the day is fully done, close the isolated Playwright browser by yourself. Do not ask me, and do not wait for me to say it. Why: I should not have to remind you, and a forgotten browser keeps running on my Mac.
- 2026-12-29: Give me the local link first. Start the local server, make the new page (it may still be almost empty), send me its full address, and only then begin the design work. Why: I want to open the page and watch it grow with my own eyes, as a person, while you work.
- 2026-12-29: During the design work, not only at the end, keep checking the local page against the reference in the isolated Playwright browser: check, compare, fix, update, and look again, in real time. Why: mistakes are seen while they are small, and what I see on the local link is already compared.
- 2026-12-29: Always check, work and fix from the real pages, open in the isolated Playwright browser: the reference and the local page, both live. Never judge from saved picture files alone. Why: a saved picture can be old and does not show what I see on the page, so mistakes slip through.
- 2026-12-29: After each section I check it myself, as a person, and send corrections one by one. Fix the first one completely, compare again on the live pages, show me the pair, then wait for the next. A section is finished only when I say so. Why: my eyes find things a tool does not, such as missing light on a 3D object.
- 2026-12-29: 3D objects and pictures must have the same light as the reference: bright edges, shine, soft shade and reflections, in top quality. Why: with less light our devices looked flat and dull beside the reference.
- 2026-12-29: Take the time to look properly, never hurry a check. On every live check, enlarge every part of the section, one by one, and also measure its brightness on both pages. Why: opening the browser alone is not enough. The light on the devices was seen and judged too quickly, and a hurried check only means more corrections later.
- 2026-12-29: Zoom both live pages to the highest zoom, until single pixels show, not a fixed number of times. Find and list all issues first. Then fix them one by one. Then recheck everything, not only what was fixed. My screenshots only show an example of the problem, never the full list. Why: I sent pictures of a few places and the first answer looked only at those.
- 2026-12-29: Always use the live script (`tools/live.mjs`) when checking an animation or a picture. It compares both sites while they really play, frame by frame. Why: screenshots at single moments missed a base that seemed to grow when the turn started.
- 2026-12-29: When I report a problem, first see the same problem yourself in real playback, at my window size (Chrome on a 1920 wide normal screen, page area about 1885 x 942, `--width 1885 --height 942 --scale 1`; and my MacBook Air M1, sharp screen, `--width 1440 --height 718 --scale 2`; always check both, from the start until some seconds after the end), and only then fix it. Why: a fix was reported twice while I still saw the base shake, because the checks ran at another window size.
- 2026-12-29: Light on a 3D object must spread smoothly around the whole side, like on a real device, with clear bright edges. No bright spot in one fixed area.
- 2026-12-29: Check every corner on displays, tiles and pictures zoomed in and zoomed out, on both live pages. They must be smooth and the same as the reference. Use `tools/flat.mjs` to measure and Playwright to look, always both. Why: display corners were not smooth like the reference although earlier checks had passed.
- 2026-12-29: Free photos must be bright, clear, sharp and of high quality, never dark, dull or blurry, and they must show feeling. Take time: compare many, next to the reference, and choose the best. The picture should be as close to the reference picture as possible. Why: our photos looked dark beside the reference.
- 2026-12-29: Pick colors from the live reference page to the exact value, also inside pictures and gradients. Why: small color differences were still visible.
- 2026-12-29: Photos of people: choose people who look like the people in the reference picture. I do not want photos of people from Asian countries. Go by what the photo page says about place and origin, never guess where someone is from by their face.
- 2026-12-29: Compare every shadow with the reference in all areas, zoomed in and zoomed out, on all my screens and the phone, still and while things move. Use `tools/shade.mjs` for it, before the section is reported. Every design must be pixel perfect without me saying it again. Why: the floor shadows under the devices were too weak and too short, and earlier checks had passed them.
