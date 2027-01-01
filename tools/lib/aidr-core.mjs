// Shared AIDR parsing and linting primitives.
// No dependencies. Conformance is defined by SPEC.md, not by this helper.
//
// Guiding rule: read a record the way a person reading it would. Anything the two could
// read differently (repeated fields, hidden text, headings in the wrong place) is an
// error, because silently picking one reading is how dissent disappears.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

export const STANCES = new Set(['recommend', 'oppose', 'alternative', 'abstain']);
export const STATUSES = new Set(['open', 'arbitrated', 'superseded']);
export const POSITION_KEYS = ['agent', 'model', 'provider', 'stance', 'summary'];
export const ARBITRATION_KEYS = ['decided_by', 'date', 'decision'];
// SPEC.md section 5, in order.
export const SECTIONS = ['Context', 'Question', 'Positions', 'Objections', 'Arbitration', 'Evidence'];
const RECORD_FILE = /^AIDR-\d{4,}.*\.md$/;

// Makes untrusted text safe to print: control codes and bidirectional overrides could
// otherwise rewrite or disguise what the terminal shows.
export function printable(value) {
  return String(value).replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u2028-\u202e\u2066-\u2069]/g,
    (c) => `\\u{${c.codePointAt(0).toString(16)}}`);
}

export function isIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// Decodes a file, dropping a byte-order mark and normalizing line endings. Throws an
// Error with a one-line message when the file cannot be read or is not UTF-8.
export function readText(path) {
  let bytes;
  try { bytes = readFileSync(path); } catch (e) { throw new Error(`cannot read file (${e.code ?? e.message})`); }
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { throw new Error('file is not valid UTF-8'); }
  return text.replace(/\r\n?/g, '\n');
}

