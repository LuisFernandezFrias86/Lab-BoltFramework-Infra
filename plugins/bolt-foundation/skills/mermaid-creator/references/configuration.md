# Configuration, theming and export

Applies to Mermaid.js and Mermaid CLI (`mmdc`). Pele uses CSS variables instead; see
[pele-avanade.md](pele-avanade.md).

Sources: [Theming](https://mermaid.js.org/config/theming.html),
[Layouts](https://mermaid.js.org/config/layouts.html),
[Accessibility](https://mermaid.js.org/config/accessibility.html),
[mermaid-cli](https://github.com/mermaid-js/mermaid-cli).

## Frontmatter

Put configuration in YAML frontmatter at the very top of the `.mmd` file, before the diagram
header. Precedence, highest first: the diagram's frontmatter (or `%%{init}%%` directive), then
`mermaid.initialize()`, then the per-diagram default, then the global default.

```mermaid
---
title: Order flow
config:
  theme: neutral
  look: classic
  layout: dagre
---
flowchart LR
    A[Order] --> B[Payment] --> C[Shipping]
```

A value can be scoped to one diagram type with its config key (`flowchart`, `sequence`, `class`,
`state`, `er`, `requirement`, `usecase`, `swimlane`, `venn`, `agentflow`):

```yaml
config:
  flowchart:
    look: handDrawn
```

## Themes (Mermaid v12)

| Theme                              | Use                                                          |
| ---------------------------------- | ------------------------------------------------------------ |
| `redux-color` / `redux-dark-color` | Categorical colour per item; default for the v12 types below |
| `redux` / `redux-dark`             | Same geometry, monochrome; colour only where you assign it   |
| `neo` / `neo-dark`                 | Flatter look; pair with `look: neo`                          |
| `default`                          | Classic look; default for all other types                    |
| `neutral`                          | Black-and-white, printable documents                         |
| `dark`                             | Dark pages; also set `darkMode: true` in `themeVariables`    |
| `forest`                           | Green palette                                                |
| `base`                             | **Only theme customisable with `themeVariables`**            |

Since v12.0.0 `flowchart`, `swimlane`, `class`, `er`, `requirement`, `sequence`, `state`,
`usecase`, `venn` and `agentflow` default to `theme: redux-color` and `look: neo`. To get the
pre-v12 appearance back:

```yaml
config:
  theme: default
  look: classic
```

Looks: `classic`, `neo`, `handDrawn`.

## Custom colours with `base`

`themeVariables` only work with `theme: base`, and only accept hex colours (`#ff0000`, not
`red`). Derived colours (borders, secondary, tertiary) are calculated from the ones you set.

Neutral house style (the previous default of this skill), suitable for GitHub, Confluence and
VS Code previews:

```yaml
config:
  theme: base
  themeVariables:
    primaryColor: "#4f46e5"
    primaryTextColor: "#ffffff"
    primaryBorderColor: "#3730a3"
    lineColor: "#6b7280"
    secondaryColor: "#f3f4f6"
    tertiaryColor: "#e0e7ff"
    background: "#ffffff"
    fontSize: "14px"
```

Common variables: `darkMode`, `background`, `fontFamily`, `fontSize`, `primaryColor`,
`primaryTextColor`, `primaryBorderColor`, `secondaryColor`, `tertiaryColor`, `lineColor`,
`textColor`, `mainBkg`, `noteBkgColor`, `noteTextColor`. Diagram-specific variables are listed in
the theming page.

Use a custom palette only when the destination needs it (brand deliverables, slides). In
repository Markdown, the default theme follows the renderer of the host (GitHub, Azure DevOps,
VS Code) and is usually the safest choice.

## Layout

| Layout         | Use                                                                  |
| -------------- | -------------------------------------------------------------------- |
| `elk`          | Dense graphs; fewer crossings. Variants: `elk.stress`, `elk.mrtree`… |
| `dagre`        | Classic layered layout                                               |
| `cose-bilkent` | Force-directed; mindmap default                                      |
| `tidy-tree`    | Hierarchies; needs `@mermaid-js/layout-tidy-tree`                    |

The official pages disagree on the v12 default: _Layouts_ says ELK is bundled and is the default
for flowchart, state, class, ER, requirement, use case and agentflow; _Theming_ says the global
default is `dagre` and that an unregistered layout falls back to `dagre`. The _tiny_ build omits
ELK. Set `layout` explicitly when the result must be reproducible across renderers.

## Styling inside the diagram

```mermaid
flowchart LR
    classDef done fill:#dcfce7,stroke:#15803d,color:#14532d
    classDef todo fill:#f3f4f6,stroke:#6b7280,color:#111827
    A[Auth]:::done --> B[Billing]:::todo
    style B stroke-dasharray: 4 3
    linkStyle 0 stroke:#6b7280,stroke-width:2px
```

- `classDef` + `:::class` for reusable styles; `style` for one node; `linkStyle N` by edge index.
- `%%` starts a comment line.
- Check text contrast (WCAG AA 4.5:1) whenever you set `fill`.
- `click` callbacks and links are disabled under the default `securityLevel: strict`.

## Accessibility

Add a title and description to every diagram that will be published:

```mermaid
flowchart LR
    accTitle: Deployment pipeline
    accDescr: Build, test and deploy stages with a manual approval before production.
    Build --> Test --> Approve --> Deploy
```

Multi-line description: `accDescr { ... }` without a colon. Mermaid writes them as `<title>` and
`<desc>` in the SVG; `mmdc` also uses them as alt text when transforming Markdown.

## Export with Mermaid CLI

```shell
npm install -g @mermaid-js/mermaid-cli
mmdc -i diagram.mmd -o diagram.svg
mmdc -i diagram.mmd -o diagram.png -t neutral -b transparent
mmdc -i diagram.mmd -o diagram.png --size 2000
mmdc -i diagram.mmd -o diagram.svg --cssFile extra.css
mmdc -i diagram.mmd -o diagram.svg --iconPacks @iconify-json/logos
mmdc -i README.template.md -o README.md
```

- `-t` theme, `-b` background (`transparent` for slides), `-w`/`-H` viewport size.
- `--size` sets the PNG's larger dimension; it may need `useMaxWidth: true`.
- With a Markdown input, `mmdc` renders each `mermaid` block to an SVG and links it.
- Before using v12-only types, check in the mermaid-cli release notes which Mermaid version your
  `mmdc` bundles.
