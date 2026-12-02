# Revisión independiente del discovery — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Revisor:** Bolt Review
**Artefactos revisados:**

- [Assessment BUILD-RUN-VERIFY](../legacy/BUILD-RUN-VERIFY.md)
- [Inventario AS-IS](./promobatch-infrastructure-inventory.md)
- [Baseline de rendimiento y capacidad](./promobatch-performance-capacity-baseline.md)
- [Mapa de dependencias](./promobatch-dependency-map.md)
- [Punto de partida](../migration/00-starting-point.md)
- [Revisión de Constitution](../migration/01-constitution-review.md)

## 1. Alcance de la revisión

La revisión compara los outputs de discovery con la Constitution vigente y con las fuentes PID,
SP-00, SP-01, SP-02, SP-03, SP-04, SP-05, SP-06 y SP-07.

BF-01 queda materializado en
[BF-01-laboratory-baseline.md](../migration/BF-01-laboratory-baseline.md) como baseline exclusiva
del laboratorio. La [Constitution](../../.boltf/memory/constitution.md) sigue gobernando el TO-BE;
BF-01 solo autoriza supuestos, perfiles y owners de laboratorio. No existe todavía una aprobación
equivalente para producción.

## 2. Resumen de revisión

| Dimensión | Estado | Hallazgo principal |
| --- | --- | --- |
| Cumplimiento de Constitution | Major | BF-01 cierra trazabilidad lab; persistían valores de confianza fuera del vocabulario |
| Evidencia y trazabilidad | Major | Las fuentes están citadas, pero algunas afirmaciones y criterios de aceptación no tienen respaldo suficiente |
| Inventario | Blocked | Faltan host, OS/Java version, sizing, red, cuentas, licencias, certificados y lifecycle |
| Dependencias | Blocked | Relación con FileShare01 conflictiva; dirección, owner, ACL y puerto no conocidos |
| Rendimiento | Insufficient | Solo hay 21 días cualitativos; no existen valores numéricos de CPU, memoria, I/O o red |
| Seguridad | Blocked | Service account, acceso compartido, EDR, SMB y logging sin validar |
| Backup / recuperación | Blocked | No hay restore aceptado; RPO 24 h entra en conflicto con 1 h; RTO/RCO ausentes |
| Operación | Blocked | No hay owners nominales, RACI, runbook probado, escalado ni autoridad de cambio |

**Clasificación de PromoBatch: CONDITIONAL FOR LAB / BLOCKED FOR PRODUCTION.**

No se apoya una clasificación `Ready` ni `Conditional`: el bloqueo procede de reglas explícitas
del Artículo XVII y no solo de información incompleta. No hay base para `Retain` o `Decommission`,
porque no existe una decisión de negocio, coste o lifecycle que justifique cualquiera de ambas
alternativas. El tratamiento provisional es **Retain in source until evidence is accepted**.

## 3. Hallazgos bloqueantes

### B-01 — Relación con FileShare01 sin validar

SP-01 indica que la carga no tiene dependencias, mientras SP-03, SP-05 y SP-07 apuntan a una
relación SMB con FileShare01. Continúan desconocidos:

- Share y ruta.
- Dirección de lectura/escritura.
- Host, IP, DNS y puerto efectivos.
- Propietario nominal de FileShare01.
- Identidad, ACL, privilegios, secretos y rotación.
- Versión, firma y cifrado SMB.
- Criticidad de la dependencia y volumen de datos.

La Constitution prohíbe migrar una carga con una dependencia crítica sin resolver.

**Evidencia requerida:** script/mount; configuración; captura o flow log durante ejecuciones;
prueba funcional; ACL; owner y RACI; decisión de impacto aprobada.

**Aprobación:** Application Owner, File Service Owner, Network Lead y Security Lead.

### B-02 — Host y configuración técnica no identificados

El discovery no puede relacionar PromoBatch con una VM específica. Tampoco identifica distribución
y versión Linux, Java, `cron`, vCPU, RAM, discos, NIC, IP, datastore, lifecycle ni agentes.

Esto afecta simultáneamente inventario, backup, sizing, parcheo, firewall y secuencia de cutover.

**Evidencia requerida:** export CMDB vigente; inventario de virtualización; extracción de host;
OS/Java package inventory; crontab; configuración y mounts.

**Aprobación:** Infrastructure Lead, Linux Operations y Application Owner.

### B-03 — Backup y restauración no demostrados

Solo existe una declaración de política y trabajo correcto. No se ha aportado:

- Cobertura explícita de PromoBatch, scripts, configuración o FileShare01.
- Restauración reciente.
- Consistencia aplicación.
- Tiempo de restore.
- Retención, cifrado o keys.
- Secuencia de recuperación.

El Artículo XVII no permite convertir un backup reportado en una prueba de recuperabilidad.

**Evidencia requerida:** job export; último backup; restore aislado y cronometrado; checksums o
reconciliación funcional; reconstrucción de `cron`, cuenta, paths y share.

