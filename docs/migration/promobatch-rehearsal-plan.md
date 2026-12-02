# Plan de rehearsal — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Entorno:** laboratorio aislado
**Escala:** 25 GiB, 50,000 archivos y una ejecución sintética completa
**Ventana:** sábado 02:00–06:00 CET
**Estado:** propuesto; no autoriza cutover
**Datos:** exclusivamente sintéticos; sin PII ni datos de producción

## 1. Objetivo

Ejecutar la misma secuencia prevista para Wave 1 a escala representativa de laboratorio, medir el
camino crítico, demostrar la plataforma y las dependencias, validar integridad y controles, y
completar un rollback real dentro de 60 minutos.

El rehearsal no utiliza datos reales ni convierte BF-01 en evidencia productiva. El resultado
alimenta Gate B3, pero no lo cierra automáticamente.

## 2. Entry criteria

Todos los criterios deben figurar como `Ready` en el evidence bundle:

| ID | Criterio | Evidencia |
| --- | --- | --- |
| RH-IN-01 | BF-01 y Gates B1/B2 de laboratorio aprobados | BF-01 version 1.0-lab |
| RH-IN-02 | Target mapping y Wave 1 actualizados | Approved lab planning documents |
| RH-IN-03 | Landing Zone lógico y conectividad de pre disponibles | Terraform output and platform test |
| RH-IN-04 | IaC lint/plan/security/cost/policy completados | Pipeline artifacts |
| RH-IN-05 | Dataset `PROMOBATCH-SYNTH` generado y aprobado | Manifest, 25 GiB/50,000 files, hashes |
| RH-IN-06 | VM/OS/Java/cron baseline preparada | Configuration manifest and hashes |
| RH-IN-07 | Azure Files simulado, cuenta/ACL y Key Vault reference preparados | Dependency and access evidence |
| RH-IN-08 | Backup inicial y restore aislado disponibles | Backup ID and recovery report |
| RH-IN-09 | Monitorización, alertas, dashboards y ticket test activos | Observability evidence |
| RH-IN-10 | Freeze, comunicaciones, roles, bridge y rollback listos | Approved rehearsal runbook |
| RH-IN-11 | Pre-seed y dos deltas exitosos antes de la ventana de cuatro horas | REP-04/REP-05 evidence |

Si falta un criterio, se registra un blocker y no se inicia la ventana.

## 3. Participantes

| Rol | Responsabilidad durante rehearsal |
| --- | --- |
| Rehearsal Manager | Timeline, bridge, decisions, evidence and stop conditions |
| Infrastructure Lead | VM, disks, Terraform, agents and reset |
| Migration Lead | Pre-seed, delta, final sync and checkpointing |
| Application Owner lab | Job behavior, counts, checksums and functional acceptance |
| File Service Owner lab | Share, SMB, ACL, files and file-side rollback |
| Network/DNS Lead | Connectivity, routes, DNS, TTL and traffic evidence |
| Security/Identity Lead | Service account, Key Vault, PAM and control validation |
| Recovery Owner | Backup, restore, RPO/RTO and recovery evidence |
| Observability Lead | Metrics, logs, alerts, sample completeness and timestamps |
| Operations Owner lab | Runbooks, incident path, escalation and handover |
| Change Authority lab | Freeze, Go/No-Go and rollback decision |
| Scribe/Defect Manager | Time stamps, decisions, defects, evidence and lessons |

## 4. Escala y baseline representativa

| Elemento | Escala de rehearsal |
| --- | --- |
| VM | 2 vCPU, 8 GiB RAM, 64 GiB OS disk |
| File target | 100 GiB provisioned; 25 GiB in scope |
| Files | 50,000 synthetic files |
| Records/output | At least 50,000 synthetic records and one output manifest |
| Run | One complete PromoBatch simulation |
| Deltas | Two successful incremental cycles before final sync |
| Window | 240 minutes |
| Rollback | Decision plus reversal and source integrity within 60 minutes |
| RPO/RTO/RCO lab | 1 hour / 4 hours / exact reconciliation |

La escala es sintética y no afirma representatividad productiva. Las mediciones se usarán para
recalibrar el cutover de laboratorio, no para cerrar el sizing real.

## 5. Métricas y reloj maestro

El Scribe usa un único reloj UTC y registra inicio/fin, owner, resultado y evidencia de cada hito.

| Métrica | Método |
| --- | --- |
| Duración | `end UTC - start UTC` por actividad |
| Sync rate | Bytes/files transferred per minute at each checkpoint |
| Critical path | Sequential activities that delay the next checkpoint |
| CPU/memory/disk/network | Azure Monitor at 1–5 minute resolution |
| File integrity | Manifest, count, byte count and SHA-256 |
| Job result | Process exit, duration, records/files and expected output hash |
| Security | IAM/ACL, secret access, EDR and vulnerability evidence |
| Operational | Alert delivery, ticket, acknowledgement and escalation timings |
| Rollback | Decision to service restored on source |
| Sample completeness | Expected versus collected samples; proposed target ≥95% |

