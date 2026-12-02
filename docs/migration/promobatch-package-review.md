# Revisión independiente del paquete de migración — PromoBatch

**Fecha:** 2026-12-01
**Revisor:** Bolt Review
**Alcance:** paquete documental PromoBatch, Constitution, ADR, planificación, pruebas y operación
**Rama auditada:** `main`

## 1. Dictamen

**🔴 CHANGES REQUIRED**

El paquete es amplio, trazable y útil para un laboratorio, pero no está aprobado para ejecución o
producción. Existen un bloqueo crítico de gobernanza, cuatro hallazgos mayores para la
aprobabilidad actual y tres hallazgos menores o condiciones productivas pendientes.

| Área | Hallazgos | Severidad máxima |
| --- | ---: | --- |
| Constitution y gobernanza | 1 | Crítica |
| Alcance y arquitectura | 0 | — |
| Seguridad y recuperación | 1 | Menor |
| Testing y calidad | 1 | Mayor |
| Cutover y rollback | 3 | Mayor |
| Trazabilidad y consistencia | 1 | Menor |

## 2. Hallazgo crítico

### CR-01 — La enmienda de gobernanza no siguió Article XIX

**Artefacto:** [Constitution, Article XIX](../../.boltf/memory/constitution.md) y metadata final

**Hallazgo:** la Section 17.4, “Evidence Governance”, fue incorporada a la Constitution con la
única evidencia registrada de aprobación del usuario del laboratorio. Article XIX requiere
revisión de Tech Lead y Architect, aprobación por mayoría de signatarios, actualización y
versionado. No consta ese proceso.

**Riesgo:** las reglas sobre procedencia, clasificación, confianza y decisiones humanas están
siendo tratadas como ley de la Constitution sin cumplir el procedimiento de enmienda.

**Corrección:** retirar Section 17.4 de la Constitution autoritativa y mantenerla como excepción de
laboratorio, o completar Article XIX con reviewers, signatarios, evidencia, versión semántica y
registro de notificación.

## 3. Hallazgos mayores

### MAJ-01 — Cutover permite seguir sin una decisión B3 aceptada

**Artefacto:** [Cutover control plan](promobatch-cutover-rollback-control-plan.md), CO-IN-01;
[delivery readiness](promobatch-delivery-readiness-plan.md), Gate B3

**Hallazgo:** CO-IN-01 requiere que la evidencia B3 esté lista para review, pero mantiene la
decisión de B3 separada. Los controles de readiness establecen que el cutover no puede programarse
hasta cerrar B3-01 a B3-18 y B3-02A con evidencia aceptada.

**Riesgo:** puede registrarse `GO` con evidencia aún no aceptada.

**Corrección:** hacer obligatorio un registro B3 aprobado, con versión y approvers, como entrada y
condición Go para cualquier cutover, incluido el laboratorio.

### MAJ-02 — Un checkpoint P0 fallido puede aceptarse en lugar de forzar rollback

**Artefactos:** [Cutover control plan](promobatch-cutover-rollback-control-plan.md), CP-05;
[test plan](promobatch-test-plan.md), reglas P0

**Hallazgo:** CP-05 permite que un fallo operativo o de servicio sea “aceptado” antes de CP-06,
mientras el test plan prohíbe aceptar por excepción un P0. Integridad, duplicación, procesamiento
parcial y finalización del job son controles P0.

**Riesgo:** una ejecución fallida podría avanzar hasta decisión final sin ejecutar rollback.

**Corrección:** CP-05 debe distinguir revisión de evidencia y aceptación de éxito. Un fallo de
integridad, duplicado, partial output, job o dependencia debe iniciar rollback inmediatamente.

### MAJ-03 — Reglas contradictorias para defectos críticos

**Artefactos:** [Delivery readiness](promobatch-delivery-readiness-plan.md), B3-14;
[rehearsal](promobatch-rehearsal-plan.md); [test plan](promobatch-test-plan.md)

**Hallazgo:** B3-14 permite “defectos críticos cerrados o formalmente aceptados”, mientras el
rehearsal indica que los defectos críticos bloquean B3 y el test plan prohíbe aceptar fallos P0.

