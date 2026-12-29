---
name: clone-design
description: Rebuilds the design of an existing website, page or section as closely as possible (layout, spacing, colors, type, hover effects, animation, phone layout) by measuring the real page, building one section at a time and comparing enlarged pairs before reporting. Use this skill whenever the user says clone design, clone this site, copy this design, rebuild this page, make it look the same as this website, match this reference, or sends a link or screenshot of a site and wants the same look, in Astro or any other stack. Also use it when the user says "add a rule to clone design", "update the clone skill", "note this" or "add a design note" during design work, "sort my design notes", or corrects a cloned section, so the correction is saved as a rule.
---

# Clone design

The goal is a rebuild that looks and moves like the reference when both are seen side by side. This comes from measuring, never from looking and guessing. Most past complaints had one cause: something was estimated, or a small part was not checked.

## Where things are

| Place | Use |
|---|---|
| This skill's folder (where this file is) | Read the rules, guides and templates, and run the tool from here |
| `~/Projects/clone-design-skill` | The only place to change the skill. Auto sync installs every change within seconds |
| `clone-notes/` in the project being built | This job's notes, measurements, diff files and pair pictures |

## Start of every job

1. If `rules/daily-notes.md` holds notes under "New notes", sort them into rules first (`references/improving-this-skill.md`).
2. Read the five rule files below.
3. Read `references/playwright.md` and make sure the Playwright MCP tools are loaded. Run `node tools/clone.mjs` from this folder once. It should print its commands. If a package is missing, run `npm install` in `~/Projects/clone-design-skill/tools`.
4. Look for `clone-notes/` in the project. If it is there, read it and go on with the first section that is not approved. Do not review the page again. If it is not there, begin with step 1.

## The files

**Read in full at the start of the job, and again at the start of every section.** Do not rely on memory of them, because skipping this is how old mistakes came back.

1. `rules/my-rules.md`: the user's own rules. They win over everything else in this skill, except the limits in `rules/what-may-be-copied.md`.
2. `rules/quality-rules.md`: all quality rules, by topic.
3. `rules/mistakes.md`: what went wrong before and how to avoid it.
4. `rules/what-may-be-copied.md`: which parts may match exactly and which must be own work.
5. `rules/daily-notes.md`: new notes that are not rules yet. They already count.

**Read when the work needs them:**

| File | When |
|---|---|
| `references/playwright.md` | Before the first look at the reference: which browser, and how to work isolated |
| `references/measuring.md` | Before measuring a section |
| `references/pictures-and-animation.md` | Before any picture, 3D object, canvas or animated part |
| `references/astro-notes.md` | When building with Astro |
| `references/improving-this-skill.md` | When adding a note, sorting notes, or changing a rule |
| `tools/README.md` | Before running the tool |
| `templates/clone-notes.md`, `templates/report.md` | When starting the notes, and when reporting |

## The steps

### 1. Agree on the job

**A link alone is enough to start.** It means: review the whole page, then build it one section at a time, with the user's review after each. It never means building the full page at once, because small mistakes then pile up unseen. Do that only when the user clearly asks for it.

Take from the message what it says, and ask only for what is missing and cannot be assumed:

- **Which page or sections:** the linked page, all sections, unless the user names some.
- **Stack and project:** the project the session is in. With no project yet, ask.
- **Who owns the reference:** if nothing is said, someone else does. Follow `rules/what-may-be-copied.md` and tell the user in two or three lines what will be own work.

### 2. Review the whole reference

With Playwright MCP, go through the page at desktop (1440 x 900) and phone size (375 x 812, fresh load). Hover and click every element.

Copy `templates/clone-notes.md` to `clone-notes/<site>.md` in the project and fill it in: the tokens, then one part per section with one line per element, hover, animation and phone change. Add `clone-notes/` to the project's `.gitignore`, because it will hold pictures of someone else's site.

Show the user the short list of sections. Order of work: colors, type and spacing tokens first, then header, hero and the rest from top to bottom, unless the user names a section. A slim menu bar that belongs to the whole website is built together with the hero, because they are seen as one screen. Its drop-down menus are a section of their own.

### 3. Build one section

**The local link comes first.** Before the design work of the job starts, even before pictures or 3D objects are made:

