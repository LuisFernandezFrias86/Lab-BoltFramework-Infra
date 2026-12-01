# Newer and beta diagram types

Short syntax notes for types that the per-type references do not cover. Each example is the
source in [`assets/examples/catalog/`](../assets/examples/catalog/) and renders with Pele 1.13.0
(Mermaid 12.1.0 grammar). Check the linked official page before using options not shown here;
beta grammars change between minor releases.

Architecture (`architecture-beta`) has its own reference: [architecture.md](architecture.md).

## Block

Status: stable. `columns N` fixes the grid; nodes fill it left to right. Edges use flowchart arrows. Placement is yours, not automatic.

```mermaid
block
  columns 3
  Edge["Edge"]
  API
  Queue
  Worker
  Database
  Edge --> API
  API --> Queue
  Queue --> Worker
  Worker --> Database
```

## Packet

Status: stable, v11.0.0. Each line is `start-end: "Field"` in bits. Keep rows aligned to 32 bits for readability.

```mermaid
packet
title Service request header
0-7: "Version"
8-15: "Flags"
16-31: "Source port"
32-47: "Target port"
48-79: "Request ID"
80-95: "Payload length"
96-127: "Checksum"
```

## Kanban

Status: stable. Columns are top-level `id[Title]`; cards are indented under them. Optional metadata: `@{ assigned: 'x', priority: 'High' }`.

```mermaid
kanban
  Backlog[Backlog]
    quota[Confirm regional quota]
    alert[Add saturation alert]
  Doing[Doing]
    upgrade[Validate node upgrade]
    cache[Review image cache]
  Done[Done]
    policy[Publish baseline policy]
```

## Sankey

Status: stable, v10.3.0. CSV rows `source,target,value`; quote node names that contain commas.

```mermaid
sankey
Cloud budget,Compute,52
Cloud budget,Storage,18
Cloud budget,Network,12
Compute,Production,38
Compute,Nonproduction,14
Storage,Backups,11
Storage,Logs,7
Network,Egress,9
Network,Private links,3
```

## XY chart

Status: stable. `x-axis` takes categories or a numeric range, `y-axis "Label" min --> max`, then `bar [...]` and/or `line [...]`. Pele also accepts the older `xychart-beta` header.

```mermaid
xychart
    title "API errors per day"
    x-axis [Mon, Tue, Wed, Thu, Fri]
    y-axis "Errors" 0 --> 20
    bar [4, 12, 8, 3, 2]
    line [3, 7, 6, 4, 2]
```

## TreeView

Status: beta, v11.14.0. Indentation defines the hierarchy. The sample ends folder names with `/` as a reading aid.

```mermaid
treeView-beta
platform/
  services/
    api/
      deployment.yaml
      service.yaml
    identity/
      policy.json
  infrastructure/
    network.bicep
  README.md
```

## Treemap

Status: beta. Quoted labels; leaves carry `: value`. Parents sum their children.

```mermaid
treemap-beta
"Cloud spend"
  "Production"
    "Compute": 42
    "Database": 24
    "Network": 11
  "Nonproduction"
    "Compute": 13
    "Storage": 10
```

## Radar

Status: beta, v11.6.0. `axis id["Label"], ...`, one `curve id["Label"]{v1, v2, ...}` per series, then `max`/`min`. Keep to 3–8 axes and 1–3 curves.

```mermaid
radar-beta
title Platform maturity
axis rel["Reliability"], sec["Security"], obs["Observability"], cost["Cost"], dev["Developer flow"]
curve now["Current"]{3, 4, 2, 3, 2}
curve target["Target"]{4, 4, 4, 4, 4}
max 5
min 0
```

## Ishikawa

Status: beta, v11.12.3. First line after the header is the effect; unindented lines are categories, indented lines are causes.

```mermaid
ishikawa-beta
Failed deployment
Pipeline
  Image tag missing
  Migration step skipped
Configuration
  Secret reference stale
  Region value invalid
Platform
  Registry throttled
  Runner capacity low
Measurement
  Alert lacks stage context
```

## Venn

Status: beta, v11.12.3. `set Name`, then `union A,B["Label"]` for labelled overlaps. Two or three sets read best.

