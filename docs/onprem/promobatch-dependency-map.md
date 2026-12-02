# Mapa de dependencias AS-IS — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Estado:** discovery incompleto
**Clasificación global:** simulated / incomplete

## 1. Criterio

El mapa registra dependencias y sus grietas sin asumir conectividad no documentada. El destino
o el protocolo quedan como `Unknown` cuando no existe evidencia directa. Ninguna dependencia
se considera validada porque el paquete simulado no contiene confirmación independiente.

Estados:

- **Evidenced:** aparece en evidencia técnica o en más de una fuente; sigue pendiente de validar
  en ejecución.
- **Reported:** afirmación de registro o stakeholder sin validación independiente.
- **Conflicting:** existe evidencia incompatible.
- **Gap:** dependencia posible o necesaria cuyo detalle técnico no está documentado.

La confianza es `High`, `Medium`, `Low` o `Unknown`.

## 2. Mapa lógico

```mermaid
flowchart LR
    PB["PromoBatch<br/>Java · Linux · cron<br/>APP-04"]
    FS["FileShare01<br/>SMB<br/>Owner: Unknown"]
    AD["AD DS / Identity<br/>uso no confirmado"]
    DNS["DNS<br/>resolución no inventariada"]
    DB["Databases<br/>dependencia no demostrada"]
    EXT["External providers<br/>no identificados"]
    MON["Monitoring platform<br/>cobertura parcial"]
    BAK["Backup / recovery<br/>restore no probado"]
    OPS["Jump server / ITSM / Operations<br/>runbook incompleto"]

    PB -->|"SMB · direction/port Unknown<br/>Reported · Medium"| FS
    PB -.->|"identity · Gap"| AD
    PB -.->|"DNS · Gap"| DNS
    PB -.->|"database · Gap"| DB
    PB -.->|"egress · Gap"| EXT
    MON -->|"telemetry/alerts · Gap"| PB
    BAK -->|"backup/restore · Reported · Low"| PB
    OPS -->|"administration · Reported · Medium"| PB

    classDef core fill:#fff3e0,stroke:#e65100,stroke-width:3px
    classDef gap fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef auth fill:#fce4ec,stroke:#b71c1c,stroke-width:2px
    classDef provider fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    class PB core
    class FS,DB,EXT,MON,BAK,OPS gap
    class AD auth
    class DNS provider
```

Los trazos discontinuos representan gaps; no deben interpretarse como conectividad existente.

## 3. Matriz de dependencias

### 3.1 Dependencias de aplicación y ficheros

| ID | Source | Destination | Protocolo / port | Dirección | Evidencia | Clasificación | Impacto de negocio | Confianza | Validation owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-01 | PromoBatch | FileShare01 | SMB; port Unknown | Unknown (read/write/bidirectional) | SP-03: script reference and partial log; SP-05: administrator report; SP-07: topology | Conflicting | El batch nocturno podría fallar, quedar incompleto o duplicar resultados | Medium | Application Owner + File Service Owner |
| D-02 | PromoBatch | Local filesystem | Local I/O; port N/A | Bidirectional, expected but not evidenced | Sin datos específicos en SP-01–07 | Gap | No se conocen rutas de trabajo, temporales, logs ni espacio requerido | Unknown | Application Owner |
| D-03 | `cron` | PromoBatch process | Scheduler; port N/A | `cron` → process | SP-01: Java, Linux, cron | Reported | El proceso no se inicia o se ejecuta en una ventana incorrecta | Medium | Application Owner + Linux Operations |
| D-04 | PromoBatch process | Marketing/Promotional input | Unknown; possible SMB/local path | Unknown | SP-01: nightly promotional processing; sin origen detallado | Gap | La carga podría procesar datos incompletos o fuera de fecha | Unknown | Marketing Technology |
| D-05 | PromoBatch process | Marketing/Promotional output | Unknown | Unknown | Sin consumidor o destino documentado | Gap | No se puede verificar resultado ni impacto de ausencia/duplicidad | Unknown | Marketing Technology |

### 3.2 Identidad, DNS y acceso

