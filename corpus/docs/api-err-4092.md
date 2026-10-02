---
id: api-err-4092
title: "Idempotent create request conflicts"
type: api
version: "2.1"
updatedAt: 2026-06-04
acl: public
---

# Idempotent create request conflicts

## Compare the two requests

An idempotency key lets a client retry a create request after an uncertain network result without creating a second resource. The key identifies the intended operation. It does not let the client submit a different operation under the same identifier. If the server has already associated a key with one body, a later request using that key must match the original body.

When a conflict appears, inspect the serialized bodies that actually went over the network. Comparing only source objects can miss defaults, field ordering choices, or generated values added by a client library. Check the API version and endpoint as well. A request for a different resource or version is a new operation and should not inherit a previous key by accident.

Do not respond to an uncertain create result by changing the key and resending the same operation. The first request may have succeeded before the connection failed. Read the original response if available, then use the documented lookup route or support trace to determine whether the resource exists. A new key is appropriate only for a genuinely new operation after that question is resolved.

## Resolve a conflict

Keep the original request ID, key, endpoint, and body hash in the local trace. Remove credentials and private content before attaching it to a support case. The server response indicates a conflict with the earlier request; it does not prove that the new body was ever applied. If the intended change is different from the original create, first identify the existing resource and use the appropriate update operation instead of treating the create retry as an edit.

## Diagnostics

ERR-4092 reports a duplicate idempotency key when the same key is reused with a different request body.

For support, provide the time of both attempts, their request IDs, the versioned path, and whether the serialized bodies matched. Redact app tokens and webhook secrets. These details allow the two attempts to be compared without copying a live credential into the case.

Search server traces by the literal ERR-4092 value and the original request ID. If a corrected client still receives ERR-4092, compare its serialized body with the body first associated with that key before issuing any further create request.
