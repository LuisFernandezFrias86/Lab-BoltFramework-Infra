# Requisitos de infraestructura objetivo — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha:** 2026-12-01
**Estado:** propuesta autorizada para laboratorio por BF-01; Gate B1 productivo bloqueado
**Decisor final:** Architect + Tech Lead + roles propietarios indicados

## 1. Objetivo y límites

Definir los requisitos del destino Azure de PromoBatch a partir de la evidencia disponible sin
convertir propuestas o servicios del Landing Zone en decisiones aprobadas.

La revisión de discovery mantiene PromoBatch en **Blocked para producción**. BF-01 autoriza
continuar con valores simulados. En consecuencia:

- La selección de región, suscripción, SKU, red, método SMB, RPO/RTO y estrategia DR sigue abierta.
- Este documento no autoriza build, despliegue, asociación a una ola ni cutover.
- Las decisiones de Constitución son obligatorias, pero los requisitos dependientes del Landing
  Zone necesitan confirmación del equipo de plataforma.
- No se autoriza PaaS, contenedores, refactorización ni cambio funcional.
- La arquitectura final deberá revisar G1-01 a G1-10 del
  [informe de Gate B1](../../onprem/promobatch-discovery-review.md).

## 2. Registro de decisiones

| Estado | Significado |
| --- | --- |
| Approved | Aprobado en la Constitution o mediante decisión humana registrada |
| Proposed | Recomendación arquitectónica pendiente de aprobación |
| Alternative | Opción válida que requiere comparación y decisión |
| Open | Dato o decisión que bloquea el diseño final |
| Blocked | No puede decidirse hasta cerrar una evidencia o entrada externa |
| Rejected | Opción descartada por incumplimiento o riesgo no aceptable |
| Out of scope | No debe implementarse en este repositorio |

## 3. Requisitos objetivo por dominio

### 3.1 Alcance y patrón de migración

| ID | Requisito | Estado | Base / responsable |
| --- | --- | --- | --- |
| TGT-001 | Rehost de PromoBatch en VM de Azure; no App Service, Container Apps, AKS ni serverless. | Approved | Constitution Art. VIII-B; Architect |
| TGT-002 | Infraestructura de carga únicamente, sobre el Landing Zone existente. | Approved | Constitution Art. VIII-B; Platform Lead |
| TGT-003 | La versión de Linux y Java, scheduler, configuración y flujo funcional se preservarán salvo remediación mínima documentada. | Proposed | Discovery; Application Owner + Architect |
| TGT-004 | El origen se mantendrá durante el periodo de coexistencia y rollback que apruebe Change Authority. | Proposed | Constitution Art. XVII; Operations Owner |
| TGT-005 | Cualquier cambio de SMB, identidad o filesystem debe trazarse como remediación mínima, no modernización. | Proposed | PID y SP-06; Architect + Security Lead |

### 3.2 Suscripción, región y gobernanza

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-010 | PromoBatch se desplegará en una suscripción workload de la jerarquía Landing Zone aprobada. | Proposed | Confirmar management group y subscription ID con Platform Lead |
| TGT-011 | La región debe ser compatible con el Landing Zone, conectividad híbrida, capacidad, residencia GDPR y servicios de recuperación requeridos. | Proposed | Region no seleccionada; Platform + Security Leads |
| TGT-012 | Dev, pre y prod están habilitados mediante configuración diferenciada; no hay UAT dedicado. | Approved | Constitution Arts. IX y X |
| TGT-013 | Las asignaciones Azure Policy se heredan del Landing Zone; este repositorio solo gestiona excepciones autorizadas del workload. | Proposed | Landing Zone fuera de scope; coordinación con Platform; excepciones requieren expiración |
| TGT-014 | Deben exigirse tags `Environment`, `CostCenter`, `Owner`, `Application` y `Project`. | Approved | Constitution Art. XIV-B |
| TGT-015 | Nombrado, locking, proveedores de recursos, regiones permitidas y políticas de SKU se obtendrán del catálogo de plataforma. | Open | Platform Lead debe aportar estándares y valores |
| TGT-016 | Las reglas presupuestarias heredarán sus alertas al 50%, 80% y 100%. | Approved | Constitution Art. XIV-B; FinOps Lead |

