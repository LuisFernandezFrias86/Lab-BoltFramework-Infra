# BF-01 — Baseline de laboratorio para PromoBatch

**ID:** BF-01
**Proyecto:** bolt-brown-infra
**Carga:** PromoBatch (APP-04)
**Versión:** 1.0-lab
**Fecha:** 2026-12-01
**Estado:** aprobado únicamente para laboratorio
**Decisor:** usuario del laboratorio

## 1. Propósito

Resolver de forma controlada los datos ausentes del Source Package para poder completar el
ejercicio de migración. BF-01 es una baseline simulada de planificación y no sustituye evidencia
de producción, una BIA real, un diseño de Landing Zone ni aprobación operativa.

Esta decisión permite:

- Cerrar Gate B1 para el alcance del laboratorio.
- Cerrar Gate B2 para continuar con readiness y B3.
- Construir y ensayar el destino únicamente con datos sintéticos.
- Ejecutar Terraform plan/test en un entorno aislado si posteriormente existe autorización técnica.

No permite:

- Migrar o copiar datos reales.
- Declarar PromoBatch Ready para producción.
- Aprobar cutover, Wave 1 productiva o decommissioning.
- Interpretar owners, capacidades u objetivos simulados como valores corporativos.

## 2. Decisiones para el laboratorio

| ID | Decisión de laboratorio | Valor recomendado | Evidencia/uso real |
| --- | --- | --- | --- |
| BF-01.1 | Fuente representativa | PromoBatch APP-04 | SP-01; selección humana del laboratorio |
| BF-01.2 | Dependencia de FileShare01 | Se asume activa para cubrir el peor caso; lectura/escritura por SMB | SP-03/SP-05/SP-07; debe validarse en producción |
| BF-01.3 | Destino de ficheros | Azure Files con Private Endpoint | ADR-0004, solo como opción de laboratorio |
| BF-01.4 | Compute | Azure VM Linux | Constitution VIII-B |
| BF-01.5 | Tamaño inicial de ensayo | 2 vCPU / 8 GiB RAM, 64 GiB OS y 100 GiB de fileshare simulado | Perfil inicial para pre; no es sizing |
| BF-01.6 | Regiones lógicas | `West Europe` como primary; DR lógico en región par equivalente | Default parametrizable; requiere confirmación real |
| BF-01.7 | Identidad | Cuenta de servicio simulada no interactiva; secreto referenciado en Key Vault | Patrón de laboratorio; no se crea credencial real |
| BF-01.8 | Acceso privilegiado | Individual, JIT/PIM/PAM; sin acceso compartido | Constitution/security baseline |
| BF-01.9 | RPO | 1 hora | Resolución de la contradicción 24 h/1 h solo para laboratorio |
| BF-01.10 | RTO | 4 horas | Objetivo realista para Backup & Restore |
| BF-01.11 | RCO | Reconciliación exacta de manifests, conteos y checksums | Necesario para demostrar integridad |
| BF-01.12 | Estrategia DR | Backup & Restore | Proporcional a criticidad Medium simulada |
| BF-01.13 | Retención de ensayo | 7 días de source retention y 3 días de rollback evidence | Solo para laboratorio |
| BF-01.14 | Ventana de ensayo | Sábado 02:00–06:00 CET, con freeze a las 02:00 | Ventana sintética; no es calendario corporativo |
| BF-01.15 | Deadline de rollback | 60 minutos desde que se registra el trigger de rollback | Medible para rehearsal |
| BF-01.16 | Volumen de prueba | Dataset sintético de 25 GiB, 50,000 archivos y 1 ejecución | Escala representativa simulada, sin PII |
| BF-01.17 | Carga objetivo | Una VM y un share; Wave 1 piloto | Escala del ejercicio |
| BF-01.18 | Método de replicación | Pre-seed + delta + final sync con checksums y freeze | Target mapping y replication plan |
| BF-01.19 | Herramienta | Prototipo seleccionable por PoC; debe demostrar watermark/checkpoint/retry | No se presupone una herramienta específica |
| BF-01.20 | Aprobaciones | Roles del laboratorio son asumidos por el usuario y revisores Bolt | No reemplazan sign-off corporativo |

## 3. Cierre de Gate B1 para laboratorio

