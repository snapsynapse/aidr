# Conformance Report

Report date: 2026-12-27
Spec version: `0.2.0` (ratified 2026-12-27, AIDR-0007)

## Claims

A conforming AIDR file may earn three claims, defined in SPEC.md section 7:

| Claim | Requirement |
|---|---|
| `independent-positions` | Two or more positions with distinct `provider` values, recorded before arbitration |
| `dissent-preserved` | An `oppose`/`alternative` position or an objection exists, and the Arbitration prose addresses it |
| `human-arbitrated` | `status` is `arbitrated` and the Arbitration section satisfies SPEC.md section 5.5 |

The structure behind each claim is verifiable from the file alone. A file cannot prove who wrote each part, when, or whether positions were formed in isolation; version history and process evidence support those (SPEC.md section 7).

`independent-positions` is weaker than its name. Section 7 asks only for distinct `provider` values recorded before arbitration, so a record earns it even when a position says it was formed after reading another, abstains, or comes from a human. Read the positions before relying on the claim. INTENT.md lists this as an open question.

This report is informational; conformance is defined by SPEC.md, not by this document or the reference linter.

The reference linter checks structural prerequisites for conformance and claim eligibility. It cannot prove semantic facts such as whether Arbitration prose adequately addresses every objection; those remain human review responsibilities.

The linter reads a record the way a reader of the rendered page would, and rejects what the two could read differently: repeated fields, sections or metadata; sections out of order; Position headings outside Positions; and headings whose place inside a list or raw HTML is unclear. Headings inside a code block, and anything inside an HTML comment, are not structure and earn nothing. It is not a full markdown renderer. When it cannot tell, it fails and names the line.

SPEC.md section 5.5 lets `decided_by` be a shorter form of the arbiter's name. The linter accepts one ("Sam" for "Sam Rogers") and rejects anything else, including the label or model of a recorded agent. It cannot tell whether a name belongs to a person, whether an agent transcribed the decision, or whether the arbiter approved a paraphrase.

## Fixture Coverage

| Fixture | Status | Claims earned |
|---|---|---|
| `templates/AIDR-0000-template.md` | template | `independent-positions`, `dissent-preserved`, `human-arbitrated` |
| `examples/AIDR-0001-spin-out-aidr-from-turnfile.md` | arbitrated | `human-arbitrated` |
| `examples/AIDR-9001-weekly-backups.md` | superseded | `independent-positions`, `dissent-preserved` |
| `examples/AIDR-9002-daily-backups.md` | arbitrated | `independent-positions`, `human-arbitrated` |
| `decisions/AIDR-0002-ratify-spec-v0.1.0.md` | arbitrated | `independent-positions`, `human-arbitrated` |
| `decisions/AIDR-0003-ship-a-split-decision-recipe-for-ringer.md` | arbitrated | `independent-positions`, `human-arbitrated` |
| `decisions/AIDR-0004-aidr-skill-distribution-home.md` | arbitrated | `human-arbitrated` |
| `decisions/AIDR-0007-spec-v1-0-0-clarifications.md` | arbitrated | `independent-positions`, `dissent-preserved`, `human-arbitrated` |

`AIDR-0001` earns only `human-arbitrated`: it was arbitrated with a single position, so it correctly does not earn `independent-positions`, and no dissent was recorded, so it correctly does not earn `dissent-preserved`.

`AIDR-0002` earns `independent-positions` (three positions from distinct providers: Anthropic, OpenAI, Google, all recorded before arbitration; Gemini disclosed reading Claude's position first, so the independent pair is Claude and Codex) and `human-arbitrated`. It does not earn `dissent-preserved`: all three positions recommended and no objection was filed, so there is no dissent to preserve.

`AIDR-9001` and `AIDR-9002` are made-up specimens, not real decisions. `AIDR-9001` does not earn `human-arbitrated` because SPEC.md section 7 ties that claim to `status: arbitrated`, and the record is superseded.

`AIDR-0004` earns only `human-arbitrated`: a second provider position was requested but that agent declared itself contaminated, and arbitration arrived first; the record honestly carries a single position, like `AIDR-0001`.

`AIDR-0007` earns all three: two providers, one `alternative` position, and arbitration prose that accepts it. It is this repository's first decided record with recorded dissent.

## Local Verification
Literal
```bash
node tools/aidr-lint.mjs examples/ templates/AIDR-0000-template.md decisions/
node tests/run.mjs
```

The first command lints the shipped records. The second runs the conformance suite
(`tests/README.md`), which pins the reference linter to SPEC.md: every invalid fixture
must be rejected on its specific rule, and every valid record must earn exactly its
claim set. Suite last run 2026-12-27: 71/71 top-level checks passed, including 25/25 assembler checks.

CI runs these same checks on pushes to `main` and on pull requests.

## Strict mode

The linter accepts an optional `--strict` flag:

```bash
node tools/aidr-lint.mjs --strict decisions/
```

Strict mode fails any record that still carries strings from the shipped template. This
is an authoring aid, not a conformance rule. An unedited template copy is structurally
conforming and earns all three claims, because the claims are structural by design and
the linter cannot read intent. Strict mode catches the common first-run mistake of
linting a template copy before writing anything into it. Conformance is still defined by
SPEC.md; adding or removing a placeholder string never changes whether a record
conforms.