### 3.3 Compute, storage y sizing

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-020 | Una VM Linux, o un conjunto mínimo estrictamente justificado, alojará el runtime y `cron` actuales. | Proposed | Host/count aún no validados; HA basada en RTO y comportamiento del job |
| TGT-021 | SKU, vCPU, memoria y número de VM se decidirán con p50/p95/p99 de 30–90 días y una campaña representativa. | Proposed | Baseline actual insuficiente; Infra + Observability + Service Owner |
| TGT-022 | Disponibilidad zonal o réplica solo se añadirá cuando el RTO, la estrategia DR y el coste lo justifiquen. | Open | RPO/RTO no aprobados; Business Owner |
| TGT-023 | Los managed disks usarán cifrado conforme a la política aprobada; tipo, tamaño y número se decidirán con el sizing. | Proposed | Cifrado at-rest aprobado; tipo y tamaño requieren sizing |
| TGT-024 | FileShare01 no se mapea automáticamente a Azure Files; la dependencia y el share deben validarse primero. | Approved | Constitution Art. XVII; Gate B1 |
| TGT-025 | Si se confirma FileShare01 y se acepta su migración, se evaluará Azure Files privado antes de mantener un file server en VM. | Proposed | Constitution permite Storage/Files; File Service Owner |
| TGT-026 | Azure Files, si se usa, tendrá tier, cuota, protocol y DR justificados por volumen, throughput, latencia y RPO. | Open | Faltan datos SP-02/SP-03 |
| TGT-027 | El sizing aplicará margen explícito y documentado; no reutilizará capacidad on-premises como demanda. | Proposed | SP-02 y baseline; margen pendiente de aprobación |

### 3.4 Red, conectividad y segmentación

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-030 | La VM y endpoints privados usarán una VNet/subnet del Landing Zone. | Approved | Constitution Art. XVI |
| TGT-031 | PromoBatch se ubicará en una subnet workload o equivalente, sin CIDR solapado y con UDR/NSG heredados. | Proposed | CIDR, subnet ID y routing son del Platform team |
| TGT-032 | Conectividad on-premises durante coexistencia usará el mecanismo híbrido ya autorizado por plataforma. | Alternative | ExpressRoute o VPN site-to-site según Landing Zone |
| TGT-033 | Las rutas se administrarán desde plataforma; el workload declarará solo dependencias validadas. | Proposed | Constitution + boundary de ownership pendiente de detalle |
| TGT-034 | NSG de workload adoptará deny-by-default y permitirá únicamente flujos aprobados con puerto, origen, destino y owner. | Proposed | Requiere flow inventory y Security approval |
| TGT-035 | Azure Firewall/NVA, inspection y egress central se heredarán del Landing Zone; no se replica un appliance. | Proposed | Estado de inspección no aportado; Platform/Security |
| TGT-036 | No se desplegará WAF. | Approved | Constitution Art. XVI |
| TGT-036A | El acceso público entrante estará deshabilitado. | Proposed | Modelo batch; pendiente de security/network approval |
| TGT-037 | Azure Files, Key Vault y otros servicios PaaS usados por la VM se consumirán mediante Private Endpoint cuando sea compatible. | Approved | Constitution Art. XVI |
| TGT-038 | La conectividad SMB, incluidos protocolo, puerto, versión y dirección, queda bloqueada hasta cerrar D-01. | Open | Dependency map; Application + File + Network Owners |

### 3.5 DNS, identidad y acceso

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-040 | La VM usará los DNS resolvers proporcionados por el Landing Zone y mantendrá resolución on-premises durante coexistencia. | Proposed | Confirmar DNS forwarding, dominio y TTL |
| TGT-041 | Los nombres DNS de origen/destino y los registros serán objeto de una decisión y rollback antes del cutover. | Proposed | SP-06; Change Authority + DNS Owner |
| TGT-042 | VM/servicio no usará cuentas humanas para ejecución. | Proposed | Security baseline; requiere identidad efectiva aprobada |
| TGT-043 | Managed Identity es alternativa preferida únicamente para recursos Azure soportados; no se presume compatible con SMB legado. | Alternative | M-03 de la revisión; Identity + Application Owners |
| TGT-044 | Si SMB requiere cuenta de servicio, deberá ser nominativa, no interactiva, con ACL mínima, secret owner y rotación. El secreto se guardará en Key Vault. | Proposed | SP-03/SP-06 y Constitution Art. X |
| TGT-045 | Entra ID para administración y/o AD DS para autenticación se decidirá a partir de la identidad real de AS-IS. | Open | Dominio, join y mecanismos no validados |
| TGT-046 | Acceso privilegiado será individual, auditable, just-in-time y sin credenciales compartidas; usará Bastion/PIM/PAM que ofrezca plataforma. | Proposed | SP-05/SP-06; PAM Owner |
| TGT-047 | SSH no se expondrá a Internet. Puerto, allowlist y autenticación administrativa quedan sujetos al estándar de plataforma. | Proposed | Security Lead + Platform Lead |