| ID | Source | Destination | Protocolo / port | Dirección | Evidencia | Clasificación | Impacto de negocio | Confianza | Validation owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-06 | PromoBatch host | AD DS | Kerberos/LDAP assumed, port Unknown | Bidirectional if confirmed | SP-07 lists AD DS as shared service; no workload link | Gap | La identidad, autenticación o acceso a recursos podría fallar | Low | Identity Lead + Application Owner |
| D-07 | PromoBatch host | DNS | DNS 53 UDP/TCP, not validated | Outbound; response inbound | SP-07 lists DNS as shared service | Reported | No resuelve FileShare01 u otros endpoints; el job puede no iniciar | Low | Network/DNS Owner |
| D-08 | PromoBatch service account | FileShare01 ACL | SMB authentication; mechanism Unknown | Bidirectional | SP-03: service accounts referenced, inventory incomplete | Gap | Acceso denegado, privilegio excesivo o cuenta huérfana | Low | Security Lead + File Service Owner |
| D-09 | Administrator | Jump server | Administrative protocol Unknown | Administrator → jump → workload | SP-01, SP-03, SP-05: shared access through jump server | Reported | Falta de trazabilidad y riesgo de operación privilegiada | Medium | PAM Owner + Operations Owner |
| D-10 | Operations tooling | PromoBatch host | SSH/management, port Unknown | Bidirectional if configured | SP-01 identifies shared jump-server access; no protocol detail | Gap | No se puede operar, parchear o responder con acceso aprobado | Low | Operations + Security Leads |

### 3.3 Base de datos y servicios externos

| ID | Source | Destination | Protocolo / port | Dirección | Evidencia | Clasificación | Impacto de negocio | Confianza | Validation owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-11 | PromoBatch | SQL Server estate | TCP 1433 if used, not evidenced | Unknown | SP-01: SQL Server VMs exist; no PromoBatch relation | Gap | Una base indirecta no detectada podría impedir o corromper la ejecución | Unknown | Application Owner + DBA |
| D-12 | PromoBatch | Embedded/local database | Local port/file Unknown | Unknown | No database dependency declared in SP-01–07 | Gap | Estado, reglas o colas locales podrían perderse | Unknown | Application Owner |
| D-13 | PromoBatch | External provider | Unknown | Unknown | SP-07 documents external SFTP only for SupplierFiles, not PromoBatch | Gap | Un endpoint externo no inventariado podría fallar tras el cambio | Unknown | Application Owner + Network Lead |
| D-14 | PromoBatch | SMTP relay | SMTP 25/587, if used, not evidenced | Unknown | SP-07: shared SMTP; no PromoBatch relation | Gap | Notificaciones o alertas de job podrían no enviarse | Low | Messaging Owner + Application Owner |

### 3.4 Monitorización, backup y operación

| ID | Source | Destination | Protocolo / port | Dirección | Evidencia | Clasificación | Impacto de negocio | Confianza | Validation owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D-15 | Monitoring platform | PromoBatch host/job | Agent/pull/port Unknown | Bidirectional or outbound to monitoring | SP-01, SP-05, SP-07: monitoring coverage partial | Reported | Fallos y presión de recursos pueden pasar desapercibidos | Medium | Observability Lead |
| D-16 | PromoBatch host | Log collection | Syslog/agent/port Unknown | Outbound, expected | SP-07 lists monitoring tooling; SP-03 notes operational gaps | Gap | Sin evidencia para diagnosticar o auditar incidencias | Unknown | Observability + Security Leads |
| D-17 | EDR/security platform | PromoBatch host | Agent/API/port Unknown | Bidirectional if installed | SP-03, SP-06, SP-07: agent coverage incomplete | Reported | Riesgo de endpoint sin política o sin actualización | Low | Security Lead |
| D-18 | Backup infrastructure | PromoBatch host/configuration | Agent/transport/port Unknown | Source → backup target, with control plane return | SP-04: OS-level protection reported; SP-07: backup infrastructure | Reported | Pérdida de servicio, configuración o cron ante fallo | Low | Recovery Owner |
| D-19 | Backup infrastructure | FileShare01 data | File backup protocol Unknown | FileShare01 → backup | SP-04: file-service job reported successful | Reported | Pérdida parcial de datos y resultados promocionales | Low | Recovery + File Service Owners |
| D-20 | Operations | PromoBatch | Runbook/ITSM | Human/process dependency | SP-03, SP-05: procedures rely on experienced individuals | Reported | Recuperación lenta, inconsistente o dependiente de una persona | Medium | Operations Owner |
| D-21 | ITSM/CMDB | PromoBatch / FileShare01 | API/manual process Unknown | Bidirectional for records and changes | SP-00, SP-01: CMDB incomplete/stale | Reported | Decisiones pueden usar inventario o ownership obsoleto | High | Service Management Owner |

## 4. Dependencias de red a validar

No se debe crear una regla permanente desde esta matriz hasta disponer de una captura o
export aprobado. La siguiente tabla es un plan de descubrimiento, no una allowlist final.

