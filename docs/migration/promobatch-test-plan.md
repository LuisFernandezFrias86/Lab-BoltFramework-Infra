# Plan de pruebas de infraestructura — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** Wave 1, laboratorio aislado
**Estado:** definido; no ejecutado
**Datos:** exclusivamente sintéticos; sin PII ni datos de producción

## 1. Objetivo y alcance

Validar que la plataforma destino y la operación simulada de PromoBatch satisfacen los requisitos
de infraestructura, conectividad, identidad, dependencias, datos, rendimiento, observabilidad,
recuperación y soporte.

Las pruebas se realizan bajo [BF-01](./BF-01-laboratory-baseline.md), el
[plan de rehearsal](./promobatch-rehearsal-plan.md) y el
[plan de cutover/rollback](./promobatch-cutover-rollback-control-plan.md). Ningún resultado
documental supone una ejecución ni acepta Gate B3 o producción.

## 2. Convenciones

| Campo | Significado |
| --- | --- |
| P0 | Bloquea Gate B3 o cutover si falla |
| P1 | Mayor; requiere cierre o excepción aprobada |
| P2 | Observacional o de mejora operativa |
| Evidence | Artefacto reproducible necesario para aceptar |
| Owner | Persona o rol que valida el resultado |
| Approver | Rol autorizado para la aceptación |

Cada ejecución registra:

- Test/run ID, fecha y entorno.
- Versión de Terraform/configuración/herramienta.
- Dataset/manifest sintético.
- Resultado esperado y actual.
- Evidencia y enlace al defecto si falla.
- Owner, approver, decisión y fecha.

## 3. Catálogo de pruebas

### 3.1 Infrastructure health

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| INF-01 | P0 | Terraform plan/apply en pre aislado y comparación con As-Built | 0 drift no aprobado; policy, tags y recursos esperados | Terraform plan/state, resource inventory | Infrastructure Lead |
| INF-02 | P0 | Reinicio de VM y validación de boot, disks, agents y scheduler | VM healthy; disks/filesystems mount; scheduler remains disabled until test start | Boot/agent logs, Resource Health | Infrastructure + Operations Owners |
| INF-03 | P0 | Health de Azure Files/Private Endpoint o fallback aprobado | Endpoint private; share mounts with expected ACL; no public access | Resource export, mount and access test | File Service + Network Owners |
| INF-04 | P1 | Prueba de destrucción/reconstrucción de pre | Same configuration manifest rebuilt; no unmanaged drift | Rebuild timing, plan/state, hash comparison | Infrastructure Lead |
| INF-05 | P1 | Patching y reboot controlados | Supported OS/Java; agents healthy; job unchanged after patch/reboot | Patch report, vulnerability report, rerun output | Operations + Security Owners |
| INF-06 | P2 | Lifecycle/unsupported component check | No unsupported OS/Java/SMB or accepted exception | Lifecycle inventory | Technical Architect |
| INF-07 | P0 | Pipeline: tflint, `terraform plan`, Checkov/tfsec, Infracost y policy | 0 unapproved lint/security/policy errors; cost evidence attached | Pipeline logs, plan, scans and cost report | Infrastructure + Security + FinOps Owners |
| INF-08 | P0 | Pipeline/state RBAC and approval gates | Authorized PR/approval required; state is access-controlled and not exposed | RBAC export and unauthorized-action test | DevOps + Security Owners |

### 3.2 Connectivity

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| NET-01 | P0 | Resolución DNS desde cliente aprobado y VM | Correct FQDN/record, TTL change and rollback; no unexpected resolver | `Resolve-DnsName`/`dig` output, query log | DNS/Network Owner |
| NET-02 | P0 | Ruta VM → share y retorno | Approved source/destination/port only; 0 connection errors and ≤1% retransmissions in the measured run | Flow log, packet trace, connection output | Network Lead |
| NET-03 | P0 | Private Endpoint para Azure Files y Key Vault | Endpoint is private; public endpoint blocked as policy requires | Resource/network test and denial evidence | Network + Security Owners |
| NET-04 | P0 | NSG/firewall deny-by-default | Approved rules pass; denied control path fails | Firewall export and test matrix | Security/Network Owner |
| NET-05 | P1 | Latencia y throughput SMB en carga sintética | p95 SMB latency ≤100 ms; observed throughput completes final sync in the rehearsed window with 50% reserve | 1–5 min metrics and timeline | Network + Application Owners |
| NET-06 | P1 | Reverse DNS/mount/routing test | Target switch and reverse complete inside rehearsed interval | Change/result log and timestamp | Change Authority lab |
| NET-07 | P2 | DB/external/SMTP dependency absence check | Each D-11 to D-14 is disproved or mapped and tested | Signed dependency register | Application Owner |

