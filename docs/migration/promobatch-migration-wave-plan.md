# Plan de ola de migración — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** infra-only, piloto Brownfield simulado
**Estado:** Wave 1 piloto aprobada para laboratorio por BF-01; producción bloqueada
**Posición propuesta:** Wave 1 — piloto controlado, posterior a Wave 0

## 1. Decisión propuesta

PromoBatch es candidato a la **primera ola de carga** después de que la plataforma complete Wave 0.
No debe confundirse con una decisión Ready. BF-01 aprueba B1/B2 solo para el ejercicio; la
asignación productiva sigue condicionada a evidencia y aprobaciones reales.

La candidatura se justifica por:

- Criticidad reportada Medium, inferior a StoreOps y SalesReports.
- Ejecución nocturna, que puede facilitar una ventana controlada.
- Un único grupo funcional de infraestructura conocido: VM Linux, `cron` y posible FileShare01.
- Valor de piloto para validar VM rehost, identidad, SMB, observabilidad, backup, restore y rollback.

La candidatura no se puede aprovechar todavía por:

- Dependencia FileShare01 conflictiva y sin owner.
- Host, sizing, red, identidad y lifecycle desconocidos.
- Backup reportado sin restore aceptado.
- RPO contradictorio y RTO/RCO sin aprobar.
- Ventana comercial y deadline de rollback desconocidos.

## 2. Secuencia de olas

No se detalla una migración completa del estate. La secuencia se limita al contexto necesario para
posicionar PromoBatch.

| Ola | Objetivo | Alcance | Condición de salida |
| --- | --- | --- | --- |
| Wave 0 | Preparar plataforma y operación de migración | Landing Zone inputs, subscription, VNet, hybrid connectivity, DNS, identity/PAM, Azure Policy, Log Analytics, backup vault, IaC/pipeline y procedures | Platform, Security, Network, Operations y Recovery aceptan el baseline |
| Wave 1 | Validar la factory con un piloto reversible | PromoBatch y su dependencia FileShare01 únicamente si D-01 queda demostrada y aceptada | B1–B3 superados; Go/No-Go aprobado; origen retenido; retorno probado |
| Later waves | Migrar otros workloads por dependency groups | Fuera del alcance detallado; ejemplos: grupos de StoreOps/SalesReports o cargas con dependencias externas | Cada workload presenta su propio plan y gates |

PromoBatch no debe mover FileShare01 por sí solo o como cambio independiente si la dependencia
está activa. Las opciones permitidas dentro de Wave 1 son:

1. Migrar ambos componentes como unidad cuando su método y recuperación estén validados.
2. Retener FileShare01 temporalmente on-premises, con conectividad híbrida medida y fecha de salida.
3. Excluir FileShare01 de Wave 1 únicamente con evidencia de que no es dependencia.

## 3. Evaluación de posicionamiento

| Factor | Evidencia | Evaluación | Impacto en ola |
| --- | --- | --- | --- |
| Prerrequisitos de plataforma | Landing Zone existe como supuesto; region, subscription, network, DNS, identity y backup no aportados | High blocker | No puede entrar antes de Wave 0 |
| Dependencias | FileShare01 es Conflicting; DB, external, DNS, AD y SMTP son gaps | High blocker | Agrupar con FileShare01 si se confirma |
| Criticidad | Medium según SP-01/SP-05, sin BIA formal | Medium-Low evidence | Adecuado como piloto, no como primera prueba sin BIA |
| Complejidad | Java/Linux/cron simple en apariencia; identidad, share y rollback incompletos | Medium-High until discovery closes | Requiere rehearsal completo |
| Volumen | No existe volumen asignable; 12 TB/18 TB son agregados del estate | Unknown | No usar esos totales para sizing ni duración de sync |
| External parties | No hay proveedor externo confirmado para PromoBatch | Low/Unknown | Confirmar flow; no aplica lead time externo sin evidencia |
| Change window | Nocturno reportado; calendario comercial específico no aprobado | Unknown blocker | Cutover fuera de picos solo tras aprobación |
| Rehearsal | Debe cubrir batch, share, identity, integrity, recovery y rollback | Mandatory | Dos pases recomendados si el primero muestra gaps |
| Rollback viability | Conceptualmente viable al conservar origen; deadline y técnica no definidos | Blocked | No Go sin reversión cronometrada |

