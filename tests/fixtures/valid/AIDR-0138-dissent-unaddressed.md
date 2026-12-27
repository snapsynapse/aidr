---
id: AIDR-0138
title: Dissenting position without arbitration prose
status: arbitrated
date: 2026-07-02
decided: 2026-07-02
arbiter: Test Human
---
# AIDR-0138: Dissenting position without arbitration prose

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

## Arbitration

- decided_by: Test Human
- date: 2026-07-02
- decision: Accept the record.
