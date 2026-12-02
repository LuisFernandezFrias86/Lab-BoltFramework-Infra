# Inventario de infraestructura AS-IS — PromoBatch

**ID:** APP-04
**Carga:** PromoBatch
**Fecha:** 2026-12-01
**Estado:** inventario inicial para discovery
**Clasificación global:** simulated / incomplete

## 1. Criterio de lectura

Este inventario describe únicamente la evidencia disponible del AS-IS. Cada campo material
incluye clasificación, confianza y fuente. La ausencia de información se conserva como
`Unknown`; no se usan valores supuestos para completar el inventario.

| Clasificación | Significado |
| --- | --- |
| Confirmed | Registro aprobado y método independiente de validación |
| Reported | Declarado por una persona o sistema, sin validación independiente |
| Conflicting | Fuentes plausibles con resultados incompatibles |
| Unknown | Información necesaria no suministrada |
| Simulated | Información exclusiva del laboratorio, no reutilizable en producción |

| Confianza | Criterio |
| --- | --- |
| High | Evidencia directa, completa y validada |
| Medium | Evidencia directa, pero parcial o sin segunda validación |
| Low | Declaración, dato agregado o referencia indirecta |
| Unknown | No existe evidencia suficiente para valorar |

Fuentes:

- [PID](<../../legacy/Project Initiation Document.md>)
- [SP-00](<../../legacy/00 Brownfield Source Packag.md>)
- [SP-01](<../../legacy/01 CMDB and Infrastructure.md>)
- [SP-02](<../../legacy/02 Performance and Capacity.md>)
- [SP-03](<../../legacy/03 Dependency and Configura.md>)
- [SP-04](<../../legacy/04 Backup and Recovery Evid.md>)
- [SP-05](<../../legacy/05 Stakeholder Interview No.md>)
- [SP-06](<../../legacy/06 Constraints, Security an.md>)
- [SP-07](<../../legacy/07 AS-IS Topology and Inter.md>)
- [Constitution](../../.boltf/memory/constitution.md)

## 2. Inventario de la carga

### 2.1 Identidad, responsabilidad y servicio

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| ID | APP-04 | Reported | Medium | SP-01, §Application records | Export CMDB vigente |
| Nombre | PromoBatch | Reported | Medium | SP-01, §Application records | Confirmación del Service Owner |
| Función | Procesamiento promocional | Reported | Medium | SP-01, §Application records | Descripción aprobada del servicio |
| Propietario | Marketing Technology | Reported | Medium | SP-01, §Application records | Persona responsable y delegados |
| Propietario técnico | Desconocido | Unknown | Unknown | SP-01, SP-05 | Nombre, rol y contacto |
| Criticidad | Medium | Reported | Medium | SP-01; SP-05, §Marketing Technology | Business impact assessment |
| Horario | Ejecución nocturna | Reported | Medium | SP-01; SP-05, §Marketing Technology | Hora exacta, duración y calendario |
| SLA / SLO | Desconocido | Unknown | Unknown | PID, SP-04, SP-05 | Disponibilidad y éxito de job aprobados |
| Ciclo de vida | En explotación; estado detallado desconocido | Unknown | Unknown | SP-01 | Fecha de alta, EOL, modernización o retirada |
| Clasificación de datos | Desconocida | Unknown | Unknown | SP-03, SP-06 | PII/GDPR, sensibilidad y retención |

