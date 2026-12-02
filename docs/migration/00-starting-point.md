# Paso 1 — Punto de partida de la migración Brownfield

**Proyecto**: bolt-brown-infra · **Cliente (simulado)**: EuroRetail Nova S.A. · **Fecha**: 2026-12-01

## Verificación de entradas

| Elemento                    | Estado                            | Fuente                                                                                  |
| --------------------------- | --------------------------------- | --------------------------------------------------------------------------------------- |
| Constitution                | Presente, solo artículos aprobados | [constitution.md](../../.boltf/memory/constitution.md)                                  |
| Project Initiation Document | Presente (v1.1, 26-nov-2026)      | [Project Initiation Document](<../../legacy/Project Initiation Document.md>)            |
| Documentos 00–07            | Presentes (8 de 8)                | [legacy/](../../legacy/)                                                                |

Notas sobre la verificación:

- La Constitution declara scope `cloud-platform`, 14 artículos incluidos y 3 excluidos tras el
  refinamiento. No contiene una firma de aprobación explícita.
- Los ADR 0001–0003 siguen en estado `proposed` (ver [índice ADR](../adr/README.md)).

## Carga representativa seleccionada

**PromoBatch (APP-04)**, seleccionada el 2026-12-01. El PID admite SupplierFiles o PromoBatch.

| Atributo                    | Valor registrado                                  | Clasificación (doc. 00) | Fuente |
| --------------------------- | ------------------------------------------------- | ----------------------- | ------ |
| Propietario                 | Marketing Technology (nombre de equipo)           | Reported                | 01     |
| Criticidad                  | Medium                                            | Reported                | 01, 05 |
| Tecnología                  | Java, Linux, cron                                 | Reported                | 01     |
| Función                     | Procesamiento promocional nocturno                | Reported                | 01, 05 |
| Dependencia en CMDB         | Ninguna                                           | Conflicting             | 01, 03 |
| Dependencia observada       | FileShare01 por SMB (referencia en script y log parcial) | Reported         | 03, 07 |
| Dirección de datos          | Desconocida                                       | Unknown                 | 03     |
| Propietario de FileShare01  | Desconocido                                       | Unknown                 | 03     |
| Utilización                 | 21 días de muestra; alta en la ventana nocturna; una alerta de presión de memoria | Reported | 02 |
| Rendimiento de FileShare01  | No correlacionado                                 | Unknown                 | 02     |
| Datos de flujo de red       | No suministrados                                  | Unknown                 | 02     |
| Confianza de la evidencia   | Media-baja                                        | —                       | 02     |

### Riesgos conocidos al inicio

- La dependencia con FileShare01 no está resuelta. La Constitution (Art. XVII) prohíbe migrar
  cargas con un propietario desconocido o con una dependencia crítica sin resolver.
- El doc. 04 no aporta evidencia de restauración aceptada. Un backup correcto no equivale a una
  restauración probada (Gate B3).
- Hay un RPO en conflicto (24 h frente a 1 h), sin decisión aprobada, y no hay RTO por carga.
- Pueden existir rutas o IP codificadas en los scripts, y el inventario de cuentas de servicio está
  incompleto.

## Alcance previsto

### Dentro del alcance

- Análisis y planificación detallados de PromoBatch como piloto.
- Rehost (lift-and-shift) en VM Linux. Si se confirma la dependencia, también FileShare01 mediante
  Storage Account / Azure Files.
- IaC con Terraform en `infra/terraform/` (entornos dev, pre y prod).
- Planificación de oleadas, cutover, rollback, Go/No-Go y traspaso operativo.

### Fuera del alcance

- Migración de producción real y despliegue en un sandbox de Azure.
- Refactorización de aplicaciones, PaaS, contenedores o funcionalidad nueva.
- Componentes del Landing Zone, que corresponden al equipo de plataforma.
- El resto de cargas (StoreOps, SupplierFiles, SalesReports, LegacyPortal, PrintHub). Se usan solo
  como contexto de dependencias y oleadas.

## Siguientes pasos

1. Resolver las preguntas abiertas de FileShare01 (propietario y dirección de datos) con evidencia.
2. Cerrar o escalar las lagunas de backup, restauración y RPO/RTO antes de decidir elegibilidad.
