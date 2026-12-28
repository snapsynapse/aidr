# AIDR conformance suite

A conformance suite for the reference tools. `run.mjs` covers the linter
(`tools/aidr-lint.mjs`) and delegates to `assemble.test.mjs` for the assemble tool
(`tools/aidr-assemble.mjs`). It runs the linter as shipped and checks two things the
everyday `PASS` output cannot:

1. Every invalid record is rejected on its specific rule (not just rejected somehow).
2. Every valid record earns exactly the claim set it should, no more, no fewer.

The linter backs all three conformance claims in SPEC.md section 7, so a checker that
was only ever run against passing files is untested where it matters. This suite closes
that gap.

## Run

Literal
```bash
node tests/run.mjs
```

Exit 0 when every check passes, 1 otherwise. Zero dependencies (Node built-ins only).

## Layout

- `fixtures/invalid/` — one record per error branch in the linter. Each MUST fail, and
  its filename names the rule under test. `AIDR-99-bad-id.md` deliberately carries a
  malformed id; its filename matches that id so only the id-format rule fires.
  `AIDR-01341-filename-number-differs.md` carries id `AIDR-0134` on purpose.
- `fixtures/valid/` — purpose-built records that MUST pass with a stated claim set.
- Command-line cases (nothing to check, duplicate IDs, bad paths, line endings, control
  codes, large input) are built in a throwaway temp dir by `run.mjs`, because git or an
  editor could normalize them as files.
- `fixtures/assemble/` — inputs for the assemble tool suite: a brief, a good positions
  dir (two providers, one embedded objection), and two malformed positions dirs. Hostile
  inputs are built on the fly. The
  suite writes assembled output to a throwaway temp dir, never to `decisions/`, and
  is also runnable standalone: `node tests/assemble.test.mjs`.
- The suite also re-checks shipped records/templates in the repo (`examples/`,
  `templates/`, `decisions/`) as a regression guard.

## Adding a case

When you add or change a rule in `aidr-lint.mjs`, add a fixture here in the same change:
a minimal record that isolates the rule, plus a row in the `invalid` or `valid` table in
`run.mjs`. Conformance is defined by SPEC.md; this suite pins the reference tool to it.
