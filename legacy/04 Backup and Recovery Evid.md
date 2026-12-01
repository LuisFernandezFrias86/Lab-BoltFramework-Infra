# 04 \- Backup and Recovery Evidence

**Status:** Simulated initial evidence · restore validation incomplete

## Available statements

| Area | Reported position | Evidence supplied | Concern |
| --- | --- | --- | --- |
| SQL Server backups | Local backups plus nightly replication | Console status screenshots referenced but not included | No accepted recent restore evidence. |
| File services | Backup job reported successful | Job status extract | Restore duration for 12 TB is unknown. |
| Application servers | OS\-level protection reported | Policy name only | Configuration and application recovery sequence unclear. |
| Monitoring server | Included in infrastructure backup policy | Administrator statement | Recovery priority not defined. |
| Jump server | Backup status unknown | None | Replacement approach may be preferable. |

## Recovery requirements in conflict

- A disaster\-recovery document reportedly states an RPO of **24 hours** for one service group.
- A Product Owner expects an RPO of **1 hour**.
- No approved decision resolving the difference is included.
- RTO expectations are not consistently recorded by workload.

## Known gaps

- Last successful restore date and evidence.
- Measured restore time by workload and data set.
- Backup retention and legal or audit requirements.
- Application\-consistent backup requirements.
- Encryption, key ownership and access controls.
- Recovery sequence for dependent services.
- Responsibility for declaring recovery successful.

## Required learner treatment

- Do not classify a workload as Ready solely because a backup job is green.
- Record the distinction between backup completion and proven restoration.
- Identify the evidence required for Gate B3.
- Define where unresolved RPO/RTO expectations block architecture or migration decisions.

