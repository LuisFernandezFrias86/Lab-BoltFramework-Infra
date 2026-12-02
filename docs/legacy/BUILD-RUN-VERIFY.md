# Build, Run and Verify — PromoBatch

**Proyecto:** bolt-brown-infra
**Carga:** PromoBatch (APP-04)
**Tipo de trabajo:** migración Brownfield simulada de infraestructura
**Fecha del análisis:** 2026-12-01
**Clasificación:** simulada; no contiene datos ni decisiones aptos para producción

## 1. Objetivo y alcance

Este assessment analiza el Project Initiation Document (PID) y los documentos 00–07 para la carga
PromoBatch. El objetivo es establecer qué se conoce del AS-IS, qué requiere validación y qué
evidencia falta antes de construir o migrar la carga.

Quedan dentro del análisis:

- Propiedad, criticidad y contexto operativo de PromoBatch.
- Host, sistema operativo, capacidad, almacenamiento, red y dependencias conocidas.
- Seguridad, backup, recuperación, monitorización, rendimiento y ciclo de vida.
- FileShare01 cuando sea necesario como dependencia de PromoBatch.
- Servicios compartidos cuya ausencia pueda impedir el piloto.

Quedan fuera:

- Código Java y cambios funcionales de la aplicación.
- PaaS, contenedores, refactorización o nueva funcionalidad.
- Diseño detallado del Landing Zone.
- Un inventario completo de las demás cargas.
- Una migración real a producción.

## 2. Fuentes y criterio de clasificación

| ID | Fuente | Función en el análisis |
| --- | --- | --- |
| PID | Project Initiation Document, v1.1 | Alcance, objetivos, principios y responsables |
| SP-00 | Brownfield Source Package Guide | Criterios de evidencia y estado del paquete |
| SP-01 | CMDB and Infrastructure Extract | Inventario, propietario, tecnología y estate |
| SP-02 | Performance and Capacity Evidence | Observaciones parciales de capacidad |
| SP-03 | Dependency and Configuration Evidence | Dependencias, configuración y preguntas |
| SP-04 | Backup and Recovery Evidence | Backup, restore y objetivos de recuperación |
| SP-05 | Stakeholder Interview Notes | Declaraciones de negocio e infraestructura |
| SP-06 | Constraints, Security and Change Windows | Controles, restricciones y prerrequisitos |
| SP-07 | AS-IS Topology and Interface Notes | Topología y servicios compartidos |
| CON | Constitution, Artículos VIII-B, XIV-D, XVI, XVII y XIX | Reglas obligatorias del TO-BE |

Clasificación aplicada según SP-00 y la Sección 17.4 de CON:

- **Confirmed:** registro aprobado más una validación independiente.
- **Reported:** aparece en una fuente, entrevista o registro, sin validación independiente.
- **Conflicting:** existen fuentes plausibles que no coinciden.
- **Unknown:** la información necesaria no está disponible.
- **Simulated:** dato o decisión exclusivo del laboratorio, no reutilizable como dato real.

No se considera `Confirmed` ninguna característica técnica de PromoBatch: el paquete carece de la
validación independiente exigida por SP-00.

## 3. Resumen ejecutivo

PromoBatch es una carga Java sobre Linux ejecutada mediante `cron` durante la noche. Marketing
Technology figura como propietario y la criticidad se declara Medium. La evidencia útil para un
primer assessment es insuficiente para declararla lista para migración.

La principal contradicción es que SP-01 afirma que la carga no tiene dependencias, mientras SP-03,
SP-05 y SP-07 indican que los scripts leen de FileShare01 por SMB. El propietario y la dirección
del flujo siguen desconocidos. Tampoco constan el host exacto, la versión del sistema operativo,
la asignación de CPU y memoria, el tamaño de los datos, las métricas numéricas de rendimiento,
la cuenta de servicio, las reglas de red, las ventanas de cambio, el RTO, el RPO aprobado, ni una
restauración probada.

**Readiness preliminar: BLOCKED.** La carga no debe pasar a diseño final ni a una ola hasta cerrar
los bloqueadores de dependencia, propiedad, recuperación y acceso.

## 4. Inventario de evidencias