### 3.3 Authentication and authorization

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| AUTH-01 | P0 | Scheduler runs with named non-interactive lab account | Correct process owner; no human credential | Process/account report | Application + Security Owners |
| AUTH-02 | P0 | SMB ACL positive/negative tests | Authorized read/write works; unauthorized action denied and logged | ACL export, access logs | File Service + Security Owners |
| AUTH-03 | P0 | Key Vault secret reference | VM retrieves by approved identity; value absent from logs/state/artifacts | RBAC/audit log and secret scan | Security/Identity Owner |
| AUTH-04 | P0 | Admin PAM/JIT session | Individual access, approval and full audit trail; shared access unavailable | PAM session and audit export | Security Owner |
| AUTH-05 | P1 | Managed Identity applicability | Used only where Azure resource supports it; no assumption for legacy SMB | Identity test/design | Identity Lead |
| AUTH-06 | P0 | Credential/role misuse test | Overprivileged or expired synthetic identity is denied | Negative test and alert | Security Owner |
| AUTH-07 | P1 | Secret/certificate rotation | Rotation changes reference successfully; no job disruption outside approved window | Rotation log, job rerun | Security + Operations Owners |
| AUTH-08 | P0 | Encryption and TLS protocol enforcement | Managed encryption at rest; TLS 1.2+ where used; legacy SMB exception documented | Policy/protocol evidence | Security Owner |

### 3.4 Dependency tests

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| DEP-01 | P0 | Mount validated `PROMOBATCH-SYNTH` share path | Exact path, direction and identity match BF-01 assumption | Mount config, ACL and flow | Application + File Owners |
| DEP-02 | P0 | Read/write/delete behavior with synthetic files | Expected behavior, no stale handle or accidental scope expansion | Transaction log, manifests | Application + File Owners |
| DEP-03 | P0 | Identity/DNS/share dependency failure injection | Failure detected, job stops safely and alert/ticket generated | Alert, ticket, job log | Operations + File Owners |
| DEP-04 | P1 | Cron lock/retry/coexistence behavior | Only one job runs; retry has no duplicate output | Process/lock/reconciliation evidence | Application Owner |
| DEP-05 | P1 | AD DS/DNS/Kerberos if used | Auth path succeeds and failure is handled as designed | Auth trace and client config | Identity Owner |
| DEP-06 | P1 | DB/SMTP/external dependency negative proof | No traffic or documented/configured path exists; otherwise reroute and retest | Flow/config export | Application + Network Owners |

### 3.5 Data and configuration integrity

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| DATA-01 | P0 | Pre-seed 25 GiB/50,000 synthetic objects | 100% count/bytes; config and critical SHA-256 exact | Manifest, transfer log, hash report | Migration Lead + Application Owner |
| DATA-02 | P0 | Delta add/change/delete cycles, twice consecutively | Watermark advances; no unexplained objects; both runs repeatable | Delta logs and manifests | Migration Lead |
| DATA-03 | P0 | Final sync after controlled freeze | 0 unexplained discrepancy; ACL critical paths mapped | Final reconciliation | Application + File Owners |
| DATA-04 | P0 | Functional output reconciliation against approved dataset manifest | Exit 0; exactly 50,000 synthetic files and the generated-record count in the versioned manifest; expected output hash and 0 duplicate/partial | Output hash, counts and semantic check | Application Owner |
| DATA-05 | P0 | Configuration baseline comparison | Approved OS/Java/cron/mount/path/hash set exact | Config manifest diff | Infrastructure + Application Owners |
| DATA-06 | P0 | Synthetic/PII and secret scan | 0 real data and 0 secret values in files, state, logs or evidence | DLP/secret-scan report | Data/Privacy + Security Owners |
| DATA-07 | P1 | Interrupted transfer/restart from checkpoint | Resumes without duplicate, corruption or scope loss | Failure injection and checkpoint report | Migration Lead |
| DATA-08 | P1 | Partial/open-file handling | Quarantine or retry behaves per runbook; no silent acceptance | Open-file test and evidence | Application + File Owners |

