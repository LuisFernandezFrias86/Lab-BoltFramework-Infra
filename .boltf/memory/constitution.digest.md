# Constitution Digest

> Generated from `.boltf/memory/refinement-states/merged-refinement.yaml` on 2026-12-01.
> Canonical source: `.boltf/memory/constitution.md` — read it for governance/amendments or any detail
> compressed here.

- **Project**: bolt-brown-infra (infrastructure-only, brownfield on-premises to Azure lift-and-shift)
- **Practice**: Apps & Infra
- **Active scope**: cloud-platform (backend and frontend deactivated)
- **Excluded articles**: VIII Containers, VIII-C Aspire, XIV GitOps (Kubernetes-only)

## cloud-platform

### HIGH criticality

**Article VIII-B — Infrastructure Scope & Workload Strategy**

- Scope: workload infrastructure only, on an existing platform/landing zone (Landing Zone out of scope).
- Compute: Virtual Machines only (rehost). No App Services, Container Apps, AKS or serverless.
- Data: SQL Server on VMs (no Azure SQL PaaS); Storage Accounts / Azure Files for shares and SFTP.
- Integration: none.
- Deployment: modular IaC (shared modules + per-environment config: dev, pre, prod).
- Assumes an existing landing zone; networking and governance coordinated with the platform team.

**Article IX — Infrastructure as Code**

- Tool: Terraform (HCL).
- Layout: `infra/terraform/modules/{networking,compute,data,security}`,
  `infra/terraform/environments/{dev,pre,prod}.tfvars`, `infra/terraform/main.tf`.
- No uat, no k8s, no Bicep, no Landing Zone configuration.

**Article XI — CI/CD Pipeline**

- Platform: GitHub Actions.
- Infrastructure stages: IaC Lint (tflint), IaC Validation (`terraform plan`), Security Scan
  (Checkov / tfsec), Cost Estimation (Infracost), Compliance Check (Azure Policy).
- Deployment stages: Deploy Dev, Deploy Pre, Deploy Prod. Strategy: Rolling Update.
- Branching: GitHub Flow — `feature/<feature-slug>` branches into `main`.

**Article XVI — Security Policies**

- Network: Azure VNet, Private Endpoints enabled, no WAF.
- Data: Azure-managed keys at rest, TLS 1.2+ mandatory in transit, PII handled by encryption.
- Compliance: GDPR required; HIPAA, SOC 2, PCI-DSS not required.

**Article XIV-D — Disaster Recovery & Business Continuity**

- Applies to production / business-critical systems.
- Objectives: RPO and RTO approved by the Business Owner (values to be confirmed), RCO by the Tech Lead.
- Select ONE DR strategy per application tier: Backup & Restore, Pilot Light, Warm Standby or Active-Active.
- Azure capabilities: Azure VM → Azure Site Recovery; Storage → GRS (15-min RPO); SQL → geo-replication
  and failover groups.
- Backups: databases hourly logs / 35 days (prod); files daily snapshots / 30 days; IaC on every commit
  (Git); secrets exported quarterly to offline secure storage.
- Failover tests: DR drills quarterly (SEV-1 systems) or annually (SEV-2/3); measure actual RTO and update
  runbooks.
- A DR runbook is required per service (assess impact, declare incident, failover, validate, communicate,
  postmortem). Multi-region architecture documented per tier.

**Article XIX — Governance**

- Amendments: proposal by any member, Tech Lead + Architect review, majority approval of signatories,
  update the constitution and notify AI agents, semantic versioning.
- AI agents MUST read the constitution before any operation, validate decisions against it, FAIL operations
  that violate it, request an amendment for justified exceptions and log constitution checks.

### MEDIUM criticality

**Article X — Environments & Configuration**

- Environments: dev, pre, prod, all auto-deploy; UAT not enabled.
- Config: Azure App Configuration + Azure Key Vault. Secrets in Key Vault; local dev secrets in gitignored
  `.env` files. Feature flags: none.

**Article XII — Observability**

- Strategy: Azure-native (Azure Monitor, Log Analytics).
- Infrastructure monitoring: Azure Resource Health, Activity Logs (Azure Monitor), Diagnostics
  (Log Analytics), Azure Monitor Alerts.

**Article XIV-B — FinOps & Cost Management**

- Roles: FinOps Lead, engineering teams, product owners, executives.
- Mandatory tags enforced via Azure Policy: `Environment`, `CostCenter`, `Owner`, `Application`, `Project`.
- Budgets per subscription / resource group / tag; alerts at 50% (email), 80% (email + Teams),
  100% (escalation).
- Cost levers: Reservations (stable prod only), auto-shutdown of non-prod VMs, right-sizing,
  Azure Hybrid Benefit, storage tiering, delete orphaned disks; review Azure Advisor cost recommendations.
- KPIs tracked monthly (waste < 10%, reservation coverage > 70% for prod); showback/chargeback by tags;
  automate shutdowns, orphan clean-up and budget alerts.

**Article XIV-C — SRE & Reliability Engineering**

- SLI → SLO → SLA hierarchy; SLOs on 30-day rolling windows (for example API 99.9%, database 99.95%).
- Error budget = 100% − SLO; when exhausted: freeze feature releases, mandatory postmortem, prioritise
  reliability backlog, executive escalation.
- Toil reduction: automate manual repetitive work.
- Incidents: SEV-1 (< 15 min), SEV-2 (< 1 h), SEV-3 (< 4 h), SEV-4 (next business day); process is detect,
  triage, mitigate, resolve, blameless postmortem within 5 business days (SEV-1/2); on-call primary +
  secondary.
- Chaos engineering for resilience validation; capacity planning with thresholds (CPU warn 70% / critical
  85%, memory 75% / 90%, disk 80% / 95%) and 2x safety margin from load tests.

**Article XIII — Testing Standards (Infrastructure)**

- IaC lint (tflint), security scan (Checkov / tfsec), policy compliance (Azure Policy what-if),
  integration tests (Pester / Terratest), cost estimation (Infracost).

**Article XVII — Legacy & Migration (Infrastructure)**

- Brownfield on-premises to Azure migration; legacy source in `legacy/`.
- Strategy: lift-and-shift (rehost first) in controlled waves, pilot workload first; modernisation out of scope.
- Rules: support dependencies with evidence; do not migrate workloads with unknown owner, untested backup or
  unresolved critical dependency; every wave needs a cutover plan, Go/No-Go decision and viable rollback.
- Evidence governance: Constitution governs TO-BE; PID/00-07 are potentially incomplete AS-IS evidence. Every
  material claim records source, location, classification (`Confirmed`, `Reported`, `Conflicting`, `Unknown`,
  `Simulated`) and confidence (`High`, `Medium`, `Low`, `Unknown`). Keep gaps and contradictions visible; close
  contradictions and approval decisions only with stronger evidence or an explicit, traceable human decision.

### LOW criticality

- **Article XV — Project Structure**: Terraform workload template — `infra/terraform/`, `tests/{lint,security,post-deploy}`,
  `.github/workflows/infra-deploy.yml`, `docs/{architecture.md,runbooks/}`, `README.md`.
- **Article PA — Platform Standards**: use Azure Verified Modules (AVM) for Terraform infrastructure components.

## Skills

No skills provisioned (`.boltf/available-skills/` contains only README files).
