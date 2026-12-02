# Plan de delivery readiness — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** infra-only, Wave 1 piloto
**Estado:** plan propuesto; Gate B3 no iniciado
**Objetivo:** demostrar que el destino, sus controles, la replicación, el restore y el rollback
están preparados antes de autorizar un cutover.

## 1. Condiciones previas

Este plan solo puede ejecutarse cuando:

- Gate B1 esté aceptado y G1-01 a G1-10 tengan evidencia.
- Gate B2 haya aceptado elegibilidad, target, FileShare01, método, sizing y Wave 1.
- Existan una feature spec, issue y rama `feature/*` del piloto.
- Los valores del Landing Zone estén disponibles y aprobados.
- ADR-0004 y los ADRs de identidad, DR, replicación y conectividad estén resueltos.

La ausencia de una condición no se compensa con una prueba parcial. Los trabajos de preparación
pueden continuar, pero ningún recurso creado autoriza una migración de producción.

## 2. Resultado de readiness

La preparación se considera satisfactoria únicamente cuando el paquete de evidencia B3 demuestra:

1. Build reproducible con Terraform o automatización aprobada.
2. Configuración y acceso conforme a baseline.
3. Conectividad, DNS, identidad y dependencias validadas.
4. Seguridad, logging, monitorización, patching y vulnerabilidades controlados.
5. Backup y restore end-to-end aceptados frente a RPO/RTO/RCO.
6. Replicación repetible y reconciliable.
7. Rehearsal representativo finalizado con rollback ejecutado.
8. Operación, CMDB/ITSM, incidentes, soporte y aceptación funcional preparados.

## 3. Workstreams y plan de evidencia

### 3.1 Build del destino e IaC

| ID | Actividad | Resultado / evidencia | Owner | Estado actual |
| --- | --- | --- | --- | --- |
| DR-01 | Confirmar subscription, resource group, región, IPAM, VNet, subnet y policy | Registro aprobado de Landing Zone | Platform + Network | Blocked |
| DR-02 | Modularizar networking, secrets, data, compute, monitoring y configuration en Terraform/AVM | Código, plan limpio y revisión PR | Infrastructure Lead | Not started |
| DR-03 | Aplicar tags obligatorios y budgets | Terraform plan, policy check e Infracost | FinOps + Infrastructure | Not started |
| DR-04 | Construir dev/pre con datos simulados y sin secretos de producción | Deployment log y resource inventory | Infrastructure Lead | Not started |
| DR-05 | Ejecutar tflint, `terraform plan`, Checkov/tfsec, Infracost y compliance check | Pipeline artifact con resultado y excepciones | DevOps/Cloud Lead | Not started |
| DR-06 | Verificar naming, SKU, regiones, disks, availability y Private Endpoints aprobados | As-built draft y policy compliance | Architect | Blocked |
| DR-07 | Crear manifiesto de configuración versionado | OS/Java/cron/packages/mounts/runbook hashes | Application + Infrastructure | Blocked |
| DR-08 | Probar destrucción y reconstrucción de un entorno pre aislado | Rebuild timing and no unmanaged drift | Infrastructure Lead | Not started |

La configuración no se copiará manualmente desde producción sin un inventario y una fuente de
versionado aprobada. La salida de Terraform no sustituye la validación funcional ni la aceptación.

### 3.2 Baseline de configuración

| Área | Baseline requerida | Evidencia B3 |
| --- | --- | --- |
| OS | Distribución, versión, arquitectura, kernel, locale, timezone y soporte validados | OS inventory and lifecycle approval |
| Java | Vendor, version, JVM options, keystore/truststore y packages | Java/runtime manifest and compatibility test |
| Scheduler | Crontab, usuario, timezone, lock, retry, log path y alert behavior | Scheduler export and controlled run |
| Filesystem | Mounts, paths, LVM/filesystems, capacity, permissions y cleanup | Filesystem inventory and mount test |
| Accounts | Service account, groups, ownership, umask, privilege and rotation | Effective access report and owner |
| Networking | Hostname, IP, DNS, routes, proxy, ports and connection limits | Network matrix and traffic proof |
| Security | Hardening, EDR, vulnerability status, encryption and audit | Compliance and scan reports |
| Secrets | Key Vault references, RBAC, rotation and no secret in code/log | Secret inventory and leakage scan |
| Application | Config files, hashes, variables and approved non-functional changes | Baseline comparison |

No se corregirá ni actualizará código Java como parte del readiness. El cambio de versión de OS o
Java solo se permite si la compatibilidad validada lo exige y queda registrado como remediación
mínima.

### 3.3 Access e identidad privilegiada

