# 05 \- Stakeholder Interview Notes

**Status:** Simulated interview notes · statements are not automatically confirmed

## Retail Operations

- Stores rely on StoreOps during normal trading and need a clearly communicated outage window.
- Several store representatives state that PrintHub is used every day.
- The CMDB description of PrintHub as low criticality may not reflect operational dependence.
- Store availability for user acceptance testing has not been scheduled.

## Supply Chain IT

- SupplierFiles exchanges files with an external partner through SFTP.
- Transfer windows and partner support contacts need confirmation.
- Changes to IP allowlists or SSH keys may require external lead time.

## Marketing Technology

- PromoBatch runs at night and is considered medium criticality.
- The service inventory states that it has no dependencies.
- An administrator reports that the batch scripts read from a shared SMB path.
- Ownership of that file share has not been confirmed.

## Business Intelligence

- SalesReports depends on StoreOps data.
- Reporting peaks occur around scheduled business reporting periods.
- The complete list of SSRS data sources has not been validated.

## Infrastructure Operations

- Monitoring coverage is partial.
- Some access is shared through the jump server.
- Backups are reported as successful, but recent restore evidence has not been produced.
- Several operational procedures rely on experienced individuals rather than documented runbooks.

## Business continuity discussion

- One existing document states an RPO of 24 hours.
- A Product Owner expects recovery to within one hour.
- No approved RPO/RTO baseline is included in the source package.

