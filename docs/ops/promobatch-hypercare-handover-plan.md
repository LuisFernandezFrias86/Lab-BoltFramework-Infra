# Hypercare y handover operativo — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** laboratorio Wave 1
**Estado:** plan propuesto; no ejecutado
**Hypercare propuesto:** 7 días naturales desde la aceptación del cutover de laboratorio
**Retención del origen:** 7 días, conforme BF-01.13

## 1. Objetivo

Establecer la vigilancia reforzada posterior a un cutover simulado, transferir la operación de
PromoBatch a soporte y definir cuándo el origen puede considerarse para decommissioning.

Este documento no autoriza producción ni decommissioning. Solo puede entrar en vigor después de
una ejecución de laboratorio con B3 evaluado y aceptación registrada.

## 2. Condiciones de entrada a hypercare

Todos los criterios deben estar `Pass`:

| ID | Criterio de entrada | Evidencia |
| --- | --- | --- |
| HC-IN-01 | Cutover de laboratorio aceptado o rollback completado y declarado final | CO-E08/CO-E11 |
| HC-IN-01A | Gate B3 aprobado para el ejercicio de laboratorio; producción permanece no autorizada | B3 decision record |
| HC-IN-02 | Job sintético ejecutado con reconciliación exacta | CO-E06/CO-E10 |
| HC-IN-03 | Monitorización, logs y alertas operativos | MON/ALT test evidence |
| HC-IN-04 | Backup aceptado y restore probado | BAK/RST evidence |
| HC-IN-05 | P0 cerrados; excepciones P1/P2 aprobadas con expiración | Defect register |
| HC-IN-06 | Runbooks, contactos, escalation y bridge disponibles | OPS evidence |
| HC-IN-07 | CMDB/ITSM y As-Built actualizados | OPS-04 evidence |
| HC-IN-08 | Source retention y rollback window registrados | Change/CMDB record |

Si CO-E11 confirma rollback, hypercare se realiza sobre el origen hasta cerrar el incidente y
replanificar; no se trata el destino como activo.

## 3. Ownership de soporte

| Role | Accountable por | Disponibilidad |
| --- | --- | --- |
| Service Owner lab | Resultado del servicio, aceptación y prioridades | Business hours + window |
| Operations Owner lab | Monitorización, tickets, runbooks, handover y escalado | 24x7 simulado por rota |
| Application Owner lab | Función, output, integridad y cambios de PromoBatch | Batch window |
| Infrastructure Lead lab | VM, disks, agents, patching y resource health | On-call hypercare |
| File Service Owner lab | Share, mount, SMB, ACL and file restoration | On-call hypercare |
| Network/DNS Lead lab | DNS, routes, Private Endpoint and connectivity | On-call hypercare |
| Security/Identity Lead lab | Identity, PAM, Key Vault, EDR and security events | On-call security |
| Recovery Owner lab | Backup, restore, source retention and recovery | On-call first 72 h |
| Observability Lead lab | Dashboards, metrics, logs, alerts and SLO evidence | On-call hypercare |
| Service Management Owner lab | CMDB/ITSM, change, incidents and knowledge records | On-call alternate for cutover/handover window |
| Change Authority lab | Risk acceptance, rollback and hypercare exit | On-call for SEV-1/2 |

El owner primario durante hypercare es **Operations Owner lab**. Cada grupo debe nombrar primario
y sustituto; no se aceptan roles sin persona o contacto del entorno de laboratorio.

### Roster de contactos del laboratorio

Antes de entrar a hypercare, HC-IN-06 requiere completar este roster con un nombre o alias
nominal del entorno:

| Slot | Primary ID | Alternate ID | Contact/rota evidence |
| --- | --- | --- | --- |
| Operations Owner | TBD-HC | TBD-HC-ALT | Open |
| Application Owner | TBD-HC | TBD-HC-ALT | Open |
| Infrastructure Lead | TBD-HC | TBD-HC-ALT | Open |
| File Service Owner | TBD-HC | TBD-HC-ALT | Open |
| Network/DNS Lead | TBD-HC | TBD-HC-ALT | Open |
| Security/Identity Lead | TBD-HC | TBD-HC-ALT | Open |
| Recovery Owner | TBD-HC | TBD-HC-ALT | Open |
| Observability Lead | TBD-HC | TBD-HC-ALT | Open |
| Service Management Owner | TBD-HC | TBD-HC-ALT | Open |
| Change Authority | TBD-HC | TBD-HC-ALT | Open |

