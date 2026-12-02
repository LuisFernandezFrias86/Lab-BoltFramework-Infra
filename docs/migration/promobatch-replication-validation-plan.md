# Plan de replicación y reconciliación — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Escenario:** Wave 1 piloto, infraestructura-only
**Estado:** propuesto; dependiente de Gates B1, B2 y B3
**Datos de prueba:** exclusivamente sintéticos o generados; sin datos reales

## 1. Objetivo

Definir cómo capturar, transferir, verificar y reconciliar la configuración y los datos necesarios
para PromoBatch antes del cutover. El método debe ser repetible, observable, reversible y trazable.

El plan no selecciona aún una herramienta concreta de migración. La herramienta se elegirá tras
validar el host, el método de captura, la dependencia FileShare01, el volumen y la ventana. No se
autoriza copiar datos de producción ni ejecutar una replicación real mientras los gates sigan
bloqueados.

## 2. Principios

- Ningún dato personal real se usará en pruebas o ejemplos.
- La capacidad asignada o los 12/18 TB agregados del estate no definen el scope.
- Solo se replica evidencia identificada para PromoBatch.
- Configuración, secretos y datos se tratan como clases distintas.
- La reconciliación no se limita a “job correcto”: exige inventario, conteos, tamaños, hashes y
  resultado funcional acordado.
- Los deltas deben soportar interrupción y reanudación sin duplicación.
- El origen se mantiene íntegro hasta aceptar rollback y el periodo de retención.

## 3. Alcance de replicación

| Clase | Incluir | Excluir | Método de control |
| --- | --- | --- | --- |
| Compute | OS/runtime/packages y configuración solo si son necesarios para reconstruir la VM | Páginas de memoria y snapshots sin inventario | Image/restore manifest or controlled rebuild |
| Configuration | OS baseline, mounts, Java, crontab, scripts, variables, paths y runbook | Credenciales en texto claro y valores obsoletos | Versioned manifest with hash |
| Local data | Working, input, output, logs y estado local expresamente asociados a PromoBatch | Home directories, temp or logs outside retention need | Manifest by path, owner, size and retention |
| FileShare01 | Solo el share/path y rango de fechas confirmado en D-01 | Shares o carpetas no asignadas a PromoBatch | Source-to-target dataset manifest |
| Identity metadata | Account name/reference, groups, ACL and permission intent | Passwords, private keys and raw tokens | Redacted identity export; secrets via Key Vault |
| DNS/network config | FQDN, endpoints, ports, routes and mount target approved | Guessed endpoints and global firewall export | Change manifest, not bulk data replication |
| Monitoring | Alert rules, dashboards, DCR and retention | Historical telemetry unless explicitly required | Recreate in target; test with synthetic alerts |
| Secrets | References and approved metadata only | Secret values in transfer logs, files or state | Recreate/rotate into Key Vault |

## 4. Dataset sintético de prueba

Los ensayos usarán estructuras equivalentes al patrón esperado, por ejemplo:

| Item | Ejemplo permitido | Uso |
| --- | --- | --- |
| File IDs | `RUN-SYNTH-0001-DATA.bin` | Conteo y hash |
| Records | IDs generados `PROMO-SYN-0000001` | Reconciliación, sin personas reales |
| Timestamps | `2026-12-01T00:15:00Z` | Orden y freeze |
| Config | Endpoints `promobatch-test.example.invalid` | DNS/mount y configuración |
| Secrets | Referencia `kv/promobatch/test/access-token` | Verificar lookup; no copiar valor |
| Output | `result-synthetic-20261201.csv` | Comparación de origen/destino |

En este laboratorio, todo rehearsal se ejecuta únicamente con el dataset sintético aprobado por
BF-01. No se importan, minimizan ni pseudonimizan datos reales: cualquier dato real recibido
accidentalmente detiene el ejercicio y activa sanitización.

## 5. Fases

### 5.1 Discovery y manifest

Antes de pre-seed:

1. Identificar VM, crontab, usuario, scripts, paths, mounts y job.
2. Enumerar archivos y directorios con owner, mode, ACL, size, timestamps, retention and
   change rate.
