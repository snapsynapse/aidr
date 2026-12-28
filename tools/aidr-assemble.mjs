#!/usr/bin/env node
// aidr-assemble: merge independent position files into one open AIDR record (SPEC.md).
// Usage: node tools/aidr-assemble.mjs --id AIDR-NNNN --title "..." --brief <brief.md>
//        --positions <dir> --out <decisions-dir> [--date YYYY-MM-DD] [--arbiter <name>] [--force]
// Exit 0 on success, 1 on malformed input, 2 on usage errors.
// No dependencies. Conformance is defined by SPEC.md; the emitted record is
// status: open (positions gathered, Arbitration scaffolded blank) and should pass
// tools/aidr-lint.mjs as written.
//
// Brief file shape (markdown):
//   ---                        optional YAML frontmatter
//   arbiter: Your Name         required here or via --arbiter (a record needs a human arbiter)
//   tags: [a, b]               optional, copied to the record frontmatter
//   ---
//   ## Context                 required, non-empty prose (SPEC.md 5.1)
//   ## Question                required, non-empty prose (SPEC.md 5.2)
//   Any other brief content is ignored.
//
// Position file shape (one participant per .md file, merged verbatim in filename order):
//   Anything before the block (author notes, frontmatter) is ignored.
//   ### Position: <label>      exactly one per file; label must equal the agent key
//   - agent / model / provider / stance / summary metadata list, then prose (SPEC.md 5.3)
//   ### Objection: <label> to <ref>   zero or more after the position; <label> must be this
//   file's own agent, since nobody files dissent in another participant's name. Routed into
//   the record's Objections section in the same filename order (SPEC.md 5.4)
//
// The finished record is linted before it is written, so nothing malformed reaches disk.
// --force replaces an open record with the same filename, never a decided one.
//
// The record date comes from --date when given, otherwise from the newest mtime among
// the input files, as a local calendar day (no ambient clock read).

import { lstatSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  hasContent, isIsoDate, lintText, parseFrontmatter, parseMeta, parseSections, POSITION_KEYS,
  printable, readText, scan, STANCES,
} from './lib/aidr-core.mjs';

const USAGE =
  'usage: node tools/aidr-assemble.mjs --id AIDR-NNNN --title "..." --brief <brief.md> ' +
  '--positions <dir> --out <decisions-dir> [--date YYYY-MM-DD] [--arbiter <name>] [--force]';

// True when a plain (unquoted) YAML scalar would not round-trip `value` as a
// string under a real YAML parser -- e.g. a title of "null", "true", "2026",
// or one starting with a YAML indicator character. Every shipped record's
// title is unquoted (checked: all 5 as of 2026-07-05), so this only adds
// quoting where the plain form would actually be ambiguous, rather than
// changing the established style for the common case.
function needsYamlQuoting(value) {
  if (value === '') return true;
  if (/^[\s]|[\s]$/.test(value)) return true;
  if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(value)) return true;
  if (/: |:$| #/.test(value)) return true;
  if (/^(null|Null|NULL|~|true|True|TRUE|false|False|FALSE)$/.test(value)) return true;
  if (/^[+-]?(\.inf|\.Inf|\.INF|\.nan|\.NaN|\.NAN)$/.test(value)) return true;
  if (/^[+-]?\d+$/.test(value)) return true;
  if (/^[+-]?(\d+\.\d*|\.\d+)([eE][+-]?\d+)?$/.test(value)) return true;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return true;
  return false;
}

