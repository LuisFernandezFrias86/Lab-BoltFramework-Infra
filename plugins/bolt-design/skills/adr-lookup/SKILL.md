---
name: adr-lookup
description: "Look up a project's Architecture Decision Records (ADRs) by reading the generated index `docs/adr/README.md` first and filtering by authoritative status, instead of reading the whole corpus. Use this whenever you need to answer what a project decided about a technical topic, justify or question an architecture choice, check whether something is already decided before implementing it, or resolve a mismatch between code and documented decisions — even if the person doesn't say the word 'ADR'. Triggers => 'what did we decide about', 'why do we use', 'is this already decided', 'is there an ADR for', 'what's the decision on', 'architecture decision', 'ADR', 'why did we choose', 'check existing decisions', 'find ADR', 'what does the architecture say about'."
---

# ADR lookup

## Why this skill exists

An ADR corpus that grows past a few dozen files stops being something an
agent can read end to end just to answer one question — and the real risk
isn't the token cost, it's that **not every ADR carries the same weight**.
Some are the project's current position; some were superseded; some were
proposed and never ratified. Citing a draft as if it were doctrine, or
dismissing a live decision because its status was misread, produces answers
that are **confident and wrong** — the worst outcome available.

The correct flow is: read the index (cheap), use `status` to decide what is
citable, and only then open the one or two ADRs that actually matter.

## Procedure

### 1. Read the index, not the corpus

Start with `docs/adr/README.md`. It is **generated** by
`.claude/skills/skill-bolt-adr/scripts/validate_adr_index.py` from each ADR's
front-matter, so its status column cannot silently drift from the body — the
validator's `--check` mode fails the build if it does. That is what makes it
trustworthy enough to filter on, unlike a hand-curated index.

The index groups ADRs by `category` and lists, for each one, the linked
`id`, title, `status`, and `date`. That is usually enough to know which one or
two files to open next.

### 2. Filter by status before reading anything else

Only one status is authoritative as the project's current position:

| `status`     | Citable? | How to treat it                                                  |
| ------------ | -------- | ---------------------------------------------------------------- |
| `accepted`   | Yes      | Current decision, adopted by the project.                        |
| `proposed`   | No       | Draft. Not doctrine, but worth **mentioning** (see below).       |
| `superseded` | No       | Replaced. Follow `superseded_by` and answer with the successor.  |
| `deprecated` | No       | No longer recommended, but not formally replaced. Flag as stale. |

Do not infer status from the filename or from whether code implementing the
decision already exists — only the `status` field says so, and treating
"there's code for it" as equivalent to "accepted" is exactly the kind of
confident-and-wrong answer this skill exists to avoid.

### 3. Open only the relevant ADRs

The front-matter gives you `status`, `date`, `supersedes`, `superseded_by`
and, when present, `decision_summary` — a single sentence stating the
decision without reading the rest of the file. Check there first: it is the
cheapest signal and does not depend on which heading the author used for the
decision.

If the ADR has no `decision_summary` (it is optional; older or unmigrated
ADRs may not have one) and the file is long, jump straight to the decision
section instead of reading top to bottom. **The heading used for the
decision, and for the status recap in the body, is not guaranteed to be a
single literal across every ADR in a project** — templates use `## Decision`,
`## Decision Outcome`, or similar, and the exact set in use depends on which
MADR template each ADR started from (see
`.claude/skills/skill-bolt-adr/templates/`). Grep for the pattern the project
actually uses rather than assuming one literal, for example:

```bash
grep -nE "^## (Decision( Outcome)?|Status)" docs/adr/ADR-*.md
```

If the index leaves you unsure which ADR covers your topic, search by content
before opening files blindly:

```bash
grep -ril "service bus" docs/adr/ADR-*.md
```

Needing to open more than three or four ADRs to answer one question is a
sign the question was too broad — narrow it or answer per topic area.

### 4. Cross-check against other sources, in this order

1. **Authoritative ADRs** (`accepted`) — these govern.
2. **The project's constitution / governance digest**, if one exists (e.g.
   `.boltf/memory/constitution.digest.md` in projects that adopted the Bolt
   constitution). If an ADR contradicts it, do not resolve that yourself —
   report it as a governance conflict.
3. **Supporting docs** (`docs/technical/`, `docs/architecture/`,
   `docs/design/`) — these explain and expand, they do not decide.

All of this is local files, so it works on any branch without depending on
an API.

## How to phrase the answer

Always cite the ADR with its `id`, `status`, and `date`, so the reader can
gauge how much weight the answer carries. A relative link
(`docs/adr/ADR-0019-...md`) saves the next lookup.

**Case 1 — there is a live decision.**

> Yes. **ADR-0019** (`accepted`, 2026-03-11) defines the messaging topology:
> [summary of the decision]. See `docs/adr/ADR-0019-messaging-topology.md`.

**Case 2 — only drafts exist.** Don't withhold the fact that a draft exists —
that's useful information, and losing that signal is exactly the design flaw
this skill exists to fix. But be explicit that it doesn't bind anything.

> There is no formally accepted decision on [topic]. There is an
> **ADR-0018** in `proposed` status (2026-02-26) that proposes [summary], but
> since it isn't accepted **it is not binding** — if you plan to rely on it,
> it should be promoted first.

**Case 3 — the decision was later replaced.**

> **ADR-0001** (`superseded`, 2026-01-26) originally established [decision],
> but it was superseded by **ADR-0038**, which [what changed]. Today,
> [synthesis of the current position].

**Case 4 — there is nothing.** Say so plainly and offer the next step: if the
question deserves a decision, that means creating an ADR (see the
`skill-bolt-adr` skill / `@Bolt ADR` agent).

## Mistakes to avoid

- **Reading the whole corpus "just in case."** It's expensive and doesn't
  improve the answer — the index already tells you where to look.
- **Trusting the body over the front-matter.** The front-matter is the
  source of truth; the generated index derives from it, not from the prose.
- **Assuming a single literal heading for the decision.** Different MADR
  templates use different headings for the same concept. Use
  `decision_summary` from the front-matter when it exists, or a
  multi-variant grep pattern when it doesn't.
- **Treating `proposed` as a decision.** This is the costliest mistake,
  because it reads just as convincingly as an accepted one.
- **Inferring status from the filename, or from code already existing.**
  Only the `status` field says what was actually decided.
- **Editing `docs/adr/README.md` by hand.** It is generated. If the index
  looks wrong, fix the ADR's front-matter and run
  `python .claude/skills/skill-bolt-adr/scripts/validate_adr_index.py`.

## Related

- **Skill**: `skill-bolt-adr` — creating ADRs (templates, front-matter
  fields, the index validator).
- **Agent**: `@Bolt ADR` — orchestrates ADR creation.
