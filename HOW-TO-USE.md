# Clone design: how to use and improve it

## Use it

Open Claude Code in your project and write, for example:

- `/clone-design https://example.com`
- "Clone the pricing section of https://example.com in Astro"
- "Compare my hero with the reference again"

Claude then reads the rules, measures the page, builds one section, compares it enlarged, reports, and waits for your review.

## Change it

**Easy way:** tell Claude. For example: "add this to clone design: all cards need the same shadow as the reference".

**By hand:** open the file, change it, save. It works from the next time the skill is used.

| You want to | Open |
|---|---|
| Add or change your own rule | `rules/my-rules.md` |
| See or change the general quality rules | `rules/quality-rules.md` |
| Write down a mistake, so it does not come back | `rules/mistakes.md` |
| See what may match exactly and what must be own work | `rules/what-may-be-copied.md` |
| Change the order of work | `SKILL.md` |
| Change the checklist or the report | `templates/` |
| See what changed and when | `CHANGELOG.md` |

Your file `my-rules.md` wins over the others.

**A good rule** says what to do and why, in one or two lines. Keep facts about one website out of the skill. They belong in that project's notes.

In `SKILL.md`, be careful with the first lines between the two `---` marks. They tell Claude when to use the skill.

## Go back to an older version

The folder keeps its own history on this Mac. Nothing is uploaded.

- Ask Claude: "show the last changes of the clone design skill and undo the last one".
- Or see them yourself:

```bash
git -C ~/.claude/skills/clone-design log --oneline
```

## Where it is

- Real folder: `~/.claude/skills/clone-design` (hidden in Finder)
- Shortcut to the same folder: `/Users/shiblu/Projects/clone-design-skill`

Move it to another computer by copying the folder to the same place, then run `npm install` inside `tools`.
