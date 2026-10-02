---
id: api-scope-review
title: "Request a scope review"
type: api
version: "1.2"
updatedAt: 2026-03-16
acl: public
---

# Request a scope review

## Handle the response

A scope-review request must list the endpoints used and the product feature that needs each scope.

## Diagnostics

A useful request a scope review support report includes the request time, API version, and relevant response field.

## Explain each permission

List the versioned endpoints the application will call and the product feature served by each requested scope. A reviewer needs to see why the feature requires that data or action. For example, a post composer that calls POST /v2/posts can explain its need for posts.write. A feature that displays a post's audience from GET /v2/posts/{post_id} should identify posts.read separately. Do not request a broad permission merely because the same app has another feature.

The approved scope set belongs to the registered application and is carried by its app token. A scope-review request is a proposal, not an immediate credential change. Continue handling API responses according to the scopes already approved until the review outcome is reflected in a newly issued token. Refreshing an expired token does not by itself approve a pending scope.

## Prepare evidence for review

Describe the user-facing action, the exact endpoint and method, and which returned fields are used. If a feature only needs public profile fields, explain that GET /v2/profiles/{handle} omits private contact settings; a recovery email is not available through that public route. Include a test-environment trace if it illustrates the flow, with all tokens and personal data removed.

If an endpoint rejects a call after approval, check the token used by that request, the versioned URL, and the scope actually associated with the token. An older worker may still hold a credential issued before the review completed. Provide the request ID, response code, method, and application identifier to support, but never paste the token itself. Keep denied scope requests in the review record so future maintainers know which proposed features were not authorized.
