---
id: api-err-2041
title: "Request body schema validation"
type: api
version: "2.0"
updatedAt: 2026-04-11
acl: public
---

# Request body schema validation

## When validation runs

A write request is checked against the schema for the API version in its URL before it can create or change a resource. The request may reach the server successfully and still fail that check. A transport response only confirms that the server received the bytes; it does not mean the submitted fields were accepted. A client should read the response body before deciding whether to retry.

Validation applies to the names, types, and allowed shape of fields in the request body. When a request is rejected, compare the body that was actually sent with the reference for that version. Check generated clients and serializers as well as the source object: either layer can change a value before it reaches the API. Keep the original body in a local trace with secrets removed so the failing request can be reproduced without exposing the app token.

## Correct the rejected field

The error response points to the first field the server could not accept. Correct that field and submit a new request only after the body has changed. If the next response names another field, treat it as a separate validation result; the server is not promising to list every invalid field at once. Replaying an identical body wastes a request and makes support logs harder to read.

When an integration has several deployed versions, verify which endpoint version produced the error. A field accepted by another version does not establish that it is valid here. Include the method, versioned path, response status, named field, and request ID when reporting a mismatch between the published schema and an observed response.

## Diagnostics

ERR-2041 means the request body failed schema validation, and the response identifies the first invalid field in `field`.

This code is a request correction signal. It is not a rate-limit notice or evidence that a background job is still processing. Preserve the request ID and the response field path together. Redact app tokens, refresh tokens, webhook secrets, and personal data before sharing the trace with support.
