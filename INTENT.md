---
title: "AIDR INTENT"
version: "0.1.19"
last_updated: 2026-12-27
status: inactive
description: "Component-level strategy for AIDR as the minimal single-artifact expression of Turnfile's governance concept, plus the delivery-surface roadmap built on it."
tags: [intent, strategy, aidr, governance, decision-records]
---
# AIDR INTENT

Project status: Inactive (repostatus.org), as of 2026-12-27.

Component-scoped strategy. Portfolio-level strategy lives in `paice-foundation/INTENT.md`. The decision to create this project is itself recorded as [examples/AIDR-0001](examples/AIDR-0001-spin-out-aidr-from-turnfile.md), arbitrated and accepted by the Maintainer on 2026-07-02: the project's founding, human-reviewed kickoff. That founding record was single-position by design; later decisions about the format and its delivery are recorded as AIDRs with Maintainer arbitration. Not all carry independent positions: AIDR-0004 has one. Project-status decisions, including Inactive and the roadmap close-out on 2026-12-27, are recorded in this file instead. The first such multi-model record is [decisions/AIDR-0002](decisions/AIDR-0002-ratify-spec-v0.1.0.md), which ratified SPEC v0.1.0 on 2026-07-02 (positions from Anthropic, OpenAI, and Google, of which Google's disclosed reading Anthropic's first; arbitrated by the Maintainer).

## What this is

AIDR re-expresses Turnfile's core concept (independent agent positions, preserved dissent, human arbitration, plain-text audit) at the smallest possible unit of adoption: one markdown template. One decision, one file: the question, each agent's independent position, any objections, and the human arbitration that resolved them.

## Why it exists

Multi-model tools (councils, juries, AI code review) increasingly show where models disagree, and in most of them the disagreement then evaporates into a chat answer; execution logs record what ran, not who dissented or who decided. When this project started, no portable artifact was found that answers the audit question high-consequence work needs: who objected before we acted, and who had authority to resolve it. AIDR fills that gap by making the answer a plain file in the adopter's repo. The bet is the ADR playbook: ADRs achieved near-universal adoption because adopting them costs one file and no tooling. AIDR aims the same mechanism at AI-involved decisions.

## Design invariants

1. One decision, one file. No session state, ever. Session-scale needs are out of scope; Turnfile, now archived, is the reference design for them.
2. Adoptable with zero tooling. The linter is optional and must stay dependency-free.
3. Dissent is never deleted; records are superseded, not rewritten.
4. Arbitration is human. No model authors the Arbitration section.
5. Vendor-neutral. No field names a required provider.
6. The spec stays small. Growth pressure goes to the delivery surfaces below, not into the format.

## Scope boundaries

In scope: the AIDR file format (YAML frontmatter plus fixed-order body sections), the optional dependency-free linter (`tools/aidr-lint.mjs`), the conformance suite (`tests/`), the spec page, and interop conventions with adjacent formats.

Out of scope:
- Not a session protocol, task tracker, or transcript store.
- Not an orchestrator; the later delivery surfaces gather positions, never execute actions.
- Not a consensus engine; model agreement is evidence, never authority.
- Not a hosted service; files in the adopter's repo are the product.

## Conformance philosophy

- Testable-claim model. Conformance is defined by `SPEC.md`. `CONFORMANCE.md` reports on it, `tools/aidr-lint.mjs` checks the structural part, and `tests/run.mjs` exercises valid and invalid fixtures.
- No central oracle. The linter uses only Node.js built-ins and runs anywhere. There is no hosted validator, registry, or gatekeeper service; any party can verify any record locally.
- Verifier-anywhere. Conformance does not depend on who ran the check or where.
- Form, not quality. Conformance verifies the record's shape — required fields, a human arbiter, preserved dissent — never whether the decision was wise. Model agreement is evidence, never authority.

## Admission criteria for changes

A change to the normative spec (`SPEC.md`) must:

1. Be arbitrated by the Maintainer (per `CONTRIBUTING.md`). No model authors normative text or the arbitration of a change.
2. Preserve all six design invariants above. A change that violates one is rejected, not negotiated.
3. Keep the format small. Growth pressure routes to the delivery surfaces, not into new required fields, unless the gap genuinely cannot be met by a surface.
4. Supersede, never rewrite. Breaking changes ship as a new spec version; records stay valid under the version they were written against.
5. Be recorded as an AIDR with independent positions when the change is consequential — the format dogfoods itself (see AIDR-0002).

## Relationships to other PAICE standards

