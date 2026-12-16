#!/usr/bin/env node
// Builds a preview and serves it for the browser tests. Nothing is published and nothing outside
// this machine is contacted.
//   SCHOOL_E2E_ROOT=unit1   use a temporary copy holding only the finished Unit 1 (fast, stable)
//   (default)               build the school's real records, as a reader would get them
import { join } from "node:path";
import { buildSite } from "../../src/build.mjs";
import { serve } from "../../tools/serve.mjs";
import { makeRoot, tempDir } from "../helpers.mjs";

const port = Number(process.env.SCHOOL_E2E_PORT ?? 4391);
const unit1 = process.env.SCHOOL_E2E_ROOT === "unit1";
const out = join(tempDir("school-e2e-"), "site");
const res = await buildSite({ target: "preview", out, quiet: true, commit: "e2e", ...(unit1 ? { root: makeRoot({ menus: true, extras: true }), partial: true } : {}) });
if (!res.ok) { console.error(`The preview did not build:\n${res.errors.slice(0, 20).join("\n")}`); process.exit(1); }
await serve({ dir: out, port, quiet: true });
console.log(`School test site: http://localhost:${port}/ (${res.pages.length} pages${unit1 ? ", Unit 1 only" : ""})`);
