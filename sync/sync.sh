#!/bin/bash
# Installs this skill: copies the edit folder (the folder above this one) to ~/.claude/skills/clone-design.
#   sync.sh          copy now, then watch and copy after every change (what the Mac runs in the background)
#   sync.sh once     copy now and stop
#   sync.sh start    set up the background job; it starts by itself after every login
#   sync.sh stop     stop and remove the background job
# Before a copy it checks SKILL.md, because a broken one would make the skill disappear from Claude Code.
# If somebody changed the installed copy by hand, that copy is first kept in ~/Library/Application Support/clone-design-sync.
set -u
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
NAME="clone-design"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$HOME/.claude/skills/$NAME"
STATE="$HOME/Library/Application Support/clone-design-sync"
LOG="$STATE/sync.log"
LABEL="local.clone-design-sync"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
mkdir -p "$STATE"
log() { printf '%s %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" >> "$LOG"; }

valid() {
  local f="$SRC/SKILL.md" head
  [ "$(head -n 1 "$f" 2>/dev/null)" = "---" ] || { echo "SKILL.md must start with ---"; return 1; }
  head="$(awk 'NR > 1 && /^---[[:space:]]*$/ { ok = 1; exit } NR > 1 { t = t $0 "\n" } END { if (ok) printf "%s", t }' "$f")"
  printf '%s\n' "$head" | grep -qE "^name:[[:space:]]*$NAME[[:space:]]*$" || { echo "the top of SKILL.md needs the line name: $NAME, and a closing ---"; return 1; }
  printf '%s\n' "$head" | grep -qE '^description:[[:space:]]*[^[:space:]]' || { echo "the top of SKILL.md needs a description"; return 1; }
  # A colon and a space inside an unquoted description makes the top of the file unreadable.
  if printf '%s\n' "$head" | grep -qE '^description:[[:space:]]*[^"'"'"'[:space:]>|].*:[[:space:]]'; then echo "the description in SKILL.md has a colon followed by a space, please reword it"; return 1; fi
}
copy() { rsync -a --delete --exclude '/.git/' --exclude '/.gitignore' --exclude '/sync/' --exclude '.DS_Store' "$@"; }
print() { [ -d "$DEST" ] && (cd "$DEST" && find . -type f ! -name .DS_Store ! -path '*/node_modules/*' -exec shasum {} + | sort | shasum); }

sync_now() {
  local why out keep
  if ! why="$(valid)"; then log "NOT COPIED: $why. The installed skill stays as it was"; return 1; fi
  if [ -f "$STATE/last" ] && [ -d "$DEST" ] && [ "$(print)" != "$(cat "$STATE/last")" ]; then
    keep="$STATE/kept-$(date '+%Y%m%d-%H%M%S')"
    rsync -a --exclude node_modules "$DEST/" "$keep/" && log "KEPT: the installed copy was changed by hand, saved in $keep" || { log "FAILED: could not keep the changed installed copy, nothing copied"; return 1; }
  fi
  if out="$(copy "$SRC/" "$DEST/" 2>&1)"; then print > "$STATE/last"; log "COPIED"; else log "FAILED: $out"; return 1; fi
  if [ -d "$SRC/.git" ] && [ ! -e "$SRC/.git/index.lock" ]; then
    git -C "$SRC" add -A && { git -C "$SRC" diff --cached --quiet || git -C "$SRC" commit -qm "Saved by auto sync" || log "note: the change was copied but not saved in the history"; }
  fi
  return 0
}

case "${1:-watch}" in
  once) sync_now && echo "installed" || { tail -1 "$LOG"; exit 1; } ;;
  start)
    cat > "$PLIST" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$SRC/sync/sync.sh</string></array>
  <key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>ThrottleInterval</key><integer>10</integer>
  <key>ProcessType</key><string>Background</string>
  <key>StandardErrorPath</key><string>$STATE/errors.log</string>
</dict></plist>
P
    plutil -lint "$PLIST" > /dev/null || exit 1
    launchctl bootout "gui/$(id -u)/$LABEL" 2> /dev/null && sleep 1
    launchctl bootstrap "gui/$(id -u)" "$PLIST" && echo "auto sync is on" ;;
  stop) launchctl bootout "gui/$(id -u)/$LABEL"; rm -f "$PLIST"; echo "auto sync is off" ;;
  watch)
    command -v fswatch > /dev/null || { log "FAILED: fswatch is missing, install it with: brew install fswatch"; exit 1; }
    log "WATCHING $SRC"
    # The watcher starts before the first copy, so a change made during that copy is not missed.
    fswatch -o -r --latency 5 -e '/\.git/' -e '\.DS_Store$' "$SRC" | { sync_now; while read -r _; do sync_now; done; } ;;
  *) echo "usage: sync.sh [once|start|stop]"; exit 1 ;;
esac
