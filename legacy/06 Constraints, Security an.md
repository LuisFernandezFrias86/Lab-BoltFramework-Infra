# 06 \- Constraints, Security and Change Windows

**Status:** Simulated initial constraints · approvals incomplete

## Scope constraints

- The engagement is infrastructure\-only and uses a Lift\-and\-Shift approach.
- Application refactoring, functional redesign, new business functionality, PaaS adoption and containerisation are outside scope.
- Minimum remediation is allowed only when required to migrate securely and operably.
- A real production migration is not performed during the learning journey.

## Change constraints

- Change windows must avoid agreed commercial peak periods.
- Store participation is required for selected user acceptance tests.
- External supplier changes may require lead time.
- DNS, routing and firewall changes require identified approval authority.
- The maximum acceptable production outage has not been approved for every workload.

## Security observations

- Shared administrative access is reported for the jump server.
- Service\-account ownership and privileges are incomplete.
- Monitoring and EDR coverage is partial.
- Certificate status and renewal ownership require validation.
- Firewall\-rule and outbound\-access requirements are not fully documented.
- Exceptions must have an owner, expiry date and formal acceptance.

## Landing Zone dependencies

The approved position must confirm management\-group and subscription placement, Azure Policy, region, naming and tagging, IP allocation, network topology, hybrid connectivity, DNS, routing, segmentation, privileged access, logging, monitoring, backup, patching and operational integration.

The source package does not provide final approved values for these decisions.

## Decision dependencies

- Network and security approvals are required before Wave 0 can exit.
- Backup restore evidence is required before Gate B3.
- PrintHub requires a migrate, retain or retire decision.
- Unresolved critical dependencies block migration planning.

