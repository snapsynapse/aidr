---
title: "AIDR Prior Art Survey"
version: "0.2.0"
last_updated: 2026-12-27
description: "What already exists near AIDR, what each covers, and the gap AIDR fills."
tags: [aidr, prior-art, research]
---
# Prior art survey

Surveyed 2026-07-01 (Perplexity sonar-pro plus direct repository verification). On 2026-12-27 Council AI, llmcouncil.ai, Caucus, Tokonomix Council MCP, AI Counsel and DCP-07 were checked against their own pages; other entries stand as first surveyed. The search was not exhaustive.

Conclusion up front: we found no other single-file markdown format that requires both preserved dissent and a human decision. That intersection is the gap AIDR fills. Parts of it are no longer rare. Since the first survey, tools have appeared that keep a durable record of model dissent, and at least one protocol defines objection records with human appeal. The ones found differ from AIDR in who decides, or in needing a runtime or protocol to produce the record.

## Decision record formats (ancestors and complements)

| Project | What it is | Relationship to AIDR |
|---|---|---|
| [ADR](https://adr.github.io/) (Nygard) | The original architecture decision record practice | Direct ancestor; AIDR copies its adoption model (one template, no runtime) |
| [MADR](https://adr.github.io/madr/) | ADR variant emphasizing options and pros/cons | Ancestor for the multi-option structure; no agents, no dissent, no arbitration fields |
| [AgDR](https://github.com/me2resh/agent-decision-record) (me2resh) | ADR extension for decisions an AI coding agent makes mid-session; agent metadata, Y-statement, options table, and a `/decide` skill | Closest prior art. Complementary: AgDR documents one agent's decision; AIDR records several agents' independent positions plus human arbitration. Interop outreach opened 2026-07-02 (see below) |
| DRF (Decision Reasoning Format) | Machine-readable YAML/JSON decision reasoning format referenced by the ADR org | Candidate machine-readable companion; AIDR stays markdown-first |
| IBIS, QOC, DRL, REMAP | Classical issue/argument/criteria structuring research | Conceptual ancestors for modeling positions and objections |

## Multi-model councils and juries (adjacent products)

These prove demand for inter-model disagreement. Most keep it in a product UI or an API response. Some now export or log it, but a model or a vote still produces the verdict.

| Project | What it is | Gap AIDR fills |
|---|---|---|
| [Council AI](https://council-ai.app/) | Hosted multi-provider council (up to 10 of 21 models at once), agreement score, MCP server; verdict and listed disagreements download as Word, PDF or Markdown | A moderator model writes the verdict; no human arbitration record |
| Perplexity Model Council | Three models in parallel, synthesis highlights agreement and disagreement | Product feature; output is a chat answer |
| [llmcouncil.ai](https://llmcouncil.ai/) | In July 2026: independent multi-model answers, peer review, final verdict. By December 2026: a general assistant that picks one model per question, with multiple models on a higher plan | No human-arbitrated record described |
| [Caucus](https://github.com/srinath-jukanti/caucus) | Local open-source tool, first released 2026-07-12. Agents argue in parallel and a chair weighs them. Every position and the overruled dissent go into a hash-chained JSONL log with its own published record format | Closest on durable dissent, and its log is tamper-evident where AIDR relies on version history. The chair is a model; no human arbiter is required, and the record comes from the tool |
| [Tokonomix Council MCP](https://www.npmjs.com/package/tokonomix-council-mcp) | MCP server, first published 2026-06-07 and missed by the first survey. Blind parallel answers, an independent judge model, disagreement detection, and a tool that relays a human verdict as feedback | The judge is a model; the human verdict is feedback to a hosted service, not the decision of record |
| [AI Counsel](https://github.com/blueman82/ai-counsel) | Open-source MCP server for multi-round deliberation; saves transcripts and a queryable decision graph | Models vote; no human arbitration |
| [Karpathy llm-council](https://github.com/karpathy/llm-council) | OSS prototype: council answers, anonymous peer ranking, chairman synthesis | Prototype pattern; same gaps, and chairman is a model, not a human |
| Council Mode (arXiv 2604.02923) | Research: heterogeneous parallel experts, synthesis enumerating consensus, disagreements, unique findings | Research architecture; AIDR is the artifact such systems could emit |
| Replacing Judges with Juries (Cohere) and multiagent debate literature | Evaluation research using model panels | Aggregate judgment is the output; disagreement is internal |

## Execution orchestrators

Execution-layer tools mechanically verify what ran and whether checks passed. AIDR records who held positions, who dissented, and who decided. The two audit trails are complementary.

| Project | What it is | Relationship to AIDR |
|---|---|---|
| [Ringer](https://github.com/NateBJones-Projects/ringer) | Parallel AI-agent swarm orchestrator. A manifest routes tasks to configurable engines, runs each worker in its own task directory, accepts only an executed check with exit code 0 as proof of success, retries a failure once with failure context, and records attempts in an evaluation log | Ringer can gather separate position files and mechanically run `aidr-assemble` plus `aidr-lint`; AIDR preserves the resulting positions and human arbitration. Ringer proves execution outcomes, while AIDR preserves decision authority and dissent. The worked integration is in [RECIPES.md](RECIPES.md#worked-example-a-ringer-swarm) |

## Code review tools

CodeRabbit, Qodo/PR-Agent, Greptile, Ellipsis, and Copilot code review are single-model or single-provider per repo as of mid-2026. None runs heterogeneous model families on the same diff and surfaces inter-model disagreement as the product. An AIDR GitHub Action was proposed for that gap and not built (see the roadmap in INTENT.md).

## Governance and audit standards

- FINOS AIR requires human approval before agent actions and detailed audit logging in financial services; a normative hook AIDR conformance claims can cite, and a candidate contribution venue.
- MCP governance today is gateways, registries, and policy layers (MCPManager, Tyk guidance). Deliberation servers now exist that save positions and disagreement (see Tokonomix and AI Counsel above). We found none that records a human arbiter's decision over them; an AIDR MCP server was proposed for that gap and not built (see the roadmap in INTENT.md).
- [DCP-07](https://docs.dcp-ai.org/specs/DCP-07/) (Conflict Resolution, part of the DCP-AI protocol) defines signed dispute and objection records and escalation from negotiation to arbitration panels to human appeal. It resolves conflicts between running agents and needs the protocol; human judgment is the last step rather than required for every decision.
- No project was found using git commit trailers or git notes for AI decision provenance. Open space.

## Contribute-over-compete posture

- AgDR: interop issue [#8](https://github.com/me2resh/agent-decision-record/issues/8) opened 2026-07-02, proposing cross-links and compatible overlapping frontmatter keys. The AgDR maintainer declined on 2026-09-20 and closed the issue; AgDR stays independent. Credit in SPEC.md section 9 is complete.
- ADR org (adr.github.io): the idea was to propose a listing alongside MADR and DRF as a related format. Not done.
- FINOS AIR: the idea was to map AIDR conformance claims (human-arbitrated, dissent-preserved) to AIR mitigation controls and propose AIDR as an evidence format. Not done.