### 2.2 Plataforma de ejecución

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| Host físico o virtual | Desconocido | Unknown | Unknown | SP-01, SP-07 | Hostname, ID CMDB, hypervisor y datacenter |
| Número de hosts | Desconocido | Unknown | Unknown | SP-01 | Inventario host-to-workload |
| Sistema operativo | Linux | Reported | Medium | SP-01, §Application records | Distribución, versión, arquitectura y estado de soporte |
| Virtualización | VM on-premises | Reported | Low | PID; SP-01, §Infrastructure summary | Plataforma, cluster, datastore y generación |
| Runtime | Java | Reported | Medium | SP-01, §Application records | Vendor, versión, edición y ruta |
| Scheduler | `cron` | Reported | Medium | SP-01, §Application records | Crontab, usuario, zona horaria y dependencias |
| vCPU | Desconocido | Unknown | Unknown | SP-01, SP-02 | CPU asignada, reservada y máximos observados |
| Memoria | No cuantificada; se reportó una alerta de presión | Reported | Low | SP-02, §Available observations | RAM asignada, p95, p99, swap y fecha de alerta |
| Compute agregado | Las VM Linux oscilan en configuración; no atribuible a PromoBatch | Reported | Low | SP-01, §Infrastructure summary | Extracción específica de la VM |
| Estado de parches | Desconocido; la flota Linux requiere validación | Reported | Low | SP-01, §Infrastructure summary | Estado de parcheos, kernels y reboot pendiente |
| Agentes instalados | EDR, monitorización y gestión parciales o desconocidos | Unknown | Low | SP-03, SP-05, SP-07 | Inventario de paquetes, versión y cobertura |

### 2.3 Almacenamiento e I/O

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| OS disk | Existe presumiblemente por ser VM; tamaño y tipo no documentados | Unknown | Unknown | SP-01, SP-02 | Capacidad, uso, IOPS, latencia y modelo |
| Volúmenes de aplicación | Desconocidos | Unknown | Unknown | SP-01, SP-02 | Lista de mounts, LVM, filesystem y uso |
| Almacenamiento local o SAN | Desconocido | Unknown | Unknown | SP-01, SP-07 | Datastore, LUN, tier, replicación y propietario |
| IOPS | No aportados | Unknown | Unknown | SP-02 | Serie temporal y percentiles |
| Latencia de I/O | No aportada | Unknown | Unknown | SP-02 | Percentiles y correlación por volumen |
| Rutas compartidas | Se reporta acceso a FileShare01 | Conflicting | Medium | SP-01; SP-03, §Known dependency observations | Script, mount y nombre de share |
| Tamaño de archivos | Desconocido | Unknown | Unknown | SP-02, SP-03 | Volumen, tamaño máximo, tasa y crecimiento |
| Retención de datos | Desconocida | Unknown | Unknown | SP-04, SP-06 | Requisito legal, operativo y de auditoría |

### 2.4 Red y acceso

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| IP / FQDN de origen | Desconocidos | Unknown | Unknown | SP-03, SP-07 | IPAM, FQDN, VLAN y NICs |
| Destino | FileShare01, reportado | Reported | Medium | SP-03, SP-07 | Host, IP y FQDN autorizados |
| Protocolo | SMB | Reported | Medium | SP-03 | Versión SMB y cifrado |
| Puerto | No especificado | Unknown | Unknown | SP-03 | Regla de firewall y prueba TCP |
| Dirección del flujo | No confirmada | Unknown | Unknown | SP-03 | Read, write o ambas; secuencia y frecuencia |
| DNS | Dependencias concretas desconocidas | Unknown | Unknown | SP-07 | Resolutores, zona, registros y TTL |
| AD DS | Servicio compartido; relación con PromoBatch no validada | Unknown | Low | SP-07, §Shared services | Validación de autenticación y grupos |
| Routing / firewall | Export completo no suministrado | Unknown | Unknown | SP-03, SP-06 | Reglas origen-destino y matriz aprobada |
| Throughput / latencia | No suministrados | Unknown | Unknown | SP-02 | NetFlow, SNMP o captura representativa |
| Salida a Internet | No indicada para PromoBatch | Unknown | Unknown | SP-03, SP-07 | Inventario de destinos, proxy y allowlists |

## 3. Servicios compartidos requeridos o posibles

