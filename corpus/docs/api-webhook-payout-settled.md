---
id: api-webhook-payout-settled
title: "Creator transfer settlement webhook"
type: api
version: "1.0"
updatedAt: 2026-06-12
acl: public
---

# Creator transfer settlement webhook

## Transfer state and statement state

A creator dashboard can show an estimated balance, an approved balance, and a transfer status at different times. These values do not all describe the same stage. A settlement event is tied to one transfer record after its processing state changes. It should not be used as evidence that every earning in the monthly statement has been paid, and it does not replace the statement's reconciliation record.

An integration that listens for payout events should match the transfer identifier against its local ledger before updating a creator-facing balance. Amount and currency belong together; an amount without its currency cannot be safely compared with a statement row. If the event arrives after a dashboard refresh, the consumer should reconcile against the current transfer state rather than replacing a newer value with an older cached one.

## Handle repeated deliveries

The webhook service may retry a delivery when it does not receive an acknowledgement. Use the event identifier and transfer identifier to make processing idempotent. A repeated copy of the same settlement event should not create a second payment entry. Store the event time, then record whether the local ledger already applied that state change.

Do not interpret webhook delivery order as transfer order. An older transfer-status observation in a local queue can be processed after the settlement webhook because network delivery and ledger reconciliation are separate operations. Compare the transfer's current state and the event's timestamp before moving a local status backward. If the ledger and event disagree, preserve both records with their IDs for support instead of guessing which amount will ultimately appear in a bank account.

## Event fields

The `creator.payout.settled.v1` webhook includes `transfer_id`, `amount`, and `currency` after a creator transfer is marked Sent.

## Diagnostics

A useful support trace includes the event identifier, transfer identifier, event timestamp, receiver acknowledgement, and the ledger state observed afterward. Redact credentials and bank details. The event is scoped to a transfer, so include the statement month only to disambiguate the surrounding payout cycle.
