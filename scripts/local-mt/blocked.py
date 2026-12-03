"""Hard block on terrorist-organisation names in machine translations (AGENTS.md, docs/agents/content-safety.md).

Machine translators turn ordinary Arabic into the name of a blocked group: «القاعدة» (a rule, a base) into
"Al-Qaeda", the Hamasiyin tribe into "Hamas", «تنظيم الدولة» (organising the state) into "ISIS". On 3 December 2026
41 Indonesian and Turkish pages landed on main that way and turned `npm run validate` red (fixed by PR #9099).
Every importer that writes content/<lang>/ asks this module first and refuses a record whose translation names a
blocked organisation, with the validator's own patterns (scripts/lib/extremism.ts via scripts/research/blocked_scan.ts)
and its exceptions list, so a refused record is exactly one that would have failed scripts/check-extremism.ts.

It fails closed: if the scan cannot run (no Node, no tsx), it raises and nothing is written.
"""
import json, os, shutil, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCAN = os.path.join(ROOT, "scripts", "research", "blocked_scan.ts")
REASON = "names a blocked organisation"


def scan(texts):
    """{record id: text} -> {record id: ["label: matched text", ...]} for the records with a hit (exception records skipped)."""
    if not texts: return {}
    npx = shutil.which("npx") or "npx"  # npx.cmd on Windows: which() finds it, a bare name would not run without a shell
    try:
        r = subprocess.run([npx, "tsx", SCAN, "--exceptions"], input=json.dumps(texts, ensure_ascii=False), capture_output=True,
                           text=True, encoding="utf-8", cwd=ROOT)
    except OSError as e: raise RuntimeError(f"blocked-organisation scan could not start (Node and npx are needed), nothing written: {e}")
    if r.returncode != 0: raise RuntimeError(f"blocked-organisation scan failed, nothing written: {r.stderr.strip()[-400:]}")
    return json.loads(r.stdout or "{}")


def problem(ident, text):
    """The refusal reason for one record, or None."""
    hits = scan({ident: text}).get(ident)
    return f"{REASON}: {'; '.join(hits)[:150]}" if hits else None