## 6. Secuencia cronometrada del rehearsal

La agenda usa una ventana de cuatro horas. Los tiempos son objetivos iniciales; la evidencia
medida sustituirá esta estimación en el cutover plan.

| ID | Elapsed target | Actividad | Dependencia | Checkpoint / criterio | Path |
| --- | --- | --- | --- | --- | --- |
| RH-01 | T-60 to T-30 | Open bridge, verify roster, health and freeze plan | RH-IN-01–10 | All entry criteria confirmed | CP |
| RH-02 | T-30 to T-00 | Capture baseline metrics and config hashes | RH-01 | Baseline saved | CP |
| RH-03 | T+00 to T+05 | Freeze simulated source scheduler and lock writes | RH-02 | Freeze owner confirms no active process | CP |
| RH-04 | T+05 to T+25 | Execute final delta from approved watermark | RH-03 | 25 GiB scope reconciled; ETA measured | CP |
| RH-05 | T+25 to T+35 | Final manifest, counts, sizes, hashes and ACL validation | RH-04 | Zero unexplained discrepancy | CP |
| RH-06 | T+35 to T+45 | Apply DNS/mount/routing switch to isolated target | RH-05 | Only approved rules and target resolve | CP |
| RH-07 | T+45 to T+55 | Validate identity, Key Vault reference, SMB and access | RH-06 | Least privilege and connectivity pass | CP |
| RH-08 | T+55 to T+85 | Start destination scheduler and complete synthetic job | RH-07 | Exit 0, expected counts/hash, no duplicate | CP |
| RH-09 | T+85 to T+100 | Validate monitoring, alert, incident and operations path | RH-08 | Alert/ticket acknowledged within target | Non-CP if parallel |
| RH-10 | T+100 to T+115 | Validate backup of completed target state | RH-08 | Recovery point captured and visible | CP after RH-08 |
| RH-11 | T+115 to T+145 | Execute restore to isolated recovery target | RH-10 | VM/config/share restored; RCO exact | CP |
| RH-12 | T+145 to T+160 | Compare restored and completed outputs | RH-11 | Counts/hashes exact | CP |
| RH-13 | T+160 to T+170 | Go/No-Go review and trigger rollback drill | RH-12 | Decision recorded | CP |
| RH-14 | T+170 to T+200 | Stop target, reverse mount/DNS/routes and restart source | RH-13 | Source active and isolated destination stopped | CP |
| RH-15 | T+200 to T+220 | Reconcile source, target and rollback output | RH-14 | No loss/duplicate; RCO exact | CP |
| RH-16 | T+220 to T+240 | Lessons, defects, sign-offs and B3 evidence handoff | RH-15 | Report package generated | CP |

The initial critical path is RH-03 → RH-04 → RH-05 → RH-06 → RH-07 → RH-08 → RH-10 →
RH-11 → RH-12 → RH-13 → RH-14 → RH-15. Activities RH-09 may overlap if it does not delay the
decision or recovery path.

Before that window, the following work is measured separately:

| Pre-ID | Activity | Measurement |
| --- | --- | --- |
| PRE-01 | Pre-seed the synthetic 25 GiB dataset | Duration, rate, retries and integrity |
| PRE-02 | Delta 1 after an injected synthetic change | Watermark, duration and integrity |
| PRE-03 | Delta 2 after a change/delete cycle | Repeatability, retry/resume and integrity |
| PRE-04 | Reset the target to the approved checkpoint | Reset duration and reproducibility |

PRE-01 to PRE-04 do not get silently added to the four-hour freeze window.

## 7. Checkpoints

### Platform

- Terraform state, resource groups, network, policy and tags match approved lab mapping.
- VM is healthy, agents are reporting and no unmanaged public access exists.
- Azure Files/Private Endpoint or approved lab fallback is healthy.
- Backup and restore endpoints are available.
- The pre environment rebuilds from IaC to the same configuration manifest.
- OS, Java, agents, patching and lifecycle status are evidenced.

### Dependency

- DNS resolves target names as expected.
- SMB/path, direction, identity and ACL are demonstrated.
- Key Vault reference is retrievable without exposing the value.
- Dependency absence/presence for DB, external, AD and SMTP is recorded as lab evidence.

### Data and configuration

- Manifest and exclusions match the approved 25 GiB/50,000-file scope.
- Configuration hashes match target baseline.
- 100% critical/config hashes and 100% counts reconcile.
- Destination does not contain secrets or real personal data.

### Security

- Named lab service account is least privilege.
- Administrative access is individual and audited.
- EDR, vulnerability and policy checks are active.
- Synthetic alert and unauthorized-access test are recorded.

### Operations

- Scheduler/runbook is executable by Operations.
- Alert reaches dashboard, ticket and escalation path.
- Runbook, CMDB/ITSM and handover contacts are present.
- Source remains recoverable during rollback.
- Identity/DNS/network, storage, VM/config and job restore order is evidenced.
- CMDB/ITSM, As-Built and runbook handover are updated and accepted by the lab Operations Owner.

