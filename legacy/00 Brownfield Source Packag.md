# 00 \- Brownfield Source Package Guide

## Purpose

This source package provides the initial evidence for the **Azure Platform Infrastructure\-Only Brownfield** self\-study scenario. The learner uses Bolt Framework agents and GitHub Copilot to analyse the evidence and generate the project documentation in the repository structure and templates defined by Bolt Framework.

The package intentionally contains incomplete, inconsistent and partially validated information. The learner must not treat every statement as confirmed fact.

## Scenario

EuroRetail Nova S.A. is a fictitious European retailer operating an on\-premises back\-office estate across two data centres. The organisation intends to perform a controlled infrastructure\-focused Lift\-and\-Shift migration to Azure while preserving confirmed workload behaviour and avoiding application modernisation.

## Package contents

| Document | Purpose | Initial status |
| --- | --- | --- |
| Project Initiation Document | Project context, scope, governance, objectives and gates | Initial project document |
| 01 \- CMDB and Infrastructure Extract | Partial estate and ownership data | Incomplete and potentially stale |
| 02 \- Performance and Capacity Evidence | Sample utilisation and capacity observations | Partial simulated evidence |
| 03 \- Dependency and Configuration Evidence | Known interfaces, configuration observations and evidence confidence | Contains unresolved gaps |
| 04 \- Backup and Recovery Evidence | Backup, restore and recovery information | Contains untested claims |
| 05 \- Stakeholder Interview Notes | Business, application and operations statements | Contains contradictions |
| 06 \- Constraints, Security and Change Windows | Delivery constraints and approval dependencies | Partially approved |
| 07 \- AS\-IS Topology and Interface Notes | Current\-state topology and shared services | High\-level and incomplete |

## Expected use

1. Review Project Initiation Document and the source evidence.
2. Identify confirmed facts, assumptions, unknowns, contradictions and missing evidence.
3. Use Bolt Framework agents to create the required project artifacts.
4. Preserve evidence provenance and confidence.
5. Escalate material gaps rather than silently inventing values.
6. Prepare a short final demonstration of the reasoning and outputs.

## Information classification

- **Confirmed:** supported by at least one approved record and one independent validation method.
- **Reported:** stated by a stakeholder or system record but not independently validated.
- **Conflicting:** credible evidence sources disagree.
- **Unknown:** required information is not available.
- **Simulated:** provided only for training and must not be reused as real client information.
