# 113 · Ask islam.museum: how it works, how to release it

Decision: [ADR 0004](../adr/0004-ask-islam-museum.md). Proposal: [`ask-proposal.md`](../delegation/ask-proposal.md).

## 1. How a question is answered

1. **Read the question** (`ask/src/engine/intent.js`): a date, a place, a relation of the graph, a reason, a definition.
2. **Find whom it names** (`names/`): 178,127 spellings, then a match by consonants for spellings no list has, checked letter by letter.
3. **Find passages** by words (`terms/`) and by nearness of meaning (`near/`, vectors of 96 numbers trained on the museum's own text).
4. **Read the best 48 in full** and rank them again: how much of the question each covers, whether a page already asks the same question, whether it is about the card named.
5. **Answer**: a fact from the record if one was asked for, then the best passages. Or say there is none.

The corpus of 21 December 2026: 380,235 passages from 81,814 museum cards, 4,834 university pages and 1,980 school pages. The index is 11,786 files, 300 MB; one question reads about 70 of them, 1.6 MB before compression. Accuracy, measured honestly: [`ask/eval/README.md`](../../ask/eval/README.md).

## 2. Work on it

```
npm run graph && npm ci --prefix university && npm ci --prefix school
npm --prefix ask run build      # corpus, index, release folder
npm --prefix ask run serve      # http://localhost:4871/, MCP at /mcp, through the real Worker code
npm --prefix ask test && node --test workers/ask/test/*.test.mjs
npm --prefix ask run eval -- -v
```

`ask/.cache` and `ask/dist` are never committed. Names readers use for a card go in `ask/tools/names.mjs`.

## 3. Release it (the founder, from the Actions tab)

1. **Build Ask** → Run workflow, on `main`. It publishes nothing. Note the run id in its summary.
2. **Deploy Ask** → environment `uat`, action `check`, that run id. It writes nothing.
3. The same with action `release`. Look at `https://uat-ask.islam.museum`.
4. The same for `production`. Look at `https://ask.islam.museum`.
5. Tell an agent it is live: the banner's switch (`site/src/lib/ask.ts`) is set to true in a small pull request and appears with the next website deploy.

To go back: **Deploy Ask**, action `rollback`. Nothing is ever deleted from the bucket; old releases stay until the founder has them removed.

The first release of each environment creates the Worker, the DNS record and the certificate, which can take some minutes. `ask.islam.museum` answers a GitHub error page before that, because of the DNS record `*.islam.museum`.

## 4. What it costs

- **AI: nothing.** No model is called.
- **A release** is about 12,000 R2 writes, about 5 cents at $4.50 a million once the free million of the month is used.
- **A question** in a browser is about 70 requests to the Worker, and as many R2 reads at most; pieces already in Cloudflare's cache or the browser are not read again. R2's first 10 million reads a month are free. Worker requests count toward the account's plan.
- **MCP** needs the paid Workers plan: one question reads more objects than the free plan lets one request read. The ceiling is 300 requests a minute at each Cloudflare location (`wrangler.production.toml`).

## 5. In an AI assistant

The address is `https://ask.islam.museum/mcp`, with no sign-in. Read on 21 December 2026:

| Assistant | How a person adds it | Being listed for everyone |
|---|---|---|
| Claude | Connectors, Add, Add custom connector, No sign-in. The free plan allows one | The directory form at claude.ai/directory/manage, from a paid account |
| ChatGPT | On the web: Plugins, plus, Add custom MCP server, No authentication, then install it | A separate submission, not yet looked into |
| Devin | Customize, MCPs, plus, New MCP, HTTP | "Suggest MCP Integration" on the same page |

A listing is made from the founder's own accounts, after the host is live.
