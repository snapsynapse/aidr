---
skill_bundle: aidr
file_role: reference
version: 3
version_date: 2026-12-27
previous_version: 2
change_summary: Follows SPEC.md v0.2.0 on transcribing the arbiter's dictation.
---

# Changelog

## v1.1.0 -- 2026-12-27

- SKILL.md v3: follow SPEC.md v0.2.0. A transcribed arbitration names the transcriber and identifies paraphrased passages, which the arbiter approves before they are recorded.
- No new platform test was run for this version.

## v1.0.1 -- 2026-09-05

- SKILL.md v2: distinguish empty scaffolds from conformant records; locate a trusted AIDR checkout when installed separately; preserve the distinction between structural checks and actual independence.
- Historical platform tests below apply to their recorded skill versions; no new end-to-end adoption claim is made.

## v1.0.0 -- 2026-07-05

- Initial versioned release. `SKILL.md` (v1) inventoried and hashed;
  no prior versions existed to record.
- Bundle originally landed the same day (commit `3da9db1`) at
  `skill/aidr/` (singular). Renamed to the canonical `skills/aidr/`
  (plural) later the same day during a repo-standards gap audit; the
  rename corrects a naming choice made on a factual error (the
  rationale recorded in AIDR-0004's Position prose — that `skills` was
  a gitignored path in this repo — turned out to be false; the
  `.gitignore` never contained such a pattern). The arbitrated decision
  itself (this repo is the skill's canonical home) is unaffected.
- `frontmatter_mode: minimal` chosen over the richer `metadata` block:
  the skill is explicitly designed to be read by non-Claude harnesses
  (Codex and others, per AIDR-0004's "no per-agent fork" resolution),
  so `SKILL.md`'s frontmatter stays name + description only, and this
  manifest is the sole version record.
