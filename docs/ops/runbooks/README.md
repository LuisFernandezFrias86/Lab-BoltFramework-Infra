# Runbooks operativos — PromoBatch laboratorio

**Scope:** hypercare y handover de laboratorio
**Datos:** sintéticos únicamente
**Version:** 1.0-lab

Cada ejecución registra timestamp UTC, actor, resultado, evidencia y ticket. Los runbooks no
autorizan cambios fuera del scope BF-01.

## RB-01 Service health

**Trigger:** VM heartbeat absent, Resource Health degraded or scheduler process unavailable.

1. Confirm alert in Azure Monitor and open/update incident.
2. Check VM state, boot diagnostics, disk state and agent heartbeat.
3. Verify no active migration/freeze or destructive operation.
4. If safe, restart the failed agent/service only; do not rebuild automatically.
5. Validate process, filesystem, dependency and synthetic smoke tests.
6. Close only after monitoring and Operations Owner accept health.

**Escalate:** SEV-1 if integrity/recovery is at risk; otherwise SEV-2.

## RB-02 PromoBatch start/stop/retry

**Trigger:** Job did not start, remained running, failed or requires controlled retry.

1. Confirm scheduler is enabled and no second instance is active.
2. Capture PID, user, cron entry, logs, start time and last checkpoint.
3. Stop safely if duplicates, partial writes or uncertain state exists.
4. Reconcile synthetic input/output before any retry.
5. Retry once only after Application and Operations Owners approve.
6. Record result; investigate any second failure instead of looping.

## RB-03 SMB/Azure Files

**Trigger:** Mount/auth/ACL/path error or file operation failure.

1. Stop new writes and preserve logs/mount state.
2. Verify DNS, Private Endpoint, credential reference and SMB session.
3. Test approved positive/negative path and ACL only.
4. Restore mount/configuration from approved manifest.
5. Reconcile files, hashes and partial output.
6. Escalate to Security for any unexpected privilege or secret exposure.

## RB-04 DNS/routing

**Trigger:** Wrong resolution, timeout, TTL or route mismatch.

1. Record source client, FQDN, resolver and actual answer.
2. Validate approved source/target records, TTL, route and reverse lookup.
3. Confirm mount or client is not still bound to the wrong destination.
4. Apply only the approved DNS/routing change.
5. Test forward, reverse and service resolution.
6. During cutover, use the rollback commands if the measured window is exceeded.

## RB-05 Identity/Key Vault

**Trigger:** Access denied, expired identity, rotation or secret alert.

1. Do not print or copy secret values.
2. Verify named service identity, RBAC, Key Vault audit and certificate/secret status.
3. Test with least privilege.
4. Rotate/re-enable only through the approved synthetic identity path.
5. Re-run AUTH and dependency tests.
6. Revoke access and declare security incident on unexplained use.

## RB-06 Data integrity

**Trigger:** Count, size, hash, partial or duplicate output discrepancy.

1. Stop processing and new writes.
2. Preserve source, target, manifests and logs.
3. Compare manifest, counts, bytes, SHA-256 and business semantic output.
4. Quarantine destination output; do not replay automatically.
5. Application Owner decides retry, rollback or no recovery based on evidence.
6. Record disposition and confirm zero loss/duplication.

## RB-07 Backup failure

**Trigger:** Backup missing, failed, stale or not in expected vault.

1. Confirm scope, policy, vault, encryption and target health.
2. Check agent/service and capacity without changing retention.
3. Open incident and notify Recovery Owner.
4. Retry once through the approved job.
5. Prove a new recovery point and record timestamp.
6. Block cutover/hypercare exit if the required recovery point is unavailable.

## RB-08 Restore

**Trigger:** Loss, corruption, unavailable service or planned recovery exercise.

1. Declare restore target and recovery point.
2. Restore in order: identity/DNS/network → storage → VM/config → job.
3. Record RPO point, elapsed RTO and RCO method.
4. Validate agents, files, ACL, configuration hashes and dependencies.
5. Run synthetic smoke and reconciliation.
6. Application and Recovery Owners accept the result in the recovery record.

## RB-09 Alert/incident

**Trigger:** Any alert, missing alert, ticket, severity or monitoring gap.

1. Acknowledge alert within its severity target.
2. Open/update ticket with timestamp, evidence and owner.
3. Classify SEV and start bridge for SEV-1/2.
4. Use the matching technical runbook.
5. Send updates every 15 min for SEV-1 and 30 min for SEV-2.
6. Verify closure, affected service and post-incident action.

## RB-10 Patching/reboot

**Trigger:** Approved maintenance or supported lifecycle/security requirement.

1. Verify backup, change, maintenance window and rollback.
2. Stop/lock scheduler and capture pre-patch state.
3. Patch/reboot using approved automation.
4. Validate agents, EDR, mounts, DNS, config hashes and metrics.
5. Execute synthetic PromoBatch run and reconcile.
6. Escalate if reboot/start behavior changes; do not continue blindly.

## RB-11 Rollback

**Trigger:** No-Go, integrity failure, security/dependency failure or missed deadline.

1. Record trigger; start the 60-minute clock.
2. Stop/lock destination and preserve evidence.
3. Reconcile/quarantine destination writes; source remains authoritative.
4. Reverse DNS, mount, routing and access to source.
5. Restart source under heightened monitoring.
6. Prove counts, hashes, output and service behavior.
7. Complete by 60 minutes or escalate incident immediately.

## RB-12 Hypercare exit/decommission

**Trigger:** Day-7 review or decommissioning-readiness request.

1. Confirm exit criteria HC-OUT-01 to HC-OUT-09.
2. Verify three consecutive successful synthetic runs.
3. Confirm current backup/restore and source retention decision.
4. Verify CMDB/ITSM, As-Built, ownership and runbook handover.
5. Require separate approvals for source archival/deletion.
6. Record steady-state, extension or rollback outcome.

Source deletion is never part of this runbook; it requires a separate decommissioning plan.

