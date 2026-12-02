# Plan de control de cutover y rollback — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** Wave 1 piloto de laboratorio
**Ventana base:** sábado 02:00–06:00 CET
**Estado:** plan propuesto; no ejecutado; no autoriza cutover productivo
**Datos:** exclusivamente sintéticos

## 1. Objetivo

Controlar el cambio desde PromoBatch on-premises simulado al destino Azure, manteniendo un punto de
retorno viable. El plan define la secuencia, los checkpoints, la autoridad de decisión, las
comunicaciones y el procedimiento de reversal y restauración.

La cronología se basa en [el plan de rehearsal](./promobatch-rehearsal-plan.md). Los tiempos siguen
siendo objetivos de laboratorio y deben sustituirse por valores medidos antes de cualquier
ejecución aprobada.

## 2. Autoridad y condiciones

### RACI de decisión

La **Change Authority lab** es la decisión responsable final y debe nombrar un alternate autorizado
antes de abrir la ventana. Los nombres son roles de laboratorio; no son aprobadores productivos.

| Actividad | Responsable | Consultados | Aprobador | Informados |
| --- | --- | --- | --- | --- |
| Go/No-Go | Change Authority lab | Application, Infrastructure, Security, Recovery, Operations Owners lab | Change Authority lab | Sponsor lab + Scribe |
| Freeze y stop/start | Operations Owner lab | Application + Migration Leads | Change Authority lab | Todos |
| Final sync y reconciliación | Migration Lead | Application + File Service Owners lab | Application Owner lab | Change Authority lab |
| DNS/routing/mount | Network/DNS Lead | Application, Security y Operations Owners lab | Change Authority lab | Todos |
| Seguridad y acceso | Security/Identity Lead lab | Platform + File Service Owner lab | Security/Identity Lead lab | Change Authority lab |
| Restore | Recovery Owner lab | Infrastructure, Application y Operations Owners lab | Recovery Owner lab | Change Authority lab |
| Rollback | Change Authority lab | Todos los owners | Change Authority lab | Sponsor lab |
| Business/functional acceptance | Application Owner lab | Business/Marketing role lab | Application Owner lab | Change Authority lab |

No se admite Go implícito por ausencia de respuesta. Cada aprobación debe quedar registrada con
nombre o rol, hora UTC, evidencia revisada y decisión.

### Entry criteria

El cutover no comienza si cualquiera de estos elementos no está `Ready`:

| ID | Criterio |
| --- | --- |
| CO-IN-01 | Las evidencias B3-01 a B3-18 necesarias para este ensayo están listas para review; la decisión de Gate B3 permanece separada |
| CO-IN-02 | Rehearsal ejecutado; camino crítico medido; sin defectos críticos abiertos |
| CO-IN-03 | VM, Azure Files, identities, network, DNS, monitoring, backup y restore disponibles |
| CO-IN-04 | Pre-seed y dos deltas aprobados; último watermark conocido |
| CO-IN-05 | Dataset/manifiestos sintéticos y configuración versionados |
| CO-IN-06 | Backup y recovery point de origen válidos |
| CO-IN-07 | Roles, bridge, contactos, escalado y comunicaciones confirmados |
| CO-IN-08 | Freeze, decision deadline y rollback de 60 minutos aprobados |
| CO-IN-09 | Change/incident/runbook/CMDB/ITSM preparados |
| CO-IN-10 | No existe incidente, exposición o cambio no coordinado en la ventana |

## 2.1 Controles BF-01

El run está limitado por [BF-01](./BF-01-laboratory-baseline.md):

- Solo dataset `PROMOBATCH-SYNTH`, 25 GiB, 50,000 archivos y valores simulados.
- Sin PII, datos, credenciales, DNS o endpoints productivos.
- Si se detecta dato real, exposición o scope fuera de BF-01, el checkpoint falla, se detiene el
  run y Change Authority registra `No-Go/rollback`.
- Los IDs, región, tamaños, RPO/RTO/RCO y owners son valores lab; no crean aprobación B3 o
  productiva.

## 3. Plan de comunicaciones

