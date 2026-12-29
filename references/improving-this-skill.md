# Improving this skill

## Where to edit

Edit in `~/Projects/clone-design-skill`. The folder `~/.claude/skills/clone-design` is the installed copy, and auto sync replaces it a few seconds after every change. If the edit folder is missing, tell the user and do not edit the installed copy.

## Add a daily note

Work gives small lessons all day. Writing a perfect rule each time would slow the work, so a note is caught first and becomes a rule later.

Add one line under "New notes" in `rules/daily-notes.md`:

`- date | project, section | what happened or what the user wants | wish, mistake or trick`

- Keep the user's meaning, and do not argue with it.
- Leave out passwords, client names and anything private.
- Mention the note to the user in one short line and go on with the work.

## Sort the notes into rules

1. Read all new notes and all rule files. Put notes about the same thing together.
2. Decide where each one goes:

| Kind of note | Goes to |
|---|---|
| A wish of the user | `rules/my-rules.md`, close to their own words |
| A mistake | `rules/mistakes.md`. If it holds for every project, also a rule in `rules/quality-rules.md` |
| A method that worked well | The fitting file in `references/` |
| A fact about one website (its colors, file names, heights) | That project's `clone-notes/`, not this skill |

3. Follow "Change a rule" below for each.
4. Remove each note from `daily-notes.md` as soon as its rule is saved, without asking. First read the rule file again and check that the whole meaning of the note is there. A note that is unclear, or waits for the user's answer, stays.
5. Tell the user in one or two lines inside the normal report: which rules are new or changed, and which notes stay and why.

## Change a rule

1. Look in `my-rules.md` and `quality-rules.md` for a rule that already covers it. Make that rule clearer instead of adding a second one. In `my-rules.md`, put a new wish under its topic and merge it with a rule that says the same, keeping its meaning, its date and its reason.
2. Write the reason with the rule. A rule with a reason is followed better.
3. In `quality-rules.md`, add a new rule at the end of its topic and never change existing numbers, because `mistakes.md` points to them.
4. Never delete or weaken a rule of the user without their word. If two rules disagree, show both and ask.
5. Add one line to `CHANGELOG.md`. If the rule came from notes, say so.

## Save and check

1. Save a version: `git -C ~/Projects/clone-design-skill add -A && git -C ~/Projects/clone-design-skill commit -m "what changed"`. If there is nothing to commit, auto sync has already saved it.
2. After about 10 seconds, check that the changed file is the same in both folders, for example `diff ~/Projects/clone-design-skill/rules/my-rules.md ~/.claude/skills/clone-design/rules/my-rules.md`. If it differs, read the last lines of `~/Library/Application Support/clone-design-sync/sync.log`.
3. Tell the user which file and which rule changed.

## Changing `SKILL.md`

The lines between the two `---` marks decide when the skill is used. Keep `name: clone-design`, and write no colon followed by a space inside the description. Auto sync refuses a broken top, so the old version stays installed until it is repaired.