### 4.1 Alcance y contexto

| Hallazgo | Clasificación | Confianza | Fuente | Observación |
| --- | --- | --- | --- | --- |
| El ejercicio selecciona una carga representativa; PromoBatch es una opción admitida. | Simulated | High | PID, §Training use and scope | La selección de PromoBatch fue aprobada en el laboratorio. |
| La migración es infraestructura-only y lift-and-shift. | Simulated | High | PID, §Training use and scope; SP-06 | Coincide con CON Art. VIII-B y XVII. |
| No habrá refactorización, PaaS, contenedores ni migración real de producción. | Simulated | High | PID; SP-06; CON | Regla de alcance, no característica del AS-IS. |
| El Landing Zone es propiedad del equipo de plataforma. | Simulated | High | CON Art. VIII-B | La configuración concreta no está incluida. |

### 4.2 Identidad, propiedad y criticidad

| Hallazgo | Clasificación | Confianza | Fuente | Gap o acción |
| --- | --- | --- | --- | --- |
| PromoBatch corresponde a APP-04. | Reported | Medium | SP-01 | Validar identidad en CMDB vigente. |
| Marketing Technology figura como propietario. | Reported | Medium | SP-01 | El registro contiene un equipo, no una persona responsable. |
| La criticidad declarada es Medium. | Reported | Medium | SP-01, SP-05 | Falta un impacto aprobado por negocio. |
| La ejecución es nocturna y promocional. | Reported | Medium | SP-01, SP-05 | Medir hora, duración, concurrencia y ventana de negocio. |
| No existe aceptación UAT programada. | Reported | Low | SP-05 | Confirmar si Marketing Technology debe validar el resultado. |

### 4.3 Infraestructura y tecnología

| Área | Hallazgo | Clasificación | Confianza | Fuente | Estado |
| --- | --- | --- | --- | --- | --- |
| Runtime | Java | Reported | Medium | SP-01 | Versión, distribución y modo de empaquetado desconocidos. |
| Sistema operativo | Linux | Reported | Medium | SP-01 | Distribución, versión, arquitectura y soporte desconocidos. |
| Planificador | `cron` | Reported | Medium | SP-01 | Propietario, usuario y definición del job desconocidos. |
| Host exacto | No identificado | Unknown | Unknown | SP-01, SP-07 | Bloquea sizing, backup y secuencia de cutover. |
| CPU / memoria | No cuantificadas para la carga | Unknown | Unknown | SP-01, SP-02 | Solo existe una observación cualitativa y una alerta. |
| Disco / I/O | No cuantificados; solo se indica un problema de correlación con FileShare01 | Unknown | Unknown | SP-02 | Bloquea sizing de VM y almacenamiento. |
| Red | No hay flujos aportados | Unknown | Unknown | SP-02 | Faltan IP, puertos, rutas, DNS y estado de firewall. |
| Ciclo de vida | La flota Linux tiene versiones mixtas y parcheado pendiente de validar | Reported | Low | SP-01 | No permite inferir el estado de PromoBatch. |
| Licencias | Inventario incompleto | Reported | Medium | SP-01 | Confirmar si Java y el SO requieren derechos o suscripciones. |
| EDR / agentes | Cobertura parcial o desconocida | Reported | Low | SP-03, SP-06, SP-07 | Inventariar agentes de EDR, gestión y monitorización. |
| Certificados | No se han validado expiración ni propietario | Unknown | Unknown | SP-03, SP-06 | Confirmar si PromoBatch o sus rutas SMB usan certificados. |

### 4.4 Dependencias y configuración