| Source | Destination candidato | Port/protocolo | Dirección esperada | Evidencia necesaria | Owner |
| --- | --- | --- | --- | --- | --- |
| PromoBatch host | FileShare01 | SMB version and TCP/UDP ports | Host → share; respuestas incluidas | Flow log, packet capture, mount config | Network Lead |
| PromoBatch host | DNS | 53 UDP/TCP | Bidirectional | Resolver config and query log | DNS Owner |
| PromoBatch host | AD DS | Kerberos 88, LDAP(S) 389/636 if used | Bidirectional | Auth trace and client config | Identity Lead |
| PromoBatch host | Monitoring | Agent-specific | Outbound or bidirectional | Agent config and firewall log | Observability Lead |
| PromoBatch host | Backup | Agent-specific | Outbound/control bidirectional | Policy and traffic capture | Recovery Owner |
| Jump/admin host | PromoBatch host | Admin protocol | Jump → host | PAM record and approved rule | Operations + Security |
| PromoBatch host | Database | 1433 or configured port if used | Unknown | Connection config or flow evidence | DBA + Application Owner |
| PromoBatch host | External endpoint | Unknown | Unknown | Proxy, DNS and flow logs | Network + Application Owners |

## 5. Impacto y bloqueadores

| Nivel | Dependencias | Implicación |
| --- | --- | --- |
| Critical blocker | D-01, D-02, D-08, D-18, D-19 | No se conoce el flujo de datos, la identidad ni la recuperabilidad |
| High | D-03, D-06, D-07, D-15, D-20 | Puede impedir la ejecución o la operación fiable |
| Medium | D-04, D-05, D-09, D-10, D-16, D-17, D-21 | Afecta aceptación, seguridad o soporte |
| Gap to disprove | D-11, D-12, D-13, D-14 | Deben demostrarse ausentes o documentarse |

La existencia potencial de una dependencia no se tratará como evidencia de necesidad. Cada gap
debe cerrarse como **presente** o **ausente** con evidencia del método indicado.

## 6. Contradicciones

| Contradicción | Estado | Tratamiento |
| --- | --- | --- |
| SP-01 indica que PromoBatch no tiene dependencias; SP-03, SP-05 y SP-07 muestran relación con FileShare01 | Conflicting | Aportar script, mount, flow y prueba funcional; no modificar CMDB sin validación |
| Backups reportados correctos, pero sin restore aceptado | Reported vs. Unknown | Ejecutar restore cronometrado; un job verde no cierra el gap |
| Marketing Technology es owner de la carga, pero FileShare01 no tiene owner confirmado | Unknown | Nombrar owner y RACI antes de Gate B1 |
| Topología ubica FileShare01, pero no el host ni el camino de PromoBatch | Unknown | Correlacionar CMDB, IPAM, DNS, hypervisor y flow |

## 7. Evidencia mínima de validación

| Método | Cubre |
| --- | --- |
| `ss -ntup` o equivalente durante una ejecución | Conexiones reales, puertos, destinos |
| NetFlow/firewall log durante varias ejecuciones | Caminos, direcciones, bytes y latencia |
| Montaje y configuración SMB | Share, versión, path, opciones y cuenta |
| Crontab, unit/service definition y scripts | Inicio, fases, paths y dependencias |
| DNS/AD DS/Kerberos logs | Resolución, autenticación, cuenta y dominio |
| Captura del flujo controlado | Protocolo, retransmisiones y latencia |
| Job de monitorización y alerta de prueba | Coverage, destinatarios y escalado |
| Backup y restore cronometrados | Cobertura, RPO/RTO y secuencia |
| CMDB y entrevista conjunta de owners | Contradicciones, propiedad e impacto |

## 8. Criterio de cierre

Una dependencia queda cerrada cuando:

1. El source y el destination están identificados por hostname/IP aprobados.
2. El protocolo, puerto y dirección se validan con configuración y tráfico.
3. El Service Owner confirma el impacto.
4. Se registra evidencia, fecha, método y aprobador.
5. El gap opuesto queda registrado: dependencia presente, ausente o no aplicable.
6. Las reglas necesarias de red, identidad y operación se trazan a esa decisión.

**Estado productivo de Gate B1:** bloqueado por D-01, D-08, D-18, D-19 y las dependencias no
identificadas de D-11 a D-14. BF-01 autoriza que el laboratorio asuma FileShare01 presente y use
identidades sintéticas, sin cerrar esos gaps de producción.
