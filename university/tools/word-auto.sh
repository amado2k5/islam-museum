#!/bin/sh
# Unattended translation of the lessons and course texts through Microsoft Word for Mac (founder's instruction,
# 10 December 2026; the museum's prose lane did the same, docs/engineering/63). For one language, file after file:
# build the Word file (tools/translate-word.mjs build), open it, Tools > Translate > Translate Document, click
# Translate, save Word's translated copy, import it (tools/translate-word.mjs import), and go on to the next file.
#   sh tools/word-auto.sh <ar|ur|fr|es|tr|id> [first n]          run from university/
# Options for every build go in BUILD_FLAGS, e.g. to redo the out-of-date translations of the released courses only:
#   BUILD_FLAGS="--stale --released" sh tools/word-auto.sh ar
# Before the first run, choose From: English once by hand in Word's Translator panel; the script picks To: itself. Word must stay in front while it runs: leave the Mac alone. Stop: touch ~/Documents/oie-word/STOP
# Nothing here commits: the translated files are shipped by the authoring session with its own pull requests.
L="$1"; N="${2:-1}"; W="${OIE_WORD_DIR:-$HOME/Documents/oie-word}"; LOG="$W/word-$L.log"; mkdir -p "$W/done"
case "$L" in ar) TONAME=Arabic;; ur) TONAME=Urdu;; fr) TONAME=French;; es) TONAME=Spanish;; tr) TONAME=Turkish;; id) TONAME=Indonesian;;
  *) echo "unknown language $L"; exit 1;; esac
CLICK="$(cd "$(dirname "$0")/../.." && pwd)/scripts/local-mt/word_click.py"
say() { echo "$(date '+%Y-%m-%dT%H:%M:%S') $*" | tee -a "$LOG"; }
translate() {  # $1: stem of the English file
  pos=$(osascript -e 'tell application "Microsoft Word" to activate' -e 'delay 1' -e 'tell application "System Events" to tell process "Microsoft Word"
    click menu item "Translate Document" of menu 1 of menu item "Translate" of menu 1 of menu bar item "Tools" of menu bar 1
    delay 5
    set {wx, wy} to position of window 1
    set {ww, wh} to size of window 1
    return (wx as text) & " " & (wy as text) & " " & (ww as text)
  end tell') || return 1
  set -- $pos
  [ "$(osascript -e 'tell application "System Events" to return name of first process whose frontmost is true')" = "Microsoft Word" ] || return 1
  # Choose To: <language> every time: Word does not always keep it (12 December 2026, To: had gone back to English and
  # Word made an English "translation"). The list is a web view pop-up: click it, type the name, Return.
  python3 "$CLICK" click $(( $1 + $3 - 133 )) $(( $2 + 324 )); sleep 1.5
  python3 "$CLICK" type "$TONAME"; sleep 2
  python3 "$CLICK" click $(( $1 + $3 - 60 )) $(( $2 + 362 ))
  i=0; while [ $i -lt 40 ]; do
    sleep 3; i=$((i + 1))
    r=$(osascript -e 'tell application "Microsoft Word" to return (name of active document) & "|" & (count of documents)' 2>/dev/null)
    case "$r" in *"$STEM"*) ;; *"|"[2-9]) return 0;; esac
  done
  return 1
}
while :; do
  [ -f "$W/STOP" ] && { say "STOP file present; exit"; exit 0; }
  NAME="oie-$L-$(printf '%03d' "$N")"; STEM="$NAME-en"
  if [ ! -f "$W/$NAME.json" ]; then
    OUT=$(node tools/translate-word.mjs build --lang "$L" --n "$N" ${RETRY:+--retry} $BUILD_FLAGS 2>&1); say "$OUT"
    echo "$OUT" | grep -q "nothing left" && { say "nothing left for $L"; exit 0; }
    [ -f "$W/$NAME.json" ] || { say "$NAME: build failed"; exit 1; }
  fi
  osascript -e 'tell application "Microsoft Word" to close every document saving no' 2>/dev/null
  open -a "Microsoft Word" "$W/$STEM.docx"; sleep 8
  t=1; until translate "$STEM"; do
    t=$((t + 1)); [ $t -gt 5 ] && { say "$NAME: no translated copy after five tries; stopping"; exit 1; }
    say "$NAME: no translated copy (Word not in front, or the click missed); try $t"; sleep 15
    osascript -e 'tell application "Microsoft Word" to close every document saving no' 2>/dev/null; open -a "Microsoft Word" "$W/$STEM.docx"; sleep 8
  done
  sleep 4
  osascript -e "tell application \"Microsoft Word\"
    if (name of active document) contains \"$STEM\" then error \"the active document is still the English file\"
    save as active document file name (POSIX file \"$W/$NAME-$L.docx\") file format format document
    close every document saving no
  end tell" || { say "$NAME: could not save the translated copy"; exit 1; }
  OUT=$(node tools/translate-word.mjs import --lang "$L" --map "$W/$NAME.json" --docx "$W/$NAME-$L.docx" 2>&1); say "$OUT"
  mv "$W/$NAME.json" "$W/$NAME-en.docx" "$W/$NAME-$L.docx" "$W/done/" 2>/dev/null
  # A file that imported nothing would come back unchanged on the next build (the failed lessons stay pending), so
  # the loop would send the same text to Word again and again and spend its translation allowance (10 December 2026,
  # 87 identical retries). Stop instead; the failures are in failed-<lang>.txt for a person to look at.
  # Stop on anything that wrote nothing, an error included, not only on "ok 0" (12 December 2026: the blocked-organisation
  # scan could not start, every import threw before its "ok" line, and 34 files carried the same eight lessons to Word).
  echo "$OUT" | grep -q ": ok [1-9]" || { say "$NAME: nothing imported; stopping so the same file is not sent again"; exit 1; }
  N=$((N + 1)); sleep 10
done