| Momento | Mensaje | Remitente | Destinatarios | Canal |
| --- | --- | --- | --- | --- |
| T-24 h | Ventana, alcance, riesgos, bridge y contacto de Change | Cutover Manager | Todos los roles | Change record + Teams/email lab |
| T-60 min | Checklist de entrada y estado Go/No-Go | Cutover Manager | Decision group | Bridge |
| T+00 | Freeze confirmado | Operations Owner lab | Todo el equipo | Bridge |
| Cada checkpoint | Estado, tiempos, desviación y evidencia | Scribe | Equipo y Change Authority | Timeline/chat |
| Variación >10 min o Sev-1/2 | Incidente, impacto, decisión y próxima actualización | Incident Commander | Change, Owners, Sponsor lab | Bridge + incident channel |
| Go/No-Go | Decisión y hora límite | Change Authority | Todo el equipo | Change record + bridge |
| Rollback start | Trigger, servicios afectados y ETA de 60 min | Change Authority | Todo el equipo y stakeholders | Bridge + status channel |
| Rollback complete | Source restored and integrity accepted | Application + Recovery Owners | Stakeholders | Change record |
| Cutover complete | Destination accepted and hypercare started | Cutover Manager | Stakeholders | Status channel |
| T+4 h / next run | Resultado, defectos y handover | Operations Owner lab | Sponsor y support lab | Report |

Si la comunicación principal falla, se utiliza el canal de incidentes y la lista de teléfonos
simulados definida en el rehearsal runbook. No se comparten credenciales por chat o correo.

## 4. Timeline de cutover

Los tiempos son relativos a la ventana del 02:00 CET. PRE-01 a PRE-04 se completan antes de la
ventana y no forman parte del freeze.

| ID | Hora CET | Duración objetivo | Actividad | Owner | Evidencia / checkpoint |
| --- | --- | --- | --- | --- | --- |
| CO-00 | T-60 to T-30 | 30 min | Abrir bridge, comprobar equipo, salud, cambios y backlog | Cutover Manager | Roster + entry checklist |
| CO-01 | T-30 to T-10 | 20 min | Capturar baseline, backup ID, config hash y métricas | Infrastructure + Recovery | Baseline record |
| CO-02 | T-10 to T-00 | 10 min | Confirmar último delta, watermark, rollback package y comunicaciones | Migration + Change | CP-00: Go-to-freeze |
| CO-03 | T+00 to T+05 | 5 min | Aplicar freeze; detener scheduler de origen; impedir nuevos writes | Operations Owner lab | CP-01: freeze confirmado |
| CO-04 | T+05 to T+25 | 20 min | Ejecutar delta final | Migration | Final sync log |
| CO-05 | T+25 to T+35 | 10 min | Reconciliar manifests, conteos, bytes, hashes, ACL y errores | Migration + Application | CP-02: data Go/No-Go |
| CO-06 | T+35 to T+45 | 10 min | Cambiar DNS/routing/mount a destino; mantener reversión preparada | Network/DNS | Network change record |
| CO-07 | T+45 to T+55 | 10 min | Validar identidad, Key Vault reference, SMB, Private Endpoint y acceso | Security + File + Network | CP-03: dependency validation |
| CO-08 | T+55 | — | Validar que todos los checkpoints obligatorios siguen en verde | Change Authority | CP-04: proceed/rollback decision |
| CO-09 | T+55 to T+85 | 30 min | Arrancar scheduler/servicio destino y ejecutar una corrida sintética completa | Application Owner lab + Operations Owner lab | Exit 0 and output hash |
| CO-10 | T+85 to T+100 | 15 min | Validar monitorización, alertas, ticket, incidentes y soporte | Observability Lead + Operations Owner lab | CP-05: operational acceptance |
| CO-11 | T+100 to T+115 | 15 min | Crear backup del estado aceptado del destino | Recovery | Backup/recovery point ID |
| CO-12 | T+115 to T+135 | 20 min | Reconciliación técnica y funcional final; decisión de continuidad | Application + all owners | CP-06: final decision by T+135 |
| CO-13 | T+135 to T+160 | 25 min | Iniciar hypercare, actualizar CMDB/ITSM/As-Built y comunicar aceptación | Operations Owner lab | Handover started |
| CO-14 | T+160 to T+180 | 20 min | Verificar job estable, retención del origen y próximos controles | Change Authority lab + Operations Owner lab | Change closure proposal |

La decisión final debe ocurrir antes de T+135 y con tiempo suficiente para invertir DNS/mount,
reiniciar el origen y reconciliar dentro del deadline de 60 minutos desde el trigger.

## 5. Freeze, stop and start

### Freeze

1. Change Authority confirma el Go-to-freeze.
2. Operations Owner lab bloquea ejecuciones y retries.
3. Se cierran handles y se valida que no queda proceso activo.
4. El Scribe registra hora, procesos, watermark, files abiertos y estado del source.
5. Solo después del freeze se ejecuta el delta final.

### Service stop

- En origen: parar `cron`/scheduler simulado y cualquier worker de PromoBatch.
- No detener el host completo salvo que el runbook lo exija.
- Mantener almacenamiento, backup, identidad y DNS del origen disponibles.
- Capturar logs antes y después de stop.

