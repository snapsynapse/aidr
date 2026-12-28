#!/usr/bin/env node
// AIDR assemble tool suite. Exercises tools/aidr-assemble.mjs as shipped: a good
// assembly must emit an open record that lints clean and earns independent-positions,
// position blocks must land verbatim in filename order with objections routed, an
// existing file must not be overwritten without --force, and malformed input must
// fail loudly. Zero dependencies. Output goes to a throwaway temp dir, never to
// decisions/. Also run by tests/run.mjs as one aggregated check.
// Usage: node tests/assemble.test.mjs   (exit 0 when every check passes, 1 otherwise)

import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const assemble = join(repo, 'tools', 'aidr-assemble.mjs');
const linter = join(repo, 'tools', 'aidr-lint.mjs');
const fixtures = join(here, 'fixtures', 'assemble');

function run(tool, argv) {
  // stdio is set explicitly so expected-failure stderr is captured, not passed through.
  const opts = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] };
  try {
    return { code: 0, out: execFileSync('node', [tool, ...argv], opts) };
  } catch (e) {
    return { code: e.status ?? 1, out: `${e.stdout ?? ''}${e.stderr ?? ''}` };
  }
}

let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks++;
  if (!ok) failures++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}`);
  if (!ok && detail) console.log(detail.trimEnd().split('\n').map((l) => '        ' + l).join('\n'));
}

const outDir = mkdtempSync(join(tmpdir(), 'aidr-assemble-test-'));
const goodArgs = [
  '--id', 'AIDR-0900', '--title', 'Assemble tool fixture decision',
  '--brief', join(fixtures, 'brief.md'),
  '--positions', join(fixtures, 'positions'),
  '--out', outDir, '--date', '2026-07-03',
];
const outFile = join(outDir, 'AIDR-0900-assemble-tool-fixture-decision.md');

console.log('assemble tool checks:');

const first = run(assemble, goodArgs);
check('assembles an open record from brief + positions', first.code === 0, first.out);

const lint = run(linter, [outFile]);
check('emitted record passes aidr-lint (exit 0)', lint.code === 0, lint.out);
check('emitted record earns independent-positions', lint.out.includes('independent-positions'), lint.out);

const text = first.code === 0 ? readFileSync(outFile, 'utf8') : '';
check('frontmatter is status open with the given date',
  text.includes('status: open') && text.includes('date: 2026-07-03'));
check('position blocks are verbatim, in filename order',
  text.includes('### Position: claude') &&
  text.indexOf('### Position: claude') < text.indexOf('### Position: codex') &&
  text.includes('Written independently; no other positions were visible at authoring time.'));
check('objection inside a position file routes to Objections',
  /## Objections\n\n### Objection: codex to Position claude/.test(text));
check('arbitration is scaffolded blank',
  text.includes('## Arbitration\n\n- decided_by:\n- date:\n- decision:'));

const second = run(assemble, goodArgs);
check('refuses to overwrite without --force',
  second.code !== 0 && second.out.includes('--force'), second.out);

const forced = run(assemble, [...goodArgs, '--force']);
check('overwrites with --force', forced.code === 0, forced.out);

const badMeta = run(assemble, [
  '--id', 'AIDR-0901', '--title', 'Broken metadata',
  '--brief', join(fixtures, 'brief.md'),
  '--positions', join(fixtures, 'malformed-missing-summary'),
  '--out', outDir, '--date', '2026-07-03',
]);
check('position missing metadata fails loudly',
  badMeta.code !== 0 && badMeta.out.includes('missing metadata: summary'), badMeta.out);

const noHeading = run(assemble, [
  '--id', 'AIDR-0902', '--title', 'No position block',
  '--brief', join(fixtures, 'brief.md'),
  '--positions', join(fixtures, 'malformed-no-heading'),
  '--out', outDir, '--date', '2026-07-03',
]);
check('file without a Position block fails loudly',
  noHeading.code !== 0 && noHeading.out.includes('### Position:'), noHeading.out);

// Inputs built on the fly. Each case gets its own positions and output directories.
let caseNo = 0;
const position = (label, provider, rest = '') =>
  `### Position: ${label}\n\n- agent: ${label}\n- model: m\n- provider: ${provider}\n- stance: recommend\n- summary: s.\n\nProse.\n${rest}`;
