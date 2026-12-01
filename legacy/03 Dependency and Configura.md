# 03 \- Dependency and Configuration Evidence

**Status:** Simulated initial evidence · unresolved and incomplete

## Known dependency observations

| Source | Destination | Protocol / port | Evidence available | Initial confidence | Open question |
| --- | --- | --- | --- | --- | --- |
| StoreOps | SQL\-STORE | TCP 1433 | Connection string and one traffic capture | High | Are there secondary database endpoints? |
| StoreOps | AD DS | Kerberos / LDAP | Configuration and successful login test | High | Which domain controllers and DNS paths are required? |
| SupplierFiles | External supplier | SFTP | Scheduled jobs and selected logs | High | Are partner IP allowlists and keys current? |
| SalesReports | StoreOps database | SQL | SSRS data\-source configuration | High | Are there additional report data sources? |
| PromoBatch | FileShare01 | SMB | Script reference and partial log | Medium | Who owns the share and what is the data direction? |
| LegacyPortal | SMTP Relay | SMTP | Configuration file only | Medium | Has the relay path been tested recently? |
| PrintHub | Store devices | Printing protocols not confirmed | Stakeholder interview only | Low | Which stores use the service and how frequently? |

## Configuration observations

- Several scripts may contain hard\-coded paths or IP addresses.
- Service accounts are referenced, but the account inventory and ownership are incomplete.
- The jump server reportedly uses shared administrative access.
- Certificate expiry and renewal ownership are not fully documented.
- Monitoring and security\-agent coverage is partial.
- Some batch and file\-transfer activities depend on operational knowledge not captured in runbooks.

## Evidence not supplied

- Complete firewall\-rule export.
- Authoritative network\-flow analysis.
- Full certificate and licence inventory.
- Complete service\-account and privilege mapping.
- Confirmed source/destination direction for every interface.
- Approved business\-impact statement for every dependency.