**Aprobación:** Recovery Owner, Application Owner y Operations Owner.

### B-04 — Recuperación sin objetivos aprobados

Existe una contradicción entre RPO 24 h y RPO 1 h. No existe RTO aprobado por workload ni RCO.
Tampoco consta la pérdida máxima aceptable ni el tiempo máximo de indisponibilidad.

**Evidencia requerida:** BIA y decisión documentada por tier.

**Aprobación:** Business Owner para RPO/RTO; Tech Lead para RCO.

### B-05 — Identidad y acceso privilegiado incompletos

La cuenta de PromoBatch, sus permisos y su propietario son desconocidos. El jump server se
describe con acceso compartido y no se ha inventariado un acceso individual y auditable.

**Evidencia requerida:** cuenta efectiva; grupos; ACL; secretos; almacenamiento y rotación;
recorrido de acceso; PAM/JIT; logs.

**Aprobación:** Security Lead, Identity Lead y Operations Owner.

### B-06 — BF-01 no sustituye una baseline de producción

El laboratorio dispone ahora de BF-01, pero sus owners por rol, perfiles, regiones, RPO/RTO/RCO
y datos sintéticos no son aprobaciones corporativas. La trazabilidad está cerrada solo para el
ejercicio.

**Evidencia requerida para producción:** reemplazar BF-01 por una baseline con owners nominales,
datos reales y aprobaciones verificables.

**Aprobación:** Project Manager y Architect.

## 4. Hallazgos mayores

### M-01 — Taxonomía de confianza inconsistente

La Constitution limita confianza a `High`, `Medium`, `Low` o `Unknown`. Los outputs también usan
`Medium-Low`. Aunque resulta expresivo, no pertenece al vocabulario aprobado y puede impedir la
comparación automática.

**Corrección sugerida:** usar un valor aprobado (`Low`, salvo evidencia explícita para `Medium`) y
añadir la justificación en una columna o nota.

### M-02 — Criterios de baseline no aprobados

La baseline propone periodos de 30–90 días, resolución 1–15 minutos y pérdida de muestras inferior
al 5%. Son criterios razonables, pero no figuran como aprobaciones del Service Owner ni del
Observability Lead.

No deben presentarse como mínimos contractuales hasta ser aceptados. Si se mantienen, deben
registrarse como propuestas con owner, fecha y estado.

### M-03 — Managed Identity introducida prematuramente

El assessment incluye Managed Identity como posible solución para la VM Linux. Sin un diseño de
identidad o evidencia de que FileShare01 acepta ese mecanismo, puede inducir una decisión TO-BE
no soportada. La conexión SMB heredada podrá seguir necesitando identidad de servicio.

Debe registrarse como alternativa pendiente, no como requisito.

### M-04 — Dependencias de red probables mezcladas con dependencias demostradas

DNS 53, Kerberos 88, LDAP(S) 389/636, SMTP 25/587 y SQL 1433 aparecen como candidatos razonables.
Se han indicado correctamente como `Gap` en gran parte del mapa, pero no deben convertirse en
allowlists ni incluirse en IaC antes de obtener configuración y tráfico.

### M-05 — Dependencia local de filesystem no evidenciada

Es legítimo registrar el filesystem local como gap, pero la dirección `bidirectional` se presenta
como esperada. Debe mantenerse como `Unknown` hasta localizar mounts, paths y comportamiento del job.

### M-06 — Propiedad no nominal

Marketing Technology es un equipo, no un aprobador nominativo. El ownership de la carga y de
FileShare01 no identifica nombre, rol, sustituto, autoridad de aceptación ni disponibilidad.

### M-07 — Seguridad de SMB no validada

No se ha confirmado dialecto, firma, cifrado, autenticación, ACL, herencia de permisos ni uso de
credenciales. Los controles TLS 1.2+ de la Constitution no sustituyen una especificación de SMB.

### M-08 — Riesgo operativo y de integridad no acotado

No están descritos:

- Comportamiento ante reintentos.
- Idempotencia o duplicado de procesamiento.
- Consistencia de archivos parcialmente escritos.
- Coexistencia origen/destino.
- Detección de pérdida, duplicidad o secuencia incorrecta.
- Máxima duración y deadline del job.

## 5. Evidencia débil o ambigua