| ID | Control | Evidencia de validación | Aprobador |
| --- | --- | --- | --- |
| AC-01 | Ninguna cuenta humana ejecuta el scheduler | Process ownership and account review | Security + Application |
| AC-02 | Acceso administrativo individual, PIM/PAM/JIT y auditable | Test session and access log | PAM/Security |
| AC-03 | Sin acceso SSH público ni credenciales compartidas | NSG/firewall and bastion/PAM evidence | Security + Network |
| AC-04 | Managed Identity solo se usa con servicios Azure compatibles | Identity design and connection test | Identity Lead |
| AC-05 | SMB usa identidad nominativa, no interactiva y con mínimo privilegio | ACL report, login trace and owner | Security + File Owner |
| AC-06 | Secrets and certificates rotan desde Key Vault | Rotation test and expiry inventory | Security Owner |
| AC-07 | Acceso y RBAC de Terraform pipeline y state están segregados | Pipeline role/permission review | DevOps + Security |

### 3.4 Connectivity, DNS y dependencia

| ID | Prueba | Criterio de aceptación | Evidencia |
| --- | --- | --- | --- |
| NET-01 | Hybrid connectivity Wave 0 | Throughput and latency meet approved needs | Network test report |
| NET-02 | DNS resolution in Azure and on-premises | Correct A/AAAA/CNAME, forwarding, TTL and rollback | DNS test and TTL change plan |
| NET-03 | PromoBatch to FileShare01/Azure Files | Effective path, port, direction and authentication match mapping | Flow log, packet trace and mount test |
| NET-04 | NSG/firewall deny-by-default | Only approved rules exist with owner and expiry where applicable | Export, review and test matrix |
| NET-05 | Private Endpoint for storage/Key Vault | Public endpoints unavailable as policy requires | Endpoint and access test |
| NET-06 | Database/external/SMTP dependencies | Each D-11 to D-14 gap is disproved or mapped and tested | Signed dependency register |
| NET-07 | Coexistence latency | Rehearsal stays inside the approved job window | Timestamped performance evidence |

No se abrirán puertos propuestos de DNS, AD, SMB, SQL o SMTP sin evidencia de uso y tráfico.

### 3.5 Security, patching y compliance

| ID | Control | Evidencia B3 | Owner |
| --- | --- | --- | --- |
| SEC-01 | Security baseline and hardening pass | OS/Java hardening report and exceptions | Security Lead |
| SEC-02 | EDR and vulnerability agents active | Healthy status, last scan and no accepted critical gap | Security Operations |
| SEC-03 | Encryption at rest and TLS 1.2+ where applicable | Policy and protocol evidence | Security + Platform |
| SEC-04 | GDPR/data classification confirmed | Data classification, retention and privacy approval | Data Owner + Privacy |
| SEC-05 | Azure Policy and Defender/compliance report pass | Compliance export, waivers with owner/expiry | Governance + Security |
| SEC-06 | Patching schedule and maintenance windows approved | Patching job, window and exception handling | Operations |
| SEC-07 | No secrets in source, scripts, state output or logs | Secret scan and state/log review | DevOps + Security |
| SEC-08 | Certificates and keys have owner, validity and rotation | Certificate/key inventory and renewal test | Security Owner |

Un hallazgo crítico sin cerrar o aceptar formalmente impide Gate B3.

### 3.6 Monitoring, logging e incidentes

| Señal | Requisito | Evidencia |
| --- | --- | --- |
| VM health | Heartbeat, Resource Health, boot and agent status | Dashboard and synthetic failure |
| CPU/memory/disk | Warn/critical alerts based on accepted thresholds | Alert firing and acknowledgement |
| Scheduler/job | Start, end, duration, result, lock and retry | Three representative runs |
| Java/process | Process health and approved runtime metrics | Process test and log correlation |
| Dependency | File/directory/SMB/DNS connectivity and latency | Failure injection or controlled test |
| Logs | System, audit, scheduler and application logs routed to Log Analytics | KQL query and retention proof |
| Incident | Severity, ticket, owner, escalation and communications tested | Test incident/ticket |
| Business integrity | Counts, checksums, volume and reconciliation visible to operations | Reconciliation report |

Cada alerta debe registrar severidad, owner, runbook, acknowledgement, deduplicación y escalado.
Un correo sin ruta operativa no satisface la aceptación.

### 3.7 Backup y restore

