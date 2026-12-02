# Baseline de rendimiento y capacidad — PromoBatch

**Carga:** PromoBatch (APP-04)
**Fecha de análisis:** 2026-12-01
**Fuente principal:** [SP-02 — Performance and Capacity Evidence](<../../legacy/02 Performance and Capacity.md>)
**Periodo observado:** 21 días
**Clasificación:** simulada / incompleta
**Confianza global:** Medium-Low

## 1. Objetivo y límites

Esta baseline resume la demanda observada disponible para PromoBatch. No constituye una
validación del sizing de Azure ni una estimación de capacidad definitiva.

Reglas aplicadas:

- La capacidad asignada al host no se considera demanda demostrada.
- Los datos agregados del estate no se atribuyen a PromoBatch.
- Los valores numéricos ausentes permanecen como `Unknown`.
- La observación de 21 días no representa estacionalidad ni un pico comercial aprobado.
- El sizing final debe utilizar telemetría cuantificada, percentiles y una ventana
  promocional representativa.

## 2. Fuente y cobertura

| Atributo | Valor | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Fuente | Documento de evidencia de capacidad | Simulated | High | SP-02, §Available observations |
| Periodo | 21 días | Reported | Medium | SP-02, fila PromoBatch |
| Granularidad temporal | No aportada | Unknown | Unknown | SP-02 |
| Método de captura | No especificado | Unknown | Unknown | SP-02 |
| Host y carga asociados | No se identifica el host | Unknown | Unknown | SP-01, SP-02 |
| Ventana nocturna incluida | Sí, cualitativamente | Reported | Medium | SP-02 |
| Campaña representativa | No confirmada | Unknown | Unknown | SP-02, §Capacity evidence gaps |
| Capacidad asignada | No aportada para la carga | Unknown | Unknown | SP-01, SP-02 |
| Representatividad del periodo | Insuficiente para pico, estacionalidad o crecimiento | Unknown | High | SP-02, §Capacity evidence gaps |

## 3. Baseline por métrica

### 3.1 CPU

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Comportamiento | Alta durante la ventana nocturna | Reported | Medium-Low | SP-02, fila PromoBatch |
| Media | No aportada | Unknown | Unknown | SP-02 |
| p95 / p99 | No aportados | Unknown | Unknown | SP-02 |
| Pico máximo | No aportado | Unknown | Unknown | SP-02 |
| Duración del pico | No aportada | Unknown | Unknown | SP-02 |
| Espera de CPU / throttling | No aportadas | Unknown | Unknown | SP-02 |
| Concurrencia | No aportada | Unknown | Unknown | SP-02 |

**Lectura:** la evidencia confirma únicamente que la demanda aumenta de noche. No permite
deducir número de vCPU ni SKU de Azure.

### 3.2 Memoria

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Memoria asignada | No aportada | Unknown | Unknown | SP-01, SP-02 |
| Comportamiento | Una alerta de presión de memoria | Reported | Low | SP-02, fila PromoBatch |
| Media / p95 / p99 | No aportados | Unknown | Unknown | SP-02 |
| Pico | No cuantificado | Unknown | Unknown | SP-02 |
| Swap / paginación | No aportados | Unknown | Unknown | SP-02 |
| OOM / errores | No aportados | Unknown | Unknown | SP-02 |
| Tiempo y duración de la alerta | No aportados | Unknown | Unknown | SP-02 |

**Lectura:** una única alerta no permite distinguir un pico transitorio, un memory leak, el
swap de Linux o un dimensionamiento insuficiente. Debe correlacionarse con el log del job y
el evento de monitorización.

### 3.3 Almacenamiento

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Volúmenes usados | No inventariados | Unknown | Unknown | SP-01, SP-02 |
| Capacidad usada por volumen | No aportada | Unknown | Unknown | SP-02 |
| Capacidad libre | No aportada | Unknown | Unknown | SP-02 |
| Crecimiento | No aportado | Unknown | Unknown | SP-02 |
| Tipología / filesystem | No aportados | Unknown | Unknown | SP-01, SP-02 |
| Throughput de FileShare01 | No correlacionado con PromoBatch | Unknown | Unknown | SP-02 |
| Picos de almacenamiento | No aportados | Unknown | Unknown | SP-02 |

**Lectura:** no existe base para seleccionar discos gestionados, tier de Azure Files ni
capacidad. El volumen total de 18 TB del estate no se asigna a PromoBatch.

### 3.4 IOPS y latencia de almacenamiento

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| IOPS de lectura | No aportados | Unknown | Unknown | SP-02 |
| IOPS de escritura | No aportados | Unknown | Unknown | SP-02 |
| IOPS p95 / p99 | No aportados | Unknown | Unknown | SP-02 |
| Latencia de lectura / escritura | No aportada | Unknown | Unknown | SP-02 |
| Cola o profundidad de I/O | No aportada | Unknown | Unknown | SP-02 |
| Operaciones SMB | No aportadas | Unknown | Unknown | SP-02, SP-03 |

**Lectura:** no se puede justificar Standard HDD, Standard SSD, Premium SSD ni Azure Files
Standard/Premium.

### 3.5 Throughput y red

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Flow data | No suministrados | Unknown | Unknown | SP-02 |
| Throughput de red | No aportado | Unknown | Unknown | SP-02 |
| Paquetes / segundo | No aportados | Unknown | Unknown | SP-02 |
| Latencia de red | No aportada | Unknown | Unknown | SP-02 |
| Errores o retransmisiones | No aportados | Unknown | Unknown | SP-02 |
| Sesiones concurrentes a SMB | No aportadas | Unknown | Unknown | SP-02, SP-03 |
| Bytes y archivos por ejecución | No aportados | Unknown | Unknown | SP-02, SP-03 |
| Dirección del flujo | No confirmada | Unknown | Unknown | SP-03 |