### 3.6 Seguridad y cumplimiento

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-050 | Cifrado en reposo con claves gestionadas por Azure y TLS 1.2+ donde aplique. | Approved | Constitution Art. XVI |
| TGT-051 | GDPR es requisito; HIPAA, SOC 2 y PCI-DSS no se aplican por defecto. | Approved | Constitution Art. XVI |
| TGT-052 | Clasificación de datos, retención y tratamiento de PII de FileShare01 deberán confirmarse antes de copiar datos. | Open | Data Owner + Legal/Privacy |
| TGT-053 | Hardening de Linux y Java seguirá la baseline aprobada, incluyendo parches, CIS si la política de plataforma lo exige y eliminación de paquetes innecesarios. | Proposed | Security/Operations; baseline no aportada |
| TGT-054 | EDR, posture management, vulnerability management y logging estarán activos y validados antes del rehearsal. | Proposed | Cobertura AS-IS parcial |
| TGT-055 | Defender for Cloud/Azure Policy u otra herramienta se hereda del Landing Zone; cualquier exclusión necesita owner y expiración. | Proposed | Platform + Security Leads |
| TGT-056 | Secretos y keys se almacenarán fuera del repositorio, preferentemente en Key Vault; su owner, rotación y expiración se registrarán. | Proposed | Constitution Art. X; cert inventory pendiente |

### 3.7 Backup y recuperación

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-060 | La estrategia de recuperación se seleccionará después de aprobar RPO, RTO y RCO. | Approved | Constitution Art. XIV-D |
| TGT-061 | Se admite Backup & Restore, Pilot Light, Warm Standby o Active-Active solo como alternativas; no se elige una sin BIA. | Alternative | Constitution Art. XIV-D |
| TGT-062 | Azure VM debe integrarse con Azure Backup y, si procede, Azure Site Recovery; backups y restores se validan por separado. | Proposed | RPO/RTO y compatibilidad de ASR por confirmar |
| TGT-063 | Se debe demostrar restore de VM, configuración, scripts, identidad, datos y orden de arranque. | Approved | Constitution Art. XVII y SP-04 |
| TGT-064 | Azure Files, si se usa, requerirá política, retención, soft delete, snapshots/recovery y posible GRS según RPO. | Proposed | Constitution Art. XIV-D permite GRS; RPO pendiente |
| TGT-065 | Retención y cifrado deberán estar aprobados; no se adoptan automáticamente 30/35 días del catálogo sin confirmar requisitos. | Open | Business, Legal y Recovery Owners |
| TGT-066 | El origen no se retirará hasta completar handover y la ventana de retención/rollback. | Proposed | PID; Change Authority |

### 3.8 Monitorización, logging y operación

| ID | Requisito | Estado | Base / decisión pendiente |
| --- | --- | --- | --- |
| TGT-070 | Azure Monitor, Resource Health, Activity Logs, Log Analytics y Azure Monitor Alerts serán la plataforma objetivo. | Approved | Constitution Art. XII |
| TGT-071 | Se monitorizarán heartbeat, CPU, memoria, disk, filesystem, red, Java/process, inicio/fin del cron, duración, resultado y conectividad al share. | Proposed | Baseline y dependency map; Observability Lead |
| TGT-072 | Logs de actividad, sistema, scheduler y aplicación tendrán timestamp normalizado, retención aprobada y acceso controlado. | Proposed | Retención y fuentes pendientes |
| TGT-073 | Alertas tendrán severidad, owner, runbook, deduplicación y ruta de escalado; no solo notificación por email. | Proposed | Constitution Art. XIV-C; Operations Owner |
| TGT-074 | Patching de SO y agentes se realizará mediante la capacidad operativa del Landing Zone. Ventanas y cadencia requieren aprobación. | Proposed | Tooling no aportado; Operations Lead |
| TGT-075 | `cron`/job debe disponer de runbook de start, stop, retry, recovery, reconciliación y escalado. | Proposed | SP-03/SP-05; Operations + Application |
| TGT-076 | ITSM/CMDB se actualizará con CI, relaciones, owner, backup, monitorización y fecha de validación. | Proposed | SP-01/SP-05; Service Management Owner |
| TGT-077 | SLI/SLO serán específicos de ejecución del batch: éxito, inicio en ventana, duración, integridad y recuperación. Valores pendientes. | Proposed | Constitution Art. XIV-C; Business Owner |

## 4. Diagrama objetivo lógico

