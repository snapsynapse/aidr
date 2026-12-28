# PROJECT_CONTEXT.md

Context for content/docs skills working on this repo.

## What this project is

AIDR (AI Decision Records) is an open, single-file markdown format for recording consequential decisions made with AI agents — the question, each agent's independent position, preserved objections, and the human arbitration that resolved them. It is deliberately not a runtime, service, or protocol: adoption is "copy a template, fill it in." It was phase 1 of a five-surface roadmap (format/spec, MCP server, GitHub Action, second-opinion SDK, CI governance gate). Phases 2 to 5 were not built; INTENT.md records why and what would restart each.

## Audience

Teams and individual builders making high-consequence decisions with AI agents — architecture calls, release gates, security-relevant changes, public claims — who need to later reconstruct who objected and who held authority to decide. Secondary audience: other decision-record / governance-format projects (ADR community, AgDR) for interop and citation.

## Style / tone

Formal, precise, spec-like in normative documents (SPEC.md uses RFC 2119 keywords). README and INTENT.md are direct and unhedged, favor short declarative sentences, and are comfortable naming trade-offs and risks explicitly rather than smoothing them over. Decision records themselves are written in first person by the agent/human holding each position, with a disclosure of whether other positions were read first. No marketing gloss — claims are framed as mechanically checkable ("conformance claims"), not aspirational.

## Key URLs

- Canonical site: https://aidr.work/
- Repo: https://github.com/snapsynapse/aidr
- Related/cited: Aggregated Intelligence tenets — https://paice.foundation/papers/aggregated-intelligence-tenets.html
- Interop outreach: AgDR issue, declined and closed 2026-09-20 — https://github.com/me2resh/agent-decision-record/issues/8

## Current status

- Spec v0.2.0 ratified (2026-12-27, AIDR-0007; v0.1.0 on 2026-07-02), not yet in a published release; latest published repo release v0.3.0 (2026-09-22). The v0.2.1 documentation candidate was never published and is superseded by it; see audits/release-readiness-2026-09-05.md.
- The tracked governance inventory contains six records: AIDR-0001–0004 and AIDR-0007 arbitrated and closed, and AIDR-0006 open. AIDR-0006 (provisional Aggregated Intelligence claims, questions A and B) awaits human arbitration; its working state is in the gitignored `working-session/TURNFILE.yaml` at `awaiting-human-decisions`. CONTRIBUTING.md states when an agent may make mechanical metadata edits (settled 2026-12-27).
- Project status: Inactive (repostatus.org) since 2026-12-27: usable as published and pre-1.0, no longer being actively developed, with support and maintenance as time allows.
- Companion agent-agnostic AIDR Skill (`skills/aidr/`) ships in-repo as the canonical distribution home (per AIDR-0004).
- Delivery surfaces 2 to 5 are closed out as not built. As of 2026-12-27 the two-PAICE-repo condition was unmet: GuideCheck has one AIDR record and PAICE Foundation three, all open. Harnessie has nine arbitrated records, but is a Snap Synapse project. See INTENT.md.
