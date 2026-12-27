---
id: AIDR-0142
title: Comment opened on a list marker
status: arbitrated
date: 2026-07-02
decided: 2026-07-02
arbiter: Test Human
---
# AIDR-0142: Comment opened on a list marker

## Context

Purpose-built fixture. See tests/run.mjs for the rule it isolates.

## Question

Does the linter treat this record the way a reader would?

## Positions

### Position: claude

- agent: claude
- model: model-x
- provider: Anthropic
- stance: recommend
- summary: A position.

- <!--

  ### Position: codex

- agent: codex
- model: model-x
- provider: OpenAI
- stance: recommend
- summary: A position.
  -->

## Objections

### Objection: codex to Position claude

Concrete failure mode: the reader and the tool disagree.

## Arbitration

- decided_by: Test Human
- date: 2026-07-02
- decision: Accept the record.

Codex's objection is accepted.
