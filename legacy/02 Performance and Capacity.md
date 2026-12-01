# 02 \- Performance and Capacity Evidence

**Status:** Simulated sample evidence · partial observation coverage

## Purpose

This document provides incomplete capacity observations for the Brownfield scenario. The learner must record the observation period, source, gaps and confidence and must not treat allocated capacity as demonstrated demand.

## Available observations

| Workload group | Observation period | CPU observation | Memory observation | Storage / I/O observation | Network observation | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| StoreOps web and application tier | 14 days | Typical 25–45%; peaks reported above 70% | No validated peak\-memory record | OS disk only; application\-volume IOPS missing | Store traffic not separated | Low |
| SupplierFiles | 30 days | Low outside transfer windows | Stable according to administrator note | Transfer volume varies by partner; no agreed peak | SFTP throughput logs available for selected days | Medium |
| SalesReports | 7 business days | Peaks during scheduled reporting | Not supplied | SQL and SSRS storage metrics not separated | Not supplied | Low |
| PromoBatch | 21 days | High during nightly job window | One memory\-pressure alert reported | FileShare01 throughput not correlated | No flow data supplied | Medium\-Low |
| LegacyPortal | 30 days | Generally low | Stable according to monitoring console | No application/data split | SMTP traffic not measured | Medium\-Low |
| PrintHub | Not available | Not available | Not available | Queue volume not supplied | Store usage not measured | Unknown |

## Capacity evidence gaps

- The observation periods are inconsistent.
- CPU, memory, IOPS, throughput and network are not available for every workload.
- Historical VM allocation is available but must not be used as the sole Azure sizing basis.
- Seasonal and peak\-commercial\-period behaviour is not represented.
- Growth forecasts have not been approved.
- The 18 TB total is not allocated cleanly across databases, file services and logs.