```mermaid
C4Container
    title PromoBatch - Logical Target on Existing Azure Landing Zone

    Person(owner, "Marketing Technology", "Service and functional acceptance")
    Person(ops, "Operations", "Operate, monitor and recover")

    System_Boundary(workload, "PromoBatch Workload Subscription / Resource Groups") {
        Container(vm, "PromoBatch VM", "Linux on Azure VM", "Java and cron, preserving the workload")
        ContainerDb(share, "File share", "Azure Files or approved alternative", "Only if dependency is validated")
        Container(mon, "Observability", "Azure Monitor and Log Analytics", "Metrics, logs and alerts")
        Container(backup, "Recovery", "Azure Backup / ASR candidate", "Policy selected after RPO/RTO approval")
        Container(kv, "Secrets", "Azure Key Vault", "Private Endpoint, secrets and certificates")
    }

    System_Ext(lz, "Existing Landing Zone", "Subscription, VNet, routing, DNS, policy, firewall and platform operations")
    System_Ext(onprem, "On-premises PromoBatch", "Source retained for coexistence and rollback")
    System_Ext(fs, "FileShare01", "Legacy SMB dependency; owner and direction unknown")

    Rel(owner, vm, "Accepts functional results")
    Rel(ops, mon, "Uses alerts and runbooks")
    Rel(vm, share, "Reads/writes if D-01 is confirmed", "SMB")
    Rel(vm, fs, "Coexistence dependency if required", "SMB")
    Rel(vm, onprem, "Controlled replication/parallel run", "Method TBD - Gate B1")
    Rel(lz, vm, "Provides network, identity and policy")
    Rel(vm, kv, "Retrieves approved secrets", "Private endpoint")
    Rel(vm, mon, "Emits metrics and logs")
    Rel(backup, vm, "Protects and restores")
```

El share se muestra como alternativa, no como destino decidido. Un file server en VM solo se
mantendría si Azure Files no cumple compatibilidad, identidad, rendimiento o reversibilidad.

## 5. Opciones y alternativas

### A. FileShare01

| Opción | Ventajas | Riesgos / dependencias | Estado |
| --- | --- | --- | --- |
| Azure Files con identidad compatible y Private Endpoint | Menor carga operativa; servicio nativo y recuperable | Compatibilidad SMB, ACL, latencia y autenticación por validar | Proposed |
| File server VM rehost | Máxima paridad con legado | Mantiene parcheo, licencias y operación; mayor coste | Alternative |
| Retener FileShare01 on-premises | Menor cambio inicial | Dependencia híbrida permanente y latencia; no es patrón objetivo definitivo | Alternative |
| Ausencia de dependencia | Elimina migración del share | Solo válida si flujo demuestra que no se usa | Open |

### B. Recuperación

| Opción | Alineación | Condición |
| --- | --- | --- |
| Backup & Restore | Media criticidad; menor coste | RPO/RTO toleran restauración completa y tiempo |
| ASR / Pilot Light | Equilibrio para downtime limitado | RPO/RTO justifican coste y hay pruebas de ASR |
| Warm Standby | Evita reacondicionamiento prolongado | Criticidad/RTO requieren capacidad reservada |
| Active-Active | Maxima disponibilidad | No justificada; introduce complejidad y no parece proporcional |

### C. Identidad del workload

| Opción | Condición | Estado |
| --- | --- | --- |
| Managed Identity hacia Azure recursos | Solo para APIs Azure y servicios compatibles | Proposed |
| Service account en AD/SMB | Solo si el flujo legado lo requiere; mínimo privilegio, rotation y owner | Alternative |
| Credencial local o compartida | No cumple el requisito de trazabilidad | Rejected |

### D. Conectividad híbrida

| Opción | Condición | Estado |
| --- | --- | --- |
| ExpressRoute existente | Ya forma parte del Landing Zone y aporta capacidad/latencia | Proposed |
| VPN site-to-site existente | Suficiente para volumen y ventana medidos | Alternative |
| Acceso Internet/salir directo | No autorizado para dependencia on-premises | Out of scope |

## 6. NFR y mecanismo de cumplimiento

