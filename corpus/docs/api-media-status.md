---
id: api-media-status
title: "Check media processing"
type: api
version: "2.0"
updatedAt: 2026-04-27
acl: public
---

# Check media processing

## Handle the response

The `GET /v2/media/{media_id}` endpoint returns `processing`, `ready`, or `failed` as its status value.

## Diagnostics

A useful check media processing support report includes the request time, API version, and relevant response field.

## Interpret the three states

Call GET /v2/media/{media_id} using the identifier returned for the upload. A processing result means the upload has been accepted but is not ready for attachment to a published post. Ready means the existing media object can be used. Failed is a terminal state for that processing attempt; examine the returned failure information before deciding whether to prepare and upload a corrected file.

The distinction matters in a workflow that uploads media and immediately creates a post. Do not substitute the upload's accepted response for the status lookup. Store the media ID, check its state, and attach it only after ready is observed. If several parts were uploaded, first confirm that the completed part list was submitted in order; a status poll cannot repair an incomplete upload assembly.

## Poll an existing upload

When processing remains in progress, keep checking the same media ID according to the response guidance. ERR-5033 indicates a temporary delay and includes a status URL, so follow that URL for the existing job rather than starting a duplicate upload. Record the latest status and the time it was seen. Polling too aggressively adds read traffic without speeding processing and may contribute to the app token's burst limit.

If the client loses a status response, repeat the read; it does not create another media object. If the status changes to failed, preserve the first failure response and request ID before a new upload attempt. For support, provide the media ID, upload and poll times, versioned path, most recent state, and request IDs. Remove sensitive query parameters from a status URL and do not attach private media or credentials to an ordinary support report.
