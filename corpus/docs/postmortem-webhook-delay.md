---
id: postmortem-webhook-delay
title: "Postmortem: delayed webhook deliveries"
type: postmortem
version: "2026.08.19"
updatedAt: 2026-08-19
acl: internal
---

# Postmortem: delayed webhook deliveries

## Incident scope

Postmortem: delayed webhook deliveries covers one dated service incident. Read its impact window and timeline before applying the remedy; the observed duration belongs to that event and is not a target for a later incident.

## Compare the trace

The August webhook delay lasted 19 minutes and queued deliveries were replayed in their original event order.

For postmortem: delayed webhook deliveries, separate a user-visible delay from the state of the underlying post, transfer, or event. Preserve timestamps and request IDs, then compare them with the incident window before starting a second action.

## Operational follow-up

Incident notes should state impact, verified remediation, and remaining action items without raw customer data. Use the current operations runbook to identify response ownership; a historical postmortem does not replace the present on-call procedure.

## Delivery behavior during the incident

Webhook events accumulated in a delivery queue for 19 minutes. The queued deliveries were replayed in their original event order when service resumed. An integration that saw an old-looking event after recovery needed to compare event creation and delivery times before deciding that the business action had just occurred. A delayed notification is not the same as a new post or payout action.

The replay preserved order within the queued sequence, but clients still needed to follow the normal acknowledgement and idempotent processing rules. A receiver that retried its own business action merely because the webhook was late could create duplicate work. Operators checked event IDs and delivery attempts while distinguishing the incident from a receiver endpoint failure.

## Verification and follow-up

To verify recovery, compare a sample of queued event IDs with receiver acknowledgements and confirm no gap in the sequence. Examine failures separately: an endpoint that returned an error during replay needs its own retry trace. Do not infer successful downstream processing from a delivery attempt alone.

For a later support case, preserve event ID, event type, creation time, delivery time, request ID, and acknowledgement status. Match those facts to the August incident window. Keep payload secrets and personal fields out of shared notes. If the case falls outside the window, use the current webhook runbook rather than treating this postmortem as a universal explanation for delayed notifications.
