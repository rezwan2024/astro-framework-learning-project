---
name: clone-design
description: Rebuilds the design of an existing website, page or section as closely as possible (layout, spacing, colors, type, hover effects, animation, phone layout) by measuring the real page, building one section at a time and comparing enlarged pairs before reporting. Use this skill whenever the user says clone design, clone this site, copy this design, rebuild this page, make it look the same as this website, match this reference, or sends a link or screenshot of a site and wants the same look, in Astro or any other stack. Also use it when the user says "add a rule to clone design", "update the clone skill", "note this" or "add a design note" during design work, "sort my design notes", or corrects a cloned section, so the correction is saved as a rule.
---

# Clone design

The goal is a rebuild that looks and moves like the reference when both are seen side by side. This comes from measuring, never from looking and guessing. Most past complaints had one cause: something was estimated, or a small part was not checked.

## Read first, every time

At the start of the job, and again at the start of **every section**, read these files in full. Do not rely on memory of them, because skipping this is how old mistakes came back.

1. `rules/my-rules.md`: the user's own rules. **These win over everything else in this skill**, except the limits in `rules/what-may-be-copied.md`.
2. `rules/quality-rules.md`: all quality rules, by topic.
3. `rules/mistakes.md`: what went wrong before and how to avoid it.
4. `rules/what-may-be-copied.md`: which parts may match exactly and which must be your own.
5. `rules/daily-notes.md`: new notes that are not sorted yet. They already count. At the start of a job, sort them first (see "Daily notes").

Read before the first look at the reference: `references/playwright.md`. **Playwright MCP in an isolated browser is required** for studying the reference, for checking the build, and for checking again after every fix.

Read when needed:

- `references/measuring.md`: how to read sizes, CSS rules, colors and motion from a page
- `references/pictures-and-animation.md`: before any picture, 3D object, canvas or animated part
- `references/astro-notes.md`: when building with Astro
- `tools/README.md`: the commands that measure and compare

## The steps

### 1. Agree on the job

**A link alone is enough to start.** It means: review the whole page, then build it one section at a time with the user's review after each. It never means building the full page at once, because small mistakes then pile up unseen. Do that only when the user clearly asks for it.

Find out from the message, and ask only what is missing: the reference link, which page or sections, the stack, where the project lives, and who owns the reference design. If the user says nothing about the stack, use the project's own. Read `rules/what-may-be-copied.md` and tell the user in two or three lines what will be your own work.

### 2. Review the whole reference

With Playwright MCP, go through the page at desktop (1440 x 900) and phone size (375 x 812, fresh load). Hover and click every element. Then copy `templates/section-checklist.md` into the project's notes folder and fill it in: one part per section, one line per element, hover, animation and phone change. Keep these notes outside the published site.

Show the user a short list of the sections and start with the first one.

Order of work: colors, type and spacing tokens first, then header, hero and the rest from top to bottom, unless the user names a section.

### 3. Build one section

1. Read the five rule files again, and the section's lines in the checklist.
2. Study the section on the reference with Playwright MCP (round 1 in `references/playwright.md`): hover and click everything, and measure boxes, styles, CSS rules, keyframes, colors on a grid, and motion over time.
3. Find out how each picture or animated part is really made before making your own.
4. Build from the numbers. Put texts in one data file and tokens in one style file.
5. Check the build and types.

### 4. Check it with Playwright MCP, fix, and check again

These are rounds 2 and 3 in `references/playwright.md`.

1. Write a list of every visible element in the section, down to each icon, label, gap and gradient, including those inside pictures.
2. Capture each one enlarged about 4 times on both sites, as a pair, and look at each pair: shape, color, background, gap, text, hover.
3. Run the `diff` command of `tools/clone.mjs` on desktop and again with `--phone` (see `tools/README.md`). It lists every text, icon and box whose place, size, text style or color differs. Go through every line: fix it, or write down why it stays. A short list does not replace looking at the pairs, because the command cannot judge photos, drawings or motion, and it can pair up the wrong elements.
4. Record the motion on both sites the same way and compare the numbers.
5. Fix every difference, then compare again with Playwright MCP, including the parts next to the fix. Repeat until all rows pass. A row that cannot pass is named in the report.