Turnfile (https://turnfile.work/):
- Turnfile was retired on 2026-11-30 (Maintainer decision 2026-11-17) and its repository archived. It remains readable and forkable as an archived reference: the v1.0.0 specification, the v1.0.1 final release, and its session evidence. https://turnfile.work/ is now its retired record page.
- Turnfile was the full session protocol: lifecycle, mailboxes, ownership, closeout, validators. From 2026-07-02 to 2026-11-30, AIDR was the front door and Turnfile the advanced profile. A team that outgrows single-decision records can still study or fork Turnfile, but there is no maintained graduation target.
- Turnfile's retirement did not change AIDR's scope: one decision per file, with no session state (design invariant 1). AIDR became Inactive on 2026-12-27 by a separate Maintainer decision.
- Conceptual lineage is by citation, not shared code or shared history. This repo stays dependency-free and small.
- Turnfile's INTENT records the AIDR relationship and its own retirement (Turnfile INTENT v0.3.0, 2026-11-30), and leaves the description of the graduation path to this repository.

Aggregated Intelligence tenets (https://paice.foundation/papers/aggregated-intelligence-tenets.html):
- The eight tenets, ratified as canon 2026-07-06, are the design principles beneath both AIDR and Turnfile: arrangement over individual models, structured dissent, independence before influence, preserved disagreement, human-only arbitration, plain-text records, commons licensing, practice-earned rules.
- Lineage is by citation only; the tenets impose no conformance requirement and name no required provider, consistent with tenet 7.

Contribute-over-compete commitments (non-binding integrations, explicitly named):
- AgDR (me2resh/agent-decision-record): interop and cross-linking proposed 2026-07-02 ([issue #8](https://github.com/me2resh/agent-decision-record/issues/8)). Closed: on 2026-09-20 the AgDR maintainer declined interoperability and alignment work, keeping AgDR independent. Credit stays prominent, and AIDR does not duplicate AgDR's single-agent use case.
- ADR org: listing as a related format, once stable. Not done; this repository records no proposal. The spec is ratified, so a future maintainer can propose it.
- FINOS AIR: mapping conformance claims to AIR human-oversight controls as an evidence format. Not done; no mapping was written.

## Delivery-surface roadmap (closed out)

AIDR the format was phase 1 of a five-surface plan. Each later surface would have consumed or emitted AIDR files; none could change the format to exist. Surface 1 shipped. Surfaces 2 to 5 were never built, and nothing is in progress on any of them. The gates below are the original ones, unchanged.

Evidence checked 2026-12-27 in the committed `decisions/` directories of the named repositories: GuideCheck has one AIDR record and PAICE Foundation has three, all four `open`, so no PAICE repository outside this one has an arbitrated record. Harnessie has nine arbitrated records, but it is a Snap Synapse project and does not count toward the gate as written. No external adopter is recorded in this repository.

1. Format + spec page (this repo). Shipped. Gate to next: spec ratified by Maintainer, AgDR interop issue opened, canonical landing page live. (All three cleared 2026-07-02.)
2. MCP server (`aidr-mcp`): tools like record_position, file_objection and check_open_dissent, writing conforming files.
   - Outcome: not built.
   - Why: its gate required the format stable for one release cycle and dogfooded in at least two PAICE repos. The first half was met; the second was not.
   - What would restart it: arbitrated records in two PAICE repos, at least one earning `independent-positions`, plus users for whom the skill and the plain template are not enough.
3. GitHub Action: fan a PR out to N heterogeneous models, each posts an independent position; disagreement rendered as a comment; merged decision written back as an AIDR file.
   - Outcome: not built.
   - Why: its gate required the MCP server to prove the write path and at least one external adopter of the format. There is no MCP server and no recorded external adopter.
   - What would restart it: an external adopter asking for it, and a proven write path.
4. Second-opinion SDK: library form of the Action's fan-out (positions only, never execution), emitting AIDR files.
   - Outcome: not built.
   - Why: it was to be extracted from a working Action, and there is no Action. [RECIPES.md](RECIPES.md) covers the same fan-out with existing tools.
   - What would restart it: a working Action and a second consumer for its fan-out code.
5. CI governance gate: policy file mapping paths to required claims (e.g. changes under `spec/` require `independent-positions` + `human-arbitrated` evidence).
   - Outcome: not built.
   - Why: its gate required surfaces 1 to 3 producing records in the wild, and surfaces 2 and 3 do not exist.
   - What would restart it: a team already keeping AIDR records that wants merges blocked when one is missing. `tools/aidr-lint.mjs` runs in CI, reports earned claims, and since 2026-12-27 fails when it checks no record, so a fork can start there.

The design contracts for surfaces 2 to 5 stay in [audits/delivery-surface-design.md](audits/delivery-surface-design.md) for anyone who picks one up. They are design input, not a commitment.

### Companion surface: shared AIDR Skill (not gated)

The shared AIDR Skill (`skills/aidr/SKILL.md`, no MCP server, no new dependency) is a zero-infrastructure complement to phase 2. It teaches an agent to open a record from the template, record a position with correct metadata, file an objection, assemble isolated position files, check lint status, and request arbitration, never author it (design invariant 4). It consumes only the existing template plus `tools/aidr-lint.mjs` and `tools/aidr-assemble.mjs`, so it carries no format risk under ground rule 6. Cheaper than the MCP server (no SDK, no server process, works in any skill-compatible harness today), it can ship any time after the template and linter are stable, independent of phase 2's own gate.

AIDR-0004 resolved the distribution-home decision on 2026-07-05: the canonical home is tracked in this repo under `skills/aidr/SKILL.md`; local Claude Code installs and the portfolio skills monorepo link back to it rather than maintaining copies. Other agents, Codex included, are meant to use the same skill file, though `skills/aidr/MANIFEST.yaml` records no Codex run yet; there is intentionally no Codex-specific fork unless a concrete surface gap appears that cannot be handled in the shared instructions. Real use of the skill in live sessions counts as dogfooding evidence toward phase 2's gate.

## Open decisions (Maintainer)

[AIDR-0006](decisions/AIDR-0006-evaluate-provisional-aggregated-intelligence-claims.md), evaluating provisional Aggregated Intelligence claims, is tracked with `status: open`. It contains model positions and objections but no arbitration; it awaits Sam Rogers, the named human arbiter. Five review packets behind it are tracked and indexed in [audits/README.md](audits/README.md); other review material stays private. None of that material resolves the decision. The question about mechanical metadata edits was settled by the Maintainer on 2026-12-27 and is recorded in CONTRIBUTING.md. SPEC.md v0.2.0 was ratified the same day by [AIDR-0007](decisions/AIDR-0007-spec-v1-0-0-clarifications.md). The Ringer worked example is public. The later delivery surfaces are closed out in the roadmap above, with the gate evidence as of 2026-12-27.

Not v1.0.0 yet. AIDR-0007 kept the specification below 1.0. These need settling first:
- `independent-positions` promises more than it checks. A record earns it when a position says it was formed after reading another, when the second provider is `human`, or when the second position abstains.
- A record does not say which specification version it follows, although records stay valid under the version they were written against.
- A decided record has no correction rule. AIDR-0002 and AIDR-0004 carry dead links that nobody may fix. SPEC.md section 6 also calls a decided record append-only except for `superseded_by`, then lets `status` change.
- The v0.2.0 transcription rule has been used once, in AIDR-0007 itself. Every decided record known to this project has the same arbiter, and no real record has been superseded.

The project is Inactive, so these may stay open. The first three each need a decision record.

Resolved: AgDR interop outreach opened 2026-07-02 as [me2resh/agent-decision-record#8](https://github.com/me2resh/agent-decision-record/issues/8) (cross-linking plus shared-frontmatter-key alignment; contribute-over-compete, no ask for AgDR to change its model). The AgDR maintainer declined the proposal on 2026-09-20. Opening the issue was the last unmet phase-1 gate, so aidr graduated `incubating` -> `active` in `portfolio.yaml` the same day. SPEC.md v0.1.0 ratified 2026-07-02 via [AIDR-0002](decisions/AIDR-0002-ratify-spec-v0.1.0.md) (`status: draft` to `status: ratified`), the first multi-model record: positions from Anthropic (Claude), OpenAI (Codex), and Google (Gemini, after reading Claude's), all recommending, arbitrated by the Maintainer. This clears the phase-1 ratification gate in the delivery-surface roadmap. AIDR-0001 arbitrated 2026-07-02 (accepted as drafted). Name confirmed "AI Decision Records (AIDR)"; canonical URL https://aidr.work/ (purchased 2026-07-02). Repo `snapsynapse/aidr` created 2026-07-02 and flipped public 2026-07-02 (the "Prepare repo for public release" commit); the manifest note and this section reconciled to the public state the same day. aidr.work landing page went live 2026-07-02 (HTTPS enforced, DNS verified against all four expected IPs, assistant-guide.txt confirmed served byte-identical at the canonical `.well-known` path). Portfolio membership: aidr is a standalone `spec`-role component in `portfolio.yaml` (not a Turnfile surface — lineage is by citation, not shared code), admitted 2026-07-02 and graduated to active the same day.

## Execution

The roadmap above is authoritative. Handoffs are temporary queues: migrate durable material, then delete processed files. The last handoff disposition is [audits/handoff-relevance-2026-09-05.md](audits/handoff-relevance-2026-09-05.md); its remaining step toward the MCP server is closed out with that surface.

## Exceptions to Repo Standards

Deviations from `0_Across/Repo Standards.md`, each with reason and status:

- `handoffs/` is gitignored, not tracked. This entry previously said the opposite ("tracked, not gitignored, execution handoffs are durable deliverables"); that was superseded by the 2026-07-04 standing rule that handoffs/ is private session scratch in all of the Maintainer's repos, and the exception was never updated to match. Corrected 2026-07-05 (repo-polish pass); `.gitignore` itself already carried the current rule and comment. Status: resolved, no longer an exception.
- `assistant-guide.txt` is adopted at GuideCheck Level 2 — byte-identical root + `docs/.well-known/` pair, no manifest sidecar. The manifest sidecar is a Level 4+ artifact and is not adopted at the current level. Status: intentional; revisit on any promotion to Level 4+. Note: a 2026-07-05 audit found the pair briefly non-identical (root copy carried 3 lines the served copy lacked, from an earlier quickstart edit); resynced same day.
- GitHub Pages serves `docs/.well-known/` via `docs/_config.yml` (`include: [".well-known"]`, Jekyll) rather than `.nojekyll`. Reason: on the legacy Jekyll build type `.nojekyll` did not stop `docs/.well-known/` returning 404; the include-based fix does (verified live 200). This is the documented portfolio remedy, recorded here so the absent `.nojekyll` is not read as drift.
- Skill-bundle-in-repo pattern: this repo IS the canonical home for the AIDR Skill (per AIDR-0004), so the full bundle is tracked at `skills/aidr/` (canonical plural naming) with Skill Provenance adoption (`MANIFEST.yaml`, bundle `CHANGELOG.md`). Status: intentional, matches the standards doc's named exception case (same pattern as `hardguard25/skills/hardguard25/`, `siteline/skill/`); neither of those precedents carries a `PROJECT_CONTEXT.md` inside the bundle either (that file is a consumer-side artifact for repos that use a skill, not for the skill's own canonical home), so this bundle omits it too, correcting the standards doc's row 193 wording for future reference. Historical note: the bundle briefly lived at singular `skill/aidr/` (2026-07-05, same day) on the stated rationale that `skills` was a gitignored path in this repo; that rationale was factually wrong (this repo's `.gitignore` never contained such a pattern) and is preserved as-is in AIDR-0004's recorded Position prose, which is not edited after the fact. The folder was renamed to the canonical name the same day once the error was caught; the decision AIDR-0004 actually arbitrated (canonical home tracked in this repo) is unaffected.

## Changelog

- 2026-12-27 v0.1.19 - Repo release v0.4.0, carrying SPEC.md v0.2.0.
- 2026-12-27 v0.1.18 - SPEC.md v0.2.0 ratified via AIDR-0007. Listed what must be settled before v1.0.0.
- 2026-12-27 v0.1.17 - Corrected statements that did not match the evidence: which decisions have AIDRs and independent positions, where conformance is defined, the missing first tenet, and Codex use of the skill. Recorded the Maintainer's answers on mechanical metadata edits and on four SPEC.md questions, later decided in AIDR-0007.
- 2026-12-27 v0.1.16 - Closed out delivery surfaces 2 to 5 as not built, each with its reason and restart condition, against gate evidence checked the same day. Recorded that the AgDR maintainer declined interop on 2026-09-20, and that the ADR org listing and FINOS AIR mapping were not done. Project status changed from WIP to Inactive by Maintainer decision the same day; the latest release is v0.3.0 and the specification v0.1.0. The format, SPEC.md and AIDR-0006 are unchanged.

- 2026-12-02 v0.1.15 - Corrected the open-decisions description to identify tracked AIDR-0006 as awaiting human arbitration. The decision record, positions, objections, format and delivery-surface gates are unchanged.

- 2026-11-30 v0.1.14 - Reconciled the Turnfile relationship to Turnfile's retirement (2026-11-30, Maintainer decision 2026-11-17): Turnfile is now an archived reference (v1.0.0 specification, v1.0.1 final release, readable and forkable) rather than a maintained graduation target. Design invariant 1 keeps session state out of scope. AIDR's own status and roadmap are unchanged. SPEC.md is untouched.
- 2026-09-05 v0.1.13 - Reconciled both repo handoffs, transferred deferred surface contracts, corrected the handoff lifecycle, and identified two open PAICE adoption records without changing the MCP gate.

- 2026-07-21 v0.1.12 - Reconciled execution state after the handoff audit: retired the launch-gated work packet, recorded the completed Ringer surface, marked format stability cleared, and documented that Harnessie's eight arbitrated records are strong external dogfood but do not satisfy the two-PAICE-repo phase-2 gate. Replaced the public reference to a gitignored handoff with the tracked audit.
- 2026-07-06 v0.1.11 - Relationships section gains the Aggregated Intelligence tenets (ratified canon 2026-07-06, canonical URL at paice.foundation/papers) as the cited design ground; lineage by citation, no conformance requirement.
- 2026-07-05 v0.1.10 - Repo-polish gap-audit pass: renamed the skill bundle from `skill/aidr/` to canonical `skills/aidr/` (both local symlinks re-pointed, `make check` reverified 20/20); adopted Skill Provenance for the bundle (`MANIFEST.yaml`, `CHANGELOG.md`; no `PROJECT_CONTEXT.md`, since that is a consumer-side artifact); corrected the stale "handoffs/ tracked" exception to match the 2026-07-04 standing rule; resynced the assistant-guide.txt root/`.well-known` pair to byte-identical. No format or decision change.
- 2026-07-05 v0.1.9 - Updated the roadmap's non-gated skill companion from a Claude-specific framing to the shared AIDR Skill resolved by AIDR-0004: canonical tracked home `skill/aidr/SKILL.md`, symlinked local installs, and one shared file consumed by Claude, Codex, and other agents rather than separate per-agent forks.
- 2026-07-02 v0.1.8 - First release tagged and published: v0.1.0 (GitHub Release, https://github.com/snapsynapse/aidr/releases/tag/v0.1.0). Removed the now-resolved "no tagged release yet" entry from Exceptions to Repo Standards.
- 2026-07-02 v0.1.7 - Restructured INTENT into the 9-section repo-standards template (repo-standards-audit walk): added Why it exists, Scope boundaries, Conformance philosophy, Admission criteria for changes, and Exceptions to Repo Standards; folded Relationship to Turnfile and Contribute-over-compete into Relationships to other PAICE standards; preserved the delivery-surface roadmap, companion skill, open decisions, and execution sections. No strategy change. Companion standards-adoption edits in the same pass: fixed the LICENSE scope footer (spec prose was misattributed to "the Turnfile protocol" and listed nonexistent PRDs), added RELEASE_CHECKLIST.md, and generated docs/llms-full.txt.
- 2026-07-02 v0.1.6 - AgDR interop issue opened (me2resh/agent-decision-record#8), clearing the last phase-1 gate. Emptied Open decisions (pointed forward to the phase-2 gate and the Claude Skill companion); moved the AgDR outreach to Resolved; recorded the incubating -> active graduation mirrored in portfolio.yaml.
- 2026-07-02 v0.1.5 - Reconciled to the public state after the repo flipped public. Replaced the private-to-public open decision with the AgDR interop gate (now the last unmet phase-1 gate and the graduation condition for the portfolio manifest); folded the flip and its verification into Resolved; recorded portfolio membership as a standalone incubating `spec` component. Mirrors the `portfolio.yaml` aidr status/note reconciliation made the same day.
- 2026-07-02 v0.1.4 - SPEC v0.1.0 ratified via AIDR-0002 (first multi-model record: Anthropic, OpenAI, Google positions, Maintainer-arbitrated). Moved ratification from Open decisions to Resolved; noted the phase-1 ratification gate is cleared; updated the intro to point at AIDR-0002 as the founding record's multi-model successor.
- 2026-07-02 v0.1.3 - Reconciled AIDR-0001 to its arbitrated-accepted outcome (2026-07-02, human-reviewed founding kickoff): lifted the pre-ratification-draft framing that was gated on AIDR-0001, set status to active, and resolved the contradiction between the intro and the Open-decisions Resolved note. SPEC v0.1.0 ratification remains pending as AIDR-0002.
- 2026-07-02 v0.1.2 - Added Claude Skill as a non-gated companion surface to the delivery-surface roadmap (handoff T1.9). Adopted GuideCheck Level 2 (`assistant-guide.txt` at repo root and `docs/.well-known/`, byte-identical).
- 2026-07-02 v0.1.1 - Local commit authorized; portfolio.yaml incubating entry added; execution handoff added; open-decisions list reconciled.
- 2026-07-01 v0.1.0 - Initial draft: scope, Turnfile relationship, invariants, five-surface roadmap, contribute-over-compete commitments. Authored by Claude (Fable 5) at Maintainer direction; pending arbitration via AIDR-0001.
