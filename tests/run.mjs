#!/usr/bin/env node
// AIDR linter conformance suite. Exercises the reference linter (tools/aidr-lint.mjs)
// as shipped, against known-invalid records (each MUST fail on a specific rule) and
// known-valid records (each MUST pass and earn an exact claim set). Also runs the
// assemble tool suite (tests/assemble.test.mjs) as one aggregated check. Zero dependencies.
// Usage: node tests/run.mjs   (exit 0 when every check passes, 1 otherwise)

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const linter = join(repo, 'tools', 'aidr-lint.mjs');
const invalidDir = join(here, 'fixtures', 'invalid');
const validDir = join(here, 'fixtures', 'valid');

function lint(path, ...flags) {
  try {
    return { code: 0, out: execFileSync('node', [linter, ...flags, path], { encoding: 'utf8' }) };
  } catch (e) {
    return { code: e.status ?? 1, out: (e.stdout ?? '').toString() };
  }
}

// Each invalid fixture MUST fail (exit 1) and its output MUST name the expected rule.
// One fixture per error branch in aidr-lint.mjs.
const invalid = [
  ['AIDR-0101-missing-arbiter.md', 'frontmatter missing required field: arbiter'],
  ['AIDR-0102-invalid-status.md', 'invalid status: ratified'],
  ['AIDR-99-bad-id.md', 'id must match AIDR-NNNN: AIDR-99'],
  ['AIDR-0104-bad-date.md', 'date must be ISO 8601: 2026-7-2'],
  ['AIDR-0105-arbitrated-missing-decided.md', 'status arbitrated requires frontmatter field: decided'],
  ['AIDR-0106-superseded-missing-superseded_by.md', 'status superseded requires frontmatter field: superseded_by'],
  ['AIDR-0107-missing-context.md', 'missing required section: Context'],
  ['AIDR-0108-empty-question.md', 'section is empty: Question'],
  ['AIDR-0109-no-positions.md', 'Positions must contain at least one'],
  ['AIDR-0110-position-missing-metadata.md', 'Position claude: missing metadata: summary'],
  ['AIDR-0111-invalid-stance.md', 'Position claude: invalid stance: maybe'],
  ['AIDR-0112-open-with-arbitration.md', 'status open must not carry a completed Arbitration section'],
  ['AIDR-0113-arbitrated-no-arbitration.md', 'status arbitrated requires an Arbitration section'],
  ['AIDR-0114-missing-frontmatter.md', 'missing YAML frontmatter'],
  ['AIDR-0115-duplicate-frontmatter-key.md', 'frontmatter field repeated: arbiter'],
  ['AIDR-0116-duplicate-section.md', 'section appears more than once: Arbitration'],
  ['AIDR-0117-sections-out-of-order.md', 'sections out of order'],
  ['AIDR-0118-repeated-metadata.md', 'Arbitration: metadata repeated: decision'],
  ['AIDR-0119-position-outside-positions.md', 'Position heading outside the Positions section'],
  ['AIDR-0120-malformed-position-heading.md', 'every "###" heading in Positions must be'],
  ['AIDR-0121-heading-agent-mismatch.md', 'Position claude: heading does not match agent: gemini'],
  ['AIDR-0122-duplicate-agent.md', 'agent label used more than once: claude'],
  ['AIDR-0123-impossible-date.md', 'decided must be ISO 8601: 2026-02-30'],
  ['AIDR-0124-arbitration-date-text.md', 'Arbitration: date must be ISO 8601: soon'],
  ['AIDR-0125-empty-objection.md', 'Objection codex to Position claude: no failure mode'],
  ['AIDR-0126-objection-unanswered.md', 'Arbitration: no prose addressing the recorded objections'],
  ['AIDR-0127-decided-by-not-arbiter.md', 'decided_by "Another Person" is not the arbiter "Test Human"'],
  ['AIDR-0128-arbiter-is-agent.md', 'arbiter must be a human, not a recorded agent: claude'],
  ['AIDR-0129-section-heading-level.md', 'must be written exactly as "## Arbitration"'],
  ['AIDR-0130-commented-out-section.md', 'missing required section: Question'],
  ['AIDR-0131-open-with-decision.md', 'status open requires an empty Arbitration section'],
  ['AIDR-0132-superseded-by-not-an-id.md', 'superseded_by must be another record id'],
  ['AIDR-0133-ambiguous-code-block.md', 'less indented than the code block'],
  ['AIDR-0140-position-in-list.md', 'heading inside a list'],
  ['AIDR-0141-heading-after-html-tag.md', 'heading directly after an HTML tag'],
  ['AIDR-0142-comment-on-list-marker.md', 'code block or comment starts on a list marker'],
  ['AIDR-0143-supersedes-self.md', 'supersedes must be another record id'],
  ['AIDR-01341-filename-number-differs.md', 'filename must start with id AIDR-0134'],
];

