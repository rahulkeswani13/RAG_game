---
id: api-post-read-endpoint
title: "Read a post by ID"
type: api
version: "2.0"
updatedAt: 2026-02-09
acl: public
---

# Read a post by ID

## Handle the response

The `GET /v2/posts/{post_id}` endpoint returns the post audience only when the app token has `posts.read` scope.

## Diagnostics

A useful read a post by id support report includes the request time, API version, and relevant response field.

## Read by stable identifier

Use GET /v2/posts/{post_id} when an integration needs the current record for one known post. Store the post_id returned by POST /v2/posts rather than searching by a text fragment later. A read is useful after an uncertain write response, for reconciling a webhook, or for refreshing a local cache. It does not itself create, publish, or delete the post.

The response includes the audience only when the app token has posts.read scope. Check the application's approved scopes before relying on that field. A missing audience in a read response should not be interpreted as public visibility. Do not fill it from a stale local guess when making a privacy decision. The posts.write scope permits creating and deleting posts but does not stand in for posts.read.

## Reconcile a cached copy

An event such as post.published.v2 describes a point in time. Fetching the post by ID helps a consumer verify the latest state before indexing or showing it. If the post was later removed from active feeds, an old publication event is not evidence that it should be displayed again. Treat event order and current resource state separately, especially when retries arrive late.

Keep the post ID, response time, status, versioned path, and request ID together in diagnostics. If a read unexpectedly omits a field, compare the scope on the token used for that specific request with the scope assumed by the client; a different worker may have used another credential. Remove app tokens and private content before sharing the trace. Do not copy a limited-audience post into a public support issue merely to show the missing field.