**Riesgo:** distintos owners pueden tomar decisiones B3 incompatibles para el mismo defecto.

**Corrección:** establecer una única regla: los defectos críticos/P0 deben cerrarse y pasar retest.
Permitir excepciones únicamente para P1/P2 con owner, impacto, compensación, expiración y
aprobadores definidos.

### MAJ-04 — Falta la prueba post-deployment Pester/Terratest

**Artefactos:** [Constitution](../../.boltf/memory/constitution.md), Article XIII;
[ADR-0002](../adr/ADR-0002-iac-and-delivery-pipeline.md); [delivery readiness](promobatch-delivery-readiness-plan.md)

**Hallazgo:** readiness y el catálogo de tests cubren lint, plan, security, cost y policy, pero no
incorporan una suite Pester/Terratest de validación post-deployment como criterio explícito de B3.

**Riesgo:** el destino puede considerarse listo sin pruebas de infraestructura desplegada.

**Corrección:** crear una suite versionada post-deployment, registrar su ubicación, ejecución y
resultado, y enlazarla obligatoriamente a B3-02/B3-03/B3-06.

## 4. Hallazgos menores

### MIN-01 — El target mapping mantiene una instrucción obsoleta de issue

**Artefacto:** [Target mapping](promobatch-target-mapping.md)

