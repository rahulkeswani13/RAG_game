---
id: api-err-5033
title: "Temporary media processing delays"
type: api
version: "2.0"
updatedAt: 2026-06-19
acl: public
---

# Temporary media processing delays

## Separate upload from processing

A media upload can be accepted before the service finishes processing it for use in a post. The first response and the eventual media state describe different stages. An integration should preserve the upload identifier and inspect the returned state rather than treating an accepted HTTP request as proof that the media is ready. This distinction matters when a post is scheduled immediately after an upload.

If processing is delayed, do not start another upload solely because the first one has not finished. Duplicate uploads can leave several media objects with different status histories. Keep the original status URL and poll it according to the response guidance. A status lookup is a read of the existing job; it is not another request to process the file. The client should wait for the documented ready state before attaching that media to a post.

## Diagnose the delay

Record the upload time, status lookup time, request ID, and most recent state. The gap between those timestamps helps distinguish a still-running job from a lost response or an expired status URL. If the status route later reports a terminal failure, follow that failure's instructions; a temporary delay code alone does not establish that the media file is invalid.

For a support case, include the versioned upload endpoint and the returned status URL with any sensitive query parameters removed. Do not send the original private media file unless support explicitly asks through an authorized channel. The response history is enough to begin tracing the job and prevents a second upload from obscuring the original sequence.

## Diagnostics

ERR-5033 reports a temporary media-processing delay and includes a status URL for checking the upload.

This code points to an asynchronous status check, not a schema correction or an authorization refresh. Preserve the original request ID and response, and remove credentials before sharing a trace.