## 4. Entry criteria de Wave 1

Todos los criterios son obligatorios; no se compensan unos con otros.

| ID | Entry criterion | Evidencia requerida | Aprobador |
| --- | --- | --- | --- |
| W1-IN-01 | Gate B1 aceptado | G1-01 a G1-10 cerrados o riesgo formal aprobado | Project Manager + Architect |
| W1-IN-02 | Wave 0 exitada | Platform readiness package and approvals | Platform, Network, Security y Operations Leads |
| W1-IN-03 | Target mapping aceptado | Mapping actualizado y sin decisiones Open bloqueantes | Architect + Tech Lead |
| W1-IN-04 | ADR-0004 resuelto | Dependencia y destino file service aceptados o dependency absence proven | Application, File, Security, Network y Architect |
| W1-IN-05 | Sizing aceptado | Host-verified p50/p95/p99, campaign window and SKU/storage justification | Technical Architect + Observability + Service Owner |
| W1-IN-06 | Recovery objectives aprobados | RPO, RTO, RCO y BIA firmados | Business Owner + Tech Lead |
| W1-IN-07 | Rehearsal aprobado | VM, identity, share, networking, monitoring, backup and rollback rehearsed | Operations, Recovery y Application Owners |
| W1-IN-08 | Ventana y autoridad aprobadas | Commercial calendar, change record, freeze, communications, support and Go/No-Go roles | Change Authority + Sponsor |
| W1-IN-09 | Replication accepted | Scope, pre-seed, delta, final freeze, integrity and failure handling proven | Migration + Application Owners |
| W1-IN-10 | Rollback accepted | Trigger, decision deadline, reversal steps and source-retention period validated | Change Authority + Application + Operations |
| W1-IN-11 | Security ready | Individual access, EDR, vulnerability, secrets, Private Endpoints and approved NSG/firewall | Security + Platform |
| W1-IN-12 | Operations ready | Runbooks, alerts, ticketing, CMDB, support, escalation and on-call accepted | Operations Owner |

## 5. Exit criteria de Wave 1

| ID | Exit criterion | Evidencia | Aprobador |
| --- | --- | --- | --- |
| W1-OUT-01 | PromoBatch starts and completes from the destination | Scheduler/process log, duration and result | Application Owner |
| W1-OUT-02 | Functional integrity is preserved | Counts, checksums or approved reconciliation; no duplicates/loss | Application Owner |
| W1-OUT-03 | Dependencies behave within approved limits | File, identity, DNS and network evidence | File, Identity y Network Owners |
| W1-OUT-04 | Performance meets acceptance | Duration and p95/p99 resource results against approved baseline | Technical Architect + Business Owner |
| W1-OUT-05 | Monitoring and incident path work | Synthetic alert, ticket, escalation and acknowledgement evidence | Operations + Observability |
| W1-OUT-06 | Backup and restore remain viable | Protection status plus accepted recovery/rehearsal evidence | Recovery Owner |
| W1-OUT-07 | Security controls pass | Access review, EDR, policy, vulnerability and logging evidence | Security Lead |
| W1-OUT-08 | Rollback is either not needed or completed | Go/No-Go record and, if invoked, source integrity accepted | Change Authority |
| W1-OUT-09 | Hypercare is handed over | Operational owner, runbooks, CMDB and support schedule accepted | Operations Owner |
| W1-OUT-10 | Source retention has an approved end | Retention period, decommission prerequisites and data disposition | Business + Change + Recovery Owners |

## 6. Propuesta operativa de la ola

### Phase A — Entry and pre-seed

- Confirm Wave 0 and B1 evidence.
- Freeze target configuration and create an evidence bundle.
- Pre-seed only the accepted scope.
- Run parallel telemetry from source and destination.

### Phase B — Rehearsal

- Reproduce the intended sequence with synthetic representative data and volume only.
- Validate source/destination identity, scheduler, FileShare01/Azure Files, logs and alerts.
- Measure duration and critical path.
- Execute rollback before the production wave.
- Close critical rehearsal defects or obtain formal, time-bounded acceptance.

