---
id: api-webhook-events
title: "List supported webhook events"
type: api
version: "2.0"
updatedAt: 2026-08-10
acl: public
---

# List supported webhook events

## Handle the response

The supported event registry includes `post.published.v2`, `post.deleted.v2`, and `creator.payout.settled.v1`.

## Diagnostics

A useful list supported webhook events support report includes the request time, API version, and relevant response field.

## Choose the event for the state change

Subscribe only to event names your receiver can process. post.published.v2 marks a post visible to its selected audience and carries post_id and published_at. post.deleted.v2 signals a later deletion state. creator.payout.settled.v1 concerns one creator transfer after it is marked Sent, with transfer_id, amount, and currency. The suffix is part of the event name; do not strip it when dispatching to a handler.

These events describe different resources and stages. A media upload acceptance is not a publication event. A payout settlement event is not a complete monthly earnings statement. A consumer should join each event to the relevant post or transfer identifier and reconcile against current state before updating its own index, balance, or user notification.

## Build a receiver

Verify Brackenpost-Signature against the registered signing secret before acting on a delivery. Return a 2xx response within five seconds to acknowledge receipt, then process longer work separately. Deliveries may be retried if acknowledgement fails, so store an event identifier and make repeated processing harmless. A late event should not reverse a newer state merely because it arrived afterward.

Keep handlers explicit for the three supported event names and record unknown names for review rather than treating them as a familiar event with a different payload. When troubleshooting a missing state change, compare the subscription, event name and version, event and resource IDs, delivery time, receiver status, and subsequent resource read. Redact the signing secret, app token, and any private payload data. The event registry is a routing reference; the event-specific documents explain when each payload is emitted and what its fields mean.
