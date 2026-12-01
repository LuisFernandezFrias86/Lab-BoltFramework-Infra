---
name: mermaid-creator
description: "Create, choose and render Mermaid diagrams for IT work: development, architecture, operations, infrastructure and platform. Covers all Mermaid diagram types, including beta ones (flowchart, sequence, class, state, ER, C4, architecture, block, gantt, timeline, gitGraph, kanban, sankey, xychart, treemap, packet, radar, wardley, swimlane, agentflow and more). Use whenever the user asks to create, draw, visualise or document something as a diagram ('add a diagram', 'show the flow', 'document the architecture', 'draw the data model', 'show module status') or to export a diagram to SVG/PNG, even if Mermaid is not mentioned. Includes an optional Pele mode for Avanade-branded SVG/PNG output."
---

# Mermaid Creator

Write Mermaid diagrams that answer one question for one audience, validate them, and export them
when needed.

## Workflow

1. **Pick the type** from the reader's question with [selection-it.md](references/selection-it.md).
   Check status and minimum version in [catalog.md](references/catalog.md) before using a beta type.
2. **Write a `.mmd` file** (or a fenced `mermaid` block) using the type reference below. Copy a
   starting point from `assets/examples/`.
3. **Pick the renderer** and say which one you validated against:
   - Markdown rendered by GitHub, Azure DevOps or VS Code → keep the block; the host renders it.
   - Static SVG/PNG with standard Mermaid → Mermaid CLI, see
     [configuration.md](references/configuration.md#export-with-mermaid-cli).
   - Avanade-branded SVG/PNG or the user asks for Pele → [pele-avanade.md](references/pele-avanade.md).
4. **Validate**: render it, fix syntax errors, and read the result at its real size.

## Type references

| Type                                                                                  | Use for                                                     | Reference                                     |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------- |
| C4                                                                                    | System context, containers, components, deployment          | [c4.md](references/c4.md)                     |
| `architecture-beta`                                                                   | Cloud resources and their connections                       | [architecture.md](references/architecture.md) |
| `flowchart`                                                                           | Processes, decisions, runbooks, pipelines, module overviews | [flowchart.md](references/flowchart.md)       |
| `sequenceDiagram`                                                                     | API calls, integrations, message order                      | [sequence.md](references/sequence.md)         |
| `classDiagram`                                                                        | Domain and object models, design patterns                   | [class.md](references/class.md)               |
| `stateDiagram-v2`                                                                     | Lifecycles and state machines                               | [state.md](references/state.md)               |
| `erDiagram`                                                                           | Database schemas                                            | [er.md](references/er.md)                     |
| gantt, pie, gitGraph, journey, quadrant, timeline, mindmap, requirement               | Planning, history, prioritisation                           | [other-types.md](references/other-types.md)   |
| block, packet, kanban, sankey, xychart, treemap, radar, wardley, swimlane, agentflow… | Newer and beta types                                        | [newer-types.md](references/newer-types.md)   |

Theming, layout, styling, accessibility and export: [configuration.md](references/configuration.md).

Load only the reference you need.

## Quick start

```mermaid
flowchart TD
    accTitle: Request validation
    accDescr: Valid requests are processed; invalid ones return an error.
    A[Request] --> B{Valid?}
    B -->|Yes| C[Process]
    B -->|No| D[Return error]
```

## Rules

- One question per diagram. Split before ~12–15 nodes on slides or ~50 in reference documents.
- Short, specific labels; IDs alphanumeric plus underscore.
- Multiline labels: use `<br/>` inside double quotes, `A["Line 1<br/>Line 2"]`. Never `\n`.
- Prefer stable types for long-lived documentation. When you use a beta type, say so and confirm
  the target renderer supports it.
- Add `accTitle` and `accDescr` to published diagrams.
- Do not force a theme. Mermaid v12 already styles the common types with `redux-color`/`neo`;
  use `theme: base` with `themeVariables` only when the destination needs specific colours.
- When colour carries meaning (status, ownership), check text contrast (4.5:1) and add a legend
  or label; never rely on colour alone.
- Keep the `.mmd` source next to the documentation it supports and commit it with any export.

## Functional module overview

For a single view of modules, their implementation status and dependencies use `flowchart TB`
with one `subgraph` per area and `style` (or `classDef`) colours for status. See the
[canonical pattern](references/flowchart.md#functional-module-overview-canonical-pattern).

## Examples

- `assets/examples/catalog/`: one IT example for each of the 32 types in the catalog, rendered
  with Pele 1.13.0.
- `assets/examples/{flowchart,sequence,class,state,er,other}/`: 74 examples of syntax variants.

## Troubleshooting

- **Parse error**: check the header keyword (some types need `-beta`), unclosed quotes, and
  reserved words such as `end` used as node IDs.
- **Unknown diagram type**: the renderer bundles an older Mermaid. Use a stable alternative from
  the catalog or render with Mermaid CLI or Pele.
- **Crowded layout**: split the diagram, change direction (`LR`/`TB`), or set `layout: elk`.
- **Different look between hosts**: each renderer applies its own Mermaid version and theme;
  validate on the destination.
