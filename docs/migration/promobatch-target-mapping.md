# Target mapping — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** infra-only
**Estado:** B1/B2 aprobados para laboratorio mediante BF-01; ejecución productiva bloqueada
**Patrón objetivo:** rehost en Azure VM conforme a Constitution; ADR-0001 sigue `proposed`
**Rama actual:** `main` (no cumple prerequisito `feature/*`)

## 1. Restricciones de planificación

Este mapping no autoriza una selección productiva de SKU, despliegue ni cutover. BF-01 sí autoriza
la incorporación simulada a Wave 1 y el perfil de ensayo. La evidencia productiva conserva abiertos:

- Host y software no identificados.
- Dependencia con FileShare01 conflictiva.
- Propietarios nominales no confirmados.
- Backup sin restauración probada.
- RPO en conflicto; RTO/RCO no aprobados.
- Telemetría insuficiente para sizing.
- La sustitución de BF-01 por una baseline corporativa.

No existe todavía una feature spec, carpeta `specs/` ni referencia de issue. BF-01 autoriza
continuar este laboratorio como planning documental; no se crea un plan de implementación
productivo ni Bolts.

Las filas marcadas `Blocked` en las tablas siguientes significan que la evidencia productiva sigue
abierta. BF-01 sustituye esos bloqueos únicamente mediante valores simulados y owners por rol para
el ensayo.

## 2. Matriz de target mapping

| ID | Componente actual | Evidencia AS-IS | Destino Azure | Base de sizing | Método | Replicación | Estado y dependencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| MAP-01 | PromoBatch Java on Linux | SP-01: Java, Linux, cron; SP-05: nocturno | Azure VM Linux | 30–90 días p50/p95/p99, campaña y duración del job; actual: insuficiente | Rehost de VM o imagen equivalente | Método final abierto; pre-seed y delta solo después de inventario | Blocked: G1-02, G1-08 |
| MAP-02 | Host virtual desconocido | SP-01/SP-07 no relacionan workload con host | One or minimum necessary Azure VM(s) in workload subscription | Host inventory, CPU/memory/I/O and availability requirement | Discover VM, preserve configuration, build fresh and validate | VM conversion, image, backup or Azure Migrate candidate; compare in PoC | Blocked: G1-02 |
| MAP-03 | OS disk and local filesystems | SP-02: no I/O/volume data | Azure managed OS disk and data disk(s) | Used/free GB, growth, IOPS, throughput, latency by filesystem | Recreate and copy/configure minimum paths | Pre-seed filesystem, delta sync, freeze, checksums | Blocked: G1-02, G1-08 |
| MAP-04 | Java runtime and packages | SP-01: Java, no version/vendor | Same validated Java runtime; packages captured as code/config outside application redesign | Compatibility and support matrix; no capacity basis | Reinstall package version or restore image | Configuration export + artifact versioning | Blocked: G1-02, G1-05 |
| MAP-05 | `cron` schedule and scripts | SP-01: cron; SP-03: paths/hard-coded config may exist | Native scheduler preserved on VM, with runbook and monitoring | Start/end, duration, volume, concurrency and dependency graph | Copy/rebuild scheduler config with no functional change | Version-controlled config; final delta before freeze | Blocked: G1-02, G1-04, G1-09 |
| MAP-06 | FileShare01 dependency | SP-03/SP-05/SP-07 report SMB; SP-01 reports no dependency | Azure Files via Private Endpoint if ADR-0004 validation passes; else VM file server or bounded hybrid retention | Used capacity, file count, growth, SMB ops, throughput, latency, ACL and RPO | Conditional file migration | Pre-seed, delta, final freeze; counts/checksums and access reconciliation | Blocked: G1-03, G1-04, G1-05, G1-06, G1-07 |
| MAP-07 | Identity and service account | SP-03/SP-06: service-account inventory/ownership incomplete | Managed Identity for compatible Azure APIs; named service account for legacy SMB if approved; Key Vault secrets | Effective identity, groups, ACLs and rotation, not performance | Recreate least privilege identity; no shared credential | Identity metadata/config export; secrets rotated, not copied as evidence | Blocked: G1-03, G1-05 |
| MAP-08 | AD DS/DNS relationship | SP-07: shared services; link to PromoBatch unknown | Landing Zone DNS and approved identity integration | Flow logs, DNS query behavior, TTL, authentication trace | Repoint resolvers/records; preserve FQDN during coexistence | DNS lower TTL before change, not data replication | Blocked: G1-04, G1-05 |
| MAP-09 | Network paths/firewall | SP-02: no flow data; SP-03/SP-06: incomplete firewall export | Workload subnet, NSG, Private Endpoints and platform egress/hybrid connectivity | Observed ports, bytes, concurrency, latency and peak throughput | Build deny-by-default rules from evidence; no guessed allowlist | Connectivity coexistence, then controlled DNS/routing switch | Blocked: G1-04, G1-08 |
| MAP-10 | Backup OS/share | SP-04: reported policy/job; restore not accepted | Azure Backup and, for storage, approved file recovery mechanism | RPO/RTO, capacity, restore duration, retention and consistency | Policy configuration after approval; restore test before migration | Backup source through rollback; final restore point reconciled | Blocked: G1-06, G1-07 |
| MAP-11 | Monitoring and alerts | SP-01/SP-05/SP-07: partial coverage | Azure Monitor, Log Analytics, Resource Health and alerts | Job duration/success, resource utilization, alerts and log retention | Install/configure approved agents and DCR; migrate dashboards/runbooks | No data replication; parallel telemetry during rehearsal | Blocked: G1-08, G1-09 |
| MAP-12 | EDR/security agents | SP-03/SP-06/SP-07: incomplete coverage | Landing Zone EDR/posture/vulnerability platform | Approved coverage and endpoint hardening, not sizing | Deploy and validate before workload acceptance | Parallel security telemetry if source remains protected | Blocked: G1-05 |
| MAP-13 | Shared jump server access | SP-01/SP-03/SP-05: shared administrative access | Landing Zone Bastion/PIM/PAM/JIT access model | Administrative sessions, source/destination and audit requirements | Remove shared access; create named individual paths | No replication; revoke source access after handover | Blocked: G1-05, G1-09 |
| MAP-14 | Database dependency | SP-01 lists SQL estate but not PromoBatch relation | None until proven; SQL Server on VM if evidence finds a dependency | Connection and I/O evidence only if dependency exists | Validate absent/present; no speculative database migration | Dependency-specific method if confirmed | Open: D-11/D-12 must be disproved or mapped |
| MAP-15 | External and SMTP dependencies | SP-07: shared services, no PromoBatch link | None until proven; private/corporate route if confirmed | Flow/proxy/config evidence | Reproduce approved route; no direct internet exception | Config and DNS change after evidence | Open: D-13/D-14 must be disproved or mapped |

