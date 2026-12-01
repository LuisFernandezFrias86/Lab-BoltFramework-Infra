---
id: ADR-0002
status: proposed
date: 2026-12-01
title: "Adopt Terraform with GitHub Actions and GitHub Flow for infrastructure delivery"
category: INFRA
decision_summary: "Use modular Terraform with AVM, GitHub Actions stages and rolling deploys through dev, pre and prod under GitHub Flow; prod auto-deploy is flagged for confirmation."
supersedes: []
superseded_by: []
---

# ADR-0002: Adopt Terraform with GitHub Actions and GitHub Flow for infrastructure delivery

## Status

Proposed. One element requires explicit confirmation: **auto-deploy to prod** (see
[Open items](#open-items)).

## Context and Problem Statement

The VM-based rehost defined in [ADR-0001](ADR-0001-infrastructure-scope-and-migration-strategy.md)
needs a repeatable, reviewable way to provision dev, pre and prod environments, with quality gates
for security and cost.

## Decision Drivers

- Constitution Articles IX, X, XI, XIII (infrastructure testing), XV and Platform Standards (PA).
- Consistent modules with per-environment configuration.
- Early detection of security, policy and cost issues.

## Considered Options

1. **Terraform (HCL) with modules and per-environment tfvars.**
2. Bicep.
3. Manual or portal-based provisioning.

## Decision Outcome

Chosen option: **1 - Terraform**, delivered by GitHub Actions.

### Infrastructure as Code (IX, PA)

- Tool: Terraform (HCL); Azure Verified Modules (AVM) for infrastructure components.
- Layout:

```text
infra/terraform/
  main.tf
  modules/{networking,compute,data,security}
  environments/{dev,pre,prod}.tfvars
```

- Not used: uat, k8s, Bicep, Landing Zone configuration.

### Project structure (XV)

```text
infra/terraform/
tests/{lint,security,post-deploy}
.github/workflows/infra-deploy.yml
docs/{architecture.md,runbooks/}
README.md
```

### Pipeline (XI, XIII)

| Stage            | Tool                   |
| ---------------- | ---------------------- |
| IaC Lint         | tflint                 |
| IaC Validation   | `terraform plan`       |
| Security Scan    | Checkov / tfsec        |
| Cost Estimation  | Infracost              |
| Compliance Check | Azure Policy (what-if) |
| Deploy Dev       | Terraform apply        |
| Deploy Pre       | Terraform apply        |
| Deploy Prod      | Terraform apply        |

Deployment strategy: **Rolling Update**. Integration tests use Pester or Terratest.

### Branching (XI)

GitHub Flow: short-lived `feature/<feature-slug>` branches merged into `main` through pull requests.

### Environments and configuration (X)

- dev, pre and prod are enabled and all auto-deploy per the constitution; UAT is not enabled.
- Azure App Configuration for settings and Azure Key Vault for secrets; local development secrets
  in gitignored `.env` files. No feature flags.

### Open items

- **Prod auto-deploy needs confirmation.** The constitution marks prod as auto-deploy, which removes
  a manual approval gate for production changes. Confirm with the Tech Lead whether a protected
  GitHub Environment with required reviewers is wanted; if so, amend Article X (Article XIX).

### Consequences

- Good: one declarative toolchain, shift-left security and cost checks, consistent environments.
- Bad: Terraform state management and AVM version pinning require care.
- Bad: auto-deploy to prod raises blast-radius risk until confirmed or mitigated.

## Constitution Compliance

| Article | Status                                 |
| ------- | -------------------------------------- |
| IX      | Compliant                              |
| X       | Compliant; prod auto-deploy to confirm |
| XI      | Compliant                              |
| XIII    | Compliant                              |
| XV      | Compliant                              |
| PA      | Compliant                              |

## Links

- [Constitution](../../.boltf/memory/constitution.md)
- [ADR-0001](ADR-0001-infrastructure-scope-and-migration-strategy.md)
- [ADR-0003](ADR-0003-security-observability-finops-reliability.md)