- Make sure the local server runs. Create the page with its own address, even if it only holds the title, and open it once in the isolated Playwright browser.
- Send the user the full address, for example `http://localhost:4322/my-page`, in a message of its own, and say that the page will fill up while you work.
- Put unfinished work on that page as soon as it can be seen, so the user can follow it. Pictures that still need work go on the page as real drafts.

**Check while building, not only at the end.** After each part (bar, headline, picture, button), capture the local page and the reference in the isolated Playwright browser at the same size, compare them, fix, and look again. Then build the next part. Step 4 is the full check after that, not the first one.

1. Read the five rule files again, and the section's part in the clone notes.
2. Study the section on the reference with Playwright MCP: hover and click everything, and measure boxes, styles, CSS rules, keyframes, colors on a grid, and motion over time.
3. Find out how each picture or animated part is really made before making your own.
4. Build from the numbers. Put texts in one data file and tokens in one style file.

### 4. Check, fix, and check again

Run every check below at each of the user's window sizes and on the phone (list in `rules/my-rules.md`, "How to check"). Save what the checks produce in `clone-notes/checks/<section>/`.

1. **Numbers.** Run the tool's `diff` command on desktop and again with `--phone`. It lists every text, icon and box whose place, size, text style or color differs. Deal with every line: fix it, or write in the clone notes why it stays.
2. **Enlarged pairs.** List every visible element of the section, down to each icon, label, gap and gradient, also inside pictures. With Playwright MCP, capture each one enlarged on both sites, 4 times for layout and text and to single pixels for pictures and 3D objects, and look at each pair: shape, color, background, gap, text. The `diff` command cannot judge photos, drawings or motion and can pair up the wrong elements, so a short diff list does not replace this.
3. **States.** Each hover, tab, slide, open and closed state, keyboard focus, and the phone layout.
4. **Corners, colors and photos.** For every picture, screen and tile run `tools/flat.mjs` on both live pages, and open `pair.png` and `corners.png`. Then look at the same place zoomed out at the user's window size. Then run `tools/shade.mjs` on every place where a soft shadow or glow meets the background (floor, cards, buttons, headers), and open its pictures. A shadow that looks right at normal contrast is not checked yet.
5. **Motion and pictures.** Always run `tools/live.mjs` on both live pages, once for each part of an animation, and with `--still` for each picture. It compares every frame while the animation really plays. Open its map: red on a part that should be calm is a mistake (`tools/README.md`). Screenshots alone do not count as a motion check.
6. **Fix, then compare again,** including the parts next to each fix. Repeat until every row passes. A row that cannot pass is named in the report.
7. **Build.** Run the project's build and type check after the last change.

A pair you did not open and look at does not count as checked. Neither does a quick look: take the time for each part, enlarge it, and measure its brightness on both live pages, because the eye misses soft light.

### 5. Report, then stop

Use `templates/report.md` and update the section's status in the clone notes. Say what still differs before the user finds it. Then stop for the user's review, unless they asked for several sections in a row. When they approve, start the next section with step 3.

**The user's own check is a step of every section.** They look at the local page and send corrections one at a time. For each one: open both live pages in the isolated Playwright browser, see the reported problem yourself at the user's window size, list all other places with the same kind of problem, find the cause enlarged and by number, fix it, reload, compare again, and show the live pair. The section stays "waiting for review" in the clone notes until the user approves it.

### 6. Close the browser when the day's work is done

The day's work is done when the design the user asked for is finished, its last check has passed, and the report is written. Then close the isolated Playwright browser in the same turn, without asking (`references/playwright.md`, "Closing the browser"). If the user sends corrections later, open it again and close it again after the last check.

### 7. Learn from every correction

When the user corrects something, fix it, then in the same turn:

1. Look for the same mistake in all other finished sections and fix it there too.
2. Save it as a daily note (see below), so it is not lost if the session ends.

If the user has to say the same thing twice, the rule was missing, unclear or not read. Find out which and repair that.

## Keeping this skill improving

The user improves this skill through daily work and should never have to manage it. The how is in `references/improving-this-skill.md`. The when is here:

- **Add a daily note** the moment the user says "note this" or similar, corrects something, or asks for the same thing twice, and when you find your own mistake or a method that clearly worked better. One line, then go on working.
- **Sort the notes into rules, and remove the sorted ones, by yourself:** at the start of every job, when the user approves a section, and before the last report of the job. Never wait to be asked.
- **Change a rule** when the user asks for it, in their words.

All changes go to `~/Projects/clone-design-skill`, never to the installed copy.