// Each valid record MUST pass (exit 0) and earn exactly this claim set. Includes the
// purpose-built fixture plus shipped records/templates in the repo (regression).
const valid = [
  [join(validDir, 'AIDR-0144-calendar-dates.md'), []],
  [join(validDir, 'AIDR-0100-valid-full.md'), ['independent-positions', 'dissent-preserved', 'human-arbitrated']],
  // Headings shown inside a code block are not structure: the position after it still counts.
  [join(validDir, 'AIDR-0135-code-block.md'), ['independent-positions', 'dissent-preserved', 'human-arbitrated']],
  [join(validDir, 'AIDR-0136-superseded.md'), ['independent-positions', 'dissent-preserved']],
  // A position a reader cannot see earns nothing.
  [join(validDir, 'AIDR-0137-commented-out-position.md'), ['human-arbitrated']],
  // Conforming, but nobody addressed the dissent in prose, so no dissent-preserved.
  [join(validDir, 'AIDR-0138-dissent-unaddressed.md'), ['independent-positions', 'human-arbitrated']],
  [join(validDir, 'AIDR-0139-short-arbiter-name.md'), ['independent-positions', 'dissent-preserved', 'human-arbitrated']],
  [join(repo, 'examples', 'AIDR-0001-spin-out-aidr-from-turnfile.md'), ['human-arbitrated']],
  [join(repo, 'examples', 'AIDR-9001-weekly-backups.md'), ['independent-positions', 'dissent-preserved']],
  [join(repo, 'examples', 'AIDR-9002-daily-backups.md'), ['independent-positions', 'human-arbitrated']],
  [join(repo, 'templates', 'AIDR-0000-template.md'), ['independent-positions', 'dissent-preserved', 'human-arbitrated']],
  [join(repo, 'decisions', 'AIDR-0002-ratify-spec-v0.1.0.md'), ['independent-positions', 'human-arbitrated']],
  [join(repo, 'decisions', 'AIDR-0003-ship-a-split-decision-recipe-for-ringer.md'), ['independent-positions', 'human-arbitrated']],
  [join(repo, 'decisions', 'AIDR-0004-aidr-skill-distribution-home.md'), ['human-arbitrated']],
  [join(repo, 'decisions', 'AIDR-0006-evaluate-provisional-aggregated-intelligence-claims.md'), ['independent-positions']],
  [join(repo, 'decisions', 'AIDR-0007-spec-v1-0-0-clarifications.md'), ['independent-positions', 'dissent-preserved', 'human-arbitrated']],
];

const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
let failures = 0;

// The assemble tool keeps its own standalone suite; run it here as one aggregated
// check so `node tests/run.mjs` stays the single entry point.
function runAssembleSuite() {
  console.log('assemble tool (delegates to tests/assemble.test.mjs):');
  try {
    const out = execFileSync('node', [join(here, 'assemble.test.mjs')], { encoding: 'utf8' });
    console.log(out.trimEnd().split('\n').map((l) => '  ' + l).join('\n'));
    return true;
  } catch (e) {
    console.log(((e.stdout ?? '') + (e.stderr ?? '')).trimEnd().split('\n').map((l) => '  ' + l).join('\n'));
    return false;
  }
}

console.log('invalid fixtures (must FAIL on the named rule):');
for (const [file, expect] of invalid) {
  const { code, out } = lint(join(invalidDir, file));
  const ok = code === 1 && out.includes('FAIL') && out.includes(expect);
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${file}  -> expected "${expect}"`);
  if (!ok) console.log(out.split('\n').map((l) => '        ' + l).join('\n'));
}

console.log('valid records (must PASS with the exact claim set):');
for (const [path, claims] of valid) {
  const { code, out } = lint(path);
  const m = out.match(/\[([^\]]*)\]/);
  const got = m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
  const ok = code === 0 && out.includes('PASS') && sameSet(got, claims);
  if (!ok) failures++;
  const rel = path.replace(repo + '/', '');
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${rel}  -> expected [${claims.join(', ')}], got [${got.join(', ')}]`);
}

// --strict is opt-in and must not change what conformance means. It fails a record that
// still carries template placeholders, passes every real record, and leaves default-mode
// behavior alone (the default-mode expectations above are the regression guard for that).
const strictChecks = [
  ['calendar dates alone are not placeholders', () =>
    lint(join(validDir, 'AIDR-0144-calendar-dates.md'), '--strict').code === 0],
  ['template fails under --strict', () => {
    const { code, out } = lint(join(repo, 'templates', 'AIDR-0000-template.md'), '--strict');
    return code === 1 && out.includes('FAIL') && out.includes('template placeholder');
  }],
  ['--strict names the offending placeholder strings', () => {
    const { out } = lint(join(repo, 'templates', 'AIDR-0000-template.md'), '--strict');
    return out.includes('"Your Name"') && out.includes('"model-id-as-reported"');
  }],
  ['real records pass under --strict', () => {
    const { code } = lint(join(repo, 'decisions'), '--strict');
    return code === 0;
  }],
  ['the example records pass under --strict', () => {
    const { code } = lint(join(repo, 'examples'), '--strict');
    return code === 0;
  }],
  ['--strict does not alter default-mode exit status', () => {
    const { code } = lint(join(repo, 'templates', 'AIDR-0000-template.md'));
    return code === 0;
  }],
];

