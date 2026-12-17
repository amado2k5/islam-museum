#!/bin/sh
# Writes the release note of one translation shipment as a new file under canary.d/ and prints its path.
#   sh scripts/local-mt/release_note.sh "<what was shipped, a few words>" "<the entry, one sentence for readers>"
# Run from the repository root. The note is written by the one tool of the format (scripts/canary.ts new), which
# reads it back before it writes and never writes over a note that exists; this script never opens CANARY.md, which
# only the fold writes (docs/engineering/15-release-notes-and-versioning.md, canary.d/README.md).
# The name is <date>-local-mt-<what>-<hour, minute, second>.md, so two shipments never share one.
WHAT="$1"; TEXT="$2"
if [ -z "$TEXT" ]; then echo "usage: sh scripts/local-mt/release_note.sh \"<what>\" \"<entry>\"" >&2; exit 2; fi
SLUG=$(printf '%s' "$WHAT" | LC_ALL=C tr '[:upper:]' '[:lower:]' | LC_ALL=C sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//' | cut -c1-48 | sed -E 's/-+$//')
exec npx tsx scripts/canary.ts new --slug "local-mt-${SLUG:-shipment}-$(date +%H%M%S)" --kind Data "$TEXT"