**Hallazgo:** el mapping afirma que no existe referencia de issue e instruye crear una feature
issue, pero la [auditoría de alineación](promobatch-alignment-audit.md) registra
[#157](https://github.com/ava-group-iberiademos/bolt-framework/issues/157) y
[#158](https://github.com/ava-group-iberiademos/bolt-framework/issues/158) cerrados/completados.
Tampoco existe especificación local formal ni rama remota de feature.

**Riesgo:** se pueden crear duplicados o perder la relación con el trabajo existente.

**Corrección:** sustituir la instrucción por una referencia explícita a #157/#158, registrar que
están cerrados y añadir únicamente la tarea pendiente de materializar `specs/` y enlazarla a esos
work items. No declarar que los issues prueban ejecución.

### MIN-02 — El sizing de laboratorio no demuestra el margen 2x productivo

**Artefactos:** [Test plan](promobatch-test-plan.md), PERF-03; [Constitution](../../.boltf/memory/constitution.md),
Article XIV-C; [ADR-0003](../adr/ADR-0003-security-observability-finops-reliability.md)

**Hallazgo:** PERF-03 acepta 20% de headroom y no demuestra el margen 2x definido para
producción/sistemas críticos. Article XIV-C excluye prototipos y entornos solo de desarrollo, por
lo que esto no es un incumplimiento de la ejecución actual del laboratorio.

**Riesgo:** el umbral de laboratorio podría reutilizarse incorrectamente para sizing productivo.

**Corrección:** etiquetar el 20% como criterio exclusivo de laboratorio y añadir el margen 2x como
condición obligatoria cuando el workload entre en producción o se reabra B2.

### MIN-03 — Recuperación offline de secretos queda como condición productiva

**Artefactos:** [Constitution](../../.boltf/memory/constitution.md), Article XIV-D;
[target requirements](../design/architecture/promobatch-target-requirements.md); delivery/readiness
y backup tests

**Hallazgo:** ADR-0003 ya exige la exportación trimestral de secretos a almacenamiento offline
seguro, pero el paquete no la convierte en procedimiento operativo ni prueba su recuperación.
Article XIV-D excluye entornos no productivos/disponibles, por lo que no bloquea el laboratorio
actual.

**Riesgo:** la condición podría omitirse al promover el paquete a producción.

**Corrección:** añadir un procedimiento con owner, custodia, cifrado, acceso dual, frecuencia
trimestral y test de recuperación; vincularlo a readiness, BAK/RST y B3-07/B3-10.

## 5. Excepciones aceptadas exclusivamente para laboratorio

Las siguientes excepciones son coherentes con [BF-01](BF-01-laboratory-baseline.md) y pueden
permanecer solo mientras el paquete esté claramente etiquetado como laboratorio:

| Excepción | Uso permitido | Restricción |
| --- | --- | --- |
| FileShare01 asumido presente y bidireccional | Ensayar el peor caso sintético | No cerrar D-01 ni aceptar producción |
| Azure Files preferido | Probar compatibilidad SMB, ACL e identidad | ADR-0004 sigue `proposed` |
| VM 2 vCPU / 8 GiB, share 100 GiB y dataset 25 GiB/50,000 archivos | Generar timings y controles reproducibles | No usar como sizing |
| RPO 1 h, RTO 4 h, RCO exacto y rollback 60 min | Medir rehearshal, recovery y rollback | No son una BIA ni objetivos corporativos |
| `West Europe` y destinos parametrizados | Validar IaC aislada | No confirman región o Landing Zone real |
| Owners por rol y cuenta sintética | Ejecutar laboratorio con contactos simulados | Reemplazar por personas/servicios nominativos |
| Datos exclusivamente sintéticos | Probar migración sin PII real | Cualquier dato real detiene el ejercicio |
| Restore no requerido para B1 lab | Permitir planificación documental | Sigue bloqueando B3 |
| Retención de origen 7 días y evidencia 3 días | Hypercare de laboratorio | No es política productiva ni autoriza borrar el origen |

La excepción a B1 lab no puede reutilizarse para aprobar B3, cutover, seguridad o producción.

## 6. Aspectos alineados y positivos

- El alcance mantiene VM-based rehost, sin PaaS, contenedores, refactorización o Landing Zone.
- El paquete conserva contradicciones y gaps en vez de inferir hechos.
- La trazabilidad enlaza fuentes, inventario, dependencias, diseño, planes, tests y operación.
- Los planes prohíben secretos en repositorios/logs y usan Private Endpoint, Key Vault y acceso JIT.
- Pruebas, rehearsal, cutover, rollback y hypercare tienen owners y artefactos de evidencia.
- El paquete distingue datos sintéticos, estados `Not run` y planes no ejecutados.
- El dictamen global mantiene producción y decommissioning bloqueados.

## 7. Estado de gates y recomendación

| Gate | Estado | Decisión |
| --- | --- | --- |
| B1 | Lab only | No reaprovechar para producción |
| B2 | Lab only | Reabrir con evidencia real |
| B3 | `Blocked` | No aprobar hasta corregir CR-01 y MAJ-01, MAJ-02, MAJ-03 y MAJ-04 |
| Go/No-Go | Not granted | Mantener bloqueado |
| Production cutover | Not authorized | No ejecutar |
| Hypercare / decommissioning | Not executed / not authorized | Solo plan |

## 8. Acciones requeridas

| Prioridad | Acción | Owner sugerido |
| --- | --- | --- |
| P0 | Corregir o apartar la Section 17.4 mediante Article XIX | Tech Lead + Architect + signatarios |
| P0 | Exigir B3 aprobado antes de cualquier `GO` | Change Authority + Project Manager |
| P0 | Prohibir continuar con fallos P0/critical en CP-05 y B3-14 | Test/Operations/Security Leads |
| P0 | Añadir y ejecutar Pester/Terratest post-deployment | Infrastructure/Testing Leads |
| P1 | Añadir margen 2x a la promoción productiva del sizing | Architect + Infrastructure Lead |
| P1 | Operacionalizar backup/restore offline de secretos para producción | Security + Recovery Owners |
| P1 | Actualizar target mapping con #157/#158 y artefactos locales faltantes | Project Manager + Delivery Lead |
| P1 | Revalidar B3 y planes con las correcciones | Bolt Review + owners |

## 9. Conclusión

El paquete no debe aprobarse en su estado actual. La documentación demuestra preparación
metodológica, pero la gobernanza de la Constitution, la puerta B3, los defectos P0 y las pruebas
post-deployment requieren corrección antes de aceptar el paquete. El margen 2x y la recuperación
offline de secretos deben añadirse antes de cualquier promoción productiva. Las excepciones de
BF-01 siguen siendo válidas únicamente para el laboratorio y no resuelven ninguna condición de
producción.

