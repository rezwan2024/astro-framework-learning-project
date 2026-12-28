# The measuring tool

First time on a computer: `cd ~/Projects/clone-design-skill/tools && npm install`. It uses the installed Google Chrome in a clean window.

Always give `--out` a folder outside the website, so pictures of the reference do not end up online.

```bash
T=~/.claude/skills/clone-design/tools/clone.mjs
node $T measure https://example.com ".pricing" --out /tmp/clone
node $T rules   https://example.com ".pricing" --out /tmp/clone
node $T colors  https://example.com ".pricing .card" --grid 5
node $T motion  https://example.com ".hero canvas" --every 150 --for 20000 --out /tmp/clone
node $T shot    https://example.com ".pricing .icon" --scale 4 --out /tmp/clone
node $T compare https://example.com ".pricing" http://localhost:4321 ".pricing" --out /tmp/clone
```

| Option | Use |
|---|---|
| `--phone` | Fresh load at 375 x 812 |
| `--click "<selector>"` | Click something first, for example the "Reject" button of a cookie bar |
| `--hover "<selector>"` | Compare or capture with the mouse on it. In `compare`, add `--myhover` when your class name differs |
| `--hide "<selector>"` | Hide floating parts that cover the section, for example `".cookie-bar, .popup"` |
| `--wait 4000` | Wait longer before measuring, for long entrance animations |

**Limits**

- `measure`, `colors` and `compare` look at the settled state after scrolling. Record intros separately, frame by frame.
- `rules` cannot read style files from another domain. It prints their addresses.
- Moving parts differ between two pictures by nature. Check them with `motion` on both sites.
- Use smaller selectors for enlarged pairs. A whole page at scale 4 is too large.
- Sites that block automated browsers need the Playwright browser tools instead.