**Lectura:** no hay evidencia suficiente para evaluar ancho de banda, latencia híbrida,
throughput de Azure Files ni tamaño de NIC.

### 3.6 Perfil de ejecución

| Campo | Valor disponible | Clasificación | Confianza | Fuente |
| --- | --- | --- | --- | --- |
| Frecuencia | Nocturna | Reported | Medium | SP-01, SP-05 |
| Hora de inicio | No aportada | Unknown | Unknown | SP-01, SP-05 |
| Duración | No aportada | Unknown | Unknown | SP-02 |
| Número de ejecuciones | No aportado | Unknown | Unknown | SP-02 |
| Tiempo por fase | No aportado | Unknown | Unknown | SP-02 |
| Volumen de entrada / salida | No aportado | Unknown | Unknown | SP-02, SP-03 |
| Tasa de error | No aportada | Unknown | Unknown | SP-02 |
| Dependencia horaria de campañas | Posible, no demostrada | Unknown | Low | SP-02, §Capacity evidence gaps |

## 4. Qué no puede concluirse

La evidencia no permite concluir:

- vCPU, memoria o SKU de VM.
- Tipo, capacidad, IOPS o throughput de disco.
- Volumen, cuota o tier de Azure Files.
- Ancho de banda o latencia híbrida.
- SLA, RTO o ventana de migración.
- Capacidad de una región o tamaño de la subnet.
- Margen de crecimiento estacional.
- Si la alerta de memoria representa una limitación real.

No se propone un multiplicador de capacidad basado en una asignación on-premises. Los umbrales
de la Constitution (CPU 70%/85%, memoria 75%/90% y disco 80%/95%) son controles del TO-BE y
no evidencia de demanda histórica.

## 5. Mediciones mínimas para el sizing final

### 5.1 Cobertura mínima

| Requisito | Mínimo aceptable | Motivo |
| --- | --- | --- |
| Periodo | 30 días consecutivos, preferentemente 90 | Capturar ejecución normal y variación |
| Campaña | Al menos una ventana promocional representativa | Evitar infraestimar el pico de negocio |
| Resolución | 1–5 minutos durante el job; 5–15 minutos fuera de él | Identificar picos sin promedios diluidos |
| Host | Métricas enlazadas al hostname/VM aprobados | Evitar datos agregados o cruzados |
| Job | Hora inicio/fin, resultado, volumen y concurrencia | Correlacionar demanda y servicio |
| Dependencia | Métricas equivalentes para FileShare01 o share | Medir el componente que recibe/genera I/O |
| Pérdida de muestras | Inferior al 5% durante ejecuciones críticas | Garantizar representatividad |

### 5.2 CPU y memoria

Capturar:

- CPU total y por proceso, p50, p95, p99 y máximo.
- Load average, run queue y duración por encima de 70% y 85%.
- RAM disponible, usada, caché y active/inactive.
- Swap usado y entradas/salidas de página.
- OOM, reinicios, throttling, memoria RSS del proceso Java y heap si es aplicable.
- vCPU asignada únicamente como contexto, no como demanda demostrada.

### 5.3 Almacenamiento

Capturar por volumen o share:

- Espacio total, usado, libre y crecimiento diario/semanal.
- IOPS de lectura/escritura y percentiles p95/p99.
- MB/s de lectura/escritura y p95/p99.
- Latencia p50, p95, p99 y máximo.
- Cola, errores, timeouts, inodes o equivalente.
- Tamaño, número, retención y tasa de archivos creados/modificados/eliminados.

### 5.4 Red

Capturar:

- Bytes, paquetes y throughput en dirección entrada/salida.
- Retransmisiones, resets, timeouts y errores.
- Latencia al FQDN/IP de FileShare01 y DNS.
- Sesiones SMB concurrentes y su duración.
- Versión, firma y cifrado SMB.
- Uso de red durante coexistencia para estimar presión de migración.

### 5.5 Prueba funcional representativa

Realizar al menos una ejecución controlada que registre:

1. Inicio y fin de cada fase.
2. Archivos y bytes consumidos/producidos.
3. Conteos, checksums o reconciliación aprobada.
4. CPU, memoria, I/O y red por fase.
5. Errores, reintentos y dependencias observadas.
6. Tiempo de congelación si se replica o migra.

## 6. Criterio provisional para aceptar una baseline

La baseline puede utilizarse para sizing cuando:

- Se identifica el host y sus dependencias con evidencias aceptadas.
- Se dispone del periodo y de la campaña definidos en la sección 5.
- Se calculan p50, p95, p99 y máximo para CPU, memoria, I/O y red.
- La pérdida de muestras es aceptada por Infrastructure y Observability.
- El Service Owner confirma que la carga observada es representativa.
- Se documenta un margen separado, no implícito, para crecimiento y recuperación.
- No se usan valores agregados o capacidad asignada como sustituto de la demanda.

Hasta cumplir esos criterios, la baseline queda en estado **insuficiente para sizing**.

## 7. Próxima acción

Solicitar al Infrastructure/Cloud Lead y al Observability Lead:

1. Identificar la VM exacta de PromoBatch.
2. Activar o ampliar telemetría durante 30–90 días.
3. Correlacionar crontab, proceso Java y FileShare01.
4. Acordar con Marketing Technology una campaña representativa.
5. Entregar una serie exportable con timestamp, host, métrica, unidad, muestras y calidad.
6. Revisar la baseline antes de proponer cualquier SKU o tier.