### 3.1 FileShare01

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| Rol | Servicio de archivos; posible dependencia de PromoBatch | Reported | Medium | SP-03, SP-05, SP-07 | Validación funcional del flujo |
| Ubicación | DC A según la topología de alto nivel | Reported | Low | SP-07, §Current-state outline | Ubicación física y host exactos |
| Plataforma | VM de servicio de archivos; tipo de SO desconocido | Reported | Low | SP-01, SP-07 | CMDB y configuración del host |
| Tamaño | Estado global aproximado: 12 TB en dos VM de ficheros, no atribuible íntegramente a FileShare01 | Reported | Low | SP-01 | Share, cuota, uso y crecimiento |
| Propietario | No confirmado | Unknown | Unknown | SP-03, SP-05 | Service Owner nominal |
| Permisos | Heredados; identidades de servicio no inventariadas | Reported | Low | SP-01, SP-03 | ACL efectiva y owner |
| Protocolo | SMB | Reported | Medium | SP-03 | Dialecto, SMB signing y cifrado |
| Backup | Trabajo reportado correcto; restore de 12 TB no medido | Reported | Low | SP-04 | Último restore, RTO medido y cobertura de share |
| Conflicto | La dependencia no aparece en CMDB | Conflicting | Medium | SP-01, SP-03 | Alineación CMDB y evidencias técnicas |

### 3.2 Identidad, DNS y resolución

| Servicio | Relación con PromoBatch | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| AD DS | Servicio compartido; relación exacta desconocida | Unknown | Low | SP-07 | Servicio, domain join, cuentas y SPN |
| DNS | Necesario para nombres internos; registros no inventariados | Unknown | Low | SP-07 | Registros, delegaciones, resolutores y TTL |
| Cuentas de servicio | Referenciadas de forma incompleta en el estate | Reported | Medium | SP-03, SP-06 | Cuenta concreta, permisos, contraseña/key y rotación |
| Jump server | Acceso administrativo compartido reportado | Reported | Medium | SP-01, SP-03, SP-05, SP-06 | Controles de acceso individual, PAM y auditoría |

### 3.3 Monitorización, seguridad y operaciones

| Servicio | Estado AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| Monitorización | Plataforma compartida con cobertura parcial | Reported | Medium | SP-01, SP-05, SP-07 | Agente, logs, alertas y coverage de PromoBatch |
| EDR / seguridad | Cobertura de agentes incompleta | Reported | Medium | SP-03, SP-06, SP-07 | Producto, versión, estado y política |
| Logging | No se describe cobertura de PromoBatch | Unknown | Unknown | SP-03, SP-07 | Fuentes, retención, integridad y acceso |
| SIEM / SOC | No documentado | Unknown | Unknown | SP-07 | Integración, use cases y contacto |
| Patching | Estado Linux por validar | Reported | Low | SP-01 | Calendario, SLA, herramienta y excepciones |
| ITSM / CMDB | CMDB incompleta y posiblemente obsoleta | Reported | High | SP-00, SP-01 | Última fecha de validación y proceso de actualización |
| Escalado | No se han aportado contactos operativos | Unknown | Unknown | SP-05 | RACI, niveles, on-call y horario |
| Runbooks | Varias tareas dependen de personal experimentado | Reported | Medium | SP-03, SP-05 | Runbook de operación, recuperación y cutover |

### 3.4 Backup e infraestructura de recuperación

| Campo | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| Cobertura | OS-level policy reportada para application servers | Reported | Low | SP-04 | Inclusión expresa de la VM y configuración |
| Política | Nombre de política, no valor ni parámetros | Reported | Low | SP-04 | Frecuencia, retención, ventana y consistencia |
| Replicación | Backup y replicación nocturna reportados a nivel del estate | Reported | Low | SP-04, SP-07 | Alcance y réplica de PromoBatch |
| Restore | Sin evidencia reciente aceptada | Unknown | High | SP-04, SP-05 | Ejecución, checksums, aplicación y tiempo |
| RPO | 24 h frente a 1 h, sin resolución | Conflicting | Medium | SP-04, SP-05 | Aprobación de Business Owner |
| RTO | No aprobado por workload | Unknown | High | SP-04, SP-05, SP-06 | Aprobación de Business Owner |
| RCO | No definido | Unknown | High | Constitution, Art. XIV-D | Decisión del Tech Lead |
| Secuencia de recuperación | No documentada | Unknown | High | SP-04 | Orden de VM, share, identidad, jobs y datos |

## 4. Bases de datos, certificados y licencias

