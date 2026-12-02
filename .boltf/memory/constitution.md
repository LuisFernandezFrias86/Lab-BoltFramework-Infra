# Project Constitution

> **Project**: bolt-brown-infra
> **Generated**: 2026-12-01 11:30:00
> **Practice**: Apps & Infra
> **Active Scopes**: cloud-platform
> **Project Type**: infrastructure (brownfield, legacy source in `legacy/`)

---

# Final Constitution

This constitution contains only articles explicitly approved during refinement. Articles are ordered
by criticality (HIGH, MEDIUM, LOW).

# Scope: cloud-platform

## Article VIII-B: Infrastructure Scope & Workload Strategy

### Section 8B.1: Infrastructure Scope

- **Workload Infrastructure** — app-specific resources on an existing platform/landing zone (brownfield lift-and-shift). Landing Zone components are out of scope for this repository.

### Section 8B.3: Workload Infrastructure Components

- **Compute**: Virtual Machines only (rehost of Windows/Linux servers). No App Services, Container Apps, AKS or serverless.
- **Data**: SQL Server on VMs (compatibility preserved, no Azure SQL PaaS); Storage Accounts / Azure Files for file shares and SFTP data.
- **Integration**: none.

### Section 8B.4: Deployment Strategy

- **Modular approach** — shared IaC modules with environment-specific configuration (dev, pre, prod).

### Section 8B.5: Assumptions

- Assumes an existing landing zone or shared platform; networking and governance are coordinated with the platform team.

## Article IX: Infrastructure as Code

### Section 9.1: IaC Tool

- **Terraform** (HCL).

### Section 9.2: IaC Structure

```text
infra/
└── terraform/
    ├── modules/
    │   ├── networking/
    │   ├── compute/
    │   ├── data/
    │   └── security/
    ├── environments/
    │   ├── dev.tfvars
    │   ├── pre.tfvars
    │   └── prod.tfvars
    └── main.tf
```

Landing Zone configuration is out of scope: the platform is provided by the existing landing zone.

## Article XI: CI/CD Pipeline

### Section 11.1: CI/CD Platform

- **GitHub Actions**.

### Section 11.2: Pipeline Stages (Infrastructure)

| Stage                | Tool                |
| -------------------- | ------------------- |
| **IaC Lint**         | tflint              |
| **IaC Validation**   | terraform plan      |
| **Security Scan**    | Checkov / tfsec     |
| **Cost Estimation**  | Infracost           |
| **Compliance Check** | Azure Policy        |

Deployment stages: Deploy Dev, Deploy Pre, Deploy Prod.

### Section 11.3: Deployment Strategy

- **Rolling Update**.

### Section 11.4: Branch Strategy

- **GitHub Flow** — `feature/<feature-slug>` branches into `main`.

## Article XVI: Security Policies

### Section 16.1: Network Security

| Component                | Configuration |
| ------------------------ | ------------- |
| Virtual Network          | Azure VNet    |
| Private Endpoints        | Enabled       |
| Web Application Firewall | None          |

### Section 16.2: Data Protection

| Policy                | Value                      |
| --------------------- | -------------------------- |
| Encryption at Rest    | Azure-managed keys         |
| Encryption in Transit | TLS 1.2+ (mandatory)       |
| PII Handling          | Encryption                 |

### Section 16.3: Compliance Requirements

- **GDPR**: required. HIPAA, SOC 2 and PCI-DSS: not required.

## Article XIV-D: Disaster Recovery & Business Continuity

