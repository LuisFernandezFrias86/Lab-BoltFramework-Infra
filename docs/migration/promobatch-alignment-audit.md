# Auditoría de alineación y trazabilidad — PromoBatch

**Fecha de auditoría:** 2026-12-01
**Proyecto:** bolt-brown-infra
**Carga evaluada:** PromoBatch (APP-04)
**Rama actual:** `main`
**Clasificación:** condicional solo para laboratorio / bloqueada para producción

## 1. Objetivo y criterio de auditoría

Esta auditoría comprueba la cadena de trazabilidad entre las entradas AS-IS, las decisiones
TO-BE, la planificación de entrega y las evidencias operativas exigidas para PromoBatch. No
convierte propuestas ni valores de laboratorio en decisiones productivas.

Se consideran hechos verificados:

- [BF-01](BF-01-laboratory-baseline.md) permitió superar **B1 y B2 únicamente para laboratorio**.
- **B3 continúa bloqueado**.
- Los cuatro ADR existentes, ADR-0001 a ADR-0004, están en estado **`proposed`**.
- No existe implementación en `infra/terraform/`.
- GitHub [#157 PromoBatch Azure rehost specification](https://github.com/ava-group-iberiademos/bolt-framework/issues/157)
  y [#158 Bolt 1: PromoBatch platform inputs and foundations](https://github.com/ava-group-iberiademos/bolt-framework/issues/158)
  están cerrados/completados; #158 declares Parent: #157 in its body/description; no formal GitHub parent relationship is registered. No se ha encontrado un artefacto
  formal en `specs/` ni una rama remota con nombre identificable. Permanece explícita la ausencia
  de una rama de feature activa y de una especificación local.
- No se ha ejecutado ninguna prueba.
- No se ha realizado restore, replicación, rehearsal, cutover ni hypercare.
- El repositorio permanece en la rama `main`.

## 2. Dictamen ejecutivo

La documentación forma una cadena planificadora coherente desde el
[punto de partida](00-starting-point.md) hasta los requisitos objetivo, el mapping, la ola,
readiness, pruebas y operación. Sin embargo, la cadena todavía es **documental**, no ejecutada.
BF-01 autoriza datos y decisiones sintéticas para mantener el ejercicio de laboratorio; no cierra
los vacíos de evidencia productiva ni autoriza un movimiento real.

| Dimensión | Estado actual | Alineación | Efecto sobre el avance |
| --- | --- | --- | --- |
| Entrada y discovery | Incompletos, con contradicciones abiertas | Parcial | B1 productivo bloqueado |
| Diseño objetivo | Propuesto para laboratorio | Parcial | No sirve como baseline aceptada de producción |
| Mapping y ola | Trazados; Wave 1 solo para laboratorio | Parcial | Sin ejecución ni selección productiva |
| Readiness y B3 | B3-01 a B3-18, además de B3-02A en `Open` | No alineado con criterios de salida | `Blocked` pending evidence |
| Pruebas y ensayos | Planes definidos, todos sin ejecutar | No verificado | Sin evidencia de aceptación |
| Cutover, rollback y operación | Planificados, no ejecutados | No verificado | No hay Go/No-Go ni handover |

**Resultado:** PromoBatch puede seguir únicamente por la ruta sintética de laboratorio. No está
lista para Terraform productivo, programación de Wave 1, Go/No-Go ni decommissioning.

## 3. Cadena de trazabilidad extremo a extremo

### 3.1 PID, Source Package e inventario AS-IS

| Paso | Artefacto | Trazabilidad y alineación | Estado |
| --- | --- | --- | --- |
| 1. Mandato | [Project Initiation Document](../../legacy/Project%20Initiation%20Document.md) | Define la migración brownfield, las olas controladas y el piloto representativo. | Presente |
| 2. Entradas | [Source Package 00–07](../../legacy/) | Proporciona CMDB, rendimiento, dependencias, recovery, entrevistas, restricciones y topología potencialmente incompletos. | Presente; evidencia no suficiente por sí sola |
| 3. Selección | [Punto de partida](00-starting-point.md) | Selecciona PromoBatch APP-04 y conserva los vacíos como `Unknown` o `Conflicting`. | Trazado |
| 4. Inventario | [Inventario AS-IS](../onprem/promobatch-infrastructure-inventory.md) | Descompone identidad, plataforma, I/O, red, identidad, monitorización y backup; deja host, sizing, cuentas y restore abiertos. | Incompleto |
| 5. Dependencias | [Mapa de dependencias](../onprem/promobatch-dependency-map.md) | Mantiene visibles FileShare01, identidad, DNS, recuperación, DB y servicios externos. D-01, D-02, D-08, D-18 y D-19 son bloqueadores críticos. | Bloqueado para producción |
| 6. Rendimiento | [Baseline de rendimiento y capacidad](../onprem/promobatch-performance-capacity-baseline.md) | No atribuye al workload los totales del estate y exige p50/p95/p99 en telemetría de 30–90 días. | Insuficiente para sizing |
| 7. Gate discovery | [Revisión de discovery](../onprem/promobatch-discovery-review.md) | Consolida los hallazgos y separa el resultado `Passed for lab` de `Blocked for production`. | B1 solo superado mediante BF-01 |

La entrada AS-IS está correctamente gobernada como evidencia imperfecta. El error que la auditoría
debe evitar es elevar afirmaciones reportadas del Source Package o supuestos de BF-01 a hechos
corporativos confirmados.

### 3.2 Baseline de laboratorio y Gates B1/B2

[BF-01](BF-01-laboratory-baseline.md) es el puente controlado entre discovery y planificación:

| Decisión de laboratorio | Tratamiento correcto | Limitación vigente |
| --- | --- | --- |
| PromoBatch + FileShare01 como grupo de dependencia | Usable para el peor caso sintético | La dirección y la existencia productiva siguen conflictivas |
| Azure VM Linux + Azure Files privado | Destino preferente del ensayo | ADR-0004 no está aceptado |
| Perfil de 2 vCPU / 8 GiB y volúmenes sintéticos | Perfil inicial de prueba | No es sizing productivo |
| RPO 1 h, RTO 4 h, RCO exacto | Criterios medibles del laboratorio | BIA y objetivos corporativos pendientes |
| Backup & Restore | Estrategia del ensayo | El restore no se ha probado |
| Wave 1 piloto y rollback en 60 min | Secuencia y reloj controlados | Sin ensayo ni evidencia |
| Owners por rol | Permiten ejecutar el ejercicio | No sustituyen aprobaciones nominales |

B1 y B2 están, por tanto, **cerrados solo en el dominio del laboratorio**. B1/B2 deben reabrirse
antes de producción.

### 3.3 Requisitos objetivo y ADRs

| Decisión | Fuente TO-BE | Estado de alineación |
| --- | --- | --- |
| Rehost en VM, sin PaaS, contenedores ni modernización | [Requisitos objetivo](../design/architecture/promobatch-target-requirements.md) y [ADR-0001](../adr/ADR-0001-infrastructure-scope-and-migration-strategy.md) | Alineado con la Constitution; ADR propuesto |
| Terraform + GitHub Actions + GitHub Flow | [ADR-0002](../adr/ADR-0002-iac-and-delivery-pipeline.md) | Alineado en papel; no existe `infra/terraform/` ni ejecución |
| Seguridad, observabilidad, FinOps, fiabilidad y DR | [ADR-0003](../adr/ADR-0003-security-observability-finops-reliability.md) | Alineado en papel; controles aún sin probar |
| FileShare01 y acceso por Azure Files | [ADR-0004](../adr/ADR-0004-promobatch-fileshare01-access-model.md) | Preferencia condicionada por compatibilidad, owner, ACL, SMB y restauración |

El [índice ADR](../adr/README.md) confirma que **los cuatro ADR están `proposed`**. Ninguno es
todavía autoritativo. Las decisiones siguientes permanecen abiertas o bloqueadas:

- destino definitivo del servicio de ficheros;
- identidad y mínimos privilegios;
- RPO, RTO, RCO y estrategia DR productivos;
- replicación;
- región, conectividad y DNS.

### 3.4 Mapping, ola y readiness

El [target mapping](promobatch-target-mapping.md) conecta cada componente AS-IS con su destino,
su sizing, método y dependencia. El mapping es válido como plan de laboratorio, pero conserva
`Blocked` en host, runtime, configuración, FileShare01, sizing, recuperación y conectividad.

El [plan de Wave 1](promobatch-migration-wave-plan.md) continúa la cadena:

1. Wave 0 debe preparar Landing Zone, red, identidad, policy, monitorización, backup e IaC.
2. Wave 1 solo puede incluir PromoBatch y FileShare01 como grupo si la dependencia queda validada.
3. El ensayo precede a cualquier ventana productiva.
4. La ventana productiva exige B3, Go/No-Go, origen retenido y rollback probado.
5. Hypercare cierra la ola; no implica borrado del origen.

El [plan de delivery readiness](promobatch-delivery-readiness-plan.md) traduce la ola a B3-01 a
B3-18, además de B3-02A. B3-02A permanece `Open` junto con B3-01 a B3-18, y el estado general es
`Blocked` pending evidence. Esta relación es coherente: la ola no puede adelantar a readiness.

### 3.5 Replicación, pruebas, rehearsal y cutover

| Fase | Plan | Dependencia de entrada | Salida exigida | Ejecución actual |
| --- | --- | --- | --- | --- |
| Replicación | [Plan de replicación](promobatch-replication-validation-plan.md) | Scope, owners, privacidad, B1/B2 y herramienta | Pre-seed, delta, final sync, checksums y registro de fallos | No ejecutada |
| Recuperación | [Plan de readiness](promobatch-delivery-readiness-plan.md) | Backup cubierto y objetivos aprobados | Restore medido contra RPO/RTO/RCO | No ejecutado |
| Pruebas | [Plan de pruebas](promobatch-test-plan.md) | IaC, destino, controles y evidencia reproducible | INF/NET/DAT/SEC/REC/REP/PERF/OPS aceptados | Todas `Not run` |
| Rehearsal | [Plan de rehearsal](promobatch-rehearsal-plan.md) | B1/B2 de laboratorio, build y datos sintéticos | Ejecución cronometrada, rollback y defectos | No ejecutado |
| Cutover/rollback | [Plan de cutover y rollback](promobatch-cutover-rollback-control-plan.md) | B3 y autoridad separada de Go/No-Go | Cutover aceptado o rollback final | No ejecutado |

La cadena exige que replicación, tests y rehearsal produzcan evidencia; los documentos no sustituyen
los resultados. En particular, no existe evidencia de integridad, rendimiento, restore ni rollback.

### 3.6 Hypercare, handover y operación

El [plan de hypercare y handover](../ops/promobatch-hypercare-handover-plan.md) depende de un cutover
aceptado, B3 evaluado, backup/restore, CMDB/ITSM, monitorización y soporte. Ninguna carga ha entrado
en hypercare y no existe aceptación del servicio.

El cierre operativo debe demostrar tres ejecuciones sintéticas consecutivas, ausencia de defectos
P0/SEV-1/SEV-2, runbooks ejecutados, alertas y escalado funcionales, evidencia de recuperación vigente
y aprobación nominal. El decommissioning sigue fuera del estado actual y exige una decisión separada.

## 4. Brechas por criticidad

### 4.1 Bloqueadores

| ID | Brecha bloqueante | Evidencia requerida para cerrar | Prioridad |
| --- | --- | --- | --- |
| BL-01 | Host, versión Linux/Java, paths, configuración y cuentas sin inventario aceptado | Inventario trazable y baseline de configuración con hashes | P0 |
| BL-02 | Dependencia, dirección, ACL, volumen y owner de FileShare01 sin confirmar | Captura de flujo, scripts, ACL, owner nominal y ADR-0004 aceptado | P0 |
| BL-03 | Telemetría insuficiente para sizing final | 30–90 días representativos con p50/p95/p99 y pico comercial | P0 |
| BL-04 | Restore no demostrado | Restore end-to-end cronometrado, checksums y aceptación contra RPO/RTO/RCO | P0 |
| BL-05 | RPO/RTO/RCO productivos, BIA y estrategia DR sin aprobar | BIA, decisión ADR y sign-off del Business Owner/Tech Lead | P0 |
| BL-06 | Landing Zone, región, red, DNS, identidad, PAM y conectividad sin entradas aceptadas | Entradas de Wave 0 y decisiones del equipo de plataforma | P0 |
| BL-07 | Cuatro ADR en `proposed` | Registros de aprobación con versión, decisores, fecha y evidencia | P0 |
| BL-08 | Issues #157/#158 cerrados/completados, pero sin especificación local formal ni rama remota de feature encontrada | Artefacto `specs/` trazado a los issues y rama `feature/*` activa según GitHub Flow | P0 |
| BL-09 | Ausencia de `infra/terraform/` y de pipeline ejecutable | Implementación Terraform, revisión y outputs de lint/plan/security/cost/policy | P0 |
| BL-10 | Ninguna prueba ejecutada | Resultados reproducibles de todos los tests P0 aplicables | P0 |
| BL-11 | Replicación, rehearsal y rollback sin ejecutar | Informes de integridad, tiempos, defectos, retest y rollback aceptado | P0 |
| BL-12 | Owners, RACI, ventana, Change Authority y Go/No-Go no aprobados | Aprobaciones nominales y registro de cambio | P0 |
| BL-13 | Monitorización, soporte, ITSM/CMDB y handover sin evidencia | Alertas/tickets probados, As-Built y aceptación operativa | P0 |

### 4.2 No bloqueadores inmediatos, pero obligatorios antes del cierre

| Brecha no bloqueante | Tratamiento |
| --- | --- |
| Diagramas y narrativa aún no prueban ejecución | Mantenerlos como evidencia de diseño, no de readiness |
| Perfil de laboratorio puede resultar insuficiente o sobredimensionado | Ajustarlo solo tras telemetría y rehearsal |
| Nombre definitivo de regiones y SKUs permanece parametrizado | Resolver con inputs de Landing Zone y FinOps |
| Retención sintética de siete días no es política productiva | Sustituirla por requisitos corporativos aprobados |
| Coste todavía no está medido | Ejecutar Infracost y comparación de sizing antes de aprobar |
| Licencias, certificados y lifecycle deben inventariarse | Cerrar en el baseline operativo antes de B3 |
| Carga de otros workloads no está descompuesta | Gestionarla en planes independientes de olas posteriores |

### 4.3 Riesgos y deuda aceptados solo para el laboratorio

| Riesgo/deuda aceptado por BF-01 | Condición y fecha de expiración | Conversión obligatoria |
| --- | --- | --- |
| FileShare01 presente y bidireccional | Solo para peor caso sintético; vence al terminar el laboratorio | Evidencia real y ADR-0004 aceptado |
| 2 vCPU/8 GiB, 64 GiB OS, 100 GiB share | Perfil de ensayo, nunca sizing | Telemetría real y perfil aprobado |
| RPO 1 h, RTO 4 h y RCO exacto | Valores lab; no son BIA | Objetivos de negocio aprobados |
| Región `West Europe` y DR lógico equivalente | Parametrización de ejercicio | Región y Landing Zone corporativos |
| Cuenta y ACL sintéticas | Sin credenciales reales | Identidad nominativa, PAM/JIT y rotación |
| Owners por rol | Autorización sintética del laboratorio | Personas, suplencias y sign-off |
| Azure Files preferido | Sujeto a compatibilidad | Prueba SMB/ACL/latencia o fallback aceptado |
| Restore y rollback no probados | Única aceptación temporal para planificación B1 | Evidencia obligatoria y bloqueante en B3 |
| Datos y métricas sintéticas | No representa resultado productivo | Ejecución controlada con datos autorizados |

Toda excepción adicional debe registrar owner, impacto, control compensatorio, fecha de expiración
y aprobación explícita.

## 5. Fuera de alcance

No forman parte de esta entrega:

- migración real o despliegue sobre un sandbox de Azure;
- cutover productivo, replicación de datos reales o decommissioning;
- refactorización, PaaS, contenedores, AKS, App Service o funcionalidad nueva;
- construcción o reconfiguración del Landing Zone;
- appliance/firewall central, DNS o identidad corporativos gestionados por Platform;
- SKU productivo basado en los valores BF-01;
- aceptación de RPO/RTO/RCO corporativos;
- migración de StoreOps, SupplierFiles, SalesReports, LegacyPortal, PrintHub u otras cargas;
- tratamiento funcional de PII no cubierto por los datos sintéticos;
- legalización de owners por rol como aprobaciones corporativas.

## 6. Prioridades recomendadas

### P0 — Habilitar una ruta de entrega gobernada

1. Materializar la especificación local, enlazarla a los issues #157/#158 y mover el trabajo a una
   rama `feature/*` activa.
2. Nombrar owners reales y cerrar host, configuración, FileShare01, identidad y acceso.
3. Obtener los inputs reales de Wave 0 y la BIA con objetivos de recuperación.
4. Aceptar los ADR aplicables; sustituir o rechazar explícitamente las decisiones propuestas.
5. Recopilar telemetría suficiente y fijar una baseline de sizing.

### P1 — Construir y verificar el destino de laboratorio

1. Implementar Terraform modular y la pipeline conforme a la Constitution.
2. Ejecutar lint, plan, security scan, cost estimation y policy checks.
3. Ejecutar las pruebas P0 de infraestructura, red, datos, seguridad y operación.
4. Conservar todos los logs y vínculos con los IDs B3.

### P2 — Demostrar recuperación y movimiento

1. Ejecutar backup y restore end-to-end contra RPO/RTO/RCO.
2. Ejecutar pre-seed, delta, final sync y reconciliación sobre datos sintéticos.
3. Ejecutar rehearsal y drill de rollback con cronometraje.
4. Cerrar defectos o documentar excepciones aprobadas con expiración.

### P3 — Preparar decisión y operación

1. Actualizar cutover con datos medidos, notificaciones y autoridad de cambio.
2. Revalidar B3-01 a B3-18 y solicitar Go/No-Go por separado.
3. Ejecutar hypercare, handover, CMDB/ITSM y aceptación.
4. Tomar una decisión separada sobre retención o decommissioning del origen.

## 7. Criterio de alineación para avanzar

La alineación queda demostrada para producción solo cuando existe una cadena sin saltos:

```text
PID/SP-00–07 → inventario y dependencias aceptados → telemetría y sizing
→ requisitos objetivo → ADRs accepted → feature spec/issue/branch
→ IaC/pipeline → mapping y Wave 0 → readiness B3
→ restore + replicación + pruebas + rehearsal + rollback
→ Go/No-Go + cutover → hypercare + aceptación + As-Built
```

Hasta que esa cadena produzca evidencia aceptada, el estado correcto es:

> **B1/B2 superados para laboratorio; B3 bloqueado (`Blocked` pending evidence, con B3-02A
> `Open`); producción no autorizada.**