### Service start

- En destino: validar config, secret reference, mounts, DNS y ACL antes de habilitar el scheduler.
- Arrancar una sola instancia.
- Comprobar PID/service state, log, conexión al share y heartbeat.
- Prohibir start manual concurrente o retry automático fuera del control del Operations Owner lab.

## 6. Backups y recovery point

Antes de freeze:

- Backup aceptado de origen, VM/configuración/share y retention visible.
- Identificador, hora, estado y owner del recovery point.
- Restore aislado previamente demostrado para B3.
- Controles de acceso a backup sin cambio durante cutover.

Después del start:

- Backup del estado destino completo tras la aceptación funcional inicial.
- Cualquier backup anterior al checkpoint de integridad no se usa como prueba de cutover.
- Si el destino falla, la restauración en origen procede del punto aceptado o directamente del
  origen intacto si no se ha modificado.

## 7. Checkpoints y criterios

| Checkpoint | Criterio obligatorio | Si falla |
| --- | --- | --- |
| CP-00 Go-to-freeze | Todos CO-IN Ready, BF-01 in scope y Change Authority authorizes freeze | No-Go; no freeze |
| CP-01 Freeze confirmed | No scheduler, no writes y watermark estable | Rollback/restore freeze state if changes already started |
| CP-02 Data | 100% manifest, count, bytes, config hash y ACL crítica; no error crítico | No-Go + rollback si ya hubo cambio |
| CP-03 Dependency/security | Identity, Key Vault, SMB, DNS, route, Private Endpoint, EDR pass | Rollback |
| CP-04 Decision | Equipo disponible y tiempo remanente permite rollback en 60 min | Rollback if changed, otherwise No-Go |
| CP-05 Service/operations | Job complete, no duplicate/partial, alerts/tickets function | Rollback unless accepted before CP-06 at T+135 |
| CP-06 Final | Functional, recovery, security and operations owners accept | Go-to-hypercare or rollback |

No se permite aceptar un mismatch de integridad como “low risk” durante cutover. Una excepción
requiere evidencia y la autoridad indicada, con fecha de expiración.

## 8. Go/No-Go

### Go conditions

- Las evidencias B3 requeridas para este ensayo están listas; esto no significa aceptar Gate B3.
- Entry criteria completos.
- Final sync and reconciliation pass.
- Dependencies and security pass.
- Destination job and outputs pass.
- Monitoring and incident path work.
- Recovery and rollback remain available.
- Defect policy satisfied.
- Change Authority records `GO` con timestamp.

### No-Go conditions

- Entrada incompleta o aprobación ausente.
- Final sync not complete before decision deadline.
- Integrity, ACL, identity, DNS/routing, SMB or secret failure.
- Job not complete, duplicate/partial result or duration outside approved target.
- Backup/restore unavailable.
- Critical security, monitoring or operational defect.
- Remaining time is insufficient for rollback.
- Any owner cannot accept their checkpoint.

Un No-Go en CP-00 deja el origen operativo. Un No-Go en o después de CP-01 exige restaurar el
estado anterior al freeze y, si ya hubo switch o writes en destino, ejecutar rollback completo.

## 9. Rollback control

### Triggers

- Hash/count/manifest mismatch.
- Missing, duplicated or partial business output.
- Dependency or identity failure.
- DNS/routing/mount incorrecto.
- Job, RPO/RTO/RCO, performance or decision deadline missed.
- Security, privacy or secret exposure.
- Critical monitoring/incident gap.
- Decision deadline reached without `GO`.

### Clock and deadline

El reloj de rollback empieza en el primer momento en que se registra un trigger válido.
Change Authority debe confirmar `ROLLBACK` en los 10 minutos siguientes. La reversión, reinicio,
reconciliación y aceptación del origen deben completar en **60 minutos** desde el trigger.

| Milestone | Deadline from trigger |
| --- | --- |
| Decision logged | ≤10 min |
| Destination scheduler stopped | ≤15 min |
| DNS/mount/routing reversed | ≤30 min |
| Source scheduler restored | ≤50 min |
| Source integrity and service accepted | ≤60 min |

Si se incumple un hito, Incident Commander escala inmediatamente; el equipo no continúa esperando
silenciosamente al siguiente hito.

### Reversal sequence

1. Change Authority declares rollback and timebox.
2. Stop and lock destination scheduler.
3. Preserve target logs, manifests, output and changed files.
4. Reconcile target writes since freeze and quarantine all destination output. Source is the
   authoritative state during rollback; target writes are neither replayed nor discarded until
   Application and Data Owners record their disposition.
