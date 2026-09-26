---
id: api-webhook-post-published
title: "Publication webhook payload"
type: api
version: "2.0"
updatedAt: 2026-08-10
acl: public
---

# Publication webhook payload

## Publication versus upload

A client must wait until an uploaded media object is ready before attaching its media ID to a new post. The upload status and the post's audience visibility are separate states. A publication event describes the point at which the post becomes visible to the audience selected at creation; it does not report that a file upload has merely been accepted or that every viewer has read the post.

Consumers that maintain a search index or activity feed can use the publication event as a trigger to fetch the current post. They should still apply the post's audience rules before showing it to their own users. A public audience is different from a limited audience, and an event delivery alone does not grant broader access to the post. An integration should prefer the current post record over a cached draft when reconciling the event.

## Process a delivery

Webhook delivery can be retried. Store the event identifier before doing side effects, then make an already-seen delivery a no-op. A late retry should not create a second index entry or send a second notification. Keep the receiver's acknowledgement separate from the business action: returning a successful HTTP response says the delivery was received, while the consumer may finish indexing afterward.

If a post is later deleted or its audience changes, refresh or remove the indexed copy according to the newer state. A publication event is a point-in-time fact, not a permanent promise that the post will remain visible. This is why the event's timestamp and post identifier should be kept together with any local record derived from it.

## Event fields

The `post.published.v2` webhook fires after a post is visible to its selected audience and carries `post_id` and `published_at`.

## Diagnostics

For a missing publication delivery, capture the post identifier, expected audience, publication time, receiver response status, and event identifier. Compare the event time with the post's current state before replaying any downstream action. Redact webhook secrets and app tokens in a support trace.