| Dependencia o aspecto | Hallazgo | Clasificación | Confianza | Fuente | Acción |
| --- | --- | --- | --- | --- | --- |
| FileShare01 | Script y log parcial relacionan PromoBatch con una ruta SMB. | Reported | Medium | SP-03 | Capturar el script, el montaje, la ruta y el flujo. |
| Existencia de dependencias | CMDB dice que no hay dependencias. | Conflicting | Medium-Low | SP-01, SP-03, SP-05, SP-07 | No aceptar CMDB como única fuente. |
| Dirección del flujo | No confirmada. | Unknown | Unknown | SP-03 | Determinar lectura, escritura o ambas, y si la caída bloquea el job. |
| Propietario de FileShare01 | No confirmado. | Unknown | Unknown | SP-03, SP-05 | Bloqueador de migración y seguridad. |
| Ruta o volumen compartido | No especificados. | Unknown | Unknown | SP-03 | Inventariar `host/share`, tamaño, permisos, ACL, cuota y crecimiento. |
| Cuenta de servicio | Inventario incompleto; no se identifica la cuenta de PromoBatch. | Unknown | Unknown | SP-03, SP-06 | Identificar identidad, secretos, privilegios y rotación. |
| Firewall / puertos SMB | No hay export completo. | Unknown | Unknown | SP-03, SP-06 | Validar origen/destino, TCP/445 u otro puerto y segmentación. |
| DNS | Dependencias exactas no documentadas. | Unknown | Unknown | SP-07 | Capturar nombres, sufijos, resolutores y DNS externos. |
| AD DS | Servicio compartido del estate; relación con PromoBatch no probada. | Unknown | Low | SP-07 | Confirmar autenticación Kerberos, cuentas de equipo y grupos. |
| Monitorización | El estate solo tiene cobertura parcial. | Reported | Medium | SP-01, SP-05, SP-07 | Confirmar agente, métricas, alertas y destinatarios. |
| Backup | La política OS y backup están reportadas, sin secuencia concreta. | Reported | Low | SP-04, SP-05 | Determinar cobertura de host, configuración, scripts y share. |
| Acceso administrativo | Se reporta acceso compartido mediante jump server. | Reported | Medium | SP-01, SP-03, SP-05, SP-06 | Reemplazar por acceso individual y auditable para el piloto. |

### 4.5 Rendimiento y capacidad

Periodo observado: **21 días** (SP-02), con confianza **Medium-Low**.

| Métrica | Evidencia | Clasificación | Limitación |
| --- | --- | --- | --- |
| CPU | Alta durante la ventana nocturna. | Reported | Sin percentil, valor, duración ni host verificable. |
| Memoria | Una alerta de presión. | Reported | Sin valor pico, duración, umbral ni impacto. |
| Almacenamiento / I/O | No correlacionado con FileShare01. | Unknown | Sin IOPS, latencia, volumen ni tasa de archivos. |
| Red | Sin datos de flujo. | Unknown | Sin throughput, paquetes, sesiones ni latencia. |
| Duración del batch | No suministrada. | Unknown | No se puede definir ventana ni camino crítico. |
| Pico comercial o estacional | No representado. | Unknown | Los 21 días no cubren campañas ni periodos pico. |
| Crecimiento | Sin previsión aprobada. | Unknown | No se puede justificar capacidad futura. |

La capacidad asignada al host no está disponible para PromoBatch. No se utilizará como sustituto de
la demanda medida. Antes del sizing final son necesarias 30–90 días de datos que incluyan, si es
posible, una campaña representativa.

### 4.6 Backup, continuidad y recuperación

| Hallazgo | Clasificación | Confianza | Fuente | Consecuencia |
| --- | --- | --- | --- | --- |
| La infraestructura de backup y replicación se describe como presente. | Reported | Low | SP-04, SP-05, SP-07 | No prueba cobertura de PromoBatch. |
| Los backups del nivel OS están reportados mediante nombre de política. | Reported | Low | SP-04 | No hay inventario ni configuración exportada. |
| No existe evidencia reciente de una restauración aceptada. | Unknown | High | SP-04, SP-05 | Bloqueador conforme a CON Art. XVII. |
| Un documento propone RPO de 24 h. | Reported | Low | SP-04, SP-05 | Documento y servicio no identificados. |
| Un Product Owner espera RPO de 1 h. | Reported | Medium | SP-04, SP-05 | No es una decisión aprobada. |
| El RTO por workload no está aprobado. | Unknown | High | SP-04, SP-05, SP-06 | No permite seleccionar estrategia DR ni ventana. |
| La secuencia de recuperación entre aplicación, scripts, share y dependencias no existe. | Unknown | High | SP-04 | Debe validarse mediante restore o rehearsal. |
| La política de retención y cifrado de backup no se ha aportado. | Unknown | Unknown | SP-04 | Requiere validación legal, operativa y de seguridad. |

