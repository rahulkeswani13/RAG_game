---
id: api-rate-limits-v2
title: "API rate limits, version 2"
type: api
version: "2.0"
updatedAt: 2026-08-14
acl: public
supersedes: api-rate-limits-v1
---

# API rate limits, version 2

## Handle the response

API version 2 allows 120 burst requests per 10 seconds per app token; excess bursts return RATE-429-B and include a Retry-After value.

## Diagnostics

Use this version only for API v2 requests with an app token. Keep the response retry metadata with the request trace and do not merge it with the older key-pool rule. A useful api rate limits, version 2 support report includes the request time, API version, and relevant response field.
