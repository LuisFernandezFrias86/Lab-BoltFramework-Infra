# Mermaid diagram catalog

All diagram types built into Mermaid, checked against the official syntax pages linked in each row
(Mermaid 12.x, Pele 1.13.0). "Not stated" means the official page does not publish the version
that introduced the type; do not infer one.

Status matters: **beta** grammars can change between minor releases and some hosts (GitHub,
Azure DevOps, Confluence, older `mmdc`) ship older Mermaid versions that do not recognize them.
Before choosing a beta or recent type, confirm the renderer version of the target host.

## Contents

- [Structure and behavior](#structure-and-behavior)
- [Data, planning and metrics](#data-planning-and-metrics)
- [Architecture and platform](#architecture-and-platform)
- [Analysis and strategy](#analysis-and-strategy)
- [Not built in](#not-built-in)

## Structure and behavior

| Type                                                                                | Status | Since      | Header                                                                           | Use for                                                   | Avoid for → use instead                                                     |
| ----------------------------------------------------------------------------------- | ------ | ---------- | -------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------- |
| [Flowchart](https://mermaid.js.org/syntax/flowchart.html)                           | stable | not stated | `flowchart` (alias `graph`)                                                      | Processes, decisions, CI/CD, recovery paths               | Timed interactions → `sequenceDiagram`; lifecycles → `stateDiagram-v2`      |
| [Sequence](https://mermaid.js.org/syntax/sequenceDiagram.html)                      | stable | not stated | `sequenceDiagram`                                                                | Calls between APIs, services, users and external systems  | Static topology → C4 or `architecture-beta`                                 |
| [Class](https://mermaid.js.org/syntax/classDiagram.html)                            | stable | not stated | `classDiagram`                                                                   | Classes, interfaces, inheritance, OO/DDD design           | Physical schema → `erDiagram`; deployment → `C4Deployment`                  |
| [State](https://mermaid.js.org/syntax/stateDiagram.html)                            | stable | not stated | `stateDiagram-v2` (also `stateDiagram`)                                          | Lifecycles of resources, requests, deployments            | Task lists without transitions → `flowchart` or `kanban`                    |
| [Entity relationship](https://mermaid.js.org/syntax/entityRelationshipDiagram.html) | stable | not stated | `erDiagram`                                                                      | Persisted entities, keys, cardinality                     | Behavior → `classDiagram`; event flows → `sequenceDiagram`                  |
| [Requirement](https://mermaid.js.org/syntax/requirementDiagram.html)                | stable | not stated | `requirementDiagram`                                                             | Tracing requirements to elements and verification         | Source of truth for requirements → keep it in the ALM tool                  |
| [User journey](https://mermaid.js.org/syntax/userJourney.html)                      | stable | not stated | `journey`                                                                        | Steps and sentiment of a person doing a task              | Backend calls → `sequenceDiagram`; team handoffs → `swimlane-beta`          |
| [Use case](https://mermaid.js.org/syntax/usecase.html)                              | beta   | v12.0.0    | `usecase-beta`                                                                   | Actors and functional scope before API design             | Execution order or acceptance criteria → `sequenceDiagram`, Gherkin         |
| [Swimlane](https://mermaid.js.org/syntax/swimlanes.html)                            | beta   | v11.16.0   | `swimlane-beta`                                                                  | Processes with handoffs between teams, operators, systems | Service messages → `sequenceDiagram`; single actor → `flowchart`            |
| [Event Modeling](https://mermaid.js.org/syntax/eventmodeling.html)                  | stable | v11.15.0   | `eventmodeling`                                                                  | Commands, events, views and rules over time               | Network calls or traces → `sequenceDiagram`                                 |
| [Railroad](https://mermaid.js.org/syntax/railroad.html)                             | beta   | v11.16.0   | `railroad-beta`, `railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta` | Small DSL, filter or protocol grammars                    | Business workflows → `flowchart`                                            |
| [Packet](https://mermaid.js.org/syntax/packet.html)                                 | stable | v11.0.0    | `packet`                                                                         | Header fields, sizes and bit offsets                      | Network topology → `architecture-beta`; packet exchange → `sequenceDiagram` |

## Data, planning and metrics

| Type                                                               | Status | Since      | Header                               | Use for                                                       | Avoid for → use instead                                                  |
| ------------------------------------------------------------------ | ------ | ---------- | ------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Gantt](https://mermaid.js.org/syntax/gantt.html)                  | stable | not stated | `gantt`                              | Change windows, maintenance, milestones with dependencies     | Dated events without duration → `timeline`; current work → `kanban`      |
| [Timeline](https://mermaid.js.org/syntax/timeline.html)            | stable | not stated | `timeline`                           | Platform milestones, architecture changes, incident history   | Durations, capacity, dependencies → `gantt`                              |
| [Git graph](https://mermaid.js.org/syntax/gitgraph.html)           | stable | not stated | `gitGraph`                           | Branching, merge, release and hotfix strategy                 | Release calendar → `gantt`/`timeline`                                    |
| [Kanban](https://mermaid.js.org/syntax/kanban.html)                | stable | not stated | `kanban`                             | Small snapshot of migration or release work state             | Live boards or flow metrics → the real tracker                           |
| [Pie](https://mermaid.js.org/syntax/pie.html)                      | stable | not stated | `pie`                                | Composition of one total with few exclusive categories        | Many categories or precise comparison → `xychart`; hierarchy → `treemap` |
| [XY chart](https://mermaid.js.org/syntax/xyChart.html)             | stable | not stated | `xychart` (Pele also `xychart-beta`) | Numeric series: latency, errors, cost per period              | Qualitative state; two-criteria ranking → `quadrantChart`                |
| [Sankey](https://mermaid.js.org/syntax/sankey.html)                | stable | v10.3.0    | `sankey` (Pele also `sankey-beta`)   | Quantified flows: cloud cost, traffic, messages               | Flows without values → `flowchart`; pure hierarchy → `treemap-beta`      |
| [Treemap](https://mermaid.js.org/syntax/treemap.html)              | beta   | not stated | `treemap-beta` (Pele also `treemap`) | Budget, quota or storage by level; area shows proportion      | Negative values, deep trees, precise comparison → `xychart` or a table   |
| [Radar](https://mermaid.js.org/syntax/radar.html)                  | beta   | v11.6.0    | `radar-beta`                         | A few services compared on several maturity/SLO axes          | Many series or exact values → table or `xychart`                         |
| [Quadrant chart](https://mermaid.js.org/syntax/quadrantChart.html) | stable | not stated | `quadrantChart`                      | Prioritizing services, debt or risks on two explicit criteria | Exact measurements or time series → `xychart`                            |

## Architecture and platform

| Type                                                            | Status | Since      | Header                                                                 | Use for                                                       | Avoid for → use instead                                           |
| --------------------------------------------------------------- | ------ | ---------- | ---------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------- |
| [C4](https://mermaid.js.org/syntax/c4.html)                     | stable | not stated | `C4Context`, `C4Container`, `C4Component`, `C4Dynamic`, `C4Deployment` | Context, containers, components, deployment; one level a view | Mixing levels; detailed cloud resources → `architecture-beta`     |
| [Architecture](https://mermaid.js.org/syntax/architecture.html) | beta   | v11.1.0    | `architecture-beta`                                                    | Cloud and CI/CD resources grouped by platform boundary        | Contractual or long-lived docs → C4                               |
| [Block](https://mermaid.js.org/syntax/block.html)               | stable | not stated | `block` (Pele also `block-beta`)                                       | Layers or modules with author-controlled placement            | Flows needing automatic layout → `flowchart`                      |
| [TreeView](https://mermaid.js.org/syntax/treeView.html)         | beta   | v11.14.0   | `treeView-beta`                                                        | Folder, package, IaC and repository module trees              | Proportions → `treemap-beta`; branching processes → `flowchart`   |
| [Mindmap](https://mermaid.js.org/syntax/mindmap.html)           | stable | not stated | `mindmap`                                                              | Early discovery of capabilities, risks, topics                | Dependencies, order or cardinality: a mindmap cannot express them |
| [Agentflow](https://mermaid.js.org/syntax/agentflow.html)       | beta   | v12.0.0    | `agentflow-beta`                                                       | Agents, tasks, tools, references and failure paths            | Non-agentic applications → `flowchart`/`sequenceDiagram`          |

## Analysis and strategy

| Type                                                      | Status | Since    | Header                                 | Use for                                                        | Avoid for → use instead                                         |
| --------------------------------------------------------- | ------ | -------- | -------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| [Ishikawa](https://mermaid.js.org/syntax/ishikawa.html)   | beta   | v11.12.3 | `ishikawa-beta` (Pele also `ishikawa`) | Root-cause workshops: grouping hypotheses for an incident      | Proving causality → incident evidence and a reviewed fault tree |
| [Venn](https://mermaid.js.org/syntax/venn.html)           | beta   | v11.12.3 | `venn-beta`                            | Overlap of small sets: shared permissions, team responsibility | Exact or complex membership → access matrix or table            |
| [Wardley map](https://mermaid.js.org/syntax/wardley.html) | beta   | v11.14.0 | `wardley-beta`                         | Value chain and evolution for build/buy and platform strategy  | As-deployed architecture → C4 or `architecture-beta`            |
| [Cynefin](https://mermaid.js.org/syntax/cynefin.html)     | beta   | v11.16.0 | `cynefin-beta`                         | Classifying a problem before choosing an operational response  | Service metrics or runbooks → incident management process       |

## Not built in

- **ZenUML** is an external plugin, not a built-in type. Pele does not support it or any other
  external plugin.
- Pele's `info` directive is not a diagram type.

Minimal working sources for every type above live in [`assets/examples/`](../assets/examples/);
short syntax notes for newer and beta types are in [newer-types.md](newer-types.md).