| ID | Prueba | Criterio B3 | Aprobador |
| --- | --- | --- | --- |
| BAK-01 | Backup coverage of VM, disks, config, scripts, logs and file dependency | Scope inventory matches target mapping | Recovery Owner |
| BAK-02 | Backup policy matches approved retention/encryption/region | Policy approval and Azure evidence | Recovery + Security |
| BAK-03 | Isolated restore of VM and managed disks | VM boots and agents/security load | Recovery + Infrastructure |
| BAK-04 | Restore of OS, Java, cron, scripts, configs and secrets references | Application starts without undocumented manual step | Application + Operations |
| BAK-05 | Restore/recover FileShare01 or Azure Files state | ACL, path, data, checksums and SMB access validated | File + Recovery + Application |
| BAK-06 | Dependency-order restore | Identity/DNS/network → storage → VM → job | Operations + Recovery |
| BAK-07 | Measured recovery time and data loss | Actual RPO/RTO meet approved objectives; RCO declared | Business + Tech Lead |
| BAK-08 | Recovery rerun | Retry/reconciliation completes without duplicate or lost output | Application Owner |

Backup job success alone is not accepted as restore evidence.

### 3.8 Patching y lifecycle

- Patching tool, maintenance window, reboot behavior and exception path must be demonstrated.
- OS and Java must remain inside supported lifecycle at migration date.
- File server/SMB endpoints must have supported versions and encryption policy.
- Agents must report healthy after patching and reboot.
- Application Owner confirms that a patch/reboot rehearsal did not alter job behavior.
- End-of-support risk or licence gap requires a formal exception or minimum remediation plan.

### 3.9 CMDB/ITSM y configuración

| Registro | Actualización requerida | Evidencia |
| --- | --- | --- |
| CI PromoBatch | Owner, host, environment, lifecycle, status and relationships | CMDB export |
| File dependency | Share/Azure Files target and direction | Dependency record + ADR |
| Identity | Service account/identity owner and access classification | Identity/CMDB record |
| Backup/recovery | Policy, RPO/RTO/RCO, vault and last restore | ITSM/backup evidence |
| Monitoring | Workspace, alerts, dashboard and runbook | Monitoring registration |
| Support | Service Owner, Operations Owner, escalation and schedule | RACI/contact register |
| Change | Rehearsal/cutover record, freeze, Go/No-Go and rollback | Approved ITSM records |
| As-Built | Terraform, architecture, tags, DNS, IP, version and exceptions | Versioned As-Built |

La actualización de CMDB no reemplaza el inventario técnico; debe derivarse de él.

## 4. Replication readiness

### 4.1 Scope definition

Replicación incluida:

- VM image, OS, packages and accepted configuration only if the selected method requires it.
- Scripts/configuration, local working paths and logs needed for recovery.
- FileShare01 data only after validating the exact share and retention scope.
- DNS/routing/mount mapping as configuration, not treated as data replication.

Exclusions:

- Unverified files, obsolete paths or personal data.
- Secrets copied in clear text.
- Entire estate volumes without a PromoBatch allocation map.
- Application code refactoring.

### 4.2 Replication controls

| Control | Requirement | Evidence |
| --- | --- | --- |
| Pre-seed | Approved initial copy with source ID, target ID, timestamp and scope | Replication report |
| Delta | Repeatable incremental run and error/retry log | Two successful consecutive deltas |
| Freeze | Documented write/job stop and open-file handling | Freeze runbook and rehearsal log |
| Final sync | Completion before switch with zero unexplained discrepancy | Final reconciliation |
| Integrity | Counts, sizes, checksums and selected business checks | Signed report |
| Performance | Sync rate and elapsed time fit window | Transfer metrics |
| Failure | Resume after interruption without duplicate or corruption | Failure/restart test |
| Rollback data | Source remains intact and recoverable through deadline | Rollback rehearsal |

## 5. Validation and rehearsal

### 5.1 Rehearsal scope

La secuencia debe reproducir el cutover previsto a escala representativa usando exclusivamente
datos sintéticos. El laboratorio no permite datos reales minimizados ni pseudonimizados.

1. Prepare source/destination telemetry and observation.
2. Freeze or simulate freeze.
3. Run pre-seed and delta.
4. Apply final sync and integrity controls.
5. Switch DNS/routing/mount in isolated scope.
6. Start PromoBatch and complete a representative job.
7. Validate dependencies, output, duration and monitoring.
8. Exercise alert, incident and support path.
9. Restore and rollback to source.
10. Reconcile and capture lessons/defects.

### 5.2 Acceptance tests

