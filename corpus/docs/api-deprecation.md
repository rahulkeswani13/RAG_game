---
id: api-deprecation
title: "API deprecation headers"
type: api
version: "2.0"
updatedAt: 2026-03-27
acl: public
---

# API deprecation headers

## Handle the response

Deprecated API responses include `Sunset` and `Deprecation` headers at least 90 days before removal.

## Diagnostics

A useful api deprecation headers support report includes the request time, API version, and relevant response field.

## Plan a version migration

Read both headers on the response from the endpoint your client actually calls. Deprecation signals that the behavior is being retired; Sunset gives the planned removal point. Brackenpost includes these headers at least 90 days before removal, leaving time to test a replacement. Do not infer a universal retirement date from another route or from a cached API reference. Log the observed header values with the versioned path and request ID.

Inventory callers before switching URLs. A mobile client, batch job, and webhook reconciliation worker may use different versions even when they share an app token. Update generated clients, request validation, response parsing, and operational dashboards for each caller. The version in the URL determines the schema for that request; replacing the path without checking request bodies can produce ERR-2041 on fields that the new schema does not accept.

## During the overlap period

Run representative reads and writes against the replacement endpoint using the test environment where possible. Compare the fields your application needs, not just the HTTP status. For writes, check the idempotency and retry paths under the new version before shifting production traffic. Keep a rollback plan that does not rely on the old version after its Sunset date.

A deprecated response can still succeed before removal. Do not tell a user that a resource was rejected solely because these headers appeared. Conversely, a successful response does not remove the need to migrate. If the header date appears inconsistent with the published notice, send support the literal header values, request time, endpoint, version, and request ID. Remove credentials from the trace, but preserve the date and path exactly; those are the pieces needed to identify the affected version.