// Returns { fields, repeated, body, bodyLine }; fields is null when there is no frontmatter.
export function parseFrontmatter(text) {
  const m = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!m) return { fields: null, repeated: [], body: text, bodyLine: 1 };
  const fields = Object.create(null);
  const seen = new Set();
  const repeated = new Set();
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(["']?)([A-Za-z_][\w-]*)\1[ \t]*:[ \t]*(.*)$/);
    if (!kv) continue;
    const key = kv[2].toLowerCase();
    if (seen.has(key)) repeated.add(key);
    seen.add(key);
    fields[kv[2]] ??= kv[3].trim().replace(/^["']|["']$/g, '').trim();
  }
  return { fields, repeated: [...repeated], body: text.slice(m[0].length), bodyLine: m[0].split('\n').length };
}

// Raw HTML that a renderer hides or shows verbatim until its closing marker, blank lines
// included (CommonMark HTML block kinds 1 to 5). Markdown inside it is not structure.
const HTML_BLOCKS = [
  [/^ {0,3}<(?:pre|script|style|textarea)(?:[\s>]|$)/i, /<\/(?:pre|script|style|textarea)>/i],
  [/^ {0,3}<!--/, /-->/],
  [/^ {0,3}<\?/, /\?>/],
  [/^ {0,3}<!\[CDATA\[/, /\]\]>/],
  [/^ {0,3}<![A-Za-z]/, />/],
];

const plainTitle = (title) => title.replace(/[*_`]/g, '').replace(/:\s*$/, '').trim();
const isSectionLike = (title) => SECTIONS.some((s) => s.toLowerCase() === plainTitle(title).toLowerCase());
const isEntryLike = (title) => /^(position|objection)\s*:/i.test(plainTitle(title));

const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const LIST_MARKERS = /^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)+(?=\S)/;
// Drops an optional closing run of #s. Written as a loop: the regex form is quadratic.
function headingTitle(raw) {
  const title = (raw ?? '').trim();
  let end = title.length;
  while (title[end - 1] === '#') end--;
  return end === 0 || /[ \t]/.test(title[end - 1]) ? title.slice(0, end).trim() : title;
}
const isStructural = (title) => isSectionLike(title) || isEntryLike(title);

// Returns the code or HTML block a line opens, as { kind, indent, ends(line) }, or null.
function blockOpenedBy(text) {
  const fence = text.match(/^( {0,3})(`{3,})[^`]*$/) ?? text.match(/^( {0,3})(~{3,})/);
  if (fence) {
    const close = new RegExp(`^ {0,3}${fence[2][0]}{${fence[2].length},}[ \\t]*$`);
    return { kind: 'code', indent: fence[1].length, ends: (line) => close.test(line) };
  }
  const html = HTML_BLOCKS.find(([start]) => start.test(text));
  return html ? { kind: 'html', indent: text.search(/\S/), ends: (line) => html[1].test(line) } : null;
}

// Splits markdown into lines tagged text, code or html, and lists the headings a reader
// would see. This is not a full markdown parser: where lists or raw HTML make it unclear
// whether a heading is structure, the line goes into `ambiguous` with the reason, and
// callers refuse the file. `unclosed` is set when a block runs to the end of the input.
export function scan(markdown) {
  const lines = [];
  const headings = [];
  const ambiguous = [];
  let block = null;
  let inList = false;
  let afterTag = false; // raw HTML such as <div> continues to the next blank line
  markdown.split('\n').forEach((text, i) => {
    if (block) {
      lines.push({ text, kind: block.kind });
      // Inside a list item, a less indented line ends the item and the block with it for a
      // reader, while a line-based reading carries on.
      if (block.inList && text.trim() && text.search(/\S/) < block.indent) {
        ambiguous.push({ line: i, why: 'less indented than the code block or comment it follows, which sits in a list; indent it to match or start the block at the left margin' });
      }
      if (block.ends(text)) block = null;
      return;
    }
    const atx = text.match(ATX);
    const blank = text.trim() === '';
    const item = text.match(LIST_MARKERS);
    if (item) inList = true;
    else if (/^\S/.test(text) && (atx || lines[i - 1]?.text.trim() === '')) inList = false;
    if (blank) afterTag = false;

    const opened = blockOpenedBy(text);
    if (opened) {
      // An HTML block may close on the line that opens it; a code block cannot.
      const closed = opened.kind === 'html' && opened.ends(text);
      if (!closed) block = { ...opened, inList };
      if (afterTag && !closed) ambiguous.push({ line: i, why: 'code block or comment directly after an HTML tag; leave a blank line between them' });
      lines.push({ text, kind: opened.kind });
      return;
    }
    if (item) {
      const rest = text.slice(item[0].length);
      const inner = blockOpenedBy(rest);
      if (inner && !(inner.kind === 'html' && inner.ends(rest))) {
        ambiguous.push({ line: i, why: 'code block or comment starts on a list marker; start it on its own line' });
      }
    }
    if (inList && !atx) {
      const nested = text.slice(item?.[0].length ?? 0).trim().match(ATX);
      if (nested && isStructural(headingTitle(nested[2]))) ambiguous.push({ line: i, why: 'heading inside a list; move it to the left margin' });
    }
    if (atx) {
      const title = headingTitle(atx[2]);
      headings.push({ line: i, level: atx[1].length, title });
      if (afterTag && isStructural(title)) ambiguous.push({ line: i, why: 'heading directly after an HTML tag; leave a blank line between them' });
    } else if (/^ {0,3}(=+|-+)[ \t]*$/.test(text) && lines[i - 1]?.kind === 'text') {
      // Underlined heading. Only one that looks like structure matters here; lintText
      // reports it.
      const title = lines[i - 1].text.trim();
      if (isStructural(title)) headings.push({ line: i - 1, level: text.includes('=') ? 1 : 2, title, underlined: true });
    }
    if (/^ {0,3}<\/?[A-Za-z]/.test(text)) afterTag = true;
    lines.push({ text, kind: 'text' });
  });
  return { lines, headings, ambiguous, unclosed: Boolean(block) };
}

const stripComments = (text) => text.replace(/<!--.*?(?:-->|$)/g, '');

// True when a reader would see something other than headings in these lines.
export function hasContent(lines) {
  return lines.some(({ text, kind }) => kind !== 'html' && !(kind === 'text' && /^ {0,3}#{1,6}(\s|$)/.test(text)) && stripComments(text).trim() !== '');
}

// Reads `- key: value` lines for the given keys. The first value wins and every repeat
// is reported, in any bullet style.
export function parseMeta(lines, keys) {
  const meta = Object.create(null);
  const seen = new Set();
  const repeated = new Set();
  for (const { text, kind } of lines) {
    if (kind !== 'text') continue;
    const bullet = text.match(/^ {0,3}([-*+])[ \t]+([A-Za-z_]+)[ \t]*:[ \t]*(.*)$/);
    const key = bullet?.[2].toLowerCase();
    if (!keys.includes(key)) continue;
    if (seen.has(key)) repeated.add(key);
    seen.add(key);
    if (text.startsWith(`- ${key}:`)) meta[key] ??= stripComments(bullet[3]).trim();
  }
  return { meta, repeated: [...repeated] };
}

// True when the lines carry prose beyond the metadata list itself.
function hasProse(lines, keys) {
  let inBullet = false;
  return hasContent(lines.filter(({ text, kind }) => {
    const bullet = kind === 'text' && text.match(/^ {0,3}[-*+][ \t]+([A-Za-z_]+)[ \t]*:/);
    if (bullet && keys.includes(bullet[1].toLowerCase())) { inBullet = true; return false; }
    if (inBullet && kind === 'text' && /^[ \t]+\S/.test(text)) return false;
    inBullet = false;
    return true;
  }));
}

// Level-2 sections by exact name, each with its lines and its "### <label>: <name>" entries.
export function parseSections({ lines, headings }) {
  const sections = [];
  let section = null;
  let entry = null;
  const close = (item, line) => { if (item) item.lines = lines.slice(item.line + 1, line); };
  for (const h of headings) {
    if (h.level > 3) continue;
    close(entry, h.line);
    entry = null;
    if (h.level === 3) {
      entry = { title: h.title, line: h.line };
      section?.entries.push(entry);
      continue;
    }
    close(section, h.line);
    // Any level-1 or level-2 heading ends a section; only a plain "## " one starts another.
    section = h.level === 2 && !h.underlined ? { title: h.title, line: h.line, entries: [] } : null;
    if (section) sections.push(section);
  }
  close(entry, lines.length);
  close(section, lines.length);
  return sections;
}

const entriesNamed = (section, label) => (section?.entries ?? [])
  .filter((e) => e.title.startsWith(`${label}: `))
  .map((e) => ({ ...e, name: e.title.slice(label.length + 2).trim() }));

// SPEC.md 5.5 allows the arbiter's name or handle, so "Sam" may stand for "Sam Rogers".
// Anything not contained in the other form is treated as someone else.
function sameHuman(a, b) {
  const words = (s) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  const [x, y] = [words(a), words(b)].sort((p, q) => p.size - q.size);
  return x.size > 0 && [...x].every((w) => y.has(w));
}

export function lintFile(path) {
  let text;
  try { text = readText(path); } catch (e) { return { errors: [e.message], claims: [], text: '' }; }
  return { ...lintText(text, basename(path)), text };
}

// Lints one record. `filename` is checked against the id; text must come from readText or
// already be normalized.
export function lintText(text, filename) {
  const errors = [];
  const { fields: fm, repeated, body, bodyLine } = parseFrontmatter(text);
  if (!fm) return { errors: ['missing YAML frontmatter'], claims: [] };

  for (const key of repeated) errors.push(`frontmatter field repeated: ${key}`);
  for (const key of ['id', 'title', 'status', 'date', 'arbiter']) {
    if (!fm[key]) errors.push(`frontmatter missing required field: ${key}`);
  }
  if (fm.status && !STATUSES.has(fm.status)) errors.push(`invalid status: ${fm.status}`);
  if (fm.id && !/^AIDR-\d{4,}$/.test(fm.id)) errors.push(`id must match AIDR-NNNN: ${fm.id}`);
  if (fm.id && !(filename.startsWith(fm.id) && /^[-.]/.test(filename.slice(fm.id.length)))) errors.push(`filename must start with id ${fm.id}`);
  for (const key of ['date', 'decided']) {
    if (fm[key] && !isIsoDate(fm[key])) errors.push(`${key} must be ISO 8601: ${fm[key]}`);
  }
  const decided = fm.status === 'arbitrated' || fm.status === 'superseded';
  if (decided && !fm.decided) errors.push(`status ${fm.status} requires frontmatter field: decided`);
  if (fm.status === 'superseded' && !fm.superseded_by) errors.push('status superseded requires frontmatter field: superseded_by');
  for (const key of ['supersedes', 'superseded_by']) {
    if (Object.hasOwn(fm, key) && (!/^AIDR-\d{4,}$/.test(fm[key]) || fm[key] === fm.id)) {
      errors.push(`${key} must be another record id: ${fm[key]}`);
    }
  }

  const doc = scan(body);
  const sections = parseSections(doc);
  const at = (line) => `line ${bodyLine + line}`;
  const find = (name) => sections.find((s) => s.title === name);

  for (const { line, why } of doc.ambiguous) errors.push(`${at(line)}: ${why}`);
  const startsAt = new Map(sections.map((s) => [s.line, s.title]));
  let section; // title of the section the current heading sits in
  for (const h of doc.headings) {
    if (h.level <= 2) section = startsAt.get(h.line);
    if (h.level <= 2 && isSectionLike(h.title)) {
      const name = SECTIONS.find((s) => s.toLowerCase() === plainTitle(h.title).toLowerCase());
      if (h.level !== 2 || h.underlined || h.title !== name) errors.push(`${at(h.line)}: section heading must be written exactly as "## ${name}"`);
    } else if (isEntryLike(h.title)) {
      const label = /^position/i.test(plainTitle(h.title)) ? 'Position' : 'Objection';
      const inArbitration = label === 'Objection' && section === 'Arbitration'; // the arbiter answering it
      if (section !== `${label}s` && !inArbitration) errors.push(`${at(h.line)}: ${label} heading outside the ${label}s section`);
      else if (!inArbitration && (h.level !== 3 || !h.title.startsWith(`${label}: `))) {
        errors.push(`${at(h.line)}: heading must be written as "### ${label}: <name>"`);
      }
    } else if (section === 'Positions' && h.level === 3) {
      errors.push(`${at(h.line)}: every "###" heading in Positions must be "### Position: <label>", got "${h.title}"`);
    }
  }
  const order = sections.map((s) => SECTIONS.indexOf(s.title)).filter((i) => i !== -1);
  for (const name of new Set(order.filter((x, i) => order.indexOf(x) !== i).map((i) => SECTIONS[i]))) {
    errors.push(`section appears more than once: ${name}`);
  }
  if (order.some((x, i) => i > 0 && x < order[i - 1])) errors.push(`sections out of order; expected ${SECTIONS.join(', ')}`);

  for (const name of ['Context', 'Question']) {
    if (!find(name)) errors.push(`missing required section: ${name}`);
    else if (!hasContent(find(name).lines)) errors.push(`section is empty: ${name}`);
  }

  const positions = entriesNamed(find('Positions'), 'Position');
  if (!find('Positions')) errors.push('missing required section: Positions');
  else if (positions.length === 0) errors.push('Positions must contain at least one "### Position:" subsection');
  const providers = new Set();
  const stances = new Set();
  const labels = new Set();
  const machines = new Set(); // agent labels and models of non-human participants
  for (const p of positions) {
    const { meta, repeated: again } = parseMeta(p.lines, POSITION_KEYS);
    for (const key of POSITION_KEYS) if (!meta[key]) errors.push(`Position ${p.name}: missing metadata: ${key}`);
    for (const key of again) errors.push(`Position ${p.name}: metadata repeated: ${key}`);
    if (meta.stance && !STANCES.has(meta.stance)) errors.push(`Position ${p.name}: invalid stance: ${meta.stance}`);
    if (meta.agent && meta.agent !== p.name) errors.push(`Position ${p.name}: heading does not match agent: ${meta.agent}`);
    if (meta.agent && labels.has(meta.agent.toLowerCase())) errors.push(`agent label used more than once: ${meta.agent}`);
    if (meta.agent) labels.add(meta.agent.toLowerCase());
    if (meta.provider) providers.add(meta.provider.toLowerCase());
    if (meta.stance) stances.add(meta.stance);
    if (![meta.provider, meta.model].some((v) => v?.toLowerCase() === 'human')) {
      for (const v of [meta.agent, meta.model]) if (v) machines.add(v.toLowerCase());
    }
  }

  const objections = entriesNamed(find('Objections'), 'Objection');
  for (const o of objections) {
    if (!hasContent(o.lines)) errors.push(`Objection ${o.name}: no failure mode, contradiction or risk recorded`);
  }

  const arbitration = find('Arbitration');
  const { meta: arb, repeated: arbRepeated } = parseMeta(arbitration?.lines ?? [], ARBITRATION_KEYS);
  const prose = hasProse(arbitration?.lines ?? [], ARBITRATION_KEYS);
  for (const key of arbRepeated) errors.push(`Arbitration: metadata repeated: ${key}`);
  if (arb.date && !isIsoDate(arb.date)) errors.push(`Arbitration: date must be ISO 8601: ${arb.date}`);
  if (decided && !arbitration) errors.push(`status ${fm.status} requires an Arbitration section`);
  else if (decided) {
    for (const key of ARBITRATION_KEYS) if (!arb[key]) errors.push(`Arbitration: missing metadata: ${key}`);
    if (objections.length && !prose) errors.push('Arbitration: no prose addressing the recorded objections');
  }
  if (fm.status === 'open') {
    if (ARBITRATION_KEYS.every((key) => arb[key])) errors.push('status open must not carry a completed Arbitration section');
    else if (prose || ARBITRATION_KEYS.some((key) => arb[key])) errors.push('status open requires an empty Arbitration section');
  }
  if (arb.decided_by && fm.arbiter && !sameHuman(arb.decided_by, fm.arbiter)) {
    errors.push(`Arbitration: decided_by "${arb.decided_by}" is not the arbiter "${fm.arbiter}"; use the same name or handle in both`);
  }
  for (const who of new Set([fm.arbiter, arb.decided_by])) {
    if (who && machines.has(who.toLowerCase())) errors.push(`arbiter must be a human, not a recorded agent: ${who}`);
  }

  const claims = [];
  if (errors.length === 0) {
    if (providers.size >= 2) claims.push('independent-positions');
    const dissent = objections.length > 0 || stances.has('oppose') || stances.has('alternative');
    if (dissent && decided && prose) claims.push('dissent-preserved');
    if (fm.status === 'arbitrated') claims.push('human-arbitrated');
  }
  return { errors, claims, id: fm.id, positions: positions.length, objections: objections.length };
}

// Strings the shipped template carries as placeholders. A real record replaces all of
// them. These are used only by the opt-in --strict lint mode: conformance is defined by
// SPEC.md, and an unedited template is structurally conforming, so finding these is a
// warning about unfinished authoring, never a conformance failure.
export const TEMPLATE_PLACEHOLDERS = [
  'Short noun phrase naming the decision',
  'Why this decision exists and what is at stake.',
  'One decidable question, stated so a reader can tell',
  'agent-label',
  'model-id-as-reported',
  'vendor-name',
  'different-vendor',
  'One sentence stating the position.',
  'Prose argument for the position.',
  'Concrete failure mode, contradiction, or risk.',
  'One sentence stating what was decided.',
  'Human-authored rationale.',
  'Your Name',
  'https://example.com/',
];

// Returns the placeholder strings still present in a record, in template order.
export function findTemplatePlaceholders(text) {
  return TEMPLATE_PLACEHOLDERS.filter((needle) => text.includes(needle));
}

// Lints every record in the given files and directories, one result per path. Directories
// are read one level deep; whatever is left out is reported, never silently skipped.
export function lintTargets(targets) {
  const results = [];
  const notes = [];
  const seen = new Set();
  const lintOnce = (path) => {
    const key = resolve(path);
    if (seen.has(key)) return;
    seen.add(key);
    results.push({ path, ...lintFile(path) });
  };
  for (const target of targets) {
    let isDir = false;
    try { isDir = statSync(target).isDirectory(); } catch { /* lintFile reports it */ }
    if (!isDir) { lintOnce(target); continue; }
    let names;
    try { names = readdirSync(target).sort(); } catch (e) {
      results.push({ path: target, errors: [`cannot read directory (${e.code})`], claims: [], text: '' });
      continue;
    }
    const records = names.filter((f) => RECORD_FILE.test(f));
    if (records.length === 0) {
      results.push({ path: target, errors: ['no AIDR records found; expected files named AIDR-NNNN-short-slug.md'], claims: [], text: '' });
    }
    for (const f of names) {
      const path = join(target, f);
      if (records.includes(f)) lintOnce(path);
      else if (/^aidr[-_ ]?\d.*\.(md|markdown)$/i.test(f)) {
        results.push({ path, errors: ['misnamed record; expected AIDR-NNNN-short-slug.md'], claims: [], text: '' });
      } else {
        let nested = [];
        try { if (statSync(path).isDirectory()) nested = readdirSync(path).filter((n) => RECORD_FILE.test(n)); } catch { /* not a readable directory */ }
        if (nested.length) notes.push(`${path}: ${nested.length} record(s) not checked; pass this directory as its own argument`);
      }
    }
  }
  // IDs are unique within a directory (SPEC.md section 3), not across repositories.
  const byId = new Map();
  for (const r of results) {
    if (!r.id) continue;
    const key = `${dirname(resolve(r.path))}\0${r.id}`;
    byId.set(key, [...(byId.get(key) ?? []), r]);
  }
  for (const group of byId.values()) {
    if (group.length < 2) continue;
    for (const r of group) {
      r.errors.push(`id ${r.id} is also used by ${group.filter((o) => o !== r).map((o) => basename(o.path)).join(', ')}`);
      r.claims = [];
    }
  }
  return { results, notes };
}