### 3.6 Performance and capacity

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| PERF-01 | P0 | Complete synthetic batch run at 25 GiB | Completes within measured RH-08 duration and before CO-09 deadline; CPU <85%, memory <90%, disk <95% p95 | Timeline, process and resource metrics | Application + Technical Owners |
| PERF-02 | P1 | CPU/memory under full run | p50/p95/p99/max recorded; 0 OOM/restarts; CPU p95 <85% and memory p95 <90% | Azure Monitor export | Technical Architect |
| PERF-03 | P1 | Disk/file IOPS and throughput | p50/p95/p99 and latency recorded; file target supports observed demand with ≥20% headroom at p95 | Storage metrics | Infrastructure + File Owners |
| PERF-04 | P1 | SMB/network throughput and retransmissions | Fits measured final-sync/job window; retries explained | Network/SMB metrics | Network Owner |
| PERF-05 | P1 | Delta and final-sync rate | Final sync completes with at least 50% window reserve at observed p95 | Transfer timeline and rate | Migration Lead |
| PERF-06 | P2 | Repeated run variability | Differences classified; no unexplained >10% duration deviation | Multi-run comparison | Application + Technical Owners |

### 3.7 Monitoring and logging

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| MON-01 | P0 | VM heartbeat and Resource Health telemetry | Healthy status, agent heartbeat ≤5 minutes old and visible throughout the run | Dashboard export | Observability Owner |
| MON-02 | P0 | CPU/memory/disk/network/job metrics | ≥95% expected samples during critical window | Metric query and completeness report | Observability Owner |
| MON-03 | P0 | OS, scheduler and application logs in Log Analytics | All required logs queryable within 5 minutes with correlation IDs and lab retention ≥30 days | KQL export | Observability + Operations Owners |
| MON-04 | P1 | Replication and reconciliation telemetry | Run ID, rate, errors, watermark and result visible | Dashboard/log report | Migration + Observability |
| MON-05 | P1 | Backup/restore telemetry and correlation | Backup, restore, failure and duration events queryable | KQL and Recovery evidence | Recovery + Observability Owners |
| MON-06 | P1 | EDR/security telemetry | Agent health and test event visible | Security console export | Security Owner |

### 3.8 Alerting and incident response

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| ALT-01 | P0 | Inject VM/job failure alert | Alert fires ≤5 minutes after injection, deduplicates, routes to owner and creates ticket | Alert, ticket and acknowledgement | Observability + Operations Owners |
| ALT-02 | P0 | Connectivity/dependency alert | SMB/DNS fault is detected and ticketed ≤5 minutes, before job acceptance | Alert and dependency logs | Operations + Network Owners |
| ALT-03 | P0 | Storage/integrity alert | Count/hash mismatch blocks progression | Alert, blocked checkpoint and defect | Application + Migration Owners |
| ALT-04 | P1 | Security/secret alert | Unauthorized access or secret exposure test triggers incident | Security alert/incident | Security Owner |
| ALT-05 | P1 | Incident escalation communications | Severity, owner, updates, escalation and closure recorded | Incident timeline | Incident Commander |
| ALT-06 | P2 | Alert runbook and noise review | Every alert links to actionable runbook; no unexplained duplicate | Alert inventory and review | Operations Owner |

### 3.9 Backup and restore

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| BAK-01 | P0 | Validate VM/config/scripts/share backup scope | Scope covers target mapping and no excluded synthetic data is required | Backup item/report | Recovery Owner |
| BAK-02 | P0 | Policy encryption, region, retention and access | Policy matches approved lab values; access limited | Policy and audit export | Recovery + Security Owners |
| BAK-03 | P0 | Isolated VM and disk restore | VM boots; agents, disks and network healthy | Restore report and timing | Recovery + Infrastructure Owners |
| RST-01 | P0 | Restore OS, Java, cron, config and secret references | Job starts without undocumented manual steps | Restore checklist and process log | Application + Operations Owners |
| RST-02 | P0 | Restore Azure Files/file target with ACL/data | Exact counts/hashes; SMB access passes | Restore manifest and ACL report | File + Recovery Owners |
| RST-03 | P0 | Dependency-order restore | Identity/DNS/network → storage → VM/config → job succeeds | Ordered recovery timeline | Recovery + Operations Owners |
| RST-04 | P0 | Measure RPO/RTO/RCO | Lab RPO 1 h, RTO 4 h and exact RCO met | Timed restore and reconciliation | Business + Tech + Recovery Owners |
| RST-05 | P1 | Repeat restore to clean target | Same result and timing within explained variance | Second restore report | Recovery Owner |

### 3.10 Operational support and handover

