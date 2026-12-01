# 07 \- AS\-IS Topology and Interface Notes

**Status:** Simulated high\-level view · not an authoritative architecture diagram

## Current\-state outline

```PlainText
Stores and offices
        |
        | corporate / site connectivity
        v
+--------------------+        +--------------------+
| Data Centre A      |        | Data Centre B      |
|                    |        |                    |
| StoreOps           |<------>| Replication / DR   |
| SalesReports       |        | Selected services  |
| SupplierFiles      |        |                    |
| PromoBatch         |        +--------------------+
| LegacyPortal       |
| PrintHub           |
| SQL Server VMs     |
| FileShare01        |
+---------+----------+
          |
          +---- AD DS / DNS
          +---- SMTP Relay
          +---- External SFTP provider
          +---- Store printing endpoints
          +---- Monitoring and security tooling
```

## Shared services

- Active Directory Domain Services and DNS.
- SMTP relay.
- FileShare01 and other file services.
- Monitoring platform with partial coverage.
- Security agents with incomplete estate coverage.
- Shared jump server for administration.
- Backup infrastructure and nightly replication.

## Known interfaces

- StoreOps to SQL Server and AD DS.
- SalesReports to StoreOps data sources.
- SupplierFiles to an external SFTP provider.
- PromoBatch to FileShare01.
- LegacyPortal to SMTP Relay.
- PrintHub to store printing endpoints.

## Unknowns requiring validation

- Exact workload\-to\-host allocation.
- Complete network paths and firewall requirements.
- Complete DNS dependencies.
- Direction and business impact for every data flow.
- Additional undocumented shared services.
- Coexistence latency constraints during migration waves.
- Physical or local dependencies affecting PrintHub.