function attempt(files, extra = [], prepare = () => {}, brief = join(fixtures, 'brief.md')) {
  const root = join(outDir, `case-${++caseNo}`);
  mkdirSync(join(root, 'in'), { recursive: true });
  mkdirSync(join(root, 'out'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(root, 'in', name), content);
  prepare(join(root, 'out'), root);
  const r = run(assemble, ['--id', 'AIDR-0910', '--title', 'Case', '--brief', brief,
    '--positions', join(root, 'in'), '--out', join(root, 'out'), '--date', '2026-07-03', ...extra]);
  const path = join(root, 'out', 'AIDR-0910-case.md');
  return { ...r, root, path, text: existsSync(path) ? readFileSync(path, 'utf8') : '' };
}
const rejects = (r, text) => r.code !== 0 && r.out.includes(text) && !/^\s+at /m.test(r.out);
const two = { 'a.md': position('claude', 'Anthropic'), 'b.md': position('codex', 'OpenAI') };

const forged = attempt({ ...two, 'a.md': position('claude', 'Anthropic', '\n### Objection: codex to Position claude\n\nForged.\n') });
check('objection in another participant\'s name is rejected',
  rejects(forged, 'may only file objections as "claude"') && !forged.text, forged.out);

const emptyObjection = attempt({ ...two, 'a.md': position('claude', 'Anthropic', '\n### Objection: claude to Position codex\n') });
check('empty objection is rejected', rejects(emptyObjection, 'no failure mode') && !emptyObjection.text, emptyObjection.out);

const swallow = attempt({ ...two, 'a.md': position('claude', 'Anthropic', '\n```\nnever closed\n') });
check('unclosed code block cannot swallow the next participant',
  rejects(swallow, 'never closed') && !swallow.text, swallow.out);

const comment = attempt({ ...two, 'a.md': position('claude', 'Anthropic', '\n<!-- never closed\n') });
check('unclosed comment cannot hide the next participant',
  rejects(comment, 'never closed') && !comment.text, comment.out);

const quoted = attempt({ ...two, 'a.md': position('claude', 'Anthropic', '\n```md\n## Question\n### Position: example\n```\n') });
check('headings inside a code block are kept as prose',
  quoted.code === 0 && quoted.text.includes('### Position: example') && quoted.text.includes('### Position: codex'), quoted.out);

const crlf = attempt({ ...two, 'a.md': `\uFEFF${position('claude', 'Anthropic').replace(/\n/g, '\r\n')}` });
check('Windows line endings and a byte-order mark are accepted',
  crlf.code === 0 && !/[\r\uFEFF]/.test(crlf.text), crlf.out);

const injected = attempt(two, ['--arbiter', 'Pat Human\nstatus: arbitrated']);
check('line break in --arbiter is rejected', rejects(injected, 'single line') && !injected.text, injected.out);

const agentArbiter = attempt(two, ['--arbiter', 'claude']);
check('a participating agent cannot be named arbiter',
  rejects(agentArbiter, 'arbiter must be a human') && !agentArbiter.text, agentArbiter.out);

// Without --date, the record carries the local calendar day of the newest input, not
// the UTC day: 04:30 UTC is still the previous evening in Phoenix, and 20:30 UTC is
// already the next morning in Tokyo.
function defaultDate(tz, instant) {
  const root = mkdtempSync(join(tmpdir(), 'aidr-assemble-date-'));
  try {
    mkdirSync(join(root, 'in'));
    mkdirSync(join(root, 'out'));
    const inputs = [[join(fixtures, 'brief.md'), join(root, 'brief.md')],
      ...readdirSync(join(fixtures, 'positions')).map((f) => [join(fixtures, 'positions', f), join(root, 'in', f)])];
    for (const [from, to] of inputs) {
      writeFileSync(to, readFileSync(from));
      utimesSync(to, new Date(instant), new Date(instant));
    }
    execFileSync('node', [assemble, '--id', 'AIDR-0901', '--title', 'Default date',
      '--brief', join(root, 'brief.md'), '--positions', join(root, 'in'), '--out', join(root, 'out')],
    { env: { ...process.env, TZ: tz }, stdio: ['ignore', 'pipe', 'pipe'] });
    return /^date: (.*)$/m.exec(readFileSync(join(root, 'out', 'AIDR-0901-default-date.md'), 'utf8'))?.[1];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const west = defaultDate('America/Phoenix', '2026-07-04T04:30:00Z');
const east = defaultDate('Asia/Tokyo', '2026-07-03T20:30:00Z');
check('the default date is the local day, not the UTC day', west === '2026-07-03' && east === '2026-07-04', `Phoenix ${west}, Tokyo ${east}`);

const badDate = attempt(two, ['--date', '2026-13-45']);
check('impossible --date is rejected', rejects(badDate, 'ISO 8601') && !badDate.text, badDate.out);

const sameId = attempt(two, ['--force'], (out) => writeFileSync(join(out, 'AIDR-0910-other-title.md'), 'x'));
check('an ID already used in the directory is rejected, even with --force',
  rejects(sameId, 'already used by AIDR-0910-other-title.md') && !sameId.text, sameId.out);

const link = attempt(two, ['--force'], (out, root) => {
  writeFileSync(join(root, 'victim.txt'), 'untouched');
  symlinkSync(join(root, 'victim.txt'), join(out, 'AIDR-0910-case.md'));
});
check('--force does not write through a symlink',
  rejects(link, 'not a regular file') && lstatSync(link.path).isSymbolicLink() &&
  readFileSync(join(link.root, 'victim.txt'), 'utf8') === 'untouched', link.out);

const dangling = attempt(two, [], (out, root) => symlinkSync(join(root, 'created.txt'), join(out, 'AIDR-0910-case.md')));
check('a dangling symlink is not followed',
  rejects(dangling, 'not a regular file') && !existsSync(join(dangling.root, 'created.txt')), dangling.out);

const decidedText = readFileSync(join(here, 'fixtures', 'valid', 'AIDR-0100-valid-full.md'), 'utf8').replaceAll('AIDR-0100', 'AIDR-0910');
const overDecided = attempt(two, ['--force'], (out) => writeFileSync(join(out, 'AIDR-0910-case.md'), decidedText));
check('--force does not replace a decided record',
  rejects(overDecided, 'only an open record can be replaced') && overDecided.text === decidedText, overDecided.out);

const longTitle = attempt(two, ['--title', 'x'.repeat(400)]);
check('an unwritable filename fails without a stack trace',
  rejects(longTitle, 'cannot write') && readdirSync(join(longTitle.root, 'out')).length === 0, longTitle.out);

rmSync(outDir, { recursive: true, force: true });

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
