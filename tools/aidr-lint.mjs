#!/usr/bin/env node
// aidr-lint: reference linter for the AIDR specification (SPEC.md).
// Usage: node tools/aidr-lint.mjs [--strict] <file-or-dir> [...more]
// Exit 0 when at least one record was checked and every one conforms, 1 when a record
// fails, cannot be read or none is found, 2 on usage errors.
// No dependencies. Conformance is defined by SPEC.md, not by this tool.
//
// --strict additionally reports records that still carry strings from the shipped
// template. Those records are structurally conforming, so this never changes what
// the specification requires; it catches the common first-run mistake of linting a
// template copy before writing anything into it.

import { findTemplatePlaceholders, lintTargets, printable } from './lib/aidr-core.mjs';

const USAGE = 'usage: node tools/aidr-lint.mjs [--strict] <file-or-dir> [...more]';
const argv = process.argv.slice(2);
if (argv.includes('--help')) {
  console.log(USAGE);
  process.exit(0);
}
const strict = argv.includes('--strict');
const targets = argv.filter((a) => a !== '--strict');
const unknown = targets.find((a) => a.startsWith('-'));
if (unknown || targets.length === 0) {
  if (unknown) console.error(`aidr-lint: unknown option: ${printable(unknown)}`);
  console.error(USAGE);
  process.exit(2);
}

const { results, notes } = lintTargets(targets);
let failed = false;
for (const { path, errors, claims, text } of results) {
  const earned = claims.length ? ` [${claims.join(', ')}]` : '';
  if (errors.length) {
    failed = true;
    console.log(`FAIL ${printable(path)}`);
    for (const e of errors) console.log(`  - ${printable(e)}`);
    continue;
  }

  const placeholders = strict ? findTemplatePlaceholders(text) : [];
  if (placeholders.length) {
    failed = true;
    console.log(`FAIL ${printable(path)}${earned}`);
    console.log(`  - record still contains ${placeholders.length} template placeholder${placeholders.length === 1 ? '' : 's'}; replace them before claiming this record`);
    for (const p of placeholders) console.log(`    ${JSON.stringify(p)}`);
    continue;
  }

  console.log(`PASS ${printable(path)}${earned}`);
}
for (const note of notes) console.error(`NOTE ${printable(note)}`);
process.exitCode = failed ? 1 : 0;