| Criterio | Tratamiento de laboratorio | Estado lab | Restricción productiva |
| --- | --- | --- | --- |
| G1-01 | BF-01 se convierte en baseline trazable | Passed | BF-01 no es baseline corporativa |
| G1-02 | Host lógico `lab-promobatch-01`, Linux LTS soportado y Java versionado en fixture | Passed by assumption | Host real y versiones siguen abiertos |
| G1-03 | PromoBatch Owner: `Lab Application Owner`; FileShare Owner: `Lab File Owner` | Passed by role | Owners nominales reales siguen abiertos |
| G1-04 | Dependencia FileShare01 asumida presente para probar el peor caso | Passed for exercise | D-01 sigue Conflicting en producción |
| G1-05 | Cuenta/ACL de laboratorio con mínimo privilegio y secreto sintético | Passed for exercise | Identidad y ACL reales siguen abiertas |
| G1-06 | Restore no se simula como evidencia; queda como condición dura de B3 | Waived for B1 lab | Debe ejecutarse y aprobarse en B3 |
| G1-07 | RPO/RTO/RCO definidos en BF-01.9 a BF-01.11 | Passed for exercise | BIA real pendiente |
| G1-08 | Baseline sintética usada solo para pre y sizing de ensayo | Passed for exercise | Telemetría real de 30–90 días pendiente |
| G1-09 | Runbook, aceptación y cambios definidos como artefactos obligatorios B3 | Passed conditionally | Deben ejecutarse antes de Go/No-Go |
| G1-10 | Vocabulario y umbrales se fijan en los planes de baseline y replicación | Passed for exercise | Deben ratificarse en producción |

**Resultado:** Gate B1 aprobado para laboratorio con excepciones explícitas. Los criterios reales
siguen abiertos y no se convierten en hechos confirmados.

## 4. Cierre de Gate B2 para laboratorio

| Entrada B2 | Decisión lab | Estado |
| --- | --- | --- |
| Elegibilidad | PromoBatch es elegible como piloto simulado y no como carga Ready productiva | Passed for lab |
| Requisitos objetivo | Azure VM Linux + Azure Files privado, Azure Monitor, Key Vault y Backup | Passed for lab |
| Método | Rehost y replicación file-level/configuration con freeze y final sync | Passed for lab |
| Sizing | Perfil BF-01.5 | Passed as initial test profile |
| Landing Zone | Valores lógicos parametrizados; no se requieren IDs reales | Passed for lab |
| Dependencias | PromoBatch + FileShare01 se tratan como un único dependency group | Passed for lab |
| Ola | Wave 1 piloto, posterior a Wave 0 lógico | Passed for lab |
| Criticidad | Medium simulado | Passed for lab |
| Recovery | Backup & Restore con RPO 1 h/RTO 4 h/RCO exacto | Passed for lab |
| Rollback | 60 minutos, con origen intacto y reversión controlada | Passed for lab |

**Resultado:** Gate B2 aprobado para continuar el diseño y los ensayos del laboratorio.

## 5. Datos y seguridad del ensayo

- No se usarán nombres, correos, identificadores, números de cliente ni credenciales reales.
- Los archivos de prueba usarán prefijo `PROMOBATCH-SYNTH-`.
- Los endpoints de prueba usarán `.invalid` o identidades locales simuladas.
- Los secretos se representan por referencia, nunca por valor.
- Las métricas e informes pueden usar valores sintéticos, pero se etiquetan `synthetic`.
- Cualquier dato real recibido accidentalmente detiene el ejercicio y activa sanitización.

## 6. Artefactos habilitados

Tras BF-01 pueden completarse:

1. Target requirements parametrizados.
2. ADRs de file service, identidad, DR, replicación y conectividad como decisiones de laboratorio.
3. Wave 1 piloto.
4. Delivery readiness.
5. Replication validation plan.
6. Rehearsal plan.
7. Cutover, tests y rollback.
8. Hypercare e handover simulados.

Gate B3 no se cierra con BF-01. Requiere evidencia de build, controles, replicación, restore,
rehearsal, seguridad, monitorización, rollback y aceptación operativa.

## 7. Riesgos aceptados solo para laboratorio

| Riesgo | Tratamiento |
| --- | --- |
| El perfil 2 vCPU/8 GiB puede no representar demanda real | No usarlo como sizing productivo; medir en rehearsal |
| Azure Files puede no ser compatible | Probar SMB/ACL/latencia; usar fallback VM en laboratorio |
| RPO/RTO/RCO no reflejan negocio | Etiquetarlos lab-only y reemplazarlos tras BIA real |
| Owner por rol no es aprobación individual | Requiere nominativo para producción |
| Restore y rollback no están probados | Son bloqueadores duros de B3 |
| La región puede no ser la región corporativa | Parametrizar IaC y validar con Platform |

## 8. Reapertura obligatoria

BF-01 expira al final del laboratorio. Debe reabrirse B1/B2 para producción con:

- Host, owners y dependencias reales.
- Landing Zone y región autorizados.
- Telemetría representativa y sizing.
- BIA y RPO/RTO/RCO reales.
- ADRs aceptados.
- Restore, rehearsal y rollback ejecutados.
- Security, Operations, Business, Change y Architecture sign-off.
