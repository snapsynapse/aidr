# CLAUDE.md

Agent guidance for working in this repo. See INTENT.md and SPEC.md for full detail; this file is a fast orientation layer.

## Purpose

AIDR (AI Decision Records) is a single-file markdown format for recording consequential decisions made with AI agents: the question, each agent's independent position, objections, and the human arbitration that resolved them. No runtime, no service, no protocol — copy a template, fill it in. Canonical URL: https://aidr.work/

## Tech stack

- Zero-dependency Node.js (>=20) tooling — no `package.json`, no npm install, no build step.
- Plain markdown with YAML frontmatter as the data format (records, spec, docs).
- Static site in `docs/` (Jekyll via GitHub Pages, `docs/_config.yml`) for the canonical landing page.
- CI: GitHub Actions (`.github/workflows/ci.yml`), Node 20, runs lint + conformance suite on PRs and pushes to `main`.

## Directory layout

- `SPEC.md` — normative format specification (ratified v0.2.0).
- `templates/AIDR-0000-template.md` — copy-and-fill template for new records.
- `decisions/` — real, tracked AIDR records for this repo's own decisions (AIDR-0002 onward). `decisions/README.md` explains the numbering, why AIDR-0001 sits in `examples/`, and that record IDs are repository-scoped.
- `examples/` — worked examples not treated as this repo's own governance records: AIDR-0001 (real) and AIDR-9001/9002 (made-up specimens showing supersession).
- `tools/aidr-lint.mjs`, `tools/aidr-assemble.mjs` — reference linter and position-file assembler, both zero-dependency; shared parser core in `tools/lib/aidr-core.mjs`.
- `tests/` — conformance suite (`tests/run.mjs`, `tests/assemble.test.mjs`, `tests/fixtures/`) pinning the linter to `SPEC.md`.
- `skills/aidr/` - canonical home for the agent-agnostic AIDR Skill (SKILL.md, MANIFEST.yaml, CHANGELOG.md); teaches an agent to open a record, position, object, assemble, lint, and request arbitration. It never authors arbitration itself.
- `audits/` - tracked current-state assessments. Read `audits/README.md` first: it names which audit is current, which are supporting evidence, and which are superseded. INTENT.md is authoritative for what is open or closed out; the audits are dated evidence.
- `docs/` — the aidr.work static site (landing page, `why.html`, `llms.txt`/`llms-full.txt`, `.well-known/assistant-guide.txt`).
- `RECIPES.md` — runner-agnostic position-sweep recipe (fan a brief to N providers, assemble, lint-gate).
- `INTENT.md` — roadmap, design rules, open decisions, exceptions to repo standards, changelog of intent itself.
- `WHY.md`, `PRIOR_ART.md`, `CONFORMANCE.md` — supporting rationale and claim-definition docs.
- `working-session/`, `handoffs/` — private session scratch, gitignored, not part of the shipped artifact.

## Conventions

- One decision, one file. Filenames and frontmatter `id` must match (`AIDR-000N-slug.md`).
- Positions are recorded independently, before arbitration; objections are never deleted (append-only history).
- Only a human may write the Arbitration section and resolve dissent — this is a hard design invariant, repeated across README, INTENT.md, and the skill.
- Records carry three checkable conformance claims: `independent-positions`, `dissent-preserved`, `human-arbitrated`.
- Vendor neutrality: no field names a specific provider as required.
- New decisions go in `decisions/`, numbered sequentially from the current highest (`AIDR-0007` is the latest as of 2026-12-27; `AIDR-0005` was never written, and skipped numbers are not reusable).

## Build / verify

Literal
```bash
make check          # = lint + test
node tools/aidr-lint.mjs examples/ templates/AIDR-0000-template.md decisions/
node tests/run.mjs
```

CI runs the same two steps on Node 20 for every PR and push to `main`.

## Current state (as of 2026-12-27)

- Project status: Inactive (repostatus.org). Keep the README badge, the INTENT `Project status:` line and the site copy in agreement.
- The tracked governance inventory contains six records: AIDR-0001 through AIDR-0004 and AIDR-0007 arbitrated, and AIDR-0006 open. AIDR-0006 (provisional Aggregated Intelligence claims, questions A and B) carries recovered positions and an objection round but no arbitration; only the named human may write it. Its working state is in the gitignored `working-session/TURNFILE.yaml` at `awaiting-human-decisions`. CONTRIBUTING.md states when an agent may make mechanical metadata edits (settled 2026-12-27).
- Spec is v0.2.0 (ratified 2026-12-27 by AIDR-0007), not yet in a published release. INTENT.md lists what must be settled before v1.0.0. Latest published repo release is v0.3.0 (2026-09-22). The 0.2.1 candidate was never published and is superseded by it.
- Delivery surfaces 2 to 5 (MCP server, GitHub Action, SDK, CI gate) are closed out as not built. Reasons, evidence and restart conditions are in INTENT.md. For candidate validation and publication prerequisites, read audits/release-readiness-2026-09-05.md.
- Health: make check passes 71/71 top-level checks, including 25/25 assembler checks, as of 2026-12-27.