| NFR | Objetivo | Mecanismo | Evidencia de aceptación |
| --- | --- | --- | --- |
| Disponibilidad | SLO y RPO/RTO aprobados por negocio | Backup/ASR/zonas según BIA | Runbook y rehearsal cronometrado |
| Rendimiento | Mantener ventana y consumo dentro de límites aceptados | VM/disk/network sizing con p95/p99 | Ejecución representativa y comparación AS-IS |
| Integridad | Sin pérdida, duplicidad ni procesamiento parcial | Freeze, checksums, conteos, reconciliación y rollback | Informe firmado por Application Owner |
| Seguridad | Sin acceso público; mínimo privilegio; cifrado | NSG, Private Endpoint, Key Vault, PAM, EDR | Escaneo, review y test de acceso |
| Recuperabilidad | Restore demostrado con RPO/RTO | Azure Backup/ASR y secuencia probada | Restore report, elapsed time y aceptación |
| Observabilidad | Detectar fallo y degradación operativos | Azure Monitor, Log Analytics, alertas y dashboards | Alert test y ticket/escalado |
| Operabilidad | Proceso repetible y transferible | Runbooks, IaC, ITSM, ownership y handover | Rehearsal, ticket y sign-off |
| Cumplimiento | GDPR y trazabilidad de datos | Cifrado, acceso, retention y audit | Security/Privacy review |
| Coste | Right-sizing y showback | Tags, budgets, Advisor y revisión mensual | Infracost + FinOps review |

## 7. Requisitos del Landing Zone por confirmar

Antes de cerrar la arquitectura se requiere del Platform team:

| Requisito | Valor requerido | Owner |
| --- | --- | --- |
| Management group, subscription y resource groups | IDs y ownership | Platform Lead |
| Región primaria y DR | Regiones aprobadas y capacidades | Platform Architect |
| VNet, subnet, CIDR y IPAM | Valores y reserva | Network Lead |
| Hybrid connectivity | ExpressRoute/VPN, bandwidth, routes y SLA | Network Lead |
| DNS / Private DNS | Resolvers, forwarding, zones y ownership | DNS Owner |
| Firewall / segmentation | NSG, Azure Firewall/NVA y approvals | Security/Network |
| Identity | Entra ID, AD DS, DNS joins y PAM/Bastion | Identity Lead |
| Key Vault | Subscription, Private Endpoint, RBAC y access model | Security Lead |
| Azure Policy | Initiatives, allowed locations/SKUs, deny/exemptions | Governance Lead |
| Monitoring / SIEM | Workspace, DCR, retention y incident routing | Observability/SOC |
| Backup / ASR | Vault, policies, regions y restore process | Recovery Lead |
| Patching | Tool, cadence, maintenance configuration | Operations Lead |
| FinOps | Budget, CostCenter y review cadence | FinOps Lead |

## 8. Preguntas abiertas

1. ¿Cuál es el host exacto, OS, Java, scheduler, user y configuración de PromoBatch?
2. ¿FileShare01 es una dependencia real? ¿Qué share, dirección, volumen, identidad y impacto tiene?
3. ¿Existe base de datos, proveedor externo, SMTP, proxy u otra dependencia no declarada?
4. ¿Qué nombres, IP, puertos y rutas se observan en una ejecución real?
5. ¿Cuál es la región y la suscripción workload aprobadas por Landing Zone?
6. ¿Azure Files es compatible con la identidad, ACL, dialecto SMB, throughput y latencia actuales?
7. ¿Qué RPO, RTO y RCO aprueba Business Owner?
8. ¿Cuál es la clasificación de datos y su requisito de residencia/retención?
9. ¿Qué tecnología híbrida y qué egress inspection ofrece la plataforma?
10. ¿Qué mecanismo de acceso privilegiado sustituirá al jump server compartido?
11. ¿Qué SLO, duración máxima y criterio de integridad acepta Marketing Technology?
12. ¿Qué ventana de coexistencia, retención del origen y deadline de rollback se aprueban?

## 9. ADRs requeridos

| ADR candidato | Tema | Estado |
| --- | --- | --- |
| ADR-0004 | Validate FileShare01 access model and target file service | Proposed |
| ADR-0005 | Select workload identity and privileged access model | Proposed |
| ADR-0006 | Approve PromoBatch RPO, RTO, RCO and DR strategy | Blocked |
| ADR-0007 | Select migration/replication and source-retention approach | Proposed |
| ADR-0008 | Confirm region, connectivity and DNS integration after Landing Zone inputs | Blocked |

## 10. Criterio de cierre de arquitectura

La arquitectura pasa a `Target approved` únicamente cuando:

- G1-01 a G1-10 están cerrados.
- Cada requisito `Open` tiene valor, owner y aprobador.
- Las decisiones `Proposed` se convierten en decisiones o se rechazan formalmente.
- Región, subscription, network, DNS, identity, backup y operations están confirmados por plataforma.
- Existe el ADR correspondiente para cada decisión significativa.
- Rehearsal, rollback, restore y acceptance pueden trazarse a estos requisitos.