| ID | Pri. | Prueba y procedimiento | Pass criteria | Evidence | Acceptance owner |
| --- | --- | --- | --- | --- | --- |
| OPS-01 | P0 | Execute runbook start/stop/retry | Operator completes without undocumented action | Runbook execution log | Operations Owner |
| OPS-02 | P0 | Rollback drill to source | Service/source integrity accepted ≤60 min from trigger | Rollback timeline and sign-off | Change Authority + Application/Recovery |
| OPS-03 | P0 | Incident escalation and communications | Ticket, bridge, updates and escalation meet approved route | Incident/timeline evidence | Operations Owner |
| OPS-04 | P1 | CMDB/ITSM and As-Built update | CI, owners, dependencies, backup, monitoring and versions are current | CMDB/ITSM export and As-Built | Service Management Owner |
| OPS-05 | P1 | On-call and support handover | Contacts, hours, escalation and runbooks accepted | Handover checklist | Operations Owner |
| OPS-06 | P1 | Patching/maintenance procedure | Window, reboot, rollback and exception path accepted | Patch rehearsal report | Operations + Security Owners |
| OPS-07 | P2 | Knowledge transfer | Second operator executes selected tasks successfully | Observation record | Operations Owner |
| OPS-08 | P0 | Defect/exception closure review | No open critical defects; exceptions have owner, expiry and approval | Defect register | Change Authority |

## 4. Smoke suite

La suite smoke mínima se ejecuta antes del rehearsal completo y después de restore:

| Orden | Test IDs | Propósito |
| --- | --- | --- |
| 1 | INF-02, NET-01, AUTH-02 | VM, DNS and share access |
| 2 | DATA-04, DEP-04 | Scheduler, output and no duplication |
| 3 | MON-03, ALT-01 | Logs and actionable alert |
| 4 | BAK-01, RST-02, RST-03 | Backup coverage, restored data and ordered recovery |
| 5 | OPS-01, OPS-02 | Operability and rollback |

Un fallo P0 de smoke impide continuar con el rehearsal.

## 5. Test execution and evidence matrix

| Gate evidence | Mandatory test IDs / non-test artifact |
| --- | --- |
| B3-01 | BF-01 approval + Wave 0/platform approval record |
| B3-02 / B3-02A | INF-07/INF-08 + accepted ADR records and deciders |
| B3-03 / B3-04 | INF-01/INF-02/INF-03, DATA-05, PERF-01 to PERF-05 |
| B3-05 | AUTH-01 to AUTH-08 |
| B3-06 | NET-01 to NET-07, DEP-01 to DEP-06 |
| B3-07 | INF-05/INF-06, AUTH-08, MON-06, ALT-04; approved hardening/compliance artifact |
| B3-08 | MON-01 to MON-06, ALT-01 to ALT-06 |
| B3-09 / B3-10 | BAK-01/BAK-02/BAK-03, RST-01 to RST-05 |
| B3-11 | DATA-01 to DATA-08, DEP-04 |
| B3-12 | Rehearsal evidence + PERF-01 to PERF-06 |
| B3-13 | OPS-02, NET-06, DATA-04, ALT-03, RST-03 |
| B3-14 | OPS-08 + defect register closure evidence |
| B3-15 | OPS-01/OPS-03/OPS-05/OPS-07, MON/ALT tests |
| B3-16 | OPS-04 and versioned CMDB/ITSM/As-Built artifact |
| B3-17 | Application, Operations, Security and Recovery sign-offs in test results |
| B3-18 | OPS-02 + cutover checklist/decision record; change window and authority are non-test approvals |

## 6. Test result and defect rules

Every test result must be one of:

- `Not run`
- `Pass`
- `Fail`
- `Blocked`
- `Accepted exception`

Rules:

- P0 failure or blocker prevents Gate B3.
- A P0 test cannot be accepted by exception. Any failed P0 requires closure and a passing retest.
- A failed test cannot be overwritten; create a retest linked to the original run.
- A P1/P2 accepted exception requires owner, evidence, impact, expiry, compensating control and approver.
- Re-test uses the same version or explicitly records the changed version.
- PII/secret exposure is an immediate fail and incident.
- Integrity, restore and rollback failures cannot be accepted as P2.

## 7. Acceptance summary

Gate B3 test acceptance requires:

- All P0 tests executed and passed.
- No open critical or major security/integrity/recovery defect without approved exception.
- Evidence reviewed by the owner and approver named for each test.
- Restore and rollback measured.
- Cutover plan updated with actual durations.
- Operations, Application, Security, Recovery and Change owners sign the package.

**Current status:** all tests are `Not run`. This catalog defines no acceptance result and does not
advance Gate B3.