### 4.7 Seguridad y operación

| Dominio | Estado | Confianza | Fuente |
| --- | --- | --- | --- |
| Acceso privilegiado | Compartido en el jump server; no aceptable como evidencia de mínimo privilegio. | Medium | SP-05, SP-06 |
| Service accounts | Inventario, propietario y privilegios incompletos. | High | SP-03, SP-06 |
| Monitorización / EDR | Cobertura parcial. | Medium | SP-01, SP-03, SP-05, SP-07 |
| Cifrado / TLS | No se han identificado controles específicos de PromoBatch; SMB, reposo y transporte requieren validación. | Unknown | SP-03, SP-04, SP-06 |
| Parches | Estado de soporte Linux y parcheo de PromoBatch desconocido. | Unknown | SP-01 |
| Cambios | Autoridad y ventana específicas no aprobadas. | High | SP-06 |
| Runbooks | Varias tareas dependen de conocimiento no documentado. | Medium | SP-03, SP-05 |
| Incidentes y escalado | No hay contactos ni RACI operativa de PromoBatch. | Unknown | PID, SP-05 |

## 5. Contradicciones que no deben resolverse por inferencia

| ID | Contradicción | Fuentes | Decisión requerida |
| --- | --- | --- | --- |
| C-01 | CMDB: PromoBatch no tiene dependencias. Evidencia técnica: existe una referencia SMB a FileShare01. | SP-01 vs. SP-03, SP-05, SP-07 | Propietario técnico debe aportar ruta, captura, script y validar dirección. |
| C-02 | Un documento indica RPO 24 h; Product Owner espera 1 h. | SP-04, SP-05 | Business Owner debe aprobar RPO, RTO y servicio afectado. |
| C-03 | Marketing Technology figura como owner, pero FileShare01 carece de propietario confirmado. | SP-01 vs. SP-03, SP-05 | RACI nominativo para aplicación y servicio compartido. |
| C-04 | Los backups se reportan correctos, pero no hay restore aceptado. | SP-04, SP-05 | Resultado de restore no se deduce de un job verde. |
| C-05 | La topología muestra FileShare01 en DC A, pero no identifica el host de PromoBatch. | SP-07 vs. SP-01 | Inventario de host, datastore, IP y camino físico/lógico. |

## 6. Registro de supuestos

Los siguientes supuestos permiten planificar el discovery, pero no autorizan una migración:

| ID | Supuesto | Confianza | Validación / propietario |
| --- | --- | --- | --- |
| A-01 | PromoBatch continuará ejecutándose como VM Linux con su scheduler actual. | Medium | Application Owner y Technical Architect. |
| A-02 | FileShare01 puede requerir Azure Files si se confirma como dependencia en producción. | Low | Infrastructure Lead y Security Lead. |
| A-03 | La identidad de la carga puede integrarse con AD DS mediante los mecanismos actuales. | Low | Identity / Platform Lead. |
| A-04 | Una ventana nocturna reduce impacto, pero no se conoce si coincide con campañas críticas. | Low | Marketing Technology y Change Manager. |
| A-05 | El laboratorio puede usar valores simulados para ejemplos, no para sizing o aprobación real. | High | Project Manager. |

## 7. Evidencia faltante priorizada