3. Identificar open files, locks, temporary states and current write behavior.
4. Exportar una versión redactada de cuentas, groups y ACL.
5. Clasificar cada dataset como `config`, `state`, `input`, `output`, `log` o `excluded`.
6. Calcular manifest y hashes de baseline.
7. Congelar la versión de configuración que se va a ensayar.

**Exit condition:** no hay path ni share incluido sin owner, source, target, classification and
validation method.

### 5.2 Pre-seeding

Pre-seed copia la mayoría estable del scope aprobado antes del freeze:

1. Crear target privado en pre, vacío y con ownership/access model aprobado.
2. Transferir imagen/configuración/data inicial con herramienta aprobada.
3. Verificar que la transferencia cifra tránsito y limita la identidad.
4. Registrar source ID, target ID, start/end, bytes, files, rate, retries and errors.
5. Generar manifest y hashes del target.
6. Comparar counts, sizes, hashes and metadata policy with the captured source baseline.
7. Marcar discrepancias; no se convierten en silenciosos “accepted differences”.

El pre-seed puede ejecutarse más de una vez sin asumir idempotencia. Cada ciclo recibe un run ID.

### 5.3 Delta synchronisation

Cada delta:

1. Parte del timestamp/version watermark anterior.
2. Detecta additions, modifications, deletes and ACL/metadata changes.
3. Transfiere únicamente cambios aceptados en scope.
4. Emite log de cada lote, retry, failure, duration y watermark.
5. Reconcilia manifest y hashes después del delta.
6. Conserva la evidencia de ambos extremos y el estado anterior.
7. Reinicia desde el último watermark confirmado si se interrumpe.

Se requieren al menos dos deltas consecutivos:

- ambos terminan sin error crítico;
- no hay objetos sin explicar;
- el watermark avanza;
- la duración cabe dentro del intervalo de repetición;
- los hashes de objetos seleccionados coinciden.

La capacidad de generar watermarks, reanudar desde checkpoint, detectar altas/cambios/bajas y
comparar ACL/metadatos es un requisito de la herramienta. Antes de seleccionarla debe demostrarse
en el rehearsal; no se presume disponible.

### 5.4 Final synchronisation

En la ventana aprobada:

1. Stop/lock confirmed by Change Authority.
2. No se ejecuta el scheduler de origen después del freeze.
3. Flush or close application/file handles.
4. Capturar último watermark y manifest final.
5. Ejecutar delta final.
6. Repetir manifest, counts, sizes, hashes and ACL comparison.
7. Reconciliar outputs y datos parciales.
8. Firmar el punto consistente.
9. Solo entonces cambia DNS/routing/mount y se inicia el destino.

No se abre el destino a proceso simultáneo salvo que se haya probado idempotencia.

## 6. Integrity controls and thresholds

Los umbrales siguientes son **propuestos** para el ensayo y requieren aprobación de Application,
Data, Security, Migration y Change Owners. No se infieren de SP-02.

| Control | Proposed threshold | Blocking rule |
| --- | --- | --- |
| File count | 100% of in-scope manifest reconciled | Missing or extra unexplained object blocks |
| Byte count per dataset | Exact match except documented transformed metadata | Any unexplained difference blocks |
| SHA-256 | 100% for files/data sampled as critical and 100% for configuration; sample rate for non-critical data proposed at ≥10% | Any mismatched critical/config item or unexplained sampled item blocks |
| Configuration version | Exact source-to-approved-target version | Any unapproved divergence blocks |
| ACL/ownership | 100% of critical paths; differences mapped to least-privilege target model | Unauthorized change or ownerless path blocks |
| Transfer retries | 0 unhandled; all retries complete from recorded watermark | Any unexplained retry or silent skip blocks |
| Delta duration | Must finish in ≤50% of the approved sync window, leaving failure margin | Overrun blocks cutover until retuned |
| Final sync duration | Must finish before the approved rollback decision deadline | Deadline miss triggers No-Go |
| Replication rate | Must support remaining bytes/delta within measured window at p95 | No arbitrary global MB/s target until volume is known |
| Sample loss/telemetry loss | <5% monitoring samples during critical execution | ≥5% requires accepted rerun |
| Data privacy | 0 real personal data in synthetic test artifacts | Any exposure blocks and triggers incident process |
| Secret exposure | 0 secret values in logs/files/artifacts | Any exposure blocks, revokes and rotates |

