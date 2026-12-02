# Paso 2 — Revisión de la Constitution

**Proyecto:** bolt-brown-infra
**Fecha:** 2026-12-01
**Carga seleccionada:** PromoBatch (APP-04)

## Resultado

La Constitution cumple parcialmente las reglas requeridas para este laboratorio Brownfield.
La evidencia disponible del AS-IS puede utilizarse, pero los artículos existentes no
permiten afirmar todavía que se ha superado el Gate del Paso 2.

| Regla requerida | Estado | Evidencia de la Constitution | Hallazgo |
| --- | --- | --- | --- |
| Separación AS-IS / TO-BE | Parcial | El Artículo XVII identifica el contexto Brownfield y el Artículo VIII-B delimita la infraestructura objetivo. | No se declara explícitamente que el Source Package es evidencia del AS-IS y no una especificación TO-BE. |
| Procedencia de la evidencia | No definida | No existe una regla formal de citas o trazabilidad al documento fuente. | Cada hecho material debe conservar documento, sección, fecha y propietario del dato. |
| Clasificación de la evidencia | No definida | No existe un esquema normativo de clasificación. | Es obligatorio distinguir `Confirmed`, `Reported`, `Conflicting`, `Unknown` y `Simulated`. |
| Confianza de la evidencia | No definida | La Constitution exige soportar dependencias con evidencia, pero no asignar confianza. | Se requiere registrar al menos `High`, `Medium`, `Low` o `Unknown`, con la justificación. |
| Gaps visibles | Parcial | El Artículo XVII impide migrar con dependencias críticas sin resolver, propietario desconocido o backup no probado. | Falta prohibir completar silenciosamente datos ausentes y exigir un registro trazable de gaps y preguntas abiertas. |
| Aprobaciones humanas explícitas | No definida | El Artículo XIX define el proceso de enmiendas y el Artículo XIV-D asigna RPO/RTO al Business Owner. | Faltan autoridad, evidencia y estado de aprobación para decisiones de readiness, diseño, excepciones, Go/No-Go y aceptación. |
| Modernización excluida | Cumple | El Artículo XVII excluye PaaS, contenerización y refactorización; el Artículo VIII-B limita el objetivo a VMs y rehost. | Sin conflicto. |
| Contradicciones no resueltas | Parcial | La Constitution exige evidencia para las dependencias. | Falta una regla que prohíba elegir arbitrariamente entre fuentes conflictivas sin decisión humana documentada. |

## Reglas que faltan o entran en conflicto

### Regla 1 — Procedencia y clasificación de la evidencia

Propuesta de enmienda:

> Toda afirmación material sobre el AS-IS debe incluir fuente, ubicación en el documento,
> clasificación (`Confirmed`, `Reported`, `Conflicting`, `Unknown` o `Simulated`) y
> confianza (`High`, `Medium`, `Low` o `Unknown`). Los datos simulados no se tratarán como
> hechos de producción. Los gaps y conflictos permanecerán visibles hasta que exista
> evidencia suficiente o una decisión humana registrada.

### Regla 2 — Aprobaciones y contradicciones

Propuesta de enmienda:

> Las decisiones de elegibilidad, arquitectura, excepciones, recuperación, aceptación,
> Go/No-Go y cierre de gaps deben registrar aprobador, rol, fecha, estado y evidencia. Una
> contradicción no podrá resolverse por inferencia del agente; requiere evidencia
> independiente o una decisión humana explícita y trazable.

### Regla 3 — Alcance de aplicación de la Constitution

Propuesta de enmienda:

> La Constitution gobierna el TO-BE. `Project Initiation Document` y los documentos 00–07
> son evidencia potencialmente incompleta del AS-IS. No constituyen por sí solos verdad
> confirmada ni aprobación de arquitectura.

## Confirmación de alcance

- Se mantiene el rehost de infraestructura en VMs de Azure.
- No se autoriza refactorización, PaaS, contenerización ni nueva funcionalidad.
- Los servicios compartidos y el Landing Zone se tratan como dependencias o prerrequisitos,
  no como elementos propiedad de este repositorio.
- El laboratorio no implica una migración real de producción.

## Gate del Paso 2

**Estado: superado para este laboratorio.**

La regla 1 sobre procedencia, clasificación y confianza de la evidencia fue aprobada por el
usuario del proyecto el 2026-12-01 y se incorporó como Sección 17.4 de la Constitution.
También incluye la separación explícita entre evidencia AS-IS y diseño TO-BE, la obligación
de mantener visibles los gaps y la trazabilidad de las decisiones humanas.