## 3. Sizing basis and exclusions

The target has no approved SKU yet.

| Resource | Evidence required for sizing | Current conclusion |
| --- | --- | --- |
| vCPU | CPU p50/p95/p99/max, run queue, duration and concurrency for a host-verified 30–90 day period | No basis; SP-02 is qualitative |
| Memory | Used/cache/swap, p95/p99, OOM and Java heap/runtime measurements | One pressure alert is insufficient |
| OS/data disks | Used/free, growth, IOPS, throughput, latency and queue by volume | No basis |
| Azure Files | Capacity, files, growth, operations, SMB throughput/latency, ACL and identity | Dependency and I/O are unvalidated |
| Network | Bytes, sessions, retransmissions, latency, peak SMB/hybrid throughput and direction | No flow data |
| Availability/DR | Approved criticality, RPO/RTO/RCO, BIA and measured restore | No approved target |

Allocated on-premises capacity is context only. It must not be used as demonstrated demand.

## 4. Migration method

### Proposed sequence

1. For the lab, use BF-01 as the accepted baseline. For production, replace it with accepted G1
   evidence and ratify this mapping again.
2. Build an isolated pre environment with landing-zone networking, policy, identity,
   monitoring, backup and no production secrets.
3. Select one source capture method after validation: VM conversion/image restore, Azure
   Migrate-compatible flow, or controlled rebuild of the VM configuration.
4. Pre-seed the OS/filesystem and, if applicable, Azure Files/file-server data.
5. Establish delta replication without concurrent writing to the same business output unless
   the process is proven idempotent.
6. Execute a representative rehearsal with source retained and rollback available.
7. Stop the source job in an approved freeze window.
8. Perform the final delta, freeze and reconciliation.
9. Switch DNS/routing/mounts only after Go/No-Go approval.
10. Start the destination and verify operation, identity, share access, output and monitoring.
11. Retain the source until acceptance, rollback deadline and handover criteria pass.

