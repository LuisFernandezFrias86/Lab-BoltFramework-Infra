---
id: ADR-0004
status: proposed
date: 2026-12-01
title: "Gate PromoBatch file access on validated FileShare01 evidence and prefer Azure Files"
category: DATA
decision_summary: "Validate FileShare01 before mapping PromoBatch; if required, prefer Azure Files after identity, SMB, performance and recovery validation, with a controlled VM or hybrid fallback."
supersedes: []
superseded_by: []
---

# ADR-0004: Gate PromoBatch file access on validated FileShare01 evidence and prefer Azure Files

## Status

Proposed. BF-01 permits Gate B1 to continue only for the laboratory. The production Gate B1
remains blocked because the PromoBatch-to-FileShare01 dependency, its owner, traffic direction,
identity, protocol details and recovery requirements are unresolved.

## Context and Problem Statement

PromoBatch (APP-04) is a Java/Linux/cron workload. SP-03, SP-05 and SP-07 report that its scripts
use a shared SMB path on FileShare01, while SP-01 says the workload has no dependencies. The
discovery review therefore classifies the dependency as conflicting.

The package does not identify the share path, host, owner, data direction, SMB version, port,
service account, permissions, throughput, latency, data classification, backup coverage or
successful restore. Selecting Azure Files or a VM file server now would turn a gap into an
unsupported target decision.

## Evidence

| Evidence | Status | Meaning |
| --- | --- | --- |
| SP-01: CMDB shows no PromoBatch dependency | Reported / Medium | Conflicts with technical observations |
| SP-03: script reference and partial log to FileShare01 over SMB | Reported / Medium | Primary indication of dependency |
| SP-05: administrator states that scripts read an SMB path | Reported / Medium | Direction is still not independently validated |
| SP-07: topology shows PromoBatch to FileShare01 | Reported / Low | Supports topology, not protocol or flow detail |
| SP-02: FileShare01 throughput is not correlated | Unknown | No sizing basis |
| SP-04: file backup is reported successful, restore time unknown | Reported / Low | Backup is not proven recovery |
| Discovery gate G1-03 to G1-08 | Open | Owner, dependency, identity, restore and sizing remain blocked |

## Decision Drivers

| Priority | Driver | Comparison target |
| --- | --- | --- |
| Must | Do not migrate an unresolved critical dependency | G1-04 closed with evidence |
| Must | Preserve functional read/write behavior and integrity | Rehearsal passes counts/checksums and duration |
| Must | Minimum privilege and auditable identity | Approved owner, ACL, secret rotation and PAM |
| Must | Recoverability | Restore demonstrates approved RPO/RTO/RCO |
| Must | Private connectivity and Azure-managed encryption | Private Endpoint and approved network controls |
| Should | Reduce file-server operational burden | Prefer managed storage if validation passes |
| Should | Limit migration complexity and preserve rollback | Phased coexistence with reversal deadline |
| Should | Cost proportionate to measured I/O and capacity | Infracost and FinOps acceptance |

## Constitution Constraints

- Article VIII-B permits Azure Files/Storage Accounts for file shares, while landing-zone
  components remain out of scope.
- Article XVI requires private network access, Azure-managed encryption and GDPR controls.
- Article XIV-D requires approved RPO/RTO and a chosen DR strategy.
- Article XVII requires dependencies to be evidence-based and prohibits migration with an
  unknown owner, untested backup or unresolved critical dependency.
- Article XIX requires an explicit, traceable human decision.
- Article XVII Section 17.4 requires every material AS-IS claim to record source, classification
  and confidence and forbids silently resolving conflicts.

## Considered Options

### Option 1 — Azure Files with Private Endpoint

Use Azure Files when the validated legacy SMB dialect, identity, ACL, locking, I/O profile,
recovery policy and data classification are compatible.

Pros:

- Removes a file-server OS and its patching burden.
- Provides native Azure monitoring, backup and resilience options.
- Aligns with the Constitution's permitted workload data components.
- Reduces duplicated operational tooling.

Cons:

- Authentication and ACL compatibility may differ from the legacy service.
- Latency, SMB feature parity, locks and hybrid DNS behavior require rehearsal.
- File-scale, transactions and redirection can add transfer and consistency risk.

### Option 2 — Rehost FileShare01 to an Azure VM

Recreate the legacy file service on an Azure VM when Azure Files cannot meet compatibility
or recovery requirements.

Pros:

- Highest fidelity to the existing file-server implementation.
- May preserve unsupported SMB or OS-specific behavior.
- Reduces the application-facing protocol change.

Cons:

- Retains VM patching, anti-malware, capacity and failover operations.
- Adds licence, identity, backup and recovery complexity.
- Offers less managed-service benefit.

### Option 3 — Retain FileShare01 on premises temporarily

Keep the source share during coexistence and a bounded rollback period while PromoBatch runs
in Azure.

Pros:

- Minimizes immediate storage change.
- Simplifies initial rollback of the batch VM.
- Allows separate validation of compute and storage.

Cons:

- Introduces sustained hybrid latency and connectivity dependence.
- Does not provide a complete cloud migration exit.
- Extends the blast radius of legacy ownership and recovery gaps.

This option is transitional only and requires an expiry date, owner and decommission criterion.

### Option 4 — Prove that the dependency is absent

Remove FileShare01 from the PromoBatch target map if scripts, flow evidence and an observed run
demonstrate that no active dependency exists.

Pros:

- Eliminates unnecessary storage and hybrid connectivity.
- Simplifies the security and recovery scope.

Cons:

- False absence can cause a runtime failure or incomplete business processing.
- Requires stronger proof than a stale CMDB record.

## Comparison Criteria

| Criterion | Azure Files | VM file server | Temporary source | Prove absent |
| --- | --- | --- | --- | --- |
| Constitution alignment | High | High with greater VM operations | Transitional | High if evidenced |
| Functional parity | Unknown | Expected high | Existing | N/A |
| SMB/identity compatibility | Must test | Must test | Known only after capture | Must disprove |
| I/O and latency | Must measure | Must measure | Must measure hybrid path | Must confirm no flow |
| Managed operations | High | Low | Low | Highest |
| Recovery complexity | Medium | High | High | None for this dependency |
| Reversibility | Medium | Medium | High during coexistence | High |
| Migration risk | Medium-High until validated | Medium | Low initially, high long term | High if proof is weak |

## Decision Outcome

We will use a two-stage decision:

1. **Gate the mapping:** do not declare FileShare01 present, absent or migrated and do not create
   Azure resources or firewall rules until D-01/G1-04 is closed.
2. **Prefer Azure Files conditionally:** if the dependency is confirmed and Azure Files passes
   identity, SMB, permissions, performance, integrity, security and recovery validation, migrate
   the required share to Azure Files over Private Endpoint.

If Azure Files fails a required validation, fall back to a VM file-server rehost with documented
exception rationale. Retention on premises is permitted only as a time-bounded coexistence
measure. If strong evidence proves no active dependency, remove FileShare01 from the target.

This is a conditional decision, not approval to implement.

## Required Validation

Before changing this ADR to `accepted`:

1. Identify the PromoBatch VM, script, cron user and exact share path.
2. Capture several representative runs with flow, direction, byte volume, session and latency.
3. Document SMB version, signing, encryption, locking, authentication and DNS behavior.
4. Export effective ACLs and identify the FileShare01 owner.
5. Classify data, retention requirements and legal/privacy controls.
6. Test an Azure Files proof in an isolated pre environment through Private Endpoint.
7. Validate Azure Files identity using the least-privilege model accepted by Identity/Security.
8. Compare AS-IS and TO-BE duration, I/O, success counts, checksums and error behavior.
9. Prove backup and restore of configuration and data against approved RPO/RTO/RCO.
10. Exercise coexistence and rollback, including incomplete files and double processing.

## Consequences

### Positive

- Prevents an unsupported storage mapping from becoming architecture.
- Establishes a measurable fallback and preserves reversibility.
- Reduces VM operations when Azure Files is demonstrably compatible.
- Produces auditable evidence for Gate B1 and later Gate B3.

### Negative

- Delays the target mapping and final cost estimate.
- Requires access to source scripts, network telemetry and a representative rehearsal.
- Azure Files validation may discover incompatibility and require VM-based fallback.

### Neutral

- The ultimate file-service implementation remains open until evidence is accepted.
- A temporary hybrid phase can be used without implying a permanent exception.

## Risks and Mitigations

| Risk | Mitigation |
| --- | --- |
| SMB/ACL incompatibility blocks Azure Files | Execute compatibility proof and retain VM fallback |
| Hybrid latency affects the nightly window | Measure during peak; set duration and latency limits |
| Partial files or duplicate processing corrupt output | Freeze semantics, checksums, counts and rollback reconciliation |
| Identity drift grants excessive access | Named service account, least privilege, rotation and owner |
| Restore passes only at storage level | Restore application config, identity, paths and data sequence |
| Temporary coexistence becomes permanent | ADR exception with owner, expiry date and exit criterion |

## Reversibility

The decision is reversible before Azure Files is promoted to production:

- No irreversible data deletion is permitted in the source.
- Source share access and rollback coexistence remain available through the agreed reversal deadline.
- If validation fails, recreate/retain the VM file-server path and restore DNS/routing/mounts to the
  source.
- Production rollback triggers include integrity mismatch, latency beyond the approved window,
  authentication failure, unrecoverable data state or failed restore.

After source decommissioning, reversal is no longer assumed and requires a separately approved
restoration plan.

## Owner and Approvals

| Role | Responsibility | Approval status |
| --- | --- | --- |
| Application Owner | Functional result, integrity and acceptance | Required |
| File Service Owner | Share ownership, ACL and operations | Required |
| Network Lead | Flow, DNS, routing and Private Endpoint | Required |
| Security/Identity Lead | Identity, least privilege, keys and exceptions | Required |
| Recovery Owner | Backup, restore and measured recovery | Required |
| Architect/Tech Lead | Decision and Constitution compliance | Required |
| Business Owner | RPO/RTO and data impact | Required |

## Constitution Compliance

| Article | Status |
| --- | --- |
| VIII-B | Compliant, conditional on Azure Files/VM rehost |
| XVI | Pending identity and network validation |
| XIV-D | Blocked pending approved recovery objectives |
| XVII | Compliant as a gated, evidence-based decision |
| XIX | Proposed; human approval pending |

## Links

- [Discovery review](../onprem/promobatch-discovery-review.md)
- [Dependency map](../onprem/promobatch-dependency-map.md)
- [Infrastructure inventory](../onprem/promobatch-infrastructure-inventory.md)
- [Performance baseline](../onprem/promobatch-performance-capacity-baseline.md)
- [Target requirements](../design/architecture/promobatch-target-requirements.md)
- [ADR-0001](ADR-0001-infrastructure-scope-and-migration-strategy.md)
- [ADR-0003](ADR-0003-security-observability-finops-reliability.md)
