# Choosing a diagram for IT work

Start from the question the reader must answer, then pick the type. Check the
[catalog](catalog.md) for status and minimum version before using a beta type.

## By question

| Reader's question                         | First choice                                          | Alternatives                                                       |
| ----------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ |
| Which systems and boundaries exist?       | C4 (`C4Context`, `C4Container`, …)                    | `architecture-beta` for cloud resources; `block` for fixed layers  |
| What happens, in what order, who acts?    | `flowchart` (decisions), `sequenceDiagram` (messages) | `swimlane-beta` for team handoffs; `stateDiagram-v2` for lifecycle |
| What shape do data and contracts have?    | `erDiagram` (persistence), `classDiagram` (objects)   | `packet` for binary fields; `requirementDiagram` for traceability  |
| What changes over time, how much flows?   | `gantt` (duration), `timeline` (milestones)           | `xychart` for metrics; `sankey` for quantities between stages      |
| What should we prioritise or investigate? | `quadrantChart` (two criteria)                        | `radar-beta`, `ishikawa-beta`, `cynefin-beta`, `wardley-beta`      |
| How is the repository or IaC organised?   | `treeView-beta`                                       | `mindmap` for early, loose grouping                                |
| How does an agentic system work?          | `agentflow-beta`                                      | `sequenceDiagram` for one concrete run                             |

## By discipline

| Discipline             | Typical diagrams                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Development            | `sequenceDiagram`, `classDiagram`, `erDiagram`, `stateDiagram-v2`, `gitGraph`, `railroad-*-beta`                 |
| Architecture           | C4 levels, `architecture-beta`, `block`, `eventmodeling`, `usecase-beta`, `requirementDiagram`                   |
| Operations and SRE     | `flowchart` (runbooks), `stateDiagram-v2` (incident lifecycle), `xychart` (SLO), `ishikawa-beta`, `cynefin-beta` |
| Maintenance and change | `gantt` (change windows), `timeline`, `kanban`, `quadrantChart` (technical debt)                                 |
| Infrastructure         | `architecture-beta`, `C4Deployment`, `packet`, `treeView-beta` (IaC modules)                                     |
| Platform and FinOps    | `sankey` (cost flows), `treemap-beta` (quota/budget), `pie`, `radar-beta` (maturity), `wardley-beta`             |
| Product and UX         | `journey`, `usecase-beta`, `mindmap`, `swimlane-beta`                                                            |

## Rules that apply to every choice

- Keep one question per diagram. If it needs more than ~12–15 nodes for slides, or ~50 for
  reference docs, split it.
- When exact data matters, keep the diagram next to its source (IaC, OpenAPI, schema, telemetry,
  Git, tracker). A hand-drawn view is not a synchronised view of production.
- Prefer a stable type for long-lived or contractual documentation. Use a beta type when it is
  clearly the better fit and the target renderer supports it; say so in the surrounding text.
- If the host's Mermaid version is unknown, prefer types without `-beta` and without a recent
  "Since" version in the [catalog](catalog.md).