### Replication controls

| Control | Requirement | Evidence / owner |
| --- | --- | --- |
| Pre-seed | Transfer stable OS, configuration and data scope before cutover | Replication report; Infrastructure Lead |
| Delta | Repeatable transfer of only changed data with explicit timestamp | Sync log; Migration Lead |
| Freeze | Stop writes and scheduled execution at an approved point | Change record; Change Authority |
| Final sync | All open handles/changes captured before switch | Final reconciliation; Infrastructure Lead |
| Integrity | File counts, sizes, checksums or approved business reconciliation | Acceptance evidence; Application Owner |
| Idempotency | Prove no duplicate processing on retry/coexistence | Rehearsal evidence; Application Owner |
| Failure | Alert, stop, preserve source and invoke rollback within deadline | Runbook; Operations Owner |

## 5. Minimum remediation

| RM ID | Remediation | Why it is minimum and in scope | Owner | Status |
| --- | --- | --- | --- | --- |
| RM-01 | Identify PromoBatch host, owners, Linux/Java versions and lifecycle | Required to inventory and preserve the workload | Infrastructure + Application | Blocked |
| RM-02 | Resolve FileShare01 owner, path, direction, ACL, identity and protocol | Required for secure functional parity | Application + File + Security | Blocked |
| RM-03 | Replace shared administrative access with individual auditable access | Security prerequisite, not application redesign | Security + Operations | Blocked |
| RM-04 | Establish validated DNS/network rules and Private Endpoint plan | Required for destination connectivity and least privilege | Network + DNS + Security | Blocked |
| RM-05 | Add approved EDR, monitoring, logs and job alerts | Required to operate and detect failures | Security + Observability | Blocked |
| RM-06 | Prove backup/restore and document approved recovery sequence | Constitution gate for migration | Recovery + Application | Blocked |
| RM-07 | Add/repair runbook for start, stop, failure, retry, reconciliation and recovery | Required for rehearsal and handover | Operations + Application | Blocked |
| RM-08 | Externalize or protect secrets in Key Vault only where source configuration requires it | Minimum security correction | Security + Operations | Proposed |
| RM-09 | Resolve unsupported OS/Java only if current version cannot be securely migrated | Conditional minimum remediation; otherwise out of scope | Architect + Application | Conditional |

Remediation must not include application refactoring, functional change, PaaS, containers or
broader modernization.

## 6. Acceptance and approval mapping

| Acceptance area | Acceptance evidence | Acceptance owner |
| --- | --- | --- |
| Workload identity | Confirmed host, software, owners, schedule and CI relationship | Application Owner + Infrastructure Lead |
| Dependency | Proved present/absent FileShare01 path, traffic, identity, impact and owner | Application + File Service + Network Owners |
| Infrastructure | Terraform plan, policy, tags, network, DNS, access and monitoring pass | Infrastructure/Cloud Lead + Platform Lead |
| Security | Least privilege, EDR, encryption, private access, secrets and vulnerability status pass | Security Lead |
| Capacity | Representative p50/p95/p99 evidence and justified SKU/tier | Technical Architect |
| Integrity | AS-IS/TO-BE counts, checksums, duration and error reconciliation accepted | Application Owner |
| Recovery | Restore and recovery sequence meet approved RPO/RTO/RCO | Recovery Owner + Business Owner + Tech Lead |
| Operations | Alerts, runbooks, ITSM, CMDB, support and on-call exercised | Operations Owner |
| Go/No-Go | Entry/exit criteria, evidence bundle and rollback deadline accepted | Change Authority + Sponsor |

## 7. Rollback approach

Rollback remains available until all acceptance owners sign off and the approved retention
period expires.

### Automatic triggers

- Loss, mismatch or duplicate processing detected by reconciliation.
- Destination identity or FileShare01/Azure Files access fails.
- Job duration breaches the approved business window.
- CPU, memory, disk, network or error conditions exceed approved thresholds.
- Required monitoring, alerting or restore controls fail.
- A critical defect or security issue has no accepted mitigation.

### Reversal sequence

