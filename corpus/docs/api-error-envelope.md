---
id: api-error-envelope
title: "Read API error envelopes"
type: api
version: "2.0"
updatedAt: 2026-01-11
acl: public
---

# Read API error envelopes

## Handle the response

An API error envelope contains `code`, `message`, and `request_id` fields even when optional details are absent.

## Diagnostics

A useful read api error envelopes support report includes the request time, API version, and relevant response field.

## Parse the stable fields first

Read code as the machine-readable reason, message as a human-readable description, and request_id as the lookup key for support. Optional details may add a field path or status URL for a particular failure; their absence should not crash a general error handler. Use the HTTP status together with the code, since a successful transport connection can still carry a rejected API operation.

For example, an ERR-2041 response may identify the first invalid request field in field. The client should correct the submitted body instead of repeating it unchanged. ERR-5033 is different: it concerns temporary media processing and provides a status URL for checking the existing upload. A handler that treats both as a generic retryable error can either waste requests or duplicate work.

## Keep diagnostics safe

Preserve the original request_id string exactly. It lets support locate the trace even if the displayed message changes or is localized later. The X-Request-Id response header is another way to find the request; when both are available, keep them with the same timestamp and method in the client trace. Avoid using message text as a programmatic branch condition.

Display a brief, actionable explanation to the user, then retain the structured envelope for debugging. A screenshot of only the message may omit the code and request ID needed to distinguish an expired token from a schema failure. Before sending an envelope to support, remove app tokens, refresh tokens, webhook secrets, and private payload fields. Include the versioned path, status, code, and any optional detail names that were actually present. Do not fabricate missing details merely to fill a uniform logging schema.
