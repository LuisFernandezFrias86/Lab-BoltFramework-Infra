# 01 \- CMDB and Infrastructure Extract

**Status:** Simulated initial evidence · incomplete and potentially stale

**Client:** EuroRetail Nova S.A.

## Purpose

This extract represents the initial information available from CMDB records, infrastructure spreadsheets and administrator notes. The learner must validate ownership, criticality, lifecycle, configuration and migration relevance.

## Application records

| ID | Service / application | Reported owner | Reported criticality | Technology | Preliminary note |
| --- | --- | --- | --- | --- | --- |
| APP\-01 | StoreOps | Retail Applications | High | .NET Framework, IIS, SQL Server | Supports store back\-office processes. |
| APP\-02 | SupplierFiles | Supply Chain IT | Medium | Windows Service, SFTP | Exchanges files with an external supplier. |
| APP\-03 | SalesReports | Business Intelligence | High | SSRS, SQL Server | Reads data associated with StoreOps. |
| APP\-04 | PromoBatch | Marketing Technology | Medium | Java, Linux, cron | Nightly promotional processing. CMDB shows no dependencies. |
| APP\-05 | LegacyPortal | Corporate Applications | Medium | PHP, Apache | Certificate and version status require confirmation. |
| APP\-06 | PrintHub | End User Services | Low | Windows, print queues | CMDB describes the service as non\-critical. |

## Infrastructure summary

| Group | Recorded quantity | Recorded configuration | Data quality note |
| --- | --- | --- | --- |
| Windows application and middleware servers | 10 | 4–8 vCPU, 16–32 GB RAM | Last review date not recorded. |
| SQL Server virtual machines | 5 | Always On not enabled | Licence and restore status incomplete. |
| File\-service virtual machines | 2 | Approximately 12 TB | Inherited permissions and service identities. |
| Linux and batch virtual machines | 4 | Mixed supported versions | Patch status requires validation. |
| Monitoring server | 1 | Partial estate coverage | Alert ownership not recorded. |
| Jump server | 1 | Shared administrative access reported | Individual accountability requires review. |

## Data\-centre information

- Two on\-premises data\-centre locations are recorded.
- Total data across databases, shared files and logs is estimated at **18 TB**.
- Connectivity exists to stores, offices and external service providers.
- The exact workload\-to\-host mapping is incomplete.
- Hardware is reported to be approaching end of support, but asset lifecycle dates have not been supplied.

## Known data\-quality concerns

- Some owners are team names rather than accountable individuals.
- PrintHub criticality may conflict with actual store usage.
- PromoBatch dependencies appear incomplete.
- Shared administrative access is reported for the jump server.
- Database licence entitlement and support status are not included.
- The extract does not prove which components remain active.

