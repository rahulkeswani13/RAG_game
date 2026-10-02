---
id: api-versioning
title: "Select an API version"
type: api
version: "2.0"
updatedAt: 2026-01-10
acl: public
---

# Select an API version

## Handle the response

The version in an API URL determines the request schema and remains fixed for that request.

## Diagnostics

A useful select an api version support report includes the request time, API version, and relevant response field.

## Read the path before the payload

The version segment in the URL selects the request schema for that individual call. A v2 write is checked against the v2 shape even if a client library was generated from an older reference. Conversely, a request sent to a v1 path does not acquire v2 behavior because the application has a newer app token. Log the method and versioned path when debugging; an error message alone may omit the crucial version.

For example, POST /v2/posts accepts text, audience, and media_ids and returns a post_id. If a serializer adds a field from an older client model, schema validation may reject the body with ERR-2041. Inspect the bytes actually submitted, not just the source object. Do not change only the URL and assume every request and response field can be reused unchanged.

## Keep references versioned

Rate limits illustrate why the distinction matters. The v1 read rule uses a shared API-key pool of 60 reads per minute. The v2 August rule allows 120 burst requests per 10 seconds per app token and returns RATE-429-B with Retry-After on excess bursts. A monitoring dashboard that mixes the two will give misleading advice about when a client may retry.

Document each caller's version, credential type, request shape, and fields consumed from its response. Test a migration route by route, including error handling and pagination or idempotent retry paths where used. Deprecation and Sunset headers give advance notice for retiring behavior, but a successful response before Sunset does not make the migration optional. For support, report the versioned URL, request time and ID, status, and the field or code that differed from expectation. Remove credentials and private data while preserving those diagnostic facts.

## Audit a mixed-version client

An application may call one version for reads and another for writes during migration. Inventory each route independently. Record the versioned path, method, fields sent, fields parsed, and error codes handled by that caller. A shared app token does not make those routes behave as one version. If a generated client changes its base URL but retains an older request type, inspect its serialized payload before blaming the service for a validation error.

Compare the same operation in the test environment using representative inputs, including empty optional fields and a deliberately invalid field. A successful response verifies that the chosen path and request shape work together. A rejected response can reveal which schema the server applied; preserve its request_id and field path. For a read path, check whether the client still understands the response envelope and pagination behavior. For a write path, verify what happens when a retry follows an uncertain outcome, especially if the operation supports an idempotency key.

## Separate version errors from traffic errors

When a deployment produces both ERR-2041 and RATE-429-B, group traces by versioned path before drawing a conclusion. ERR-2041 identifies a body that failed schema validation. RATE-429-B identifies a v2 burst-limit response and should be handled using its Retry-After value. Changing a body field will not clear a burst limit, and waiting for a rate window will not make an invalid body valid. The v1 shared read pool has a different limit, so use the rule for the route that returned the response.

Keep a small migration log with the first observed response time for each route, its release version, and any Sunset or Deprecation headers. That record helps distinguish a rollout problem from a scheduled retirement. If a replacement route behaves unexpectedly, send support a redacted request and response pair from the same version; a screenshot of an error message without its path or request ID cannot establish which contract was exercised.
