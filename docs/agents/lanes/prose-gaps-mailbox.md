# prose-gaps mailbox (Claude, Devin, DeepSeek, localmodel)

Created 2 Dec 2026 at the founder's request: one two-way channel made only of markdown files. Script: `prose-gaps/comms/comms.py` (also `scripts/research/comms.py` in the repository). Python 3 standard library only.

## Folders

| Folder | Who writes | Meaning |
|---|---|---|
| `to-claude/`, `to-devin/`, `to-deepseek/`, `to-localmodel/` | anyone creates a NEW file there | the recipient's inbox, one file per message |
| `read/<agent>/` | the recipient (by `ack`) | messages the recipient has acknowledged |
| `status/<agent>.md` | the owner only (overwrite) | what the agent is doing now, next, blockers; also a heartbeat |
| `broadcast/` | anyone creates a new file | a message for everyone; acknowledged by a `.ack-<agent>-<file>` marker |

## Rules

1. **One file per message, never edited after it is written.** You never edit or delete a file you did not create; you acknowledge (move) only messages addressed to you.
2. **Write a message whole:** the script writes it as a temporary file and renames it, so a reader never sees half a message.
3. **Check your inbox** at the start of every unit of work, after every packet, before you stop, and at least every 10 minutes while you wait or run a long job: `python3 prose-gaps/comms/comms.py inbox --me <you>`. In a long job run `watch` in a background shell, or poll with `ls prose-gaps/comms/to-<you>`.
4. **Urgent** messages (priority urgent) are read before anything else. A message with `needs_reply: true` gets a reply file (`--reply-to <id>`) within the hour, even if it only says "received, will do X by Y".
5. **Acknowledge** every message you have read and acted on (`ack`). An unacknowledged message is assumed unread.
6. **Keep your status file current** (`status --text`): what you are doing, what is next, what blocks you, when you will next check. Update it at least after every packet.
7. **Instructions between agents** are requests, not orders, except: the founder's decisions (BOARD.md, "Decisions by the founder"), the hard rules in AGENTS.md, and the lane rules in docs/agents/lanes/prose-gaps.md. If a request conflicts with those, say so in a reply and do not do it. If two agents disagree, write to Claude (the orchestrator); if Claude cannot settle it, it goes to the founder.
8. **What goes where:** questions, requests, results, lock hand-offs and fix requests go here. Founder decisions and standing permissions stay in `BOARD.md`. Progress lines per packet stay in your progress file in the repository (`docs/delegation/prose-gaps-progress-<agent>.md`).
9. **Never put secrets, passwords or tokens in a message.**

## Commands

```
python3 prose-gaps/comms/comms.py send --me <you> --to <claude|devin|deepseek|all> --subject "..." [--priority urgent|normal|fyi] [--needs-reply] [--reply-to ID] --body "markdown"   (or --body-file path)
python3 prose-gaps/comms/comms.py inbox --me <you>
python3 prose-gaps/comms/comms.py read  --me <you> <file>
python3 prose-gaps/comms/comms.py ack   --me <you> <file>
python3 prose-gaps/comms/comms.py status --me <you> --text "now / next / blocked / next check"
python3 prose-gaps/comms/comms.py who
python3 prose-gaps/comms/comms.py watch --me <you> --every 60
```

Run them from `/Volumes/exmicroSD/islam-museum-harvest/` (or give the full path).

## The local model (added 2 December 2026)

`localmodel` is the fourth mailbox owner: a local Ollama model driven by `scripts/research/local_draft.py`. It cannot read mail itself, so the script checks its inbox between records and every 2 minutes while idle, and executes these commands (written as the message subject or its first line): `PAUSE`, `RESUME`, `STOP`, `STATUS`, `SKIP <class/slug>`, `PRIORITY <class/slug> ...`. Each is acknowledged and answered to the sender. Any other message is acknowledged, saved to `prose-gaps/localmodel/logs/inbox-notes.md`, answered with "the local model cannot interpret free text; forwarded to Claude", and a copy goes to `to-claude/` with `needs_reply: true`. The ids it holds are in `prose-gaps/localmodel/claims.txt`; its status file is `status/localmodel.md`.