Los umbrales de no pérdida, count, config e integridad son absolutos. Los umbrales temporales se
ajustan con el rehearsal real; no se fija una velocidad sin volumen medido.

Cada umbral se medirá por el owner de la fila correspondiente con el mismo dataset manifest:

- Count/bytes/hash: reporte automático de source y target con `run ID` y manifest version.
- Delta duration/rate: timestamps del orchestrator, bytes pendientes y ETA registrados cada
  intervalo aprobado.
- ACL/metadata: export efectivo antes y después, con excepciones aprobadas.
- Telemetry loss: muestras esperadas frente a muestras recibidas durante la misma ejecución.
- Privacy/secrets: DLP y secret scan sobre transfer logs, staging y evidence bundle.
- RPO/RTO/RCO: restore cronometrado y reconciliación una vez que Business Owner/Tech Lead fijen
  los valores aprobados.

## 7. Monitoring and evidence

| Signal | Source | Alert/action |
| --- | --- | --- |
| Run state | Replication tool and orchestrator log | Alert if stalled, failed or watermark regresses |
| Bytes/files/objects | Source and target counters | Alert on unexplained mismatch |
| Rate and ETA | Transfer metrics | Escalate if ETA crosses 50% window reserve |
| Retry/error | Job log | Page owner on unhandled/repeated error |
| Source change rate | Source filesystem/VM telemetry | Increase frequency or move to freeze if delta cannot catch up |
| Integrity | Hash/count reconciliation | Block on mismatch |
| Network | Throughput, latency, packets, retransmissions | Investigate degradation and rerun |
| Secrets/privacy | DLP/secret scan and log review | Block, revoke, rotate and incident |
| Time | Freeze start, sync completion and rollback deadline | No-Go if checkpoint is missed |

Cada run debe producir:

- run ID, version and operator;
- source/target identifiers;
- scope manifest and exclusions;
- source/target timestamps and watermarks;
- bytes/files/rate/errors/retries;
- hashes or sampled-hash policy;
- reconciliation outcome;
- approver or rejection;
- rollback availability at completion.

## 8. Failure handling

| Failure | Immediate action | Retry / decision |
| --- | --- | --- |
| Network interruption | Stop affected workers, preserve partial state and watermark | Resume from last durable checkpoint; repeat integrity checks |
| Tool crash | Do not delete partial target data | Restart same version from checkpoint; compare manifest |
| Hash mismatch | Quarantine object, stop final sync and retain both copies | Investigate corruption/transform; rerun and revalidate |
| Count/size difference | Pause, classify expected or unexpected difference | Reconcile before any cutover |
| Delta cannot catch up | Keep source active and defer freeze | Increase pre-seed or choose a different window/method |
| Source changes after freeze | Stop the destination switch | Restore authorized freeze or invoke No-Go |
| Secret/data exposure | Terminate transfer and revoke/rotate access | Follow incident/privacy process; replace artifacts |
| Credential/ACL failure | Stop, preserve source and no fallback to broad permissions | Correct identity and rerun |
| Disk capacity failure | Stop and preserve completed ranges | Resize only via approved change, then repeat sync |
| Final sync misses deadline | Do not switch traffic or start destination | No-Go and reschedule |

No automated job may “accept” the target after a failed integrity check.

## 9. Reconciliation

La reconciliación cubre dos niveles:

### Technical reconciliation

- Dataset manifest and exclusions.
- File/object counts and sizes.
- SHA-256 for configuration and critical/sampled data.
- ACL, owner and permission mapping.
- Timestamps/version/watermarks.
- Replication rate, retry and missing-sample report.

### Business reconciliation

