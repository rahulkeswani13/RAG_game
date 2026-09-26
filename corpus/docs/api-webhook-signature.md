---
id: api-webhook-signature
title: "Verify webhook signatures"
type: api
version: "1.1"
updatedAt: 2026-06-13
acl: public
---

# Verify webhook signatures

## Handle the response

Webhook deliveries include an HMAC signature in `Brackenpost-Signature` that must be checked against the registered signing secret.

## Diagnostics

A useful verify webhook signatures support report includes the request time, API version, and relevant response field.