| ID | Evidencia requerida | Prioridad | Validación responsable | Bloquea |
| --- | --- | --- | --- | --- |
| E-01 | Host, IP, FQDN, vCPU, RAM, discos, datastore y versión Linux/Java | B1 | Infrastructure Lead | Inventario y sizing |
| E-02 | Propietario nominal de PromoBatch y FileShare01 | B1 | Marketing Technology / Service Owner | Elegibilidad |
| E-03 | Script, cron, usuario de ejecución, paths y cadena de configuración | B1 | Application Owner | Dependencias y cutover |
| E-04 | Captura o log de flujo a FileShare01; dirección, puerto, SMB version y volumen | B1 | Network / Infrastructure Lead | Arquitectura y firewall |
| E-05 | Camino, ACL, identidad, claves/secretos y rotación para FileShare01 | B1 | Security Lead / Service Owner | Seguridad |
| E-06 | Serie temporal de 30–90 días: CPU, memoria, I/O, red, duración y errores | B2 | Observability Lead | Sizing |
| E-07 | Cobertura de backup, retención, cifrado, última restauración y tiempo medido | B1 | Backup / Recovery Owner | Gate B3 |
| E-08 | RPO, RTO y RCO aprobados; impacto de pérdida y ventana máxima de indisponibilidad | B1 | Business Owner / Tech Lead | DR y Go/No-Go |
| E-09 | Runbook actual, soporte, escalado y aceptación funcional | B2 | Operations Owner / Application Owner | Rehearsal y handover |
| E-10 | Estado de parches, soporte, EDR, logging y monitorización | B1 | Security / Operations Leads | Readiness de plataforma |
| E-11 | Reglas de cambio, calendario comercial y autoridad Go/No-Go | B2 | Change Manager / Sponsor | Ola y cutover |
| E-12 | Evidencia de permisos, licencias y dependencias DNS/AD DS | B1 | Identity / Platform Lead | Build y acceso |

## 8. Build / Run / Verify

### Build

No debe construirse todavía una topología definitiva. Se puede preparar únicamente un esqueleto
Terraform no vinculado a valores ficticios hasta que E-01, E-03, E-04, E-08 y E-10 estén cerrados.

Requisitos mínimos del build posterior:

- VM Linux del tamaño justificado por telemetría.
- Integración con la VNet, DNS, rutas y seguridad aportados por el Landing Zone.
- Managed Identity o, si es técnicamente imprescindible, una identidad de servicio con propietario
  documentado; el secreto en Key Vault.
- Azure Monitor, Log Analytics y alertas de CPU, memoria, disco, job y conectividad.
- Backup y restauración configurados con la política aprobada.
- Etiquetas `Environment`, `CostCenter`, `Owner`, `Application` y `Project`.
- Sin valores, credenciales, IP o nombres reales dentro de ejemplos del repositorio.

### Run

Ejecución que deberá demostrarse en el rehearsal:

1. La VM obtiene configuración, identidad, DNS y conectividad permitida.
2. El scheduler inicia el proceso con la misma secuencia y cuenta que el AS-IS.
3. El batch accede a FileShare01 o Azure Files sin ampliar privilegios.
4. Se registra duración, archivos procesados, errores y consumo.
5. Los fallos activan alertas y el runbook de respuesta.
6. El destino puede operar durante una coexistencia controlada sin duplicar el procesamiento.

### Verify

| Verificación | Evidencia esperada | Aprobación |
| --- | --- | --- |
| Identidad de carga y host | CMDB y extracción independiente | Infrastructure Lead |
| Dependencia SMB | Captura, log y test funcional | Application + Network Owners |
| Capacidad | Serie temporal, percentiles y sizing | Technical Architect |
| Seguridad | ACL, identidad, puertos, EDR y hardening | Security Lead |
| Backup / restore | Restauración completa y cronometraje | Recovery + Application Owners |
| Integridad | Comparación de resultados, conteos y checksums | Application Owner |
| Rendimiento | Duración y uso dentro de umbrales aprobados | Business + Operations Owners |
| Operabilidad | Alertas, runbook, ticket y escalado probados | Operations Owner |
| Rollback | Reversión probada y reconciliación sin duplicados | Change Authority |

## 9. Conclusión y Gate B1

**Estado productivo preliminar: BLOCKED.**

Existen tres clases de bloqueadores:

1. **Dependencia y propiedad:** contradicción CMDB/SMB y propietario de FileShare01 desconocido.
2. **Recuperación:** no hay restore probado ni RPO/RTO aprobados.
3. **Técnico-operativo:** host, capacidad, cuentas, red, monitorización y aceptación no identificados.

Gate B1 productivo no puede aprobarse todavía. BF-01 aprueba únicamente el paso al ensayo de
laboratorio con supuestos y datos sintéticos; no resuelve las contradicciones del AS-IS. Para
producción, la reevaluación requiere evidencia aceptada de E-01 a E-05, E-07, E-08, E-10 y E-12.
