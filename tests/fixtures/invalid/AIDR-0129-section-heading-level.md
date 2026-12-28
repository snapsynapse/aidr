---
id: AIDR-0129
title: Section at the wrong level
status: arbitrated
date: 2026-07-02
decided: 2026-07-02
arbiter: Test Human
---
# AIDR-0129: Section at the wrong level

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

### Position: codex

- agent: codex
- model: model-x
- provider: OpenAI
- stance: oppose
- summary: A position.

## Objections

### Objection: codex to Position claude

Concrete failure mode: the reader and the tool disagree.

# Arbitration

- decided_by: Test Human
- date: 2026-07-02
- decision: Accept the record.

Codex's objection is accepted.