| Componente | Valor AS-IS | Clasificación | Confianza | Fuente | Evidencia faltante |
| --- | --- | --- | --- | --- | --- |
| Bases de datos de PromoBatch | Ninguna declarada | Reported | Low | SP-01 | Confirmar que no hay embebida, externa o indirecta |
| SQL Server | Existe en el estate, sin dependencia explícita de PromoBatch | Unknown | Low | SP-01, SP-07 | Captura de conexiones y configuración |
| Certificados usados por PromoBatch | Ninguno inventariado | Unknown | Unknown | SP-03, SP-06 | Keystore, certs, truststore, expiración y propietario |
| TLS / cifrado | No validado para la ruta SMB ni la aplicación | Unknown | Unknown | SP-06; Constitution, Art. XVI | Configuración efectiva y pruebas |
| Linux | Edición, suscripción y soporte desconocidos | Unknown | Unknown | SP-01 | Licencia, suscripción, fin de soporte y contratación |
| Java | Edición y modelo de soporte desconocidos | Unknown | Unknown | SP-01 | Vendor, licencia, soporte y vulnerabilidades |
| SMB / Windows file services | Entitlement no detallado | Unknown | Unknown | SP-01 | CAL, licencia, edición y fin de soporte |

## 5. Rendimiento y capacidad observado

| Métrica | Observación disponible | Periodo | Clasificación | Confianza | Fuente | Gap de medición |
| --- | --- | --- | --- | --- | --- | --- |
| CPU | Alta durante la ventana nocturna | 21 días | Reported | Medium-Low | SP-02 | Series, percentiles, pico y duración |
| Memoria | Una alerta de presión | 21 días | Reported | Low | SP-02 | Umbral, duración, RAM, swap y recurrencia |
| I/O | FileShare01 no está correlacionado | 21 días | Unknown | Unknown | SP-02 | IOPS, throughput, latencia y volumen |
| Red | No hay flow data | 21 días | Unknown | Unknown | SP-02 | Mbps, sesiones, paquetes, errores y latencia |
| Duración batch | No aportada | 21 días | Unknown | Unknown | SP-02 | Inicio, fin, fases y camino crítico |
| Estacionalidad | No cubierta | 21 días | Unknown | High | SP-02 | Campaña o periodo comercial representativo |
| Crecimiento | Sin forecast aprobado | Sin periodo | Unknown | High | SP-02 | Volumen, usuarios y tasa anual |

No existe una base de sizing suficiente. Los valores generales del estate no se asignarán a
PromoBatch.

## 6. Criticidad, lifecycle y tratamiento provisional

| Dimensión | Resultado | Estado de validación |
| --- | --- | --- |
| Criticidad | Medium, reportada | Requiere BIA y Service Owner |
| Dependencias | Conflicting / Unknown | Requiere inventario y prueba de flujo |
| Capacidad | Medium-Low confidence | Requiere 30–90 días y campaña |
| Recuperación | Blocked | Restore y RPO/RTO pendientes |
| Seguridad | Blocked | Identidad, acceso, red y EDR pendientes |
| Lifecycle | Unknown | Host, versiones, soporte y licencias pendientes |
| Readiness | Conditional for lab / Blocked for production | BF-01 permite planificación con supuestos sintéticos |
| Tratamiento actual | Investigar y retener en origen | No se autoriza retirar ni migrar |

## 7. Recolección mínima para completar el inventario

1. Export de CMDB con host, owner nominal, lifecycle, relaciones y última fecha de validación.
2. Inventario del host: OS, Java, CPU, RAM, discos, datastores, NIC, IP, patching y agentes.
3. Crontab, scripts, paths, variables, usuario de servicio y runbook operativo.
4. Evidencia de FileShare01: share, ACL, dirección, protocolo, volumen, latencia y propietario.
5. Métricas de 30–90 días con una ventana promocional representativa.
6. Backup, última restauración y timing medido; RPO/RTO/RCO aprobados.
7. Inventario de certificados, licencias, identidades, secretos y controles EDR/monitorización.
8. Matriz de red, DNS, AD DS, proxy y firewall aprobada.
9. BIA, calendario comercial, contactos, autoridad de cambio y aceptación funcional.
