---
id: ADR-0001
status: proposed
date: 2026-12-01
title: "Adopt workload-only, VM-based rehost as the brownfield Azure migration strategy"
category: ARCH
decision_summary: "Rehost legacy on-premises workloads as Azure VMs on an existing landing zone, in controlled waves, excluding PaaS, containers, Aspire, GitOps and any modernisation."
supersedes: []
superseded_by: []
---

# ADR-0001: Adopt workload-only, VM-based rehost as the brownfield Azure migration strategy

## Status

Proposed. Derived from the refined constitution; ratification by the Tech Lead and Architect is
pending (Article XIX).

## Context and Problem Statement

`bolt-brown-infra` is an infrastructure-only brownfield project (Practice: Apps & Infra). Only the
`cloud-platform` scope is active; backend and frontend scopes are deactivated. The legacy estate is
documented in `legacy/` and must move from on-premises to Azure. We must decide the target
compute/data model, the boundary of what this project owns, and the migration approach.

## Decision Drivers

- Constitution Articles VIII-B (HIGH), XVII (MEDIUM) and the exclusions of VIII, VIII-C and XIV.
- Legacy backup and recovery procedures are untested, so risk must be minimised per wave.
- A landing zone already exists and is owned by the platform team.
- Modernisation is explicitly out of scope.

## Considered Options

1. **Rehost (lift-and-shift) to Azure VMs** in controlled waves.
2. Replatform to PaaS (App Service, Azure SQL).
3. Refactor to containers (AKS, Container Apps, Aspire) with GitOps.

## Decision Outcome

Chosen option: **1 - Rehost to Azure VMs, in waves, workload infrastructure only**.

- **Scope (VIII-B):** workload infrastructure only, on an existing platform/landing zone. Landing Zone
  configuration is out of scope; networking and governance are coordinated with the platform team.
- **Compute:** Virtual Machines only. No App Services, Container Apps, AKS or serverless.
- **Data:** SQL Server on VMs (no Azure SQL PaaS); Storage Accounts and Azure Files for shares and SFTP.
- **Integration:** none.
- **Migration (XVII):** lift-and-shift (rehost first) in controlled waves, pilot workload first.
  Dependencies must be supported by evidence. Do not migrate workloads with unknown owner, untested
  backup or unresolved critical dependency. Each wave needs a cutover plan, a Go/No-Go decision and a
  viable rollback.
- **Excluded articles:** VIII Containers, VIII-C Aspire and XIV GitOps (Kubernetes-only) do not apply.

### Consequences

- Good: lowest-risk path, faithful to the legacy topology, quick to execute and validate per wave.
- Good: clear ownership boundary with the platform team.
- Bad: no PaaS benefits; VM patching and SQL Server administration remain our responsibility.
- Bad: modernisation debt is carried forward and needs a future ADR.
- Neutral: Azure Hybrid Benefit and reservations (see [ADR-0003](ADR-0003-security-observability-finops-reliability.md))
  fit VM-based workloads well.

### Confirmation

Terraform modules expose only VM, storage and network resources; any PaaS or container resource in a
plan fails review. Each wave records Go/No-Go and rollback evidence.

## Pros and Cons of the Options

### Option 1 - Rehost to VMs

- Good: aligned with constitution and legacy evidence; minimal change.
- Bad: limited cloud-native benefit.

### Option 2 - Replatform to PaaS

- Good: lower operational burden.
- Bad: violates VIII-B; requires application changes and testing not planned.

### Option 3 - Containers and GitOps

- Good: modern delivery model.
- Bad: excluded by the constitution; modernisation out of scope.

## Constitution Compliance

| Article | Status                             |
| ------- | ---------------------------------- |
| VIII-B  | Compliant                          |
| XVII    | Compliant                          |
| VIII    | Excluded (containers)              |
| VIII-C  | Excluded (Aspire)                  |
| XIV     | Excluded (GitOps, Kubernetes-only) |

## Links

- [Constitution](../../.boltf/memory/constitution.md)
- [Constitution digest](../../.boltf/memory/constitution.digest.md)
- [ADR-0002](ADR-0002-iac-and-delivery-pipeline.md) - IaC and delivery
- [ADR-0003](ADR-0003-security-observability-finops-reliability.md) - Security, operations and DR
- Legacy source: `legacy/`
