# Pele + Avanade rendering mode

Optional mode for branded SVG/PNG output. Use it when the user asks for Pele, the Avanade look,
or polished static diagrams for slides and documents. For Markdown that GitHub, Azure DevOps or
VS Code render live, keep the `.mmd` source in the Markdown and skip this mode.

[Pele](https://github.com/obsidianmd/pele) (MIT) renders Mermaid to SVG with its own layout and
CSS variables. The Avanade tokens are in [tokens.json](../assets/pele-avanade/tokens.json), copied
from `@ava-innersource/slidev-theme-base` 0.0.8, which is not on the public npm registry.

## Workflow

1. Define the audience and the question the diagram answers; choose the type with
   [selection-it.md](selection-it.md). For slides keep to ~12–15 nodes and short labels.
2. Write the `.mmd` source. Do not add Mermaid `theme` frontmatter for colour: Pele ignores
   Mermaid themes and styles with `--pele-*` variables.
3. Install the pinned renderer once, outside the repository you are documenting:

   ```shell
   cd <skill-dir>/scripts
   npm install
   ```

4. Render one file or a folder:

   ```shell
   node render-pele.mjs diagram.mmd --out out/
   node render-pele.mjs diagrams/ --out out/ --no-png
   ```

   The script injects the Avanade variables into the root `<svg>`, darkens series colours that
   carry white text until they reach 4.5:1, resolves CSS variables before rasterising the PNG on
   white, and fails if the source or the SVG text contains leftover tokens (default
   `*** Begin Patch`, `*** End Patch`, `DUMMY`; override with `--forbid a,b`).

5. Open the SVG at its real publication size and check legibility. If Pele rejects a type, report
   it; do not silently switch renderer.
6. Deliver the `.mmd`, the SVG (preferred, scalable) and the PNG if the destination needs it.

## Visual direction

| Role                            | Token                                                  | Value     |
| ------------------------------- | ------------------------------------------------------ | --------- |
| Background, surfaces            | white                                                  | `#ffffff` |
| Text                            | black-80                                               | `#333333` |
| Secondary text                  | black-60                                               | `#666666` |
| Alternate surface               | black-10                                               | `#e5e5e5` |
| Borders, accent (non-text only) | orange                                                 | `#ff5800` |
| Lines and relationships         | purple                                                 | `#890078` |
| Series 1–8                      | orange, purple, aqua, blue, green, gold, pink, scarlet |           |

Contrast on white: `#333333` 12.6:1 and `#666666` 5.7:1 pass WCAG AA; orange `#ff5800` is 3.16:1,
so it is used only for borders and accents, never for body text. Darkened series values produced
by the script are rendering adjustments, not official brand tokens.

Use colour as a signal: one accent, purple for relationships, other series only where they encode
meaning.

## Verification scope

The style was checked against the craft-floor and contrast criteria of the Impeccable design
skill and inspected visually on all 32 examples in
[assets/examples/catalog](../assets/examples/catalog). A full `/impeccable critique` was not run:
its procedure targets interactive interfaces (detector, browser evidence) and does not apply to
static SVG. State this scope when you present results.

## Compatibility and limits

Pele 1.13.0 renders all 32 types in the [catalog](catalog.md). Its documented limits
([compatibility](https://pele.run/compatibility), [security](https://pele.run/security#limits)):

- Own layout: positions, spacing and edge routes can differ from Mermaid.js, GitHub or `mmdc`.
  Do not promise visual parity.
- Labels support line breaks, bold and italic SVG text; arbitrary HTML is not rendered.
- JavaScript `click` callbacks are ignored.
- External icons and MathJax/KaTeX need a registered resolver; Architecture and TreeView ship
  their built-in symbols.
- Default limits: 50,000 source characters, 4,000,000 SVG characters, 5,000 edges in flowchart
  and agentflow.
- No ZenUML or other external Mermaid plugins.

The SVG keeps `var(--pele-*)` references with the values inlined on the root element; viewers
that ignore CSS custom properties should receive the PNG.
