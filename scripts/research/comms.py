#!/usr/bin/env python3
"""Mailbox for the prose-gaps agents (Claude, Devin, DeepSeek) built on markdown files (founder's request, 2 Dec 2026).

Folders under <harvest>/prose-gaps/comms/ :
  to-claude/  to-devin/  to-deepseek/  to-localmodel/     one INBOX per recipient; one markdown file per message
  read/<agent>/                          a message moves here when its recipient has acknowledged it
  status/<agent>.md                      one status file per agent, overwritten only by its owner (a heartbeat)
  broadcast/                             a message for everyone (each agent acknowledges by touching broadcast/.ack-<agent>-<file>)

A message file is named  YYYYMMDD-HHMMSS_<from>_<to>_<slug>.md  and starts with front matter:
  ---
  from: devin
  to: claude            # claude | devin | deepseek | localmodel | all
  id: 20261202-071530-devin-lock
  subject: Gemini needs the screen
  priority: normal      # urgent | normal | fyi
  needs_reply: true
  in_reply_to: <id or empty>
  ---
  body in markdown

Only the SENDER writes a message and never edits it afterwards; only the RECIPIENT acknowledges it. Nobody ever writes
into another agent's inbox except by creating a new file there.

  python3 scripts/research/comms.py send --me devin --to claude --subject "..." [--priority urgent] [--reply-to ID] [--needs-reply] --body "markdown" | --body-file path
  python3 scripts/research/comms.py inbox --me devin           list unread messages (also prints broadcasts)
  python3 scripts/research/comms.py read --me devin <file>     print a message
  python3 scripts/research/comms.py ack --me devin <file>      move it to read/devin/ (acknowledged)
  python3 scripts/research/comms.py status --me devin --text "..."   overwrite your status file (what you do, next, blockers)
  python3 scripts/research/comms.py add-agent <name>           register any new agent (adds it to comms/agents.txt and creates its folders)
  python3 scripts/research/comms.py who                        print every agent's status file with its age
  python3 scripts/research/comms.py watch --me devin [--every 60]    loop: print unread messages as they arrive (run in a background shell)
"""
import argparse
import datetime
import os
import re
import sys
import time

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
ROOT = os.path.join(HARVEST, "prose-gaps", "comms")
BASE_AGENTS = ("claude", "devin", "deepseek", "localmodel")


def load_agents():
    """The registry: the built-in names plus one name per line of comms/agents.txt (any vendor, any kind of agent)."""
    names = list(BASE_AGENTS)
    reg = os.path.join(ROOT, "agents.txt")
    if os.path.exists(reg):
        for line in open(reg, encoding="utf8"):
            n = line.split("#")[0].strip().lower()
            if re.fullmatch(r"[a-z0-9][a-z0-9-]{0,30}", n or "") and n not in names:
                names.append(n)
    return tuple(names)


AGENTS = load_agents()


def now():
    return datetime.datetime.now()


def ensure():
    for a in AGENTS:
        os.makedirs(os.path.join(ROOT, f"to-{a}"), exist_ok=True)
        os.makedirs(os.path.join(ROOT, "read", a), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "status"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "broadcast"), exist_ok=True)


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:40] or "message"


def front(text):
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", text, re.S)
    if not m:
        return {}, text
    d = {}
    for line in m.group(1).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            d[k.strip()] = v.split("#")[0].strip()
    return d, m.group(2)


def send(a):
    ensure()
    if a.to not in AGENTS + ("all",):
        sys.exit("to must be a registered agent (comms.py who) or all")
    body = open(a.body_file, encoding="utf8").read() if a.body_file else (a.body or "")
    t = now()
    stamp = t.strftime("%Y%m%d-%H%M%S")
    mid = f"{stamp}-{a.me}-{slug(a.subject)}"
    folder = os.path.join(ROOT, "broadcast" if a.to == "all" else f"to-{a.to}")
    fn = f"{stamp}_{a.me}_{a.to}_{slug(a.subject)}.md"
    text = (f"---\nfrom: {a.me}\nto: {a.to}\nid: {mid}\nsubject: {a.subject}\npriority: {a.priority}\n"
            f"needs_reply: {'true' if a.needs_reply else 'false'}\nin_reply_to: {a.reply_to or ''}\nsent: {t.isoformat(timespec='seconds')}\n---\n{body.strip()}\n")
    path = os.path.join(folder, fn)
    tmp = path + ".tmp"
    open(tmp, "w", encoding="utf8").write(text)
    os.replace(tmp, path)  # appears whole or not at all
    print("sent", path)


def unread(me):
    ensure()
    out = []
    box = os.path.join(ROOT, f"to-{me}")
    for f in sorted(os.listdir(box)):
        if f.endswith(".md") and not f.startswith("."):
            out.append(os.path.join(box, f))
    bc = os.path.join(ROOT, "broadcast")
    for f in sorted(os.listdir(bc)):
        if f.endswith(".md") and not f.startswith(".") and not os.path.exists(os.path.join(bc, f".ack-{me}-{f}")) and f"_{me}_" not in f:
            out.append(os.path.join(bc, f))
    return out