> **📋 Applies to**: Production systems, business-critical applications
> **⏭️ Skip if**: Non-production environments, disposable resources
> **References**: [Azure Business Continuity (Microsoft)](https://learn.microsoft.com/azure/reliability/overview)

**Disaster Recovery (DR)** ensures business operations continue after catastrophic failures (region outage, data center failure, ransomware).

### Section 14D.1: Recovery Objectives

**Define DR Requirements**:

| Metric                                   | Definition                     | Typical Values                             | Approval       |
| ---------------------------------------- | ------------------------------ | ------------------------------------------ | -------------- |
| **RPO** (Recovery Point Objective)       | Max acceptable data loss       | 1 hour, 15 min, 0 (sync replication)       | Business Owner |
| **RTO** (Recovery Time Objective)        | Max acceptable downtime        | 4 hours, 1 hour, < 5 min                   | Business Owner |
| **RCO** (Recovery Consistency Objective) | Data consistency after restore | Eventually consistent, strongly consistent | Tech Lead      |

**Cost vs Tolerance**:

```text
Higher Availability = Higher Cost

RPO 0, RTO < 5 min → Active-Active multi-region ($$$$)
RPO 1 hour, RTO 4 hours → Backup + warm standby ($$$)
RPO 24 hours, RTO 24 hours → Cold standby ($)
```

### Section 14D.2: DR Strategies

Select ONE per application tier:

#### Strategy 1: Backup & Restore (Lowest Cost)

- **RPO**: 1-24 hours
- **RTO**: 4-24 hours
- **Cost**: $
- **Implementation**: Automated backups to geo-redundant storage
- **Use case**: Non-critical applications, dev/uat environments

#### Strategy 2: Pilot Light (Warm Standby)

- **RPO**: 15 minutes - 1 hour
- **RTO**: 1-4 hours
- **Cost**: $$
- **Implementation**: Minimal DR site (database replicas, scaled-down compute), scale up on failover
- **Use case**: Business applications with moderate RTO requirements

#### Strategy 3: Warm Standby (Active-Passive)

- **RPO**: < 15 minutes
- **RTO**: < 1 hour
- **Cost**: $$$
- **Implementation**: Fully provisioned DR site (50-100% capacity), auto-failover configured
- **Use case**: High-availability applications, customer-facing services

#### Strategy 4: Active-Active (Multi-Region)

- **RPO**: 0 (continuous replication)
- **RTO**: < 5 minutes (automatic failover)
- **Cost**: $$$$
- **Implementation**: Traffic split across regions, data synced bi-directionally
- **Use case**: Mission-critical systems, SLA > 99.99%

### Section 14D.3: Azure DR Capabilities by Service

| Service                | DR Capability                      | Configuration                                            |
| ---------------------- | ---------------------------------- | -------------------------------------------------------- |
| **Azure SQL Database** | Active geo-replication             | Secondary replica in paired region, auto-failover groups |
| **Azure Cosmos DB**    | Multi-region writes                | Enable multi-region replication, automatic failover      |
| **Azure Storage**      | GRS (Geo-Redundant Storage)        | Data replicated to paired region, 15-min RPO             |
| **Azure VM**           | Azure Site Recovery (ASR)          | Replicate VMs to secondary region, orchestrated failover |
| **AKS**                | Multi-cluster + Traffic Manager    | Deploy to 2+ regions, use Azure Front Door for routing   |
| **App Service**        | Traffic Manager + Deployment Slots | Primary + secondary region, DNS-based failover           |

### Section 14D.4: Backup Strategy

**Backup Frequency**:

| Data Type                | Backup Frequency        | Retention              | Storage              |
| ------------------------ | ----------------------- | ---------------------- | -------------------- |
| **Databases**            | Hourly transaction logs | 35 days (prod)         | GRS (Azure Backup)   |
| **File Storage**         | Daily snapshots         | 30 days                | ZRS/GRS (Azure Blob) |
| **Infrastructure (IaC)** | On every commit         | Indefinite (Git)       | GitHub/Azure Repos   |
| **Secrets**              | Manual export quarterly | Offline secure storage | Key Vault + HSM      |

**Azure Backup Configuration**:

```bash
# Enable automated backups for Azure SQL
az sql db show --resource-group rg-prod --server sql-prod --name db-app --query "retentionDays"
# Default: 7 days, max 35 days

# Create backup policy for VMs (Azure Site Recovery)
az backup policy create \
  --resource-group rg-backup \
  --vault-name vault-prod \
  --policy '{
    "name": "DailyBackupPolicy",
    "schedulePolicy": {
      "scheduleRunFrequency": "Daily",
      "scheduleRunTimes": ["2024-02-27T02:00:00Z"]
    },
    "retentionPolicy": {
      "dailySchedule": { "retentionDuration": { "count": 30, "durationType": "Days" } }
    }
  }'
```

### Section 14D.5: Failover Testing

**DR Drills** - Test failover procedures quarterly (SEV-1 systems) or annually (SEV-2/3).

**Test Plan**:

1. **Announce drill** - Schedule during low-traffic window, notify stakeholders
2. **Trigger failover** - Execute failover to DR region (manual or automated)
3. **Validate services** - Check all components functional in DR site
4. **Measure RTO** - Record actual failover time vs target
5. **Fail back** - Return to primary region (if applicable)
6. **Document results** - Update runbooks with lessons learned

**Azure SQL Failover Test**:

```bash
# Trigger failover to secondary region (Azure SQL Failover Group)
az sql failover-group set-primary \
  --name sql-failover-group \
  --resource-group rg-prod \
  --server sql-prod-secondary

# Verify new primary
az sql failover-group show --name sql-failover-group --resource-group rg-prod --server sql-prod-secondary
```

### Section 14D.6: Multi-Region Architecture

**Active-Active Pattern** (Azure Front Door + multiple AKS clusters):

```mermaid
graph TB
    AFD["🌐 Azure Front Door (Global Load Balancer)<br/>- Priority-based routing<br/>- Health probes every 30 seconds"]

    subgraph RegionEast["🌎 Region: East US"]
        AKS1["☸️ AKS Cluster (Primary)<br/>Traffic: 80%"]
        SQL1["🗄️ Azure SQL (Primary)"]
        AKS1 --> SQL1
    end

    subgraph RegionWest["🌍 Region: West Europe"]
        AKS2["☸️ AKS Cluster (DR)<br/>Traffic: 20%"]
        SQL2["🗄️ Azure SQL (Secondary)"]
        AKS2 --> SQL2
    end

    AFD --> AKS1
    AFD --> AKS2
    SQL1 -.->|"Active geo-replication"| SQL2

    style AFD fill:#0078d4,stroke:#005a9e,stroke-width:3px,color:#fff
    style RegionEast fill:#e1f5ff,stroke:#01579b,stroke-width:2px
    style RegionWest fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style AKS1 fill:#4caf50,stroke:#2e7d32,color:#fff
    style AKS2 fill:#ff9800,stroke:#e65100,color:#fff
    style SQL1 fill:#2196f3,stroke:#1565c0,color:#fff
    style SQL2 fill:#9c27b0,stroke:#6a1b9a,color:#fff
```

**Failover Logic**:

- If primary region health < 50% → Route 100% traffic to secondary
- If primary region restored → Gradual traffic shift (20% → 50% → 80%)

### Section 14D.7: Runbook for Disaster Recovery

**Runbook Template**:

````markdown
# DR Runbook: [Service Name]

## Pre-Requisites

- Access to Azure Portal with Contributor role
- PagerDuty/on-call access
- Incident communication channel (Teams/Slack)

## Failover Steps

### 1. Assess Impact

- Check Azure Service Health: https://status.azure.com/
- Verify primary region health (Azure Monitor dashboard)
- Estimate RPO data loss (query last replicated transaction timestamp)

### 2. Declare Incident

- Create SEV-1 incident in PagerDuty
- Notify: Engineering Lead, Product Owner, Customer Support

### 3. Execute Failover

```bash
# Azure SQL failover
az sql failover-group set-primary --name sql-fg --resource-group rg-dr --server sql-dr

# AKS traffic shift (Azure Front Door)
az network front-door routing-rule update --name default-rule --front-door-name fd-global --resource-group rg-global --backend-pool pool-dr

# Verify services
curl https://api.example.com/health
```

### 4. Validate Services

- [ ] API health check returns 200 OK
- [ ] Database connections successful
- [ ] Background jobs running
- [ ] Monitoring dashboards show green metrics

### 5. Communicate Status

- Post to status page: "Failover to DR region completed. Services restored."
- Notify customers if SLA breach occurred

### 6. Postmortem

- Schedule postmortem within 3 business days
- Update runbook with lessons learned
````

## Article XIX: Governance 🔄

> **📋 Applies to**: ALL project types

### Section 19.1: Constitution Amendments

1. **Proposal**: Any team member may propose amendments
2. **Review**: Tech Lead + Architect review required
3. **Approval**: Majority approval from signatories
4. **Implementation**: Update constitution + notify AI agents
5. **Versioning**: Semantic versioning (MAJOR.MINOR.PATCH)

### Section 19.2: AI Agent Compliance

All AI agents operating in this project MUST:

1. **Read** this constitution before any operation
2. **Validate** all decisions against constitution principles
3. **FAIL** operations that violate constitution
4. **Request** amendment for justified exceptions
5. **Log** all constitution checks for audit

## Article X: Environments & Configuration

### Section 10.1: Environment Strategy

| Environment | Enabled | Auto-Deploy |
| ----------- | ------- | ----------- |
| **dev**     | Yes     | Yes         |
| **pre**     | Yes     | Yes         |
| **prod**    | Yes     | Yes         |

UAT is not enabled.

### Section 10.2: Configuration Management

- **Azure App Configuration + Azure Key Vault**.

### Section 10.3: Secrets Management

- Connection strings, API keys and certificates are stored in Azure Key Vault.
- Local development secrets: `.env` files (gitignored).

### Section 10.4: Feature Flags

- None.

## Article XII: Observability

### Section 12.1: Observability Strategy

- **Azure-Native** — Azure Monitor and Log Analytics.

### Section 12.3: Infrastructure Monitoring

| Component       | Tool                  |
| --------------- | --------------------- |
| Resource Health | Azure Resource Health |
| Activity Logs   | Azure Monitor         |
| Diagnostics     | Log Analytics         |
| Alerts          | Azure Monitor Alerts  |

## Article XIV-B: FinOps & Cost Management

> **📋 Applies to**: ALL Azure projects (Infrastructure and Application teams)
> **⏭️ Skip if**: POC/demo projects with no budget constraints
> **References**: [FinOps on Azure (Microsoft)](https://learn.microsoft.com/azure/cost-management-billing/finops/)

**FinOps** (Financial Operations) is a cultural practice that brings financial accountability to cloud spending through collaboration between Finance, Engineering, and Business teams.

### Section 14B.1: FinOps Team Structure

**Roles & Responsibilities**:

| Role                  | Responsibility                                       | Stakeholder      |
| --------------------- | ---------------------------------------------------- | ---------------- |
| **FinOps Lead**       | Define cost policies, review budgets, cost reporting | Finance/IT       |
| **Engineering Teams** | Tag resources, optimize workloads, forecast capacity | DevOps/Eng       |
| **Product Owners**    | Prioritize cost vs features, approve spending        | Product/Business |
| **Executives**        | Set budget constraints, approve reservations         | C-Level          |

**Recommended Team Size**: 1 FinOps Lead per 20-50 engineers.

### Section 14B.2: Cost Visibility & Tagging Strategy

**Mandatory Tags** (enforced via Azure Policy):

| Tag           | Purpose                        | Example           |
| ------------- | ------------------------------ | ----------------- |
| `Environment` | Separate dev/uat/prod costs    | `prod`            |
| `CostCenter`  | Chargeback to business unit    | `marketing`       |
| `Owner`       | Team responsible for resources | `platform-team`   |
| `Application` | Group resources by app         | `customer-portal` |
| `Project`     | Track project budgets          | `project-phoenix` |

**Azure Policy Tag Enforcement**:

```bicep
// Bicep: Require tags on resource groups
resource tagPolicy 'Microsoft.Authorization/policyAssignments@2023-04-01' = {
  name: 'enforce-tags'
  properties: {
    policyDefinitionId: '/providers/Microsoft.Authorization/policyDefinitions/96670d01-0a4d-4649-9c89-2d3abc0a5025'
    parameters: {
      tagName: {
        value: 'CostCenter'
      }
    }
  }
}
```

### Section 14B.3: Budgets & Alerts

**Budget Configuration**:

- [ ] **Per Subscription** - Total spend cap per environment
- [ ] **Per Resource Group** - Budget per application/team
- [ ] **Per Tag** - Track spending by cost center/project

**Alert Thresholds** (Azure Cost Management):

| Threshold          | Action                     | Recipient                |
| ------------------ | -------------------------- | ------------------------ |
| **50% of budget**  | Email alert                | FinOps Lead + Team Lead  |
| **80% of budget**  | Email + Teams notification | Team + Product Owner     |
| **100% of budget** | Escalation                 | Executives + FinOps Lead |

**Example**:

```bash
# Create budget via Azure CLI
az consumption budget create \
  --budget-name "project-phoenix-monthly" \
  --amount 5000 \
  --time-grain Monthly \
  --start-date 2024-01-01 \
  --end-date 2024-12-31 \
  --resource-group "rg-project-phoenix" \
  --notifications "Actual_GreaterThan_80_Percent"={enabled:true,operator:GreaterThan,threshold:80,contactEmails:[team@example.com]}
```

### Section 14B.4: Cost Optimization Opportunities

**Compute Optimization**:

- [ ] **Azure Reservations** - 1-year or 3-year commitment (up to 72% savings on VMs, SQL)
- [ ] **Spot VMs** - Interruptible workloads (up to 90% discount for non-prod, batch jobs)
- [ ] **Auto-shutdown schedules** - Stop dev/uat VMs outside business hours
- [ ] **Right-sizing** - Analyze CPU/memory utilization, downgrade underutilized VMs
- [ ] **Azure Hybrid Benefit** - Use existing Windows Server/SQL licenses (save 40-49%)

**Storage Optimization**:

- [ ] **Tiering** - Move cold data to Cool/Archive tiers (up to 80% cheaper)
- [ ] **Lifecycle policies** - Auto-transition blobs to lower-cost tiers
- [ ] **Delete unused disks** - Orphaned managed disks from deleted VMs
- [ ] **Geo-redundancy review** - Downgrade from GRS to LRS if not needed

**Database Optimization**:

- [ ] **Serverless Azure SQL** - Auto-pause during inactivity (dev/uat databases)
- [ ] **Reserved Capacity** - 1-year/3-year for prod databases (up to 65% savings)
- [ ] **Elastic Pools** - Share resources across multiple databases

**Networking Optimization**:

- [ ] **Review NAT Gateway usage** - $0.045/hour + data processing fees
- [ ] **Consolidate Public IPs** - $0.005/hour per IP ($3.65/month)
- [ ] **ExpressRoute commitment** - Reservations for predictable bandwidth

### Section 14B.5: Azure Advisor Cost Recommendations

**Azure Advisor** provides automated cost optimization recommendations:

- Idle VMs (low CPU/memory usage) → Resize or delete
- Unattached disks → Delete orphaned managed disks
- Reserved Instances recommendations → Save 30-70% on predictable workloads
- ExpressRoute circuits with low bandwidth usage → Downgrade SKU

**Implementation**:

```bash
# Get Advisor recommendations via Azure CLI
az advisor recommendation list --category Cost --output table

# Example automation: Auto-shutdown idle VMs
az vm auto-shutdown -g rg-dev -n vm-dev-01 --time 1800  # 6 PM daily
```

### Section 14B.6: FinOps Metrics & KPIs

**Track Monthly**:

| Metric                         | Formula                                           | Target                |
| ------------------------------ | ------------------------------------------------- | --------------------- |
| **Cost per Customer**          | Total Cost / # Active Customers                   | Decreasing trend      |
| **Cost per Transaction**       | Total Cost / # Transactions                       | < $0.10               |
| **Cloud Spend Growth Rate**    | (Current Month - Previous Month) / Previous Month | < Revenue Growth Rate |
| **Waste Percentage**           | (Idle Resources Cost) / Total Cost                | < 10%                 |
| **Reserved Instance Coverage** | Reserved Cost / Total Eligible Cost               | > 70% for prod        |

**Dashboard**: Use Azure Cost Management Power BI connector or Grafana.

### Section 14B.7: Commitment-Based Discounts

**Azure Reservations**:

- **1-year term**: 20-40% discount
- **3-year term**: 40-72% discount
- **Applicable to**: VMs, SQL Database, Cosmos DB, App Service, Data Factory

**Purchasing Strategy**:

- Analyze last 6 months of usage (Azure Advisor recommendations)
- Purchase Reservations for **stable prod workloads** only (not dev/uat)
- Start with 1-year commitments, upgrade to 3-year after validating stability

**Example**:

```bash
# Purchase 1-year VM reservation
az reservations reservation-order purchase \
  --reservation-order-id "/providers/Microsoft.Capacity/reservationOrders/..." \
  --sku "Standard_D2s_v3" \
  --location "eastus" \
  --quantity 10 \
  --term P1Y  # 1 year
```

### Section 14B.8: Chargeback & Showback

**Showback** - Inform teams of their costs (no billing):

- Monthly reports per team/application/cost center
- Use Azure Cost Management workbooks

**Chargeback** - Bill teams for actual consumption:

- Requires Finance approval and internal billing system
- Use tags (CostCenter, Application) to allocate costs
- Export cost data to ERP/billing system via Azure Cost Management API

**Implementation**:

```powershell
# Export cost data for chargeback
az costmanagement query `
  --type Usage `
  --dataset-filter "{\"and\":[{\"dimensions\":{\"name\":\"ResourceGroup\",\"operator\":\"In\",\"values\":[\"rg-marketing\"]}}]}" `
  --timeframe MonthToDate `
  --dataset-aggregation "{\"totalCost\":{\"name\":\"Cost\",\"function\":\"Sum\"}}"
```

### Section 14B.9: FinOps Automation

**Automated Actions**:

- [ ] **Auto-shutdown dev/uat VMs** - Azure Automation runbooks
- [ ] **Delete unattached disks** - Weekly Azure Function
- [ ] **Move blobs to Archive tier** - Lifecycle policies
- [ ] **Alert on budget overruns** - Action Groups → Logic Apps → Teams/Slack

**Example Azure Function (Delete Orphaned Disks)**:

```csharp
[FunctionName("DeleteOrphanedDisks")]
public static async Task Run([TimerTrigger("0 0 2 * * 0")] TimerInfo timer, ILogger log) {
    var disks = await GetUnattachedDisks();
    foreach (var disk in disks) {
        if (disk.IdleDays > 30) {
            await DeleteDisk(disk.Id);
            log.LogInformation($"Deleted orphaned disk: {disk.Name}");
        }
    }
}
```

## Article XIV-C: SRE & Reliability Engineering

> **📋 Applies to**: Production applications, business-critical systems
> **⏭️ Skip if**: Internal tools, prototypes, dev-only environments
> **References**: [SRE with Azure (Microsoft)](https://learn.microsoft.com/azure/architecture/framework/devops/principles)

**Site Reliability Engineering (SRE)** ensures systems are reliable, scalable, and maintainable through engineering practices: SLOs, error budgets, toil reduction, and incident management.

### Section 14C.1: Service Level Objectives (SLOs)

**SLI → SLO → SLA Hierarchy**:

- **SLI** (Service Level Indicator) - Quantitative measure (e.g., request success rate, latency p95)
- **SLO** (Service Level Objective) - Internal target (e.g., 99.9% success rate)
- **SLA** (Service Level Agreement) - External commitment with penalties (e.g., 99.95% uptime)

**SLO Definition**:

| Service     | SLI                         | SLO Target | Measurement Window    |
| ----------- | --------------------------- | ---------- | --------------------- |
| API Gateway | Success rate (HTTP 2xx/3xx) | 99.9%      | 30-day rolling window |
| Web App     | Latency p95                 | < 500ms    | 30-day rolling window |
| Database    | Availability                | 99.95%     | 30-day rolling window |

**SLO Formula**:

```text
SLO = (Good Events / Total Events) × 100%

Example:
- Total requests: 1,000,000
- Failed requests (5xx): 500
- Success rate: (999,500 / 1,000,000) × 100% = 99.95% ✅ (meets 99.9% SLO)
```

### Section 14C.2: Error Budgets

**Error Budget** - Allowable downtime/failures before SLO is violated.

**Calculation**:

```text
Error Budget = 100% - SLO

Example (99.9% SLO over 30 days):
- Allowable downtime: 0.1% × 30 days = 0.03 days = 43 minutes
- If actual downtime = 20 minutes → 23 minutes remaining
- If actual downtime = 50 minutes → Budget exceeded ❌
```

**Policy** (when error budget exhausted):

- [ ] **Freeze feature releases** - Focus on reliability improvements only
- [ ] **Mandatory postmortem** - Root cause analysis required
- [ ] **Prioritize reliability backlog** - Fix known issues before new features
- [ ] **Executive escalation** - Inform leadership of reliability breach

**Monitoring Error Budgets**:

```kusto
// Azure Monitor KQL: Calculate error budget consumption
requests
| where timestamp > ago(30d)
| summarize
    TotalRequests = count(),
    FailedRequests = countif(resultCode >= 500)
| extend
    SuccessRate = (TotalRequests - FailedRequests) * 100.0 / TotalRequests,
    SLO = 99.9,
    ErrorBudgetConsumed = 100 - SuccessRate,
    ErrorBudgetRemaining = SLO - (100 - SuccessRate)
| project SuccessRate, ErrorBudgetConsumed, ErrorBudgetRemaining
```

### Section 14C.3: Toil Reduction

**Toil** - Manual, repetitive, automatable work that doesn't add long-term value.

**Examples of Toil**:

- Manually restarting crashed services
- Manual deployment steps (copy-paste commands)
- Ticket-driven provisioning (create VM, create database)
- Manual log analysis for known issues

**Toil Reduction Strategies**:

- [ ] **Automate incident response** - Auto-restart failed pods (Kubernetes liveness probes)
- [ ] **Self-service infrastructure** - Developers provision via IaC (Terraform, Bicep)
- [ ] **Automate monitoring alerts** - Azure Monitor Action Groups → runbooks
- [ ] **Reduce alert noise** - Consolidate duplicate alerts, use smart grouping

**Goal**: Limit toil to < 50% of engineer time (Google SRE guideline).

### Section 14C.4: Incident Management

**Incident Severity Levels**:

| Severity             | Definition                           | Response Time     | Escalation                       |
| -------------------- | ------------------------------------ | ----------------- | -------------------------------- |
| **SEV-1 (Critical)** | Complete service outage, data loss   | < 15 minutes      | Immediate executive notification |
| **SEV-2 (High)**     | Degraded performance, partial outage | < 1 hour          | On-call engineer + manager       |
| **SEV-3 (Medium)**   | Minor impact, workaround available   | < 4 hours         | Standard on-call rotation        |
| **SEV-4 (Low)**      | No user impact, cosmetic issues      | Next business day | Backlog prioritization           |

**Incident Response Process**:

1. **Detection** - Automated alert (Azure Monitor) or user report
2. **Triage** - On-call engineer assesses severity
3. **Mitigation** - Quick fix (rollback, scale up, restart service)
4. **Resolution** - Root cause fix deployed
5. **Postmortem** - Blameless analysis within 5 business days (SEV-1/2)

**On-Call Rotation**:

- [ ] **Follow-the-sun** - Rotate across time zones (24/7 coverage)
- [ ] **Primary + Secondary** - Escalation path if primary unavailable
- [ ] **On-call compensation** - Stipend or time-off for on-call duty

### Section 14C.5: Postmortem Process

**Blameless Postmortem** - Focus on systems, not individuals.

**Template**:

```markdown
# Incident Postmortem: [Date] - [Service] Outage

## Summary

- **Incident Date**: 2024-02-27
- **Duration**: 45 minutes
- **Severity**: SEV-1
- **Impact**: 100% of users unable to access API

## Timeline

| Time  | Event                                          |
| ----- | ---------------------------------------------- |
| 14:00 | Deploy v1.2.3 to production                    |
| 14:05 | Alerts: HTTP 500 errors spike to 100%          |
| 14:10 | On-call engineer paged                         |
| 14:15 | Identified: database connection pool exhausted |
| 14:20 | Mitigation: Rolled back to v1.2.2              |
| 14:30 | Service restored, error rate < 0.1%            |

## Root Cause

Database connection leak introduced in v1.2.3 (missing `.Dispose()` call).

## Action Items

| Action                                                | Owner          | Deadline   |
| ----------------------------------------------------- | -------------- | ---------- |
| Add connection leak test to CI pipeline               | @jane          | 2024-03-05 |
| Increase connection pool size (short-term mitigation) | @john          | 2024-02-28 |
| Implement connection pool monitoring                  | @platform-team | 2024-03-10 |

## Lessons Learned

- ✅ **What went well**: Rollback executed quickly (10 minutes)
- ❌ **What went poorly**: No automated rollback on error rate spike
- 🔧 **Improvement**: Enable auto-rollback in deployment pipeline
```

### Section 14C.6: Chaos Engineering

**Chaos Engineering** - Intentionally inject failures to test system resilience.

**Tools**:

- [ ] **Azure Chaos Studio** - Managed service for Azure resources
- [ ] **Chaos Mesh** - Kubernetes chaos experiments
- [ ] **Gremlin** - SaaS chaos engineering platform

**Example Experiments**:

- **Kill random pods** - Test Kubernetes auto-recovery
- **Introduce network latency** - Validate timeout handling
- **Simulate AZ failure** - Test multi-zone resilience
- **Database failover** - Validate connection retry logic

**Implementation (Azure Chaos Studio)**:

```bash
# Create experiment: Kill 50% of pods in namespace
az chaos experiment create \
  --name "kill-pods-experiment" \
  --resource-group "rg-chaos" \
  --experiment-file chaos-experiment.json

# chaos-experiment.json
{
  "steps": [{
    "name": "kill-pods",
    "branches": [{
      "name": "kill-branch",
      "actions": [{
        "type": "continuous",
        "duration": "PT5M",  # 5 minutes
        "parameters": [{
          "key": "podKillPercentage",
          "value": "50"
        }],
        "selectorId": "aks-cluster-selector"
      }]
    }]
  }]
}
```

### Section 14C.7: Capacity Planning

**Capacity Management** - Ensure sufficient resources for current + future demand.

**Forecast Methods**:

- [ ] **Trend Analysis** - Extrapolate from historical growth (linear, exponential)
- [ ] **Business-Driven** - Product roadmap (new features, customer launches)
- [ ] **Load Testing** - Determine breaking point, plan for 2x safety margin

**Capacity Metrics to Track**:

| Resource | Metric          | Warning Threshold | Critical Threshold |
| -------- | --------------- | ----------------- | ------------------ |
| CPU      | Utilization     | > 70%             | > 85%              |
| Memory   | Utilization     | > 75%             | > 90%              |
| Disk     | IOPS usage      | > 80%             | > 95%              |
| Database | DTU/vCore usage | > 70%             | > 85%              |

**Auto-Scaling Strategy**:

- [ ] **Horizontal (Scale Out)** - Add more pods/VMs (preferred for stateless apps)
- [ ] **Vertical (Scale Up)** - Increase VM size (for stateful databases)
- [ ] **Scheduled Scaling** - Pre-scale before known traffic spikes (Black Friday)

## Article XIII: Testing Standards (Infrastructure)

### Section 13.4: Infrastructure Testing (if Infrastructure scope)

| Test Type         | Tool                   | Purpose                    |
| ----------------- | ---------------------- | -------------------------- |
| IaC Lint          | Bicep linter / tflint  | Syntax and best practices  |
| Security Scan     | Checkov / tfsec        | Security misconfigurations |
| Policy Compliance | Azure Policy (what-if) | Governance validation      |
| Integration Test  | Pester / Terratest     | Post-deployment validation |
| Cost Estimation   | Infracost              | Budget validation          |

## Article XVII: Legacy & Migration (Infrastructure)

### Section 17.1: Migration Context

- **Brownfield** — on-premises to Azure migration of an existing estate (legacy source in `legacy/`).

### Section 17.2: Migration Strategy

- **Lift-and-shift (rehost first)** in controlled waves, starting with a pilot workload.
- Modernisation (PaaS, containerisation, refactoring) is out of scope and recorded separately.

### Section 17.3: Migration Rules

- Support dependencies with evidence rather than assumptions.
- Do not migrate workloads with an unknown owner, untested backup or unresolved critical dependency.
- Every wave requires a cutover plan, a Go/No-Go decision and a viable rollback.

### Section 17.4: Evidence Governance

- The Constitution governs the TO-BE. The Project Initiation Document and documents 00-07 are
  evidence of the AS-IS, potentially incomplete, and are not an architectural approval.
- Every material claim about the AS-IS must identify its source and location, classification
  (`Confirmed`, `Reported`, `Conflicting`, `Unknown` or `Simulated`), and confidence (`High`,
  `Medium`, `Low` or `Unknown`).
- Evidence from the laboratory is `Simulated`; it must not be treated as confirmed production data.
- Gaps, assumptions and contradictions must remain visible. Agents must not silently infer or
  complete missing information.
- A contradiction may be closed only through stronger evidence or an explicit, traceable human
  decision.
- Eligibility, architecture, recovery, exception, Go/No-Go and acceptance decisions must record
  the approver role, date, status and supporting evidence.

## Article XV: Project Structure Template (Infrastructure — Workload)

```text
project-root/
├── infra/
│   └── terraform/
│       ├── main.tf
│       ├── modules/
│       │   ├── networking/
│       │   ├── compute/
│       │   ├── data/
│       │   └── security/
│       └── environments/
│           ├── dev.tfvars
│           ├── pre.tfvars
│           └── prod.tfvars
├── tests/
│   ├── lint/
│   ├── security/
│   └── post-deploy/
├── .github/
│   └── workflows/
│       └── infra-deploy.yml
├── docs/
│   ├── architecture.md
│   └── runbooks/
└── README.md
```

## Article PA: Platform Standards

- **Azure Verified Modules (AVM)**: Use Terraform AVM modules for standardized, Microsoft-maintained infrastructure components.

---

# Provisioned Skills

No skills were provisioned into `.claude/skills/` for this scope: `.boltf/available-skills/` contains
only README files (no skill folders). Skills shipped by the installed plugins (for example
`skill-senior-devops`, `skill-security-policies-azure`, `skill-observability-azure`,
`skill-cicd-pipeline-azure`, `github-workflows`) remain available through the plugin system.

---

## Constitution Metadata

- **Generated**: 2026-12-01 11:30:00
- **Source**: Merged refinement from 1 scopes
- **Articles Included**: 14
- **Articles Excluded**: 3
- **Total Reviewed**: 17
- **Amendment**: Article XVII Section 17.4 approved by the project user in the laboratory session
  on 2026-12-01.

*Only articles with decision='include' or decision='modified' are present in this constitution.*