| Tema | Evidencia disponible | Debilidad | Clasificación apropiada |
| --- | --- | --- | --- |
| Propiedad de PromoBatch | Nombre de equipo en SP-01 | Sin persona ni autoridad | Reported / Medium |
| Criticidad Medium | SP-01 y entrevista SP-05 | Sin BIA ni impacto cuantificado | Reported / Medium |
| Ejecución nocturna | SP-01 y SP-05 | Sin hora, duración o calendario | Reported / Medium |
| Java/Linux/cron | SP-01 | Sin versiones ni extracción del host | Reported / Medium |
| FileShare01 | Script/log parcial, entrevista y topología | Sin artefacto primario completo | Conflicting / Medium |
| CPU alta | SP-02 | Sin series ni unidades | Reported / Low |
| Memoria bajo presión | SP-02 | Una alerta sin contexto | Reported / Low |
| Backup correcto | Job o status indicado en SP-04 | Sin restore o cobertura específica | Reported / Low |
| Monitorización / EDR | Cobertura general parcial | Sin vínculo al host | Reported / Low |
| Datos agregados del estate | 12 TB, 18 TB, inventario general | No asignables a PromoBatch | Simulated / Low |
| RPO 24 h / 1 h | Documentos y stakeholder reportados | Sin identidad del servicio ni aprobación | Conflicting / Low |

## 6. Componentes no sustentados como dependencias

Los siguientes componentes se conservan correctamente como gaps y no como dependencias
confirmadas:

- SQL Server o base de datos embebida.
- Proveedor externo.
- SMTP relay.
- AD DS, salvo como servicio compartido general.
- DNS concreto y resolvers.
- Monitoring y EDR concretos en la VM.
- Salida a Internet.

No se deben incluir en el diseño ni en la allowlist hasta probar uso real o cerrarlos como
ausentes.

## 7. Dependencias operativas pendientes

| Dependencia | Gap | Evidencia y owner |
| --- | --- | --- |
| Calendario comercial | No se conoce la ventana ni los blackout periods | Change Manager + Marketing Technology |
| Aceptación funcional | No hay UAT o criterio de resultado | Application Owner |
| Runbook | No hay secuencia validada de start/stop/recover | Operations Owner |
| Soporte | Contactos, horarios y escalado ausentes | Service Owner |
| Incidentes | Sin clasificación, notificación o SLA | Operations Lead |
| Cambios | Sin autoridad ni aprobación DNS/firewall/routing | Change Authority |
| Rollback | Sin trigger, deadline o reconciliación | Change Manager + Application Owner |
| Coexistencia | No se conoce lock, idempotencia ni riesgo de doble ejecución | Technical/Application Owners |
| CMDB/ITSM | Sin procedimiento de actualización y owner | Service Management Owner |

## 8. Gate B1

### Resultado

**Superado condicionalmente para laboratorio mediante BF-01.**

La evidencia disponible no basta para una decisión productiva, pero BF-01 permite continuar con
un target mapping, una ola simulada y un rehearsal exclusivamente de laboratorio.

### Evidencia mínima para reevaluar

| ID | Criterio de salida | Aprobación humana requerida |
| --- | --- | --- |
| G1-01 | BF-01 versionado | Passed for lab |
| G1-02 | Host lógico y software de fixture definidos | Passed by assumption |
| G1-03 | Owners por rol de laboratorio | Passed for lab |
| G1-04 | FileShare01 asumida presente para peor caso | Passed by assumption |
| G1-05 | Cuenta/ACL sintética aprobada para ensayo | Passed for lab |
| G1-06 | Restore real | Waived only for B1; hard B3 blocker |
| G1-07 | RPO/RTO/RCO de laboratorio | Passed for lab |
| G1-08 | Baseline sintética de ensayo | Passed for lab; real telemetry pending |
| G1-09 | Runbooks/aceptación como entregables B3 | Passed conditionally |
| G1-10 | Vocabulario y thresholds de laboratorio | Passed for lab |

## 9. Clasificación final

PromoBatch está clasificada como **Conditional for lab / Blocked for production**.

Razón:

- Dependencias críticas sin resolver.
- Propiedad y autoridad de aprobación incompletas.
- Backup no restaurado ni probado.
- RPO en conflicto y RTO/RCO no aprobados.
- Acceso, cuentas, red, host y capacidades sin evidencia suficiente.
- BF-01 solo cubre el laboratorio y expira al finalizar el ejercicio.

BF-01 autoriza continuar con target design, mapping, ola, readiness y ensayos con datos sintéticos.
No autoriza selección productiva de SKU, cutover real ni decommissioning. B3 conserva como
bloqueadores el restore, rehearsal, rollback, seguridad y aceptación operativa.

La clasificación productiva permanece **BLOCKED** hasta sustituir cada supuesto de BF-01 por
evidencia y aprobación corporativa.

Una excepción a cualquiera de estos bloqueos requeriría riesgo formal, owner, fecha de expiración
y aprobación de Security, Business Owner, Tech Lead y Architect, según corresponda.

## 10. Aspectos positivos

- Se mantienen visibles las incertidumbres y contradicciones.
- No se han presentado valores inventados como hechos.
- La capacidad asignada no se usa como demanda demostrada.
- Las fuentes están citadas de forma consistente.
- Los componentes no probados se conservan como gaps.
- Se ha identificado que un job de backup correcto no equivale a restore.
- El alcance excluye correctamente PaaS, contenedores, refactorización y Landing Zone.