`TBD-HC` no es aceptable para iniciar hypercare; indica que la identificación nominal sigue
abierta.

## 4. Cadencia de monitorización

### Fase 0 — Primeras cuatro horas

| Cadencia | Control |
| --- | --- |
| Continuo | VM heartbeat, scheduler/process, output, file path, DNS, SMB, backup and alerts |
| Cada 5 min | CPU, memory, disk, network, job state and error/retry counters |
| Cada ejecución/fase | Counts, hashes, records, files, duration and partial-file status |
| Cada 30 min | Review del bridge, incident log, timeline and owner status |

### Días 1–2

| Cadencia | Control |
| --- | --- |
| Continuo | P0 alerts, job failure, dependency loss, integrity and security incidents |
| Antes/después de cada run nocturno | Smoke: INF-02, NET-01, AUTH-02, DATA-04, DEP-04, MON-03 |
| Cada 4 h | Resource, log, backup and ticket review |
| Diario | Service report, defect review and source-retention check |

### Días 3–7

| Cadencia | Control |
| --- | --- |
| Continuo | Alertas P0/P1 |
| Después de cada run | Functional, integrity and dependency validation |
| Diario | KPI, alert, incident, backup, cost and CMDB review |
| Día 7 | Exit review and decommissioning-readiness decision |

### Calendario fijo del ensayo

El reloj empieza al aceptar el cutover de laboratorio. El periodo finaliza exactamente a T+168 h.

| Día | Hora CET | Actividad |
| --- | --- | --- |
| D0 | Cutover window 02:00–06:00 | Run inicial + cuatro horas de control continuo |
| D1 | 02:00–04:00 | Segundo synthetic run consecutivo y revisión diaria |
| D2 | 02:00–04:30 | Tercer synthetic run después de patch/reboot controlado |
| D3 | 02:00–03:30 | Synthetic run y backup/restore readiness review |
| D4 | 02:00–03:30 | Synthetic run y defect/exception review |
| D5 | 02:00–03:30 | Synthetic run y CMDB/As-Built drift review |
| D6 | 02:00–03:30 | Synthetic run y pre-exit review |
| D7 | T+168 h | Final run evidence, retention and exit/decommissioning decision |

Si D0 corresponde a un día distinto del sábado del BF-01, Change Authority lab debe registrar
una excepción de calendario antes de iniciar. Entre ejecuciones, se mantiene la cadencia diaria
continua y programada indicada anteriormente.

### Indicadores de servicio

| Indicador | Pass de laboratorio |
| --- | --- |
| Job success | 100% of scheduled synthetic executions; minimum 3 consecutive passes |
| Integrity | Exact manifest/count/hash; 0 duplicate/partial output |
| VM availability | 100% during the scheduled hypercare windows; any interruption is SEV-2 unless recovered without service impact |
| SMB/DNS | 0 failed accepted dependency check |
| CPU/memory/disk | p95 within CPU <85%, memory <90%, disk <95% |
| Alert routing | SEV alert reaches owner and ticket ≤5 min |
| Backup | 100% expected recovery points; no unaccepted job failure |
| Incident | SEV-1/2 escalated within defined response times |

## 5. Incidentes y escalado

### Clasificación

| Severity | Ejemplo | Ack target | Escalado |
| --- | --- | --- | --- |
| SEV-1 | Pérdida/integridad, servicio no recuperable, exposición de secretos/PII, rollback impossible | 5 min | Operations → Incident Commander → Change Authority + Security/Recovery/Sponsor |
| SEV-2 | Job no inicia/completa, SMB/DNS/identity unavailable, restore at risk | 15 min | Operations → Incident Commander → Application/Infrastructure/File/Recovery; Change Authority if rollback may be needed |
| SEV-3 | Degradación, retry, alert noise or non-blocking performance deviation | 60 min | Operations → owner técnico |
| SEV-4 | Documentation, CMDB, cosmetic dashboard or non-urgent issue | 1 business day | Ticket backlog |

### Incident path

1. Azure Monitor o una persona detecta la condición.
2. Operations Owner lab crea/actualiza el ticket y asigna severity.
3. En el mismo ticket se registra timestamp, scope, source, impact y evidence.
4. El owner técnico ejecuta el primer runbook; no se improvisa un cambio productivo.
5. Incident Commander coordina si hay SEV-1/2, impacto transversal o riesgo de rollback.
6. Change Authority lab decide rollback mientras la ventana de 60 minutos siga disponible.
7. Security/Privacy se involucran inmediatamente ante exposición de secretos/datos.
8. La resolución requiere validación del Service/Application Owner lab.
9. SEV-1/2 obtiene post-incident review antes del cierre de hypercare.

