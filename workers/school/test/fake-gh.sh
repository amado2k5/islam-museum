#!/bin/bash
# A stand-in for the GitHub CLI, for test/workflow-steps.test.mjs. It understands only what the school's workflow
# steps use, `gh api <path> [--jq <filter>]`, and answers from files in $FAKE_GH_DIR: the path with every character
# that is not a letter or a digit replaced by "_", plus ".json". A path with no file is a 404, as on GitHub. Every
# path asked for is appended to $FAKE_GH_DIR/calls.log. It contacts nothing.
set -u
[ "${1:-}" = "api" ] || { echo "fake gh: only \"gh api\" is understood, got: $*" >&2; exit 2; }
path="$2"
shift 2
echo "$path" >> "$FAKE_GH_DIR/calls.log"
file="$FAKE_GH_DIR/$(printf '%s' "$path" | sed 's/[^A-Za-z0-9]/_/g').json"
[ -f "$file" ] || { echo "gh: Not Found (HTTP 404)" >&2; exit 1; }
if [ "${1:-}" = "--jq" ]; then jq -r "$2" "$file"; else cat "$file"; fi
