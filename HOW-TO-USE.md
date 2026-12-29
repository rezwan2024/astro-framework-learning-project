# Clone design: how to use and improve it

## What is in the folder

```
clone-design-skill/
  SKILL.md              the order of work Claude follows
  HOW-TO-USE.md         this guide
  CHANGELOG.md          what changed and when
  rules/
    my-rules.md         your own rules (they win)
    daily-notes.md      quick notes, waiting to become rules
    quality-rules.md    all quality rules, by topic
    mistakes.md         what went wrong before
    what-may-be-copied.md
  references/           guides Claude reads when the work needs them
  templates/            the notes file and the report Claude fills in
  tools/                the measuring and comparing script
  sync/                 auto sync to the installed copy
```

## Use it

Open Claude Code in your project and write, for example:

- `/clone-design https://example.com`
- "Clone the pricing section of https://example.com in Astro"
- "Compare my hero with the reference again"

Claude then reads the rules, measures the page, builds one section, compares it enlarged, reports, and waits for your review.

## Add notes while you work

1. **During work** say, for example, "note: the button text was too bold". Claude writes one line in `rules/daily-notes.md` and goes on working. When you correct a section, Claude adds the note without being asked.
2. The note counts from the next section on, even before it is sorted.
3. **You do not have to ask for anything else.** Claude sorts the notes by itself at the start of each clone design job, when you approve a section, and before its last report. It turns the notes into rules, joins the ones that repeat, removes each note once its rule is saved, and shows you what changed. Notes that are still unclear stay in the file.

You can also write in `rules/daily-notes.md` yourself.

## The checking tools

Claude uses two tools together, and both are already on this Mac:

- **Playwright MCP** opens both sites in a clean browser to look, hover, click and measure.
- **The skill's own script** (`tools/clone.mjs`) makes side by side pictures and, with its `diff` command, a list of everything that differs in numbers, for example an icon that is 3 pixels too small.

## Change it

**Easy way:** tell Claude. For example: "add this to clone design: all cards need the same shadow as the reference".

**By hand:** open the folder `/Users/shiblu/Projects/clone-design-skill`, change a file, save.

Both ways, the change is installed by itself after about 5 to 10 seconds. A Claude Code session that is already using the skill may still remember the old text. Start a new session, or say "read the clone design rules again".

| You want to | Open |
|---|---|
| Write a quick note while working | `rules/daily-notes.md` |
| Add or change your own rule | `rules/my-rules.md` |
| See or change the general quality rules | `rules/quality-rules.md` |
| Write down a mistake, so it does not come back | `rules/mistakes.md` |
| See what may match exactly and what must be own work | `rules/what-may-be-copied.md` |
| Change the order of work | `SKILL.md` |
| Change the notes file or the report Claude fills in | `templates/` |
| Change how notes become rules | `references/improving-this-skill.md` |
| See what changed and when | `CHANGELOG.md` |

Your file `my-rules.md` wins over the others.

**A good rule** says what to do and why, in one or two lines. Keep facts about one website out of the skill. They belong in that project's notes.

In `SKILL.md`, be careful with the first lines between the two `---` marks. They tell Claude when to use the skill.

## The two folders

| Folder | Use |
|---|---|
| `/Users/shiblu/Projects/clone-design-skill` | **Edit here** |
| `~/.claude/skills/clone-design` | The installed copy Claude Code uses. Do not edit it |

Auto sync runs in the background and starts by itself when you log in. If the top of `SKILL.md` is broken, it does not copy, so the working version stays installed.

See what it did:

```bash
tail -20 ~/Library/Application\ Support/clone-design-sync/sync.log
```

Turn it on again if it was stopped:

```bash
bash ~/Projects/clone-design-skill/sync/sync.sh start
```

## Go back to an older version

Every synced change is saved in the folder's own history on this Mac. A copy is on GitHub, in the branch `clone-design-skill` of `rezwan2024/astro-framework-learning-project`. That repository is public. Auto sync does not upload, so new changes go there only when you tell Claude to push the skill, in any words. Ask Claude: "show the last changes of the clone design skill and undo the last one". Or see them yourself:

```bash
git -C ~/Projects/clone-design-skill log --oneline
```

## Another computer

Copy the folder `clone-design-skill`, run `npm install` inside `tools`, then the start command above. It needs `fswatch` (`brew install fswatch`).