```mermaid
venn-beta
title "Access review"
set Developer
set Operator
set Security
union Developer,Operator["Deploy"]
union Developer,Security["Review"]
union Operator,Security["Approve"]
```

## Wardley map

Status: beta, v11.14.0. `anchor`/`component Name [visibility, evolution]` with values 0–1 (or 0–100), then `A -> B` dependencies.

```mermaid
wardley-beta
title Platform sourcing map
anchor Developer [0.92, 0.88]
component Portal [0.76, 0.55]
component Deployment API [0.65, 0.37]
component Policy engine [0.52, 0.28]
component Cloud runtime [0.38, 0.86]
component Identity [0.44, 0.82]
Developer -> Portal
Portal -> Deployment API
Deployment API -> Policy engine
Deployment API -> Cloud runtime
Portal -> Identity
```

## Event Modeling

Status: stable, v11.15.0. One `tf NN <kind> Name` per time frame. Kinds include `ui`, `cmd`, `evt`, `rmo` (read model), `pcr` (processor). `->> NN` links to an earlier frame.

```mermaid
eventmodeling
tf 01 ui AccessPortal
tf 02 cmd RequestAccess
tf 03 evt AccessRequested
tf 04 pcr ApprovalWorker
tf 05 evt AccessGranted
tf 06 rmo AccessView ->> 05
tf 07 ui AccessPortal
tf 08 cmd RevokeAccess
tf 09 evt AccessRevoked
```

## Cynefin

Status: beta, v11.16.0. Domains `clear`, `complicated`, `complex`, `chaotic`, `confusion` with quoted items; `a --> b : "label"` shows movement between domains.

```mermaid
cynefin-beta
title Classify an incident
clear
  "Restart known worker"
complicated
  "Review capacity evidence"
complex
  "Probe intermittent timeout"
chaotic
  "Contain active outage"
confusion
  "Unknown failure mode"
chaotic --> complex : "Stabilized"
complex --> complicated : "Pattern found"
```

## Swimlane

Status: beta, v11.16.0. Each `subgraph Lane ... end` is a lane; edges cross lanes with flowchart syntax. Its default layout is `swimlane`.

```mermaid
swimlane-beta LR
  subgraph Engineer
    propose[Propose change]
    validate[Run checks]
  end
  subgraph Platform
    review[Review policy]
    deploy[Deploy canary]
  end
  subgraph Operations
    observe[Check health]
    close[Close change]
  end
  propose --> validate --> review --> deploy --> observe --> close
```

## Railroad

Status: beta, v11.16.0. Choose the dialect in the header (`railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta`, or `railroad-beta`); one rule per line.

```mermaid
railroad-ebnf-beta
title "Deployment request"
request = "POST" "/deploy" ;
body = "service" ":" identifier "," "region" ":" identifier ;
identifier = letter ( letter | digit | "-" )* ;
letter = "a" | "b" | "c" ;
digit = "0" | "1" | "2" ;
```

## Agentflow

Status: beta, v12.0.0. `flow id["Agent"] ... end` groups steps. Shapes via `@{ shape: input | task | tool | decision | refdoc | action }`. `-.-` links references.

```mermaid
agentflow-beta LR
flow responder["Incident agent"]
  alert["Alert event"]@{ shape: input }
  assess["Assess impact"]@{ shape: task }
  query["metrics_query"]@{ shape: tool }
  known["Known issue?"]@{ shape: decision }
  runbook["Recovery runbook"]@{ shape: refdoc }
  page["Page operator"]@{ shape: action }
  alert --> assess --> query --> known
  known -.- runbook
  known --> page
end
```

## Use case

Status: beta, v12.0.0. `actor Id("Label")`, `systemBoundary Name ... end` containing use cases, then `Actor --> UseCase`.

```mermaid
usecase-beta
direction LR
actor Developer("Developer")
actor Operator("Operator")
systemBoundary Platform
  Deploy("Deploy service")
  Inspect("Inspect health")
  Request("Request access")
end
Developer --> Deploy
Developer --> Request
Operator --> Inspect
Operator --> Request
```
