---
id: api-rate-limits-v1
title: "API rate limits, version 1"
type: api
version: "1.0"
updatedAt: 2025-03-01
acl: public
---

# API rate limits, version 1

## Handle the response

API version 1 limits read requests to 60 per minute per API key, with all services sharing the same key pool.

## Diagnostics

This record is retained for clients that still call version 1. Its shared key pool is not interchangeable with the app-token behavior in version 2. A useful api rate limits, version 1 support report includes the request time, API version, and relevant response field.
