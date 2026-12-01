# Project Initiation Document

**On\-Premises\-to\-Azure Lift\-and\-Shift Migration · Brownfield**

**Simulated client:** EuroRetail Nova S.A.

**Version 1.1 · 26 November 2026**

> Simulated project\-initiation package for an infrastructure\-only Brownfield migration. The full estate provides realistic context; during the 4–6 hour self\-study journey.
> The learner selects one representative workload\-normally **SupplierFiles** or **PromoBatch**\-for detailed analysis and planning. The remaining workloads are used to understand dependencies, migration waves and operational context.
> No production migration, Azure sandbox deployment, application refactoring, PaaS adoption, containerisation or new business functionality is required.

## Project context

EuroRetail Nova S.A. is a fictitious European retailer operating in Spain, Portugal, France and Italy, with 420 stores, two logistics centres, an e\-commerce channel and approximately 8,500 employees. All information, figures, dates, system names and decisions are simulated and must be validated before reuse outside the laboratory.

The company operates a fictitious back\-office estate across two data centres. Hardware is approaching end of support, capacity is inflexible and recovery procedures have not been tested recently. A controlled Lift\-and\-Shift programme is proposed to establish migration capability and reduce risk without redesigning the applications.

## Training use and scope

- The complete estate is retained for realistic dependency, governance and wave\-planning context.
- The learner selects one representative workload, normally **SupplierFiles** or **PromoBatch**, for the detailed exercise.
- The remaining workloads and completed artifacts are used as reference material.
- No production migration or Azure sandbox deployment is required.
- Application refactoring, new functionality, PaaS adoption, containerisation and functional redesign are out of scope.

## Objectives

- Validate the AS\-IS estate and its dependencies.
- Plan a controlled pilot migration to Azure.
- Demonstrate parity, data integrity, observability and viable rollback.
- Define a reusable migration\-factory approach.
- Deliver As\-Built documentation and operational handover.

## Simulated estate

| Component | Quantity | Description |
| --- | --- | --- |
| Applications | 6 | Store back office, reporting, file exchange and auxiliary services. |
| Windows servers | 14 | Application, middleware, file and utility servers. |
| Linux servers | 4 | Batch, proxy and transfer services. |
| Databases | 5 | SQL Server databases rehosted with compatibility preserved. |
| Data | 18 TB | Active data, shared files and logs. |
| Locations | 2 | Data centres and connectivity to stores and offices. |

## Principles and constraints

- Rehost first; record modernisation separately.
- Support dependencies with evidence rather than assumptions.
- Coordinate change windows with the commercial calendar.
- Do not migrate workloads with an unknown owner, untested backup or unresolved critical dependency.
- Require cutover, Go/No\-Go and viable rollback for every wave.
- Keep assumptions, unknowns and simulated values visibly labelled.

## Project deliverables

1. Charter or PID and governance calendar.
2. Inventory and dependency map with evidence confidence.
3. Eligibility assessment and strategy per workload.
4. Azure target architecture and Landing Zone requirements.
5. Migration\-wave plan and minimum\-remediation backlog.
6. Migration Delivery Readiness package for build, validation, replication and rehearsal.
7. Testing, cutover, rollback, hypercare and operational\-handover package.
8. RAID, decision, exception and traceability registers.

## Governance and responsibilities

| Role | Primary responsibility |
| --- | --- |
| Sponsor | Mandate, funding, priorities and risk acceptance. |
| Project Manager | Plan, cost, dependencies, RAID, reporting and change control. |
| Delivery Lead | Coordination, quality, readiness and acceptance. |
| Solution Architect | End\-to\-end architecture and decisions. |
| Technical Architect | Detailed design, patterns and migration approach. |
| Application Owner | Service knowledge, UAT and functional acceptance. |
| Infrastructure/Cloud Lead | Build, migration, backup, monitoring and support. |
| Security Lead | Controls, threats, exceptions and approval. |
| QA Lead | Test strategy, evidence and defects. |
| Operations Owner | Readiness, runbooks, support and handover. |

