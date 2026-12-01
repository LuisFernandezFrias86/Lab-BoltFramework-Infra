# ADR front-matter — reference

`docs/adr/README.md` is **generated** by
`.claude/skills/skill-bolt-adr/scripts/validate_adr_index.py` from the YAML
front-matter of each ADR. The front-matter is the source of truth; the body of
the ADR is for humans.

This reference — and the companion `adr-lookup` skill — exists for a single
reason: an ADR corpus grows past the point where an agent can afford to read
every file end to end just to answer "what did we decide about X?". Two things
make that affordable again: (1) a machine-checkable field (`status`) instead of
a free-text heading, and (2) an optional one-line `decision_summary` that says
the decision without opening the file.

## Full block

```yaml
---
id: ADR-0069
status: proposed
date: 2026-08-24
title: "Adopt PostgreSQL as the primary datastore"
category: TECH
decision_summary: "Use PostgreSQL for every new service; existing MySQL services migrate opportunistically."
supersedes: []
superseded_by: []
---
```

A **blank line** follows the closing `---`, then the `# ADR-0069: …` heading.

## Fields

| Field              | Required                                     | Rule                                                                       |
| ------------------ | -------------------------------------------- | -------------------------------------------------------------------------- |
| `id`               | Yes                                          | `ADR-NNNN`, four digits, matching the filename (legacy `ADR-NNN` accepted) |
| `status`           | Yes                                          | Closed vocabulary (see below)                                              |
| `date`             | Yes                                          | `YYYY-MM-DD` **of the decision**, not of the implementation                |
| `title`            | Yes                                          | Quoted; consistent with the body's H1                                      |
| `category`         | Yes                                          | Free text — see "`category` is not a closed vocabulary" below              |
| `decision_summary` | Recommended for new ADRs, optional otherwise | One sentence, no markdown; see dedicated rule below                        |
| `supersedes`       | Yes                                          | List, possibly empty. Reciprocal of the other ADR's `superseded_by`        |
| `superseded_by`    | Yes                                          | List. Required if `status` is `superseded`                                 |

### `decision_summary`: the decision without opening the file

Every MADR template puts the actual decision somewhere in the middle of the
document (`## Decision`, `## Decision Outcome`, or similar — the exact heading
differs by template, see `templates/`). A large ADR corpus means an agent that
greps for one literal heading silently misses whatever ADRs use another one.
`decision_summary` sidesteps the problem: it lives in the one place the
validator forces to be structurally consistent across every template.

Rules:

- One sentence, imperative mood (`"Use X instead of Y because…"`), no line
  breaks.
- No markdown (no bold, links, or backticks): it is a single-line YAML string.
- ~220 characters max. If the decision does not fit in one sentence, it
  probably needs to be split into two ADRs.
- **Recommended for every new ADR** (the `skill-bolt-adr` skill should prompt
  for it when scaffolding a new file). **Optional for ADRs written before this
  field existed** — the validator accepts its absence; do not do a
  drive-by rewrite of an unrelated ADR just to add it.
- The validator
  (`.claude/skills/skill-bolt-adr/scripts/validate_adr_index.py`) treats it as
  optional: if present, it checks that it is a single non-empty line within the
  length limit, but does not fail if it is missing. Keeping it optional at the
  script level is what lets a project adopt front-matter incrementally instead
  of needing a one-shot migration of every existing ADR.

### `date`: decision date, not implementation date

If a project's workflow tends to decide on one date and merge the
implementation later, the front-matter `date` is the date the decision was
made; an implementation date, if it matters, belongs in the body. Conflating
the two makes the generated index sort incorrectly and "when did we agree to
this?" stops having a reliable answer.

### `category` is not a closed vocabulary