### Escalation channels

1. Incident/operations channel de laboratorio.
2. Bridge activa durante las primeras cuatro horas.
3. Pager/on-call simulado del owner.
4. Contacto alternativo autorizado.
5. Sponsor lab y Change Authority solo para SEV-1, riesgo de exceder SLA o rollback.

Los incidentes reciben una actualización al menos cada 15 minutos para SEV-1, cada 30 minutos
para SEV-2 y en cada cambio material de estado o ETA.

## 6. Runbooks requeridos

Cada alerta enlaza a un runbook versionado en
[runbooks](./runbooks/README.md). Las versiones iniciales están incluidas para poder ejecutar el
handover de laboratorio.

| Runbook | Trigger | Owner | Salida mínima |
| --- | --- | --- | --- |
| RB-01 Service health | VM heartbeat/service unavailable | Operations/Infrastructure | [Procedure](./runbooks/README.md#rb-01-service-health) |
| RB-02 PromoBatch start/stop/retry | Scheduler/job failure | Application + Operations | [Procedure](./runbooks/README.md#rb-02-promobatch-startstopretry) |
| RB-03 SMB/Azure Files | Mount, auth, ACL or path failure | File Service + Network | [Procedure](./runbooks/README.md#rb-03-smbazure-files) |
| RB-04 DNS/routing | Resolution/route/TTL issue | Network/DNS | [Procedure](./runbooks/README.md#rb-04-dnsrouting) |
| RB-05 Identity/Key Vault | Access denied, expired/rotated secret | Security/Identity | [Procedure](./runbooks/README.md#rb-05-identitykey-vault) |
| RB-06 Data integrity | Count/hash/partial/duplicate output | Application + Migration | [Procedure](./runbooks/README.md#rb-06-data-integrity) |
| RB-07 Backup failure | Missing or failed recovery point | Recovery Owner | [Procedure](./runbooks/README.md#rb-07-backup-failure) |
| RB-08 Restore | Loss/corruption/unavailable service | Recovery + Operations | [Procedure](./runbooks/README.md#rb-08-restore) |
| RB-09 Alert/incident | Alert, ticket or monitoring gap | Observability + Operations | [Procedure](./runbooks/README.md#rb-09-alertincident) |
| RB-10 Patching/reboot | Scheduled maintenance or vulnerability | Operations + Security | [Procedure](./runbooks/README.md#rb-10-patchingreboot) |
| RB-11 Rollback | No-Go, integrity/security/dependency failure | Change Authority | [Procedure](./runbooks/README.md#rb-11-rollback) |
| RB-12 Hypercare exit/decommission | Exit criteria met | Operations + Service Owner | [Procedure](./runbooks/README.md#rb-12-hypercare-exitdecommission) |

Cada runbook incluye:

- Síntoma/alerta y prerequisites.
- Primeras acciones en cinco minutos.
- Consulta de dashboard, logs y evidence.
- Resolución, verification y rollback.
- Comunicaciones y escalado.
- Criterio de cierre y owner.
- Revisión/postmortem requerido.

## 7. Aceptación del servicio

### Acceptance criteria

| Área | Evidencia | Aceptador |
| --- | --- | --- |
| Business function | Job completes and output is accepted | Application/Service Owner lab |
| Data integrity | Exact count, hashes and no duplicate/partial output | Application + Data/File Owners |
| Availability | VM, job and dependencies stay within lab targets | Operations + Infrastructure |
| Security | Access, Key Vault, EDR and logs accepted | Security/Identity Owner |
| Recovery | Backup/restore meet 1 h RPO, 4 h RTO and exact RCO | Recovery + Tech Lead lab |
| Monitoring | Alerts, tickets, dashboards and runbooks pass | Observability + Operations |
| Support | On-call, RACI, knowledge and runbooks accepted | Operations Owner |
| Governance | CMDB/ITSM/As-Built complete | Service Management Owner |

La aceptación es temporal y exclusiva del laboratorio. En producción debe repetirse con owners,
datos, región, RPO/RTO/RCO y evidencia corporativa.

## 8. CMDB y As-Built

Durante las primeras cuatro horas se actualiza:

- CI PromoBatch, host, environment and lifecycle.
- FileShare01/Azure Files relationship and direction.
- Identity/service account owner classification.
- Backup policy, vault, RPO/RTO/RCO and last restore.
- Monitoring workspace, dashboards, alerts and runbooks.
- Support owner, on-call, escalation and change window.
- As-Built: Terraform commit, tags, DNS, IP, subnet, Private Endpoint, VM, disks, versions and
  exceptions.
- Open incidents, defects, risks and accepted exceptions with expiry.

El Service Management Owner lab, o su alternate on-call autorizado, valida que ITSM/CMDB y
As-Built coinciden con el estado observado durante la ventana 02:00–06:00 CET.

## 9. Source retention

| Periodo | Requisito |
| --- | --- |
| Hypercare day 0–7 | Source remains intact, powered and available according to BF-01 |
| Reversal window | Rollback available; no destructive action on source configuration/data |
| Day 3 review | Confirm hypercare trend, restore and source accessibility |
| Day 7 review | Retention decision: extend, archive or approve decommissioning prerequisites |
| After day 7 | Retention extension requires owner, reason, expiry and recovery status |

Los artefactos de rollback se conservan durante **3 días** (BF-01.13). Esta retención de evidencia
es independiente de los siete días de origen y no amplía el deadline operativo de rollback de 60
minutos.

No se elimina, reformatea o revoca acceso al origen por el vencimiento automático de los siete
días. Un cambio separado debe aprobar la disposición.

## 10. Prerequisites for decommissioning

Solo puede considerarse decommissioning cuando:

- Hypercare exit criteria pass.
- Service/Business Owner signs the final acceptance.
- No P0 or blocking integrity/security/recovery defect remains.
- Three consecutive synthetic runs pass, including one after patch/reboot. The runs are Day 0,
  Day 1 and Day 2; if a planned run is skipped or fails, the count restarts.
- Backup and restore remain accepted after the hypercare window.
- CMDB/ITSM and As-Built reflect the destination.
- DNS/routing/mount references no longer need source.
- Source data/configuration disposition and retention are approved.
- Licences, accounts, secrets, certificates and monitoring on source are inventoried.
- Legal/Privacy/Security approvals exist for data deletion or archival.
- Infrastructure, Network, Security, Recovery and Change owners approve the decommission plan.
- Rollback or restoration package is archived, if retained as required.

## 11. Exit criteria

Hypercare exits only when:

| ID | Criterio |
| --- | --- |
| HC-OUT-01 | 7-day simulated period completed or formally adjusted by approved decision |
| HC-OUT-02 | At least 3 consecutive scheduled synthetic runs pass; Day 2 follows patch/reboot |
| HC-OUT-03 | No open SEV-1/2 or P0 defect |
| HC-OUT-04 | Monitoring, alerts, tickets and escalation operate as designed |
| HC-OUT-05 | Runbooks and support knowledge are executed by handover operator |
| HC-OUT-06 | CMDB/ITSM/As-Built are accepted |
| HC-OUT-07 | Backup/restore evidence remains current and accepted |
| HC-OUT-08 | Source retention decision and decommissioning prerequisites are documented |
| HC-OUT-09 | Application, Operations, Security, Recovery and Change owners sign exit |

Exit may result in:

- **Steady-state support accepted**.
- **Hypercare extended** with explicit reason, owner and expiry.
- **Rollback/reversion required**.

It never implies source deletion or production approval by itself.

## 12. Operational evidence

El handover package contiene:

| ID | Evidence |
| --- | --- |
| HC-E01 | Daily hypercare status report |
| HC-E02 | Job, integrity and performance evidence |
| HC-E03 | Alert, ticket, incident and escalation evidence |
| HC-E04 | Runbook execution and knowledge-transfer evidence |
| HC-E05 | CMDB/ITSM and As-Built export |
| HC-E06 | Backup, restore and source-retention record |
| HC-E07 | Defect/exception register and closure |
| HC-E08 | Service-acceptance and hypercare-exit sign-off |
| HC-E09 | Decommissioning-readiness or retention-extension decision |

Este plan usa exclusivamente datos sintéticos. Cualquier dato, credencial o endpoint real detiene
el handover y se escala como incidente de datos/security.

**Estado actual:** not executed. No workload has entered hypercare, no service has been accepted and
no source-retention or decommissioning decision has been made.

