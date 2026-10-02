---
id: api-delete-endpoint
title: "Delete a post by ID"
type: api
version: "2.0"
updatedAt: 2026-05-07
acl: public
---

# Delete a post by ID

## Handle the response

The `DELETE /v2/posts/{post_id}` endpoint returns 204 after the post is removed from active feeds.

## Diagnostics

A useful delete a post by id support report includes the request time, API version, and relevant response field.

## Delete the intended resource

Send a DELETE request to the versioned path with the post ID that your application previously stored. Use an app token approved for posts.write, since deleting a post is a write operation. The 204 response has no content body to parse. Treat it as confirmation that the post has been removed from active feeds, then update your local display and any queued actions that still reference that post.

If a network timeout leaves the outcome uncertain, do not assume either success or failure from the timeout alone. Use the post read endpoint to reconcile the current state if the application has posts.read scope, or inspect the original request trace with support. A webhook or downstream cache may have its own delivery schedule; its temporary appearance is not a reason to create another post or substitute a different ID into the delete request.

## Access and downstream copies

The posts.write scope permits creation and deletion but does not grant private profile access. A client that can delete a post should still avoid exposing author contact settings in its audit view. Record the post ID and the actor authorized to delete it, while removing app tokens and private content from shared diagnostics.

A search index maintained by a separate integration may still contain a point-in-time copy of a post until it processes a newer state. If a post.deleted.v2 event is received, reconcile by post ID and remove the indexed entry only after verifying which resource it names. Repeated webhook delivery should not trigger duplicate user notifications. For a disputed deletion, capture the DELETE request ID, time, versioned path, HTTP status, and any related event ID. Those records separate the API response from later feed or index updates.