1. Stop destination scheduler and close active handles.
2. Preserve destination logs, metrics and copies for diagnosis.
3. Reconcile any output or partial files produced after the freeze.
4. Restore the mount, DNS, routing or application configuration to the approved source path.
5. Restart the source job or recover from the pre-cutover backup as approved.
6. Validate source access, integrity and downstream acceptance.
7. Communicate rollback completion and prevent a second destination start.
8. Record the defect, evidence, owner and decision before another attempt.

**Rollback deadline:** unknown until Business Owner and Change Authority approve the maximum
coexistence and decision time. This is a Gate B2/B3 input, not an assumed value.

## 8. Unresolved constraints

| ID | Constraint | Required decision/evidence | Owner | Gate |
| --- | --- | --- | --- | --- |
| UC-01 | BF-01 de laboratorio no equivale a una baseline corporativa | Replace lab assumptions before production | Project Manager + Architect | Production |
| UC-02 | PromoBatch/FileShare01 owners unknown | Nominal service owners and delegates | Business/Service Owners | B1 |
| UC-03 | File dependency conflict | Prove present or absent with flow/config test | Application + Network + File | B1 |
| UC-04 | Host/software unknown | CMDB, hypervisor and package inventory | Infrastructure + Application | B1 |
| UC-05 | Sizing evidence insufficient | 30–90 days including representative campaign | Observability + Service Owner | B1/B2 |
| UC-06 | RPO/RTO/RCO conflict or absence | BIA and approved recovery objectives | Business Owner + Tech Lead | B1/B2 |
| UC-07 | Restore untested | End-to-end measured restore | Recovery + Application | B3 |
| UC-08 | Landing Zone values unknown | Region, subscription, VNet, DNS, identity, policy and tooling | Platform team | B2 |
| UC-09 | Replication tool and method unknown | Validated source, data behavior and PoC | Migration Lead | B2/B3 |
| UC-10 | Change window and rollback deadline unknown | Approved commercial calendar and authority | Change Authority | B2/B3 |
| UC-11 | Data classification/retention unknown | Privacy/legal and service-owner approval | Data Owner + Privacy | B1/B2 |

## 9. Out-of-scope modernization opportunities

These opportunities must not change this migration:

| Opportunity | Why out of scope | Future trigger |
| --- | --- | --- |
| Replace `cron` with a managed job service | Changes operational and application behavior | Separate modernization charter |
| Refactor Java or change business processing | Application redesign, not rehost | Performance/security/business requirement |
| Move database to PaaS | No PromoBatch dependency is proven; PaaS is excluded | Separate data-platform decision |
| Replace files with events or API integration | Changes architecture and functional contracts | Integration modernization program |
| Adopt containers or AKS | Constitution excludes containers for this project | Future application-platform strategy |
| Automate orchestration beyond migration | Potential functional and operational redesign | Operations improvement backlog |
| Remove FileShare01 permanently | Requires business, data and dependency evidence | Post-stabilization decommission decision |

## 10. Traceability

| Plan decision | Evidence |
| --- | --- |
| Linux VM rehost | Constitution VIII-B/XVII; ADR-0001; SP-01; target requirements TGT-001 |
| Azure Files conditional target | ADR-0004; TGT-024 to TGT-026; D-01/G1-04 |
| No final SKU | SP-02; performance baseline; G1-08 |
| Restore before migration | Constitution XVII; SP-04; discovery review B-03 |
| Recovery objectives pending | SP-04/SP-05; ADR-0003; G1-07 |
| Private network and Key Vault | Constitution X/XVI; target requirements TGT-037/TGT-044/TGT-056 |
| Azure Monitor target | Constitution XII; SP-05/SP-07 partial monitoring |
| No PaaS/containers/refactor | Constitution VIII-B/XVII; PID and SP-06 |
| Retain source through rollback | Constitution XVII; PID controlled waves; G1-09 |

## 11. Plan gate

This target mapping is approved for laboratory planning and remains blocked for production
execution.

Gate B1/B2 now pass for laboratory-only work under [BF-01](BF-01-laboratory-baseline.md). Before
the mapping may drive production IaC or wave execution:

- Convert the BF-01 lab assumptions into accepted production evidence for G1-01 to G1-10.
- Obtain the Landing Zone values.
- Accept ADR-0004 or select its evidence-backed fallback.
- Create a feature specification and feature issue in the configured tracker.
- Move work to an approved `feature/*` branch.
- Revalidate the Constitution and plan after those decisions.