A pair you did not open and look at does not count as checked.

### 5. Report, then stop

Use `templates/report.md`. Say what still differs before the user finds it. Then stop for the user's review, unless they asked for several sections in a row. When they approve, start the next section with step 3.

### 6. Learn from every correction

When the user corrects something, fix it, then in the same turn:

1. Look for the same mistake in all other finished sections and fix it there too.
2. Save it at once as a daily note (see below), so it is not lost if the session ends. Do not wait for the user to ask.

If the user has to say the same thing twice, the rule was missing, unclear or not read. Find out which and repair that.

## Daily notes: how this skill improves

Work gives small lessons all day. Stopping to write a perfect rule each time would slow the work, so notes are caught first and sorted later.

**While working,** add one line under "New notes" in `~/Projects/clone-design-skill/rules/daily-notes.md` when:

- the user says "note: ..." or similar. Keep their meaning and do not argue with it
- the user corrects something or asks for the same thing again
- you find your own mistake, or a method that clearly worked better

Write the date, project and section, what happened, and the kind (wish, mistake or trick). Then go on with the work and mention the note in one short line. Leave out passwords, client names and anything private.

**Sorting is your job, not the user's.** They should never have to remember or ask for it. If "New notes" holds any note, sort by yourself, without asking first:

- at the start of every job, before reading the rules. This catches notes left by an earlier session or written by hand
- when the user approves a section, or moves on to the next one
- before your last report of the job

Also do it whenever the user asks. To sort:

1. Read all new notes and all rule files. Put notes about the same thing together.
2. Decide for each: a wish goes to `my-rules.md`, a mistake to `mistakes.md` and, if it holds for every project, `quality-rules.md`, a trick to the fitting file in `references/`. A fact about one website goes to that project's notes. If a rule already covers it, make that rule clearer and do not add a second one.
3. Follow "Changing this skill" below. Ask only when two rules disagree.
4. Remove each note from `daily-notes.md` as soon as its rule is saved, without asking. First read the rule file again and check that the whole meaning of the note is there. A note that is unclear, or waits for the user's answer, stays.
5. In the `CHANGELOG.md` line, say which rules came from notes.
6. Tell the user in one or two lines inside your normal report: which rules are new or changed, and which notes stay and why.

## Changing this skill

**Edit in `~/Projects/clone-design-skill`, never in `~/.claude/skills/clone-design`.** The second folder is the installed copy, and auto sync replaces it a few seconds after every change in the first. If the edit folder is missing, say so instead of editing the installed copy.

The user improves this skill over time, by hand or by asking. When they ask to add or change a rule, or correct a section:

1. Read `rules/my-rules.md` and `rules/quality-rules.md` to see if a rule already covers it. Change that rule rather than adding a second one.
2. A wish or preference of the user goes in `rules/my-rules.md`, close to their own words. A lesson from a mistake goes in `rules/mistakes.md`, and if it applies to every project, also as a rule in `rules/quality-rules.md`.
3. Write the reason with the rule. A rule with a reason is followed better.
4. Never delete or weaken a user's rule without their word. If two rules disagree, show both and ask.
5. Keep facts about one project (its colors, file names, section heights) in that project's notes, not here.
6. Add one line to `CHANGELOG.md`, then save a version: `git -C ~/Projects/clone-design-skill add -A && git -C ~/Projects/clone-design-skill commit -m "what changed"`. If there is nothing to commit, auto sync has already saved it. Last, check that `diff ~/Projects/clone-design-skill/SKILL.md ~/.claude/skills/clone-design/SKILL.md` (or the file you changed) shows no difference after about 10 seconds.
7. Tell the user which file and which rule changed.
