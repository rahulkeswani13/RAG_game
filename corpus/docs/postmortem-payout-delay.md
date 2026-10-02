---
id: postmortem-payout-delay
title: "Postmortem: payout status delay"
type: postmortem
version: "2026.04.12"
updatedAt: 2026-04-12
acl: internal
---

# Postmortem: payout status delay

## Incident scope

Postmortem: payout status delay covers one dated service incident. Read its impact window and timeline before applying the remedy; the observed duration belongs to that event and is not a target for a later incident.

## Compare the trace

The payout status display lagged the transfer provider by six hours, while the underlying transfer schedule stayed unchanged.

For postmortem: payout status delay, separate a user-visible delay from the state of the underlying post, transfer, or event. Preserve timestamps and request IDs, then compare them with the incident window before starting a second action.

## Operational follow-up

Incident notes should state impact, verified remediation, and remaining action items without raw customer data. Use the current operations runbook to identify response ownership; a historical postmortem does not replace the present on-call procedure.

## What users observed

Creators saw a payout status that was behind the transfer provider's state during the incident. The display lagged by six hours, while the underlying transfer schedule stayed unchanged. A status screen showing an older label was therefore insufficient reason to initiate another transfer or tell a creator that funds had been sent twice. The team compared the provider event time with the dashboard update time before responding.

The impact was a reporting delay, not a change to eligibility, minimum threshold, or the monthly close. Those rules must be checked in their current policy documents when answering a creator. This postmortem explains a dated discrepancy between systems; it does not create a standing grace period for every later payout.

## Recovery and case handling

The incident response focused on restoring status propagation and verifying that the dashboard caught up with provider events. For a new case, record the payout reference, creator-visible status, observation time, and provider event time if an authorized operator can see it. Check whether the case falls within the historical incident window before citing this explanation.

Avoid sharing bank details or provider traces in a public reply. Tell the creator which status is currently verified and what the normal support path is if the display and provider state still disagree. Do not promise a new payment merely because the interface says pending; that could turn a display problem into a duplicate-transfer risk.
