#!/usr/bin/env node
// Checks every school record. Exit 0 when there are no errors.
//   node tools/check.mjs            the published course
//   node tools/check.mjs --fixtures also the unpublished expansion fixtures
//   SCHOOL_PARTIAL=1 ...            report missing units and lessons as warnings while writing
import { loadSite } from "../src/lib/load.mjs";
import { checkSite } from "../src/lib/schema.mjs";

const site = loadSite({ fixtures: process.argv.includes("--fixtures") });
const { errors, warnings, stats } = checkSite(site);
for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`ERROR    ${e}`);
console.log(`\n${stats.courses} course(s), ${stats.units} unit(s), ${stats.lessons} lesson(s), ${stats.investigations} investigation(s), ${stats.checkItems} check prompt(s), ${stats.recall} recall prompt(s), ${stats.bridges} bridge card(s).`);
console.log(errors.length ? `${errors.length} error(s), ${warnings.length} warning(s).` : `No errors. ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
