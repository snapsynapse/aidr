# Contributing

AIDR is a small specification plus a zero-dependency reference linter. Contributions should keep both small.

## Development

Fast path:
Literal
```bash
make check
```

Validate any change to the spec, template, or examples:
Literal
```bash
node tools/aidr-lint.mjs examples/ templates/AIDR-0000-template.md decisions/
```

Run the conformance suite, which checks the linter against known-invalid and known-valid
records (see `tests/README.md`):
Literal
```bash
node tests/run.mjs
```

If you add or change a rule in `tools/aidr-lint.mjs`, add a matching fixture under
`tests/fixtures/` in the same change.

## Change Rules

- One decision, one file. Do not propose session state, task tracking, or transcripts inside the format.
- The linter stays dependency-free. Do not add a `package.json` or third-party import to `tools/`.
- Dissent is never deleted. Records are superseded, not rewritten.
- Arbitration is human. No pull request may add or edit an Arbitration section on behalf of an agent.
- Vendor-neutral. No field, tool, or example may require a specific model provider.
- Once SPEC.md reaches `status: ratified`, section names, frontmatter keys, and claim names are frozen API. Propose additive optional fields only, and expect a Maintainer decision before merge.

## Authoring a decision record

A record is the single source of truth for its own decision. By design AIDR has no mailbox, no session log, and no side-channel: one decision, one file. Every position therefore lives inside the record file itself. This is the deliberate difference from a full session protocol like Turnfile, which keeps positions in a separate coordination layer.

- Author your position in the record's `## Positions` section or in an isolated position file for the shipped assembler (see RECIPES.md). If a side-channel (chat, mailbox, issue) is used to coordinate, it is not the record: a position is not logged until it lands in the file.
- Form your position before reading the others where practical. If you formed it after reading another position, say so in its prose (SPEC section 5.3).
- Author your own position directly and unaltered. No participant may compose, paraphrase, or rewrite another participant's position on its behalf. Verbatim assembly from a participant-authored file is permitted as described below. One author handling another's substantive work destroys the provenance the record exists to preserve.
- An agent may apply a purely mechanical fix to the metadata of an `open` record, such as a misspelled key, a date format or the case of a status value, and must name the fix in the commit message. It may not change what a field says, touch authored content or a decision, or edit a decided record. When in doubt, flag it to the author. (Maintainer decision, 2026-12-27.)
- If a participant cannot reach the repository, arrange access to an isolated position file it can author. The shipped assembler may copy that authored text verbatim into the record; this mechanical operation does not transfer authorship. Do not paraphrase or invent another participant's position.
- Only the human arbiter authors the Arbitration section (see Change Rules). An agent may transcribe what the arbiter dictates. The section must name the transcriber and identify any paraphrased passages, and the arbiter must approve those passages first (SPEC section 5.5).
- Records live in `decisions/` (SPEC section 3); use one location per repository.
- Take the next unused number in that repository. Numbers are allocated once and never reused, so gaps are expected and are not errors.

### Record IDs are repository-scoped

An `AIDR-NNNN` ID identifies a record within one repository. It is not globally unique. Several repositories can and do maintain independent sequences, so a bare `AIDR-0002` is ambiguous the moment more than one repository is in view.

When citing a record outside its own repository, qualify it with the repository name: `harnessie#AIDR-0002`, `guidecheck#AIDR-0001`. Inside a repository, an unqualified ID always means that repository's record.

This is contribution guidance rather than a normative rule. SPEC.md does not define a global namespace, and this note does not add one; it records the convention that keeps citations unambiguous today. Formalizing it would be a normative change and would require its own decision record.

## Pull Request Checklist

- Linter passes: `node tools/aidr-lint.mjs examples/ templates/AIDR-0000-template.md decisions/`
- Conformance suite passes: `node tests/run.mjs`
- Changes to SPEC.md normative text are called out in the PR description; expect a Maintainer decision before merge.
- CHANGELOG.md entry added for user-visible changes.
