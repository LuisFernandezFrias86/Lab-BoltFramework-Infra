---
id: ADR-0003
status: proposed
date: 2026-12-01
title: "Adopt baseline security, observability, FinOps, reliability and DR policies"
category: SEC
decision_summary: "Apply VNet with Private Endpoints, TLS 1.2+, GDPR, Azure Monitor, mandatory cost tags and budgets, SLO-based SRE and a DR strategy per tier with RPO and RTO to be set by the business owner."
supersedes: []
superseded_by: []
---

# ADR-0003: Adopt baseline security, observability, FinOps, reliability and DR policies

## Status

Proposed. **RPO and RTO values are not yet defined** and must be approved by the Business Owner.

## Context and Problem Statement

Rehosted VM workloads ([ADR-0001](ADR-0001-infrastructure-scope-and-migration-strategy.md)) need
cross-cutting operational policies. Legacy recovery procedures are untested, so recovery
objectives and evidence are especially important.

## Decision Drivers

- Constitution Articles XII, XIV-B, XIV-C, XIV-D (HIGH for DR) and XVI (HIGH).
- GDPR is required; HIPAA, SOC 2 and PCI-DSS are not.
- Azure-native tooling preferred; platform team owns the landing zone.

## Decision Outcome

Adopt the following policies as the baseline.

### Security (XVI)

- Network: Azure VNet with Private Endpoints enabled; no WAF.
- Data: Azure-managed keys at rest; TLS 1.2+ mandatory in transit; PII protected by encryption.
- Compliance: GDPR required; HIPAA, SOC 2 and PCI-DSS not required.
- Secrets in Azure Key Vault (see [ADR-0002](ADR-0002-iac-and-delivery-pipeline.md)).

### Observability (XII)

- Azure-native: Azure Monitor and Log Analytics.
- Azure Resource Health, Activity Logs, Diagnostics (Log Analytics) and Azure Monitor Alerts.

### FinOps (XIV-B)

- Mandatory tags enforced by Azure Policy: `Environment`, `CostCenter`, `Owner`, `Application`, `Project`.
- Budgets per subscription, resource group and tag; alerts at 50% (email), 80% (email and Teams),
  100% (escalation).
- Levers: reservations (stable prod only), auto-shutdown of non-prod VMs, right-sizing, Azure Hybrid
  Benefit, storage tiering, orphaned-disk deletion, Azure Advisor reviews.
- KPIs monthly: waste below 10%, reservation coverage above 70% for prod. Showback/chargeback by tags.

### Reliability (XIV-C)

- SLI, SLO and SLA hierarchy; SLOs over 30-day rolling windows; error budget is 100% minus SLO.
  When exhausted: freeze feature releases, postmortem, reliability backlog, executive escalation.
- Incidents: SEV-1 under 15 min, SEV-2 under 1 h, SEV-3 under 4 h, SEV-4 next business day; blameless
  postmortem within 5 business days for SEV-1/2; primary and secondary on-call.
- Capacity thresholds: CPU 70%/85%, memory 75%/90%, disk 80%/95% (warn/critical) with 2x safety margin.
- Toil reduction and chaos engineering for resilience validation.

### Disaster recovery (XIV-D)

- Applies to production and business-critical systems.
- RPO and RTO: **to be approved by the Business Owner (TBD)**; RCO by the Tech Lead.
- Select exactly one strategy per application tier (Backup and Restore, Pilot Light, Warm Standby or
  Active-Active) once RPO and RTO are known.
- Azure capabilities: VM with Azure Site Recovery; Storage with GRS (15-min RPO); SQL with geo-replication
  and failover groups.
- Backups: databases hourly logs, 35 days (prod); files daily snapshots, 30 days; IaC in Git on every
  commit; secrets exported quarterly to offline secure storage.
- Drills quarterly (SEV-1) or annually (SEV-2/3), measuring actual RTO and updating runbooks.
- A DR runbook per service is required, under `docs/runbooks/`.

### Open items

- Business Owner to confirm RPO and RTO per tier; then record the chosen DR strategy in a follow-up ADR.
- Validate the untested legacy backup procedures before each migration wave.

### Consequences

- Good: consistent, auditable baseline; cost governance from day one.
- Bad: Private Endpoints, Site Recovery and geo-replication increase cost and complexity.
- Bad: DR design is blocked until RPO and RTO are approved.

## Constitution Compliance

| Article | Status                   |
| ------- | ------------------------ |
| XII     | Compliant                |
| XIV-B   | Compliant                |
| XIV-C   | Compliant                |
| XIV-D   | Partial; RPO and RTO TBD |
| XVI     | Compliant                |

## Links

- [Constitution](../../.boltf/memory/constitution.md)
- [ADR-0001](ADR-0001-infrastructure-scope-and-migration-strategy.md)
- [ADR-0002](ADR-0002-iac-and-delivery-pipeline.md)