Unlike `status`, the validator does **not** reject an unknown `category`
value — it just groups the index by whatever values are present. The MADR
templates suggest `ARCH | TECH | DATA | SEC | INT | INFRA` as a starting point
(`.claude/skills/skill-bolt-adr/scripts/validate_adr_index.py` recognizes those
six and gives them a friendlier label in the generated index), but a project is
free to replace this with its own domain taxonomy — the way a project with a
large ADR corpus organized around business domains might use section names
instead of a generic technical taxonomy. If you do that, keep the values
consistent (same literal string) across every ADR in the same domain so the
index groups them together instead of scattering near-duplicate headings.

## `status` vocabulary

| `status`     | Authoritative? | Meaning                                             |
| ------------ | -------------- | --------------------------------------------------- |
| `accepted`   | Yes            | Current decision, adopted by the project            |
| `proposed`   | **No**         | Documented but **not** yet ratified                 |
| `deprecated` | No             | No longer recommended, but not formally replaced    |
| `superseded` | No             | Fully replaced by another ADR (see `superseded_by`) |

"Authoritative" means: an agent or teammate can cite this ADR as the project's
current position without further verification. Everything else needs a caveat
("this was proposed but never ratified", "this is superseded by ADR-00NN") when
cited.

### Being implemented is not the same as being accepted

The temptation, especially when normalizing an inherited corpus, is to bump
any `proposed` ADR whose code already exists to `accepted`. Resist that as a
side effect of an unrelated task: `proposed` describes **governance state**,
not the state of the repository. Code existing does not mean anyone ratified
the decision — it may mean the opposite, that it was implemented without ever
closing the loop. Changing the status is a human decision; what an agent
should do is **surface** the discrepancy for a human to resolve.

## Changing the status of an existing ADR

This is the most common edit and the one most likely to leave the corpus
half-updated, because it is easy to touch only one of the two places status
lives:

1. Update `status` in the front-matter.
2. Update the `## Status` (or equivalent) heading in the body to say the same
   thing.
3. If moving to `superseded`, fill in `superseded_by` **and** add this ADR to
   the `supersedes` list of the ADR that replaces it. The two lists are
   reciprocal, and the validator checks both directions: touching only one
   file fails validation.
4. Regenerate the index:
   `python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py`
5. Verify:
   `python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py --check`
   should exit 0.

"Extends", "refines" or "complements" are **not** `supersedes`. Reserve that
relationship for when the new ADR fully or partially voids what the previous
one said.

## Verified gotchas

**Write the file as UTF-8 without a BOM.** If an ADR file has a BOM and you
prepend front-matter above the existing `# ADR-NNNN` heading, the BOM ends up
mid-file, right before the `#`, and markdownlint stops recognizing the H1 —
one error per affected file, easy to miss in bulk edits. In PowerShell,
`Set-Content` and `>` both add a BOM by default; use
`[System.IO.File]::WriteAllText($path, $text, (New-Object System.Text.UTF8Encoding $false))`
to write UTF-8 without one, or `Set-Content -Encoding utf8NoBOM` on
PowerShell 6+.

**`title` counts as the document title for markdownlint.** If your project's
markdownlint config does not already account for a YAML `title` front-matter
key, `# ADR-NNNN: …` in the body may be flagged as a second H1 (`MD025`). Set
`"MD025": { "front_matter_title": "" }` in `.markdownlint.json` to disable
front-matter-aware title detection.

**Never rename or move files under `docs/adr/`.** Other documents and the
generated index itself link to ADRs by filename; renaming breaks those links
silently (markdown link checkers do not always catch relative links that still
resolve to _a_ file, just not the right one).

## Commands

```bash
# Next free ADR number
.claude/skills/skill-bolt-adr/scripts/get-next-adr-number.sh
# or, on Windows:
.\.claude\skills\skill-bolt-adr\scripts\Get-NextAdrNumber.ps1

# Regenerate the index after creating or editing an ADR
python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py

# Validate without writing (what a pre-commit hook or CI job should run)
python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py --check

# Machine-readable dump, useful to inspect ids and spot gaps
python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py --json
```