5. Restore mount/DNS/routing/configuration to source.
6. Restore service account or access path to source if changed.
7. Use the accepted backup only if the intact source state cannot be used.
8. Start the source scheduler once owners confirm prerequisites.
9. Validate job/config, file access, monitoring and output.
10. Reconcile counts, hashes and business result with the pre-freeze checkpoint.
11. Prevent destination restart until a new change is approved.
12. Evidence that no destination write was lost or applied twice. If disposition is unresolved,
    recovery stays open and is escalated.
13. Communicate rollback completion and record defects/incident.

## 10. Reconciliation and restoration

| Nivel | Validación | Aceptador |
| --- | --- | --- |
| Technical | VM/config, manifests, counts, bytes, hashes, ACL and version | Infrastructure + File + Migration |
| Functional | Job exit, records/files, output hash and no duplicate/partial processing | Application Owner |
| Identity/network | Account, Key Vault, DNS, SMB, route and Private Endpoint | Security + Network |
| Recovery | Backup ID, restore state and measured RPO/RTO/RCO | Recovery Owner |
| Operations | Monitoring, alert, ticket, runbook, CMDB/ITSM and handover | Operations Owner lab |

Restoration is not complete until source integrity and service behavior are accepted, even if
DNS/routing already points back.

## 11. Escalation

| Condition | First response | Escalation |
| --- | --- | --- |
| Delay >10 min vs timeline | Reforecast ETA; preserve evidence | Cutover Manager → Change Authority |
| Critical integrity/security issue | Stop affected activity and quarantine | Security/Application/Recovery → Incident Commander |
| Monitoring unavailable | Halt progression at current checkpoint | Observability Lead → Operations Owner lab + Change Authority lab |
| Rollback milestone missed | Declare incident, communicate revised ETA | Incident Commander + Sponsor lab |
| Owner unavailable | Substitute must be pre-named and authorized | Change Authority |
| Communications unavailable | Use incident bridge and fallback contact list | Cutover Manager |
| Scope or config drift | No ad hoc fix; assess, rollback or replan | Architect + Change Authority |

## 12. Roles in the bridge

| Role | Cutover responsibility |
| --- | --- |
| Cutover Manager | Roster, timeline, checkpoints and bridge |
| Scribe | UTC timeline, decisions, defects and evidence |
| Change Authority | Freeze, Go/No-Go and rollback |
| Incident Commander | Escalation and incident coordination |
| Application Owner | Start acceptance, functional result and reconciliation |
| Infrastructure Lead | VM, disks, agents and service configuration |
| Migration Lead | Delta, final sync and transfer evidence |
| File Service Owner | Share, ACL, mount and data state |
| Network/DNS Lead | DNS, routes, connectivity and reversal |
| Security/Identity Lead lab | Access, Key Vault, EDR and policy |
| Recovery Owner | Backups, restore and recovery timing |
| Operations Owner lab | Scheduler, incidents, CMDB and handover |
| Observability Lead | Metrics, logs, alerts and acknowledgement |

## 13. Evidence and decision record

Minimum cutover evidence:

| ID | Evidence |
| --- | --- |
| CO-E01 | Entry checklist and B3 evidence links |
| CO-E02 | Baseline, backup ID and pre-freeze inventory |
| CO-E03 | Final delta, manifest, hashes and ACL report |
| CO-E04 | DNS/routing/mount and rollback commands/results |
| CO-E05 | Dependency, identity and security validation |
| CO-E06 | Service start, job output and performance evidence |
| CO-E07 | Monitoring, alert, ticket and communication evidence |
| CO-E08 | Go/No-Go records and timestamps |
| CO-E09 | Destination backup/recovery evidence |
| CO-E10 | Reconciliation and functional acceptance |
| CO-E11 | Rollback evidence or explicit rollback-not-triggered decision |
| CO-E12 | Defects, incidents, exceptions and final handover |

## 14. Status and use of measured evidence

Current times are rehearsal objectives, not measured production values. Before scheduling a real
lab run, replace the timeline with rehearsal actuals:

- Pre-seed and delta rate.
- Final sync and integrity duration.
- DNS/network/access propagation.
- Job duration and resource behavior.
- Monitoring/incident propagation.
- Restore and rollback elapsed times.
- Critical-path and decision buffers.

DNS/routing entry at CP-03 additionally requires the target FQDN to resolve from the approved
test client, cache/TTL behavior to be within the measured wait, the mount to use the target only,
and a reverse-resolution test to succeed. The measured propagation time becomes part of CO-06.

**Current status:** not executed. No Go/No-Go has been granted, and this plan does not close
Gate B3 or authorize production cutover.