### Phase C — Production window (not authorized until B3 and Go/No-Go)

- If and only if B3 and Go/No-Go have passed, freeze the source scheduler at the approved point.
- Perform the final delta and reconciliation.
- Change DNS/routing/mounts within the approved deadline.
- Start the destination under heightened monitoring.
- Keep the source intact and return-capable.

### Phase D — Hypercare and exit

- Monitor every scheduled run and dependency during the approved hypercare period.
- Reconcile files/results after each run.
- Complete CMDB, As-Built, support and incident handover.
- Decommission only after Wave exit and source-retention criteria.

Las fechas, horas y duración no se fijan hasta medir el batch y aprobar el calendario comercial.

## 7. Bloqueadores por gate

| Gate | Entrada | Bloqueadores actuales | Resultado |
| --- | --- | --- | --- |
| B1 — discovery | Inventario, dependencies, performance, review | BF-01 closes lab assumptions; production evidence remains open | Passed for lab only |
| B2 — eligibility/target/wave | B1 evidence, Landing Zone, target, method and wave criteria | BF-01 selects synthetic VM, Azure Files, Backup & Restore and Wave 1 profile | Passed for lab only |
| B3 — delivery readiness | Build, controls, replication, restore, rehearsal and rollback | No accepted build, restore, rehearsal or rollback deadline | Blocked pending evidence |
| Go/No-Go — cutover | B3 and change approval | No window, sponsor approval or evidence bundle | Not schedulable |

La elegibilidad, el método y la ola están aprobados únicamente para el laboratorio bajo BF-01.
No existe aprobación para cutover o producción.

## 8. Bloqueadores específicos para no adelantar Wave 1

- Wave 0 network/security approval pending.
- CMDB/SMB dependency contradiction unresolved.
- FileShare01 owner and RACI absent.
- No source/destination sizing.
- No file transfer volume or critical path.
- No approved identity for legacy SMB.
- No restore accepted or timing measured.
- RPO/RTO/RCO and BIA absent.
- No monitored representative campaign.
- No cutover/rollback rehearsal.
- No commercial change window, freeze or communication plan.

## 9. Dependencia grupal

El grupo de Wave 1 se define como:

- **PromoBatch VM**
- **PromoBatch configuration and scheduler**
- **Application/service identity**
- **FileShare01 share or Azure Files target, only if dependency is confirmed**
- **Shared DNS, routing, monitoring, backup and operations controls needed to run the job**

No se debe incluir StoreOps, SalesReports, SupplierFiles u otras workloads en esta ola por
conveniencia administrativa. Esas cargas requieren su propio assessment, salvo que exista una
dependencia técnica demostrada que cambie el grupo.

## 10. Riesgos de la propuesta

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| FileShare01 is hidden critical dependency | High while unresolved | High | Flow/script/ACL validation and ADR-0004 |
| 21-day window misses promotional peak | High | High | 30–90 day representative telemetry and campaign sign-off |
| Hybrid latency breaches batch duration | Medium | High | Measured rehearsal and rollback deadline |
| Duplicate or partial processing | Medium | High | Single scheduler, freeze, idempotency proof, checksums |
| Restore is too slow for RTO | High until tested | High | BIA, measured restore and DR strategy |
| Wave 0 platform values arrive late | Medium | Medium | Explicit platform readiness checklist |
| Commercial window conflicts with campaign | Medium | High | Marketing/Change calendar approval |
| Operators depend on undocumented knowledge | High | High | Rehearsal, runbook and on-call handover |

## 11. Decisión y siguiente paso

**Propuesta aprobada para laboratorio:** colocar PromoBatch en **Wave 1 piloto**, únicamente
después de Wave 0 lógico y bajo BF-01.

**No autorizar todavía:** ejecución productiva, change request o cutover. Para continuar el
laboratorio pueden generarse los artefactos de rehearsal, replicación y B3 con datos sintéticos.
Para producción deben sustituirse los supuestos BF-01, cerrarse G1-01 a G1-10 con evidencia real
y confirmar los Landing Zone inputs.
