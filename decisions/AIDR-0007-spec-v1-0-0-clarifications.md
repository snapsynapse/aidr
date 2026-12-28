---
id: AIDR-0007
title: SPEC v1.0.0 clarifications
status: arbitrated
date: 2026-12-27
decided: 2026-12-27
arbiter: Sam Rogers
tags: [spec, v1.0.0, conformance, arbitration]
---
# AIDR-0007: SPEC v1.0.0 clarifications

## Context

SPEC.md has stood unchanged at v0.1.0 since 2026-07-02. A review on 2026-12-27 found four places where it is silent or says more than a file can prove. The Maintainer answered each in principle that day:

1. An agent may write down a decision the human dictates, if the record says so.
2. `decided_by` need not match `arbiter` exactly; a short form is allowed.
3. Replies to objections go in the Arbitration text, with no new section.
4. The spec should say only that structure is checkable from the file.

What remains is whether the wording below says that correctly, and whether v1.0.0 should be v0.1.0 plus these edits and nothing else. A 1.0 release tells adopters the format is stable, so wrong wording is costly to undo. No existing record should stop conforming.

Proposed edits, drafted by an agent for the Maintainer to accept, change or reject:

- Section 2, rule 5. Now: "Arbitration is human. An agent MUST NOT author the Arbitration section." Add: "An agent MAY transcribe what the arbiter dictates (section 5.5)."
- Section 5.5, opening. After "Authored by the human named in `arbiter`." add: "An agent MAY transcribe text that human dictates. The section MUST then name the transcriber and say which parts, if any, are a paraphrase."
- Section 5.5, `decided_by`. Now: "the arbiter's name or handle." Add: "It MAY be a shorter form of the name in `arbiter`, and MUST identify the same human."
- Section 5.4, end. Add: "Replies to an objection belong in the Arbitration prose; there is no separate section for them."
- Section 7. Replace "Claims are verifiable by any party from the file alone." with: "The structure behind each claim is verifiable by any party from the file alone. A file cannot prove who wrote each part, when, or whether positions were formed in isolation; version history and process evidence support those."

## Question

Should SPEC.md v1.0.0 be v0.1.0 plus the five edits listed in Context, with no other normative change?

## Positions

### Position: astra

- agent: astra
- model: GPT-6
- provider: OpenAI
- stance: alternative
- summary: Adopt the five edits for v1.0.0 with two wording changes that preserve the arbiter's authority over paraphrases and distinguish the arbiter's disposition from a participant's reply.

I support the section 2 cross-reference. Section 5.5 needs to make the boundary between transcription and authorship usable. Suppose the arbiter dictates “defer until Lee reports” and the transcriber writes “Lee approved deferral.” Identifying that sentence as a paraphrase discloses the edit but does not establish that the arbiter endorsed the changed meaning. I would use: “An agent MAY transcribe the arbiter's dictation. The section MUST name the transcriber and identify any paraphrased passages. The arbiter MUST approve those passages before they are recorded as the arbiter's words.” This leaves verbatim dictation available without a second approval and requires no new metadata field.

For section 5.4, “Replies to an objection belong in the Arbitration prose” could send a participant's rebuttal into a section only the arbiter may author. An open record can already contain disagreement while its Arbitration section is empty. I would use: “The arbiter addresses each objection in the Arbitration prose as specified in section 5.5. There is no separate section for the arbiter's replies.” Participants can still record a disagreement under the existing rules.

I support the proposed `decided_by` edit. A short name can identify the same human. A matching prefix alone cannot establish identity. I also support the section 7 edit. A reader can count distinct provider values in a file, but verifying that the positions preceded arbitration takes evidence of sequence. Neither change calls for a new field. With the two substitutions above, I favor no further normative change for v1.0.0. I assessed the wording against SPEC.md v0.1.0 and the AIDR-0007 brief. I did not test existing records for compatibility.

Disclosure: Before forming this position I saw no other participant's AIDR-0007 position. I read the Astra handoff and brief, the repo status and handoff filenames, the resume-from-handoff instructions, and a memory search result about the earlier AIDR-0006 arbitration. In the same read as the Astra handoff I also saw the first 18 lines of Claude's v1 readiness assessment and the first 14 lines of the solid-state handoff. I saw the assessment's audit baseline, Sam's five answers, the proposed record workflow, the signing-key and branch state, copy and tool fixes, reported checks and parser comparisons, outstanding findings and broken links, and notes on short arbiter names and differing provider values. The solid-state excerpt covered the archive threshold, video and post plan, earlier repo and portfolio status, AIDR-0006, downstream references, and the instruction to check older handoffs. I did not open Claude's position or read the remainder of either excerpted document. Sam authorized proceeding with this disclosure.

### Position: claude

- agent: claude
- model: claude-opus-5-6
- provider: Anthropic
- stance: recommend
- summary: Adopt the five edits as v1.0.0; they write down existing practice, break no known record, and remove a claim a file cannot support.

No other position existed when this was written. I am not an arm's-length reviewer: I ran the review that raised these questions, suggested an answer to each before the Maintainer gave his, and drafted the wording now under decision.

The edits match what this repository already does. AIDR-0001 and AIDR-0004 were transcribed by an agent, and both say who transcribed them. AIDR-0004 also says which line is a paraphrase. Two Harnessie records use a short form of the arbiter's name. AIDR-0002 raised the limit on "from the file alone" when v0.1.0 was ratified and left it for a later revision. The reference linter already accepts the short form and needs no change for the other edits.

Two weaknesses should be weighed. First, transcription widens the one rule the format treats as absolute. A false transcription note looks the same as a true one, and no linter can tell them apart. Requiring the note makes the claim attributable, not proven. Second, sending every reply to the Arbitration prose leaves participants no labelled place to answer an objection before the human decides. They can file an objection of their own, which preserves the disagreement but reads awkwardly as a reply. I accept both costs, because the alternatives are pretending transcription does not happen and adding a section the format has not needed.

INTENT.md also says no model authors normative text. I drafted this wording, so accepting it unchanged would strain that rule. The Maintainer should reword it or state that he adopts it as his own.

## Objections

## Arbitration

- decided_by: Sam Rogers
- date: 2026-12-27
- decision: Adopt the five edits as SPEC.md v0.2.0, not v1.0.0, using Astra's wording for transcription and for replies to objections.

Astra's wording is more precise and works well, so I accept Astra's alternative on both points and adopt the text as my own. I am not calling this version 1: the independence claim, spec versioning and corrections to decided records still need decisions.

Transcription note: transcribed by Claude (claude-opus-5-6). The decision line and the paragraph above paraphrase what the arbiter said in the working session of 2026-12-27. The arbiter was shown this exact text and approved it before it was recorded, with the words "Yes, record it".

## Evidence

- [SPEC.md at v0.1.0](https://github.com/snapsynapse/aidr/blob/v0.1.0/SPEC.md): the text the edits change.
- [AIDR-0001](../examples/AIDR-0001-spin-out-aidr-from-turnfile.md) and [AIDR-0004](AIDR-0004-aidr-skill-distribution-home.md): arbitrations transcribed by an agent, with a note saying so.
- [AIDR-0002](AIDR-0002-ratify-spec-v0.1.0.md): raised the limit of "from the file alone" when v0.1.0 was ratified.
- How the positions were gathered: Claude wrote first, before any other position existed. Astra worked in a separate session, was given the same brief, and was told not to open Claude's position. That was an instruction, not an enforced barrier. Astra's position discloses what else it saw. Astra reported its model as GPT-6; the arbiter identified it as 6.2 on 2026-12-27. Both were merged unedited by `tools/aidr-assemble.mjs`.