// Quotes a free-text value for safe use as a YAML double-quoted scalar, so a
// title or arbiter name that would otherwise be YAML-type-ambiguous (see
// needsYamlQuoting) round-trips as a string under a real YAML parser rather
// than this repo's own line-based parseFrontmatter. Not for `tags`, which
// must stay an unquoted flow sequence (`[a, b]`) to keep its list semantics.
function quoteYamlScalar(value) {
  if (!needsYamlQuoting(value)) return value;
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function usage(msg) {
  console.error(`aidr-assemble: ${printable(msg)}`);
  console.error(USAGE);
  process.exit(2);
}

function fail(msg) {
  console.error(`aidr-assemble: ${printable(msg)}`);
  process.exit(1);
}

function parseArgs(argv) {
  const valueFlags = new Set(['id', 'title', 'brief', 'positions', 'out', 'date', 'arbiter']);
  const args = { force: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--force') { args.force = true; continue; }
    const name = argv[i].startsWith('--') ? argv[i].slice(2) : '';
    if (!valueFlags.has(name)) usage(`unknown argument: ${argv[i]}`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) usage(`missing value for --${name}`);
    args[name] = value;
    i++;
  }
  for (const name of ['id', 'title', 'brief', 'positions', 'out']) {
    if (!args[name]) usage(`missing required argument: --${name}`);
  }
  return args;
}

function read(path, what) {
  try { return readText(path); } catch (e) { return fail(`${what}: ${path}: ${e.message}`); }
}

const raw = (lines) => lines.map((l) => l.text).join('\n').trim();

function readBrief(path) {
  const { fields, repeated, body } = parseFrontmatter(read(path, 'brief'));
  if (repeated.length) fail(`brief frontmatter field repeated: ${repeated[0]} (${path})`);
  const doc = scan(body);
  if (doc.unclosed) fail(`${path}: a code block or HTML comment is never closed`);
  const brief = { fm: fields ?? {} };
  for (const heading of ['Context', 'Question']) {
    const found = parseSections(doc).filter((s) => s.title === heading);
    if (found.length === 0) fail(`brief missing required section: ${heading} (${path})`);
    if (found.length > 1) fail(`brief section appears more than once: ${heading} (${path})`);
    if (!hasContent(found[0].lines)) fail(`brief section is empty: ${heading} (${path})`);
    brief[heading.toLowerCase()] = raw(found[0].lines);
  }
  return brief;
}

function readPositionFile(path) {
  const doc = scan(parseFrontmatter(read(path, 'position file')).body);
  // Left open, it would swallow or hide every participant assembled after this one.
  if (doc.unclosed) fail(`${path}: a code block or HTML comment is never closed`);
  const headings = doc.headings.filter((h) => h.level === 3 && /^(Position|Objection): /.test(h.title));
  const isPosition = (h) => h.title.startsWith('Position: ');
  const posCount = headings.filter(isPosition).length;
  if (posCount !== 1) fail(`${path}: expected exactly one "### Position:" block, found ${posCount}`);
  if (!isPosition(headings[0])) fail(`${path}: "### Objection:" appears before the "### Position:" block`);
  if (doc.headings.some((h) => h.level <= 2 && h.line > headings[0].line)) {
    fail(`${path}: level-1 or level-2 heading inside a block would break record sectioning`);
  }
  const blocks = headings.map((h, i) => ({
    name: h.title.replace(/^\w+: /, '').trim(),
    lines: doc.lines.slice(h.line, headings[i + 1]?.line ?? doc.lines.length),
  }));
  const [position, ...objections] = blocks;
  const { meta } = parseMeta(position.lines, POSITION_KEYS);
  for (const key of POSITION_KEYS) {
    if (!meta[key]) fail(`${path}: Position ${position.name}: missing metadata: ${key}`);
  }
  if (!STANCES.has(meta.stance)) fail(`${path}: Position ${position.name}: invalid stance: ${meta.stance}`);
  if (meta.agent !== position.name) {
    fail(`${path}: Position heading "${position.name}" does not match agent metadata "${meta.agent}"`);
  }
  for (const o of objections) {
    if (!o.name.startsWith(`${meta.agent} to `)) {
      fail(`${path}: this file may only file objections as "${meta.agent}" ("### Objection: ${meta.agent} to <reference>"), got "${o.name}"`);
    }
  }
  return { position: raw(position.lines), objections: objections.map((o) => raw(o.lines)), meta };
}

const args = parseArgs(process.argv.slice(2));
if (!/^AIDR-\d{4,}$/.test(args.id)) fail(`--id must match AIDR-NNNN: ${args.id}`);
if (args.date && !isIsoDate(args.date)) fail(`--date must be ISO 8601: ${args.date}`);
const oneLine = (value) => !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(value);
if (!oneLine(args.title)) fail('--title must be a single line without control characters');
const slug = args.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
if (!slug) fail(`--title produces an empty slug: ${args.title}`);

const brief = readBrief(args.brief);
const arbiter = args.arbiter ?? brief.fm.arbiter;
if (!arbiter) fail('no arbiter: set "arbiter:" in the brief frontmatter or pass --arbiter (SPEC.md section 4)');
if (!oneLine(arbiter)) fail('--arbiter must be a single line without control characters');

let entries;
try { entries = readdirSync(args.positions); } catch { fail(`cannot read positions directory: ${args.positions}`); }
const isFile = (path) => { try { return statSync(path).isFile(); } catch { return fail(`cannot read position file: ${path}`); } };
const files = entries.filter((f) => f.endsWith('.md') && isFile(join(args.positions, f))).sort();
if (files.length === 0) fail(`no .md position files in ${args.positions}`);

const positions = [];
const objections = [];
const agents = new Set();
const providers = new Set();
for (const file of files) {
  const parsed = readPositionFile(join(args.positions, file));
  if (agents.has(parsed.meta.agent)) fail(`${file}: duplicate agent label: ${parsed.meta.agent}`);
  agents.add(parsed.meta.agent);
  providers.add(parsed.meta.provider.toLowerCase());
  positions.push(parsed.position);
  objections.push(...parsed.objections);
}

const inputs = [args.brief, ...files.map((f) => join(args.positions, f))];
const newest = new Date(Math.max(...inputs.map((p) => statSync(p).mtimeMs)));
// The local calendar day: toISOString() would give the UTC day, a day off for part of
// every day anywhere but UTC.
const localDay = [newest.getFullYear(), newest.getMonth() + 1, newest.getDate()]
  .map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
const date = args.date ?? localDay;

let outIsDir = false;
try { outIsDir = statSync(args.out).isDirectory(); } catch { /* handled below */ }
if (!outIsDir) fail(`--out is not an existing directory: ${args.out}`);
const outName = `${args.id}-${slug}.md`;
const outPath = join(args.out, outName);
// IDs are allocated once per directory (SPEC.md section 3).
const taken = readdirSync(args.out).find((f) => f !== outName && f.startsWith(args.id) && /^[-.]/.test(f.slice(args.id.length)));
if (taken) fail(`${args.id} is already used by ${taken}; choose the next unused number`);
let existing;
try { existing = lstatSync(outPath, { throwIfNoEntry: false }); } catch (e) { fail(`cannot write ${outPath} (${e.code})`); }
if (existing && !existing.isFile()) fail(`refusing to write: ${outPath} is not a regular file`);
if (existing && !args.force) fail(`refusing to overwrite existing ${outPath} (pass --force to replace)`);
if (existing && parseFrontmatter(read(outPath, 'existing record')).fields?.status !== 'open') {
  fail(`refusing to replace ${outPath}: only an open record can be replaced; supersede a decided one with a new record`);
}

const frontmatter = [
  '---',
  `id: ${args.id}`,
  `title: ${quoteYamlScalar(args.title)}`,
  'status: open',
  `date: ${date}`,
  `arbiter: ${quoteYamlScalar(arbiter)}`,
  `tags: ${brief.fm.tags ?? '[]'}`,
  '---',
].join('\n');

const parts = [
  `# ${args.id}: ${args.title}`,
  '## Context',
  brief.context,
  '## Question',
  brief.question,
  '## Positions',
  positions.join('\n\n'),
  '## Objections',
];
if (objections.length) parts.push(objections.join('\n\n'));
parts.push('## Arbitration', '- decided_by:\n- date:\n- decision:');

const record = `${frontmatter}\n${parts.join('\n\n')}\n`;
const check = lintText(record, outName);
if (check.errors.length) fail(`the assembled record would not conform, nothing written: ${check.errors.join('; ')}`);
if (check.positions !== positions.length || check.objections !== objections.length) {
  fail(`the assembled record would show ${check.positions} of ${positions.length} positions and ${check.objections} of ${objections.length} objections, nothing written`);
}
// 'wx' also refuses a file or link that appeared since the check above.
try { writeFileSync(outPath, record, { flag: existing ? 'w' : 'wx' }); } catch (e) { fail(`cannot write ${outPath} (${e.code})`); }
console.log(`wrote ${outPath} (${positions.length} positions, ${providers.size} providers, ${objections.length} objections)`);