console.log('strict mode (opt-in placeholder detection, must not change conformance):');
for (const [name, fn] of strictChecks) {
  let ok = false;
  try { ok = fn(); } catch { ok = false; }
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}`);
}

// What the command line does with input that is not one clean record. A gate must never
// go green because nothing was checked, and bad input must not surface as a stack trace.
const work = mkdtempSync(join(tmpdir(), 'aidr-lint-test-'));
const good = join(validDir, 'AIDR-0100-valid-full.md');
const goodText = readFileSync(good, 'utf8');
function dir(name, files = {}) {
  const d = join(work, name);
  mkdirSync(d);
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(d, file)), { recursive: true });
    writeFileSync(join(d, file), content);
  }
  return d;
}
function cli(...argv) {
  const r = spawnSync('node', [linter, ...argv], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const clean = (out) => !/^\s+at /m.test(out);
const failsWith = (r, text, code = 1) => r.code === code && r.out.includes(text) && clean(r.out);

const cliChecks = [
  ...['supersedes', 'superseded_by'].map((key) => [`empty ${key} fails`, () => {
    const record = goodText.replace('---\n', `---\n${key}: ""\n`);
    const d = dir(`blank-${key}`, { 'AIDR-0100-a.md': record });
    return failsWith(cli(d), `${key} must be another record id`);
  }]),
  ['large hostile input finishes quickly', () => {
    const filler = `${'## x\n'.repeat(20000)}## a${' '.repeat(100000)}x\n`;
    const d = dir('large', { 'AIDR-0100-a.md': `${goodText}\n${filler}` });
    return spawnSync('node', [linter, d], { timeout: 10000 }).status === 0;
  }],
  ['empty directory fails', () => failsWith(cli(dir('empty')), 'no AIDR records found')],
  ['one empty directory fails even beside a good one', () =>
    failsWith(cli(validDir, dir('empty-beside')), 'no AIDR records found')],
  ['misnamed record fails instead of being skipped', () => {
    const d = dir('misnamed', { 'AIDR-0100-valid-full.md': goodText, 'aidr-0101-lowercase.md': goodText });
    return failsWith(cli(d), 'misnamed record');
  }],
  ['records only in a subfolder fail', () =>
    failsWith(cli(dir('nested', { 'old/AIDR-0100-valid-full.md': goodText })), 'no AIDR records found')],
  ['records in a subfolder beside checked ones are reported', () => {
    const d = dir('mixed', { 'AIDR-0100-valid-full.md': goodText, 'old/AIDR-0101-x.md': goodText });
    const r = cli(d);
    return r.code === 0 && r.out.includes('not checked') && r.out.includes('old');
  }],
  ['duplicate IDs in one directory fail', () => {
    const d = dir('dup', { 'AIDR-0100-a.md': goodText, 'AIDR-0100-b.md': goodText });
    return failsWith(cli(d), 'id AIDR-0100 is also used by');
  }],
  ['the same ID in two directories passes', () => {
    const a = dir('scope-a', { 'AIDR-0100-a.md': goodText });
    const b = dir('scope-b', { 'AIDR-0100-b.md': goodText });
    return cli(a, b).code === 0;
  }],
  ['the same file named twice passes', () => cli(good, validDir).code === 0],
  ['missing path fails without a stack trace', () => failsWith(cli(join(work, 'nope.md')), 'cannot read')],
  ['mistyped flag is a usage error', () => failsWith(cli('--strcit', good), 'unknown option: --strcit', 2)],
  ['Windows line endings pass', () => cli(dir('crlf', { 'AIDR-0100-a.md': goodText.replace(/\n/g, '\r\n') })).code === 0],
  ['a byte-order mark passes', () => cli(dir('bom', { 'AIDR-0100-a.md': `\uFEFF${goodText}` })).code === 0],
  ['invalid UTF-8 fails', () =>
    failsWith(cli(dir('latin1', { 'AIDR-0100-a.md': Buffer.from(goodText.replace('Accept it.', 'Accept\xe9.'), 'latin1') })), 'not valid UTF-8')],
  ['control codes in a record never reach the terminal', () => {
    const d = dir('esc', { 'AIDR-0100-a.md': goodText.replace('status: arbitrated', 'status: \u001b[2K\u202eopen') });
    const r = cli(d);
    return r.code === 1 && !/[\u001b\u202e]/.test(r.out) && r.out.includes('\\u{1b}');
  }],
];

console.log('command line (nothing checked, bad input, hostile input):');
for (const [name, fn] of cliChecks) {
  let ok = false;
  try { ok = fn(); } catch { ok = false; }
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}`);
}
rmSync(work, { recursive: true, force: true });

if (!runAssembleSuite()) failures++;

const total = invalid.length + valid.length + strictChecks.length + cliChecks.length + 1;
console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}: ${total - failures}/${total} checks passed`);
process.exit(failures === 0 ? 0 : 1);
