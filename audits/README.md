# audits/

Tracked current-state assessments of this repository. Filenames are date-stamped and
nothing here is rewritten as the project moves, so **read this index first**: it names
which document is current and what each one is good for. `CLAUDE.md` and `INTENT.md`
point agents at this directory as an execution packet, which only works if the pointer
is accurate.

Two rules apply to everything here:

1. An audit is a dated observation, not a standing claim. If an audit and the live
   repository disagree, the repository wins. Verify before acting on an assertion.
2. Corrections are appended or marked in place, never silently rewritten, so a reader
   can see what changed and when.

## Current

| Document | Use it for |
|---|---|
| [handoff-relevance-2026-09-05.md](handoff-relevance-2026-09-05.md) | Disposition of the handoffs processed by 2026-09-05, and the work packet as it stood then. Its remaining step toward the MCP server was closed out in `INTENT.md` on 2026-12-27. |
| [release-state-2026-09-05.json](release-state-2026-09-05.json) | Machine-readable release step state. All steps complete as of the v0.3.0 publication on 2026-09-22; see `correction_note` for what this file previously got wrong. |
| [release-readiness-2026-09-05.md](release-readiness-2026-09-05.md) | The publication sequence and its prerequisites. Carries a 2026-09-22 correction at the top. The candidate it describes shipped as v0.3.0 on 2026-09-22, not as 0.2.1. |

## Supporting evidence

These are appendices. They record how something was checked, and carry no open items.

| Document | Use it for |
|---|---|
| [accessibility-2026-09-05.md](accessibility-2026-09-05.md) | axe-core results for the landing pages. Self-limited: ran against local renders, not the deployment, and claims no WCAG conformance. |
| [surface-consistency-2026-09-05.md](surface-consistency-2026-09-05.md) | Cross-surface wording corrections already landed. |
| [delivery-surface-design.md](delivery-surface-design.md) | Contracts for the phase 2-5 surfaces, none of which was built. `INTENT.md` records why. Design input, not implementation authority. |

## Superseded

| Document | Why |
|---|---|
| [handoff-relevance-2026-07-21.md](handoff-relevance-2026-07-21.md) | Replaced by the 2026-09-05 audit, which states it is a dated assessment rather than the current queue. Kept as history. |

## Review packets for AIDR-0006

These five files are the working material behind
[AIDR-0006](../decisions/AIDR-0006-evaluate-provisional-aggregated-intelligence-claims.md),
which is still `open`. They were untracked until 2026-10-11 and have been tracked since.
They come from three separate review efforts on the same two claims, so they overlap and
use different packet wording. None of them is an arbitration.

| Document | Use it for |
|---|---|
| [aidr-0006-antigravity-evaluation-2026-09-05.md](aidr-0006-antigravity-evaluation-2026-09-05.md) | Antigravity's own evaluation, the source of its position in AIDR-0006. |
| [aggregated-intelligence-antigravity-decision-packet-2026-09-05.md](aggregated-intelligence-antigravity-decision-packet-2026-09-05.md) | Antigravity's decision packet. |
| [aggregated-intelligence-claude-reviewer-packet-2026-09-05.md](aggregated-intelligence-claude-reviewer-packet-2026-09-05.md) | The separate packet given to the Claude reviewer. |
| [aggregated-intelligence-claude-decision-packet-2026-09-05.md](aggregated-intelligence-claude-decision-packet-2026-09-05.md) | Claude's decision packet, including how the three efforts collided. |
| [aggregated-intelligence-codex-decision-packet-2026-09-05.md](aggregated-intelligence-codex-decision-packet-2026-09-05.md) | Codex's decision packet. |

On 2026-12-31 the four packet headers were updated to identify private sources by
filename. Their review text is unchanged. Local links in AIDR-0006 still refer to
private material. Use the tracked packets above for the available evidence.

## Adding an audit

Date-stamp the filename, state the observation window and what was not checked, and add
a row here in the same change. An audit that nobody can place in time is worse than no
audit.
