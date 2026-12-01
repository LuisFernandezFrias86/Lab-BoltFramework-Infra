# Architecture diagrams (`architecture-beta`)

Cloud services, CI/CD and infrastructure relationships. Beta since Mermaid v11.1.0
([official docs](https://mermaid.js.org/syntax/architecture.html)). For long-lived or contractual
architecture documentation prefer [C4](c4.md).

## Building blocks

```text
group {groupId}({icon})[{title}] (in {parentGroupId})?
service {serviceId}({icon})[{title}] (in {parentGroupId})?
junction {junctionId} (in {parentGroupId})?
{serviceId}{group}?:{T|B|L|R} [<]--[>] {T|B|L|R}:{serviceId}{group}?
```

- `in` nests a group or service inside a **group**, never inside a service.
- Edge sides: `T` top, `B` bottom, `L` left, `R` right. `-->` adds an arrow, `<-->` both ways.
- `{group}` after an id draws the edge from the group boundary.
- Junctions create four-way splits for fan-out.

```mermaid
architecture-beta
    group edge(cloud)[Edge]
    group platform(cloud)[Platform]

    service users(internet)[Users]
    service gateway(server)[Gateway] in edge
    service api(server)[API] in platform
    service db(database)[Database] in platform
    service files(disk)[Files] in platform

    users:R --> L:gateway
    gateway:R --> L:api
    api:B --> T:db
    api:R --> L:files
```

## Icons

Built-in icons: `cloud`, `database`, `disk`, `internet`, `server`. Any other name renders as a
blank or missing icon unless an icon pack is registered.

Mermaid.js and Mermaid CLI can load Iconify packs and use them as `pack:icon`:

```bash
npm install @iconify-json/logos
mmdc --iconPacks @iconify-json/logos -i diagram.mmd -o diagram.svg
```

```text
service k8s(logos:kubernetes)[Cluster]
```

Pele only ships the built-in symbols for Architecture and TreeView; external icons require a
registered resolver ([Pele compatibility](https://pele.run/compatibility)). Use built-in icons
when the diagram may be rendered with Pele.

## Fan-out with a junction

```mermaid
architecture-beta
    service lb(internet)[Load balancer]
    service api1(server)[API 1]
    service api2(server)[API 2]
    junction split

    lb:R --> L:split
    split:T --> B:api1
    split:B --> T:api2
```

## Guidelines

1. Group by boundary (network, environment, subscription) or by layer.
2. Use the same icon for the same kind of resource.
3. Keep each view focused; split by environment or layer before the diagram exceeds ~15 services.
4. Say in the surrounding text that this is a beta type.