def show_list(me):
    msgs = unread(me)
    if not msgs:
        print(f"no unread messages for {me}")
        return 0
    for p in msgs:
        d, body = front(open(p, encoding="utf8").read())
        flag = "URGENT " if d.get("priority") == "urgent" else ""
        reply = " [reply needed]" if d.get("needs_reply") == "true" else ""
        print(f"{flag}{os.path.relpath(p, ROOT)} | from {d.get('from')} | {d.get('subject')}{reply}")
    return len(msgs)


def find(me, name):
    for p in unread(me):
        if p == name or os.path.basename(p) == os.path.basename(name):
            return p
    sys.exit("not found among unread: " + name)


def ack(a):
    p = find(a.me, a.file)
    if os.path.dirname(p).endswith("broadcast"):
        open(os.path.join(os.path.dirname(p), f".ack-{a.me}-{os.path.basename(p)}"), "w").write(now().isoformat())
    else:
        os.replace(p, os.path.join(ROOT, "read", a.me, os.path.basename(p)))
    print("acknowledged", os.path.basename(p))


def status(a):
    ensure()
    p = os.path.join(ROOT, "status", f"{a.me}.md")
    tmp = p + ".tmp"
    open(tmp, "w", encoding="utf8").write(f"# {a.me} status\n\nupdated: {now().isoformat(timespec='seconds')}\n\n{a.text.strip()}\n")
    os.replace(tmp, p)
    print("status written", p)


def add_agent(name):
    """Register a new agent: python3 comms.py add-agent <name>. Creates its inbox, read folder and a first status file."""
    name = name.strip().lower()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,30}", name):
        sys.exit("agent names are lower-case letters, digits and hyphens")
    os.makedirs(ROOT, exist_ok=True)
    reg = os.path.join(ROOT, "agents.txt")
    have = open(reg, encoding="utf8").read().split() if os.path.exists(reg) else []
    if name not in AGENTS and name not in have:
        with open(reg, "a", encoding="utf8") as fh:
            fh.write(name + "\n")
    os.makedirs(os.path.join(ROOT, f"to-{name}"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "read", name), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "status"), exist_ok=True)
    print("registered", name, "- send it the standing brief (docs/engineering/92-prose-enrichment-operating-model.md section 11)")


def who():
    ensure()
    for ag in AGENTS:
        p = os.path.join(ROOT, "status", f"{ag}.md")
        if os.path.exists(p):
            age = int((time.time() - os.path.getmtime(p)) / 60)
            print(f"=== {ag} (status file {age} min old)\n{open(p, encoding='utf8').read().strip()}\n")
        else:
            print(f"=== {ag}: no status file yet\n")


def watch(a):
    seen = set()
    while True:
        for p in unread(a.me):
            if p not in seen:
                seen.add(p)
                d, body = front(open(p, encoding="utf8").read())
                print(f"[{now().strftime('%H:%M:%S')}] NEW from {d.get('from')}: {d.get('subject')} ({'URGENT, ' if d.get('priority') == 'urgent' else ''}{os.path.relpath(p, ROOT)})", flush=True)
        time.sleep(a.every)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(prog="comms.py")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("send"); s.add_argument("--me", required=True, choices=AGENTS); s.add_argument("--to", required=True)
    s.add_argument("--subject", required=True); s.add_argument("--priority", default="normal", choices=["urgent", "normal", "fyi"])
    s.add_argument("--reply-to"); s.add_argument("--needs-reply", action="store_true"); s.add_argument("--body"); s.add_argument("--body-file")
    i = sub.add_parser("inbox"); i.add_argument("--me", required=True, choices=AGENTS)
    r = sub.add_parser("read"); r.add_argument("--me", required=True, choices=AGENTS); r.add_argument("file")
    k = sub.add_parser("ack"); k.add_argument("--me", required=True, choices=AGENTS); k.add_argument("file")
    st = sub.add_parser("status"); st.add_argument("--me", required=True, choices=AGENTS); st.add_argument("--text", required=True)
    sub.add_parser("who")
    aa = sub.add_parser("add-agent"); aa.add_argument("name")
    w = sub.add_parser("watch"); w.add_argument("--me", required=True, choices=AGENTS); w.add_argument("--every", type=int, default=60)
    a = ap.parse_args()
    if a.cmd == "send": send(a)
    elif a.cmd == "inbox": sys.exit(0 if show_list(a.me) >= 0 else 1)
    elif a.cmd == "read": print(open(find(a.me, a.file), encoding="utf8").read())
    elif a.cmd == "ack": ack(a)
    elif a.cmd == "status": status(a)
    elif a.cmd == "who": who()
    elif a.cmd == "add-agent": add_agent(a.name)
    elif a.cmd == "watch": watch(a)