## 8. Rollback drill

Rollback must be exercised, not described only.

### Trigger

At RH-13, the lab Change Authority injects one approved No-Go trigger and opens the BF-01
60-minute rollback clock:

- simulated integrity mismatch; or
- simulated missed decision deadline; or
- simulated failed dependency/access.

### Acceptance

| Metric | Target |
| --- | --- |
| Trigger and decision recorded | ≤10 minutes from rollback trigger |
| Stop target scheduler | ≤15 minutes from rollback trigger |
| Reverse DNS/mount/routing | ≤30 minutes from rollback trigger |
| Restore/restart source | ≤50 minutes from rollback trigger |
| Reconcile and accept source integrity | ≤60 minutes from rollback trigger |
| Unexplained data loss or duplicate output | 0 |
| Destination restart after rollback | 0 until explicit new run |

The source simulation remains intact throughout. If rollback exceeds 60 minutes, the run fails
Gate B3 timing but continues only to capture the cause and recovery.

## 9. Defect and observation register

Every issue receives an ID and is linked to a step:

| Field | Required value |
| --- | --- |
| Defect ID | `RH-DEF-NNN` |
| Rehearsal / step | Run ID and RH activity |
| Severity | Critical / Major / Minor / Observation |
| Type | Platform / Dependency / Data / Security / Operations / Timing |
| Evidence | Log, metric, ticket or artifact |
| Expected vs. actual | Measured statement |
| Owner and due date | Named lab role and target |
| Impact | Gate B3, cutover, security or rollback |
| Disposition | Fixed / Retest / Accepted exception / Deferred out of scope |
| Closure evidence | Retest or approval link |

Critical severity criteria:

- data loss, duplicate/partial processing or integrity failure;
- inability to restore or rollback;
- secret/PII exposure;
- unauthorized access or unresolved critical vulnerability;
- missed mandatory checkpoint or approved rollback deadline;
- unavailable monitoring/incident path.

Critical defects block B3. Accepted exceptions need owner, impact, expiration and explicit
Security/Business/Architect/Change approval as applicable.

## 10. Cutover update process

The measured rehearsal replaces estimated cutover durations.

After the run:

1. Export actual start/end/duration from the master timeline.
2. Identify activities on the measured critical path.
3. Calculate p50/p95 from repeated runs when available; the first run provides one observation.
4. Add a 20-minute evidence/reporting reserve and any demonstrated tool or human wait to the plan.
5. Move unmeasured assumptions to explicit blockers.
6. Update freeze, final-sync, decision and rollback deadlines using observed durations.
7. Record the rollback result and source-integrity checkpoint.
8. Link every cutover step to rehearsal evidence and a runbook.

## 11. Required cutover changes after evidence

| Cutover element | Required update |
| --- | --- |
| Window start | Actual preparation + source freeze margin |
| Freeze time | Measured preconditions and final-sync readiness |
| Pre-seed/delta | Measured run rate, retries and stable window |
| Final sync | Observed duration plus approved failure reserve |
| Decision checkpoint | Latest time that still permits 60-minute rollback |
| Start target | Earliest point after integrity/config/access checkpoints |
| Validation | Measured job duration plus monitoring propagation time |
| Rollback | Actual reverse-switch, restore and reconciliation timing |
| Communications | Measured checkpoints and named delay/escalation triggers |

No estimated value becomes final without a rehearsal artifact and owner approval.

## 12. Exit criteria

The rehearsal passes for B3 input when:

- All RH-IN criteria are evidenced.
- 25 GiB/50,000 synthetic objects complete with exact reconciliation.
- Two deltas complete and the final sync remains inside its measured window.
- PromoBatch simulation completes with expected output.
- Platform, dependency, identity, security and operations checkpoints pass.
- Backup and restore meet lab RPO/RTO/RCO.
- Rollback completes within 60 minutes with accepted source integrity.
- No critical defect remains open.
- Cutover plan is updated with measured durations and critical path.
- Owners sign the evidence package.

## 13. Evidence package

| ID | Artifact |
| --- | --- |
| RH-E01 | Master timeline and critical path |
| RH-E02 | IaC/pipeline and platform health evidence |
| RH-E03 | Replication manifests, logs, deltas and integrity report |
| RH-E04 | Configuration and security checkpoint report |
| RH-E05 | Job output, counts, checksums and performance metrics |
| RH-E06 | Monitoring, alert, ticket and incident evidence |
| RH-E07 | Backup and restore report with elapsed recovery |
| RH-E08 | Rollback record and source-integrity acceptance |
| RH-E09 | Defect register and closure/exception evidence |
| RH-E10 | Cutover plan diff from estimated to measured values |
| RH-E11 | Named lab owner sign-offs, including Operations acceptance of CMDB/ITSM/As-Built |

**Current status:** not executed. This plan supplies no evidence and does not advance Gate B3.