| Test family | Minimum evidence |
| --- | --- |
| Infrastructure health | VM, disk, filesystem, agent and resource health |
| Connectivity | DNS, SMB, AD/identity, monitoring, backup and approved paths |
| Authentication | Service account/identity and RBAC/ACL least privilege |
| Functional | Scheduler starts and job produces approved result |
| Data integrity | Counts, checksums, volumes and no duplicate/partial files |
| Performance | Duration and resource p95/p99 inside approved limits |
| Security | EDR, vulnerability, access, policy and secret tests |
| Monitoring | Metric/log ingestion, dashboard, alert, ticket and escalation |
| Backup/restore | End-to-end restore against RPO/RTO/RCO |
| Operational support | Runbook, on-call, CMDB, ticket and handover |
| Rollback | Trigger, deadline, reversal and source integrity exercised |

Los defectos críticos deben cerrarse. Una excepción requiere owner, evidencia, impacto, fecha de
expiración y aprobación explícita por los roles competentes.

## 6. Operational acceptance

| Acceptance package | Required owner |
| --- | --- |
| Functional output, integrity and business window | Application/Business Owner |
| Infrastructure and performance | Infrastructure Lead + Technical Architect |
| File service and dependency | File Service Owner |
| Security, identity and privileged access | Security + Identity Leads |
| Backup, restore and recovery | Recovery Owner + Business Owner + Tech Lead |
| Monitoring, alerting and support | Operations + Observability Owners |
| CMDB/ITSM and As-Built | Service Management Owner |
| Change, freeze and rollback authority | Change Authority |

La aprobación debe registrar nombre/rol, fecha, evidencia revisada, resultado y excepciones.

## 7. Gate B3 evidence checklist

Gate B3 passes only when every mandatory line has accepted evidence:

| ID | Gate evidence | Status |
| --- | --- | --- |
| B3-01 | Wave 0/platform and Gate B2 approval | Open |
| B3-02 | Terraform plan/review and policy/security/cost checks | Open |
| B3-02A | ADR approval records for file service, identity, recovery, replication and connectivity | Open |
| B3-03 | Approved compute/storage/file target and sizing | Open |
| B3-04 | Configuration baseline and host/software inventory | Open |
| B3-05 | Named identity, least-privilege access and PAM/JIT tests | Open |
| B3-06 | Connectivity, DNS, routing, SMB and Private Endpoint tests | Open |
| B3-07 | Hardening, EDR, vulnerability, encryption, patching and secrets | Open |
| B3-08 | Monitoring/logging/dashboard/alert/ticket path | Open |
| B3-09 | Backup coverage and successful end-to-end restore | Open |
| B3-10 | Measured recovery meets approved RPO/RTO/RCO | Open |
| B3-11 | Pre-seed, delta, final-sync, integrity and failure handling | Open |
| B3-12 | Representative rehearsal at approved scale | Open |
| B3-13 | Rollback triggered and completed, with source integrity accepted | Open |
| B3-14 | Critical defects closed or formally accepted with expiry | Open |
| B3-15 | Runbooks, RACI, support, escalation and on-call accepted | Open |
| B3-16 | CMDB/ITSM/As-Built complete and versioned | Open |
| B3-17 | Business/Application and Operations acceptance signed | Open |
| B3-18 | Change window, Go/No-Go authority and rollback deadline approved | Open |

RPO means maximum acceptable data loss. RTO means maximum acceptable downtime. RCO means the
maximum tolerated inconsistency after recovery and must be declared by the Tech Lead, for example
as exact reconciliation, eventual consistency with an approved deadline, or recovery to the last
consistent checkpoint. B3-10 requires a measured restore result that satisfies all three
objectives.

For B3-02A, each ADR approval record must identify the accepted ADR version, final status,
deciders, approval date and links to the evidence that supports the decision.

## 8. Evidence retention and traceability

El evidence bundle debe incluir:

- Versión/commit de IaC y pipelines.
- Output de lint, plan, security, cost y policy.
- Inventario y configuración con hash.
- Redes, DNS, identidad y permisos aprobados.
- Métricas AS-IS/TO-BE y export de logs.
- Reportes de pre-seed, delta, final sync y reconciliación.
- Backup, restore, timings y aprobaciones.
- Rehearsal, rollback, defectos, excepciones y post-review.
- Tickets de change/incident, CMDB y As-Built.

Cada evidencia incluye fecha, entorno, owner, relación con un ID B3 y resultado. No se aceptarán
capturas sin contexto, jobs sin log reproducible ni afirmaciones sin artefacto.

## 9. Gate decision

**Estado actual:** Gate B3 — `Blocked pending evidence`.

No se puede solicitar Go/No-Go ni programar cutover hasta cerrar B3-01 a B3-18, incluido B3-02A. Las actividades de
discovery y preparación documental pueden seguir, pero no se transforma ninguna propuesta actual
en autorización de despliegue.
