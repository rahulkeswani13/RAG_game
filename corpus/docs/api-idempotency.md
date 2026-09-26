---
id: api-idempotency
title: "Use idempotency keys"
type: api
version: "2.0"
updatedAt: 2026-05-22
acl: public
---

# Use idempotency keys

## Handle the response

A successful create request stores its idempotency key for 24 hours and returns the same response when replayed with the same body.

## Diagnostics

A useful use idempotency keys support report includes the request time, API version, and relevant response field.