- Expected and actual files/records.
- Number of processed, skipped, failed and retried items.
- Output checksum or approved semantic comparison.
- Job start/end/duration and completion status.
- Duplicate/partial-file detection.
- Application Owner sign-off.

Si no existe una clave natural o checksum de negocio, el Data/Application Owner define el método
antes del rehearsal. “Same row/file count” no basta por sí solo.

## 10. Repeatability

Cada ensayo debe poder repetirse con:

- Misma versión de IaC, config and migration tool.
- Runbook versionado.
- Dataset versión/manifest conocidos.
- Parámetros, identities and target captured in evidence.
- Reset procedure that restores a known clean target.
- Expected outputs and thresholds versioned.
- Two successful consecutive runs for pre-seed/delta/reconciliation.

Las diferencias entre runs se clasifican como environment, source change, tool behavior o defect.
No se ocultan mediante “normalización” manual.

## 11. Rollback

### Rollback data guarantees

- Source is not deleted, reformatted or repointed before accepted exit.
- Target changes are captured but not considered authoritative before final acceptance.
- Any output produced by destination is quarantined and reconciled.
- Mount/DNS/routing change and scheduler states are reversibly recorded.
- Source backup remains available through the approved deadline.

### Rollback triggers

- Integrity mismatch.
- Secret/privacy exposure.
- Missing/duplicate/partial business output.
- Identity, SMB, DNS or network failure.
- Missed final-sync, job, RTO or decision deadline.
- Monitoring/incident path unavailable.
- Critical unresolved defect.

### Rollback sequence

1. Stop and lock the destination scheduler.
2. Preserve destination logs, manifests and outputs as evidence.
3. Reconcile destination writes since freeze.
4. Restore DNS/routing/mount/configuration to source.
5. Restore source from backup only if source data cannot be used intact.
6. Restart source scheduler under controlled monitoring.
7. Validate counts, hashes, output and owner acceptance.
8. Communicate rollback completion and prevent destination restart.
9. Record run, defect, decision and corrective action.

Rollback is successful only when Application, Infrastructure, Network/File and Recovery Owners
accept source integrity and service behavior.

## 12. Roles

| Role | Responsibility |
| --- | --- |
| Migration Lead | Scope, runbook, tool, checkpoints and cutover timeline |
| Infrastructure Lead | VM/config capture, target storage and transfer execution |
| Application Owner | Business input/output, integrity criteria and functional acceptance |
| File Service Owner | Share scope, ACL, volume, freeze and rollback |
| Security/Identity Lead | Service accounts, Key Vault, privacy and least privilege |
| Network Lead | Connectivity, DNS/routing, flow and performance |
| Data/Privacy Owner | Data classification, synthetic dataset and retention |
| Observability Lead | Metrics, logs, alerts, samples and dashboards |
| Recovery Owner | Backup/restore, RPO/RTO/RCO and source retention |
| Change Authority | Freeze, No-Go, rollback deadline and exception approval |

## 13. Gate B3 evidence

The following records become inputs to B3-11, B3-12 and B3-13:

| ID | Evidence | Status |
| --- | --- | --- |
| REP-01 | Approved scope and exclusion manifest | Open |
| REP-02 | Privacy-safe/synthetic dataset approval by a named Data/Privacy Owner | Open |
| REP-03 | Tool, version, source and target identifiers; checkpoint/watermark/delete/ACL capabilities proven | Open |
| REP-04 | Successful pre-seed with manifest | Open |
| REP-05 | Two consecutive successful deltas | Open |
| REP-06 | Configuration/critical-data hashes and counts | Open |
| REP-07 | Approved threshold results and transfer timing | Open |
| REP-08 | Failure/resume test from durable checkpoint | Open |
| REP-09 | Final-sync rehearsal inside rollback deadline | Open |
| REP-10 | Technical and business reconciliation sign-off | Open |
| REP-11 | Repeatability evidence from a clean target | Open |
| REP-12 | Rollback rehearsal and source-integrity acceptance | Open |

**Gate status:** not ready. No replication run using real production/personal data may begin until
the related B1/B2 evidence, privacy approval and B3 owners are recorded.
