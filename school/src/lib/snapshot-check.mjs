// Is the stored Qur'an snapshot still the one the museum's records give? Used by tools/snapshot-quran.mjs.
//
// With the repository's full history the stored file must be byte-identical to the one just rebuilt,
// the commit included. A shallow checkout (GitHub's default for a workflow: one commit) cannot say
// which commit last changed the records, because `git log` sees only that one commit. There the stored
// commit is kept as recorded and everything else must still be byte-identical: every verse, its hash,
// and the git blob id of the record it was copied from, which names the record's content exactly.
const COMMIT = /^[0-9a-f]{40}$/;

/**
 * @param {string} stored   the text of sources/quran.snapshot.json
 * @param {string} rebuilt  the text just built from the records
 * @param {{ shallow: boolean }} opts
 * @returns {{ ok: boolean, commitChecked: boolean, why?: string }}
 */
export function compareSnapshot(stored, rebuilt, { shallow }) {
  let recorded;
  try { recorded = JSON.parse(stored)?.source?.commit; } catch { return { ok: false, commitChecked: false, why: "the stored snapshot is not readable JSON" }; }
  if (!COMMIT.test(String(recorded))) return { ok: false, commitChecked: false, why: "the stored snapshot does not record the commit its verses were copied from" };
  if (!shallow) return stored === rebuilt ? { ok: true, commitChecked: true } : { ok: false, commitChecked: true, why: "the stored snapshot differs from the records" };
  const fresh = JSON.parse(rebuilt);
  const withRecorded = JSON.stringify({ ...fresh, source: { ...fresh.source, commit: recorded } }, null, 1) + "\n";
  return stored === withRecorded ? { ok: true, commitChecked: false } : { ok: false, commitChecked: false, why: "the stored snapshot differs from the records" };
}
