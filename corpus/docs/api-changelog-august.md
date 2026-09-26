---
id: api-changelog-august
title: "API v2 August changes"
type: changelog
version: "2026.08"
updatedAt: 2026-08-14
acl: public
---

# API v2 August changes

## Handle the response

The August API update added the v2 burst window and documented the `RATE-429-B` error response.

## Diagnostics

A useful api v2 august changes support report includes the request time, API version, and relevant response field.

## What changed for v2 clients

The new burst rule is scoped to each app token. It permits 120 requests in a 10-second burst window. An excess request returns RATE-429-B with a Retry-After value. An integration that previously paced only by a one-minute average may still generate a short spike, so review concurrent workers and scheduled batches together. A request that fails during a burst should not be reissued immediately from every worker.

For instance, if several profile readers share one app token, their requests contribute to the same token's burst. Queue the remaining reads, retain their original order where the caller needs it, and resume after the response's Retry-After guidance. The response does not mean a profile handle is invalid. Changing the query, app token, or endpoint to escape a limit can hide the real source of load.

## Migration notes

The v1 reference describes 60 reads per minute per API key across services. That rule remains useful when diagnosing a v1 call, but it does not describe v2 app-token bursts. Verify the version in the request URL before deciding which limit applied. A v2 response carrying RATE-429-B is especially strong evidence that the August burst behavior is involved. Do not combine the v1 key pool with the v2 token pool in a single dashboard counter.

Log request timestamps and IDs alongside the app identifier and version, without storing the token itself. A ten-second timeline reveals simultaneous retries or fan-out much more clearly than a daily request total. When reporting an unexpected rate response, include the Retry-After value and the number of workers using the same credential. This changelog records the behavior introduced in August; the current v2 rate-limit reference remains the place to check the operational rule.
