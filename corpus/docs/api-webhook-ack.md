---
id: api-webhook-ack
title: "Acknowledge webhook deliveries"
type: api
version: "1.0"
updatedAt: 2025-12-08
acl: public
---

# Acknowledge webhook deliveries

## Handle the response

A webhook receiver must return a 2xx response within five seconds to mark a delivery acknowledged.

## Diagnostics

A useful acknowledge webhook deliveries support report includes the request time, API version, and relevant response field.
