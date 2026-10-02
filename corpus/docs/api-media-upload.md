---
id: api-media-upload
title: "Upload media in parts"
type: api
version: "2.0"
updatedAt: 2026-04-25
acl: public
---

# Upload media in parts

## Handle the response

The media upload API accepts parts up to 8 MiB and requires the completed part list to be submitted in order.

## Diagnostics

A useful upload media in parts support report includes the request time, API version, and relevant response field.

## Assemble one media object

Split a file so that each part is no larger than 8 MiB. Keep the ordering of the original bytes when uploading and when submitting the completed part list. The completion step is about one media object: it is not a request to create a post. An application should retain the media identifier and the ordered list until completion has been acknowledged, especially when an upload spans several network attempts.

For a file whose parts arrive out of order, wait for all accepted part responses and submit the completed list in the intended byte order. Do not assume the server will infer order from completion time. If a part response is uncertain, reconcile that part before submitting completion; sending a guessed list can produce a broken assembly or a failed processing result. Avoid recording raw media bytes in logs.

## After completion

Completion starts or continues asynchronous processing. Check GET /v2/media/{media_id} until the status is ready before attaching the media ID to a post. Processing and failed have different meanings: processing calls for a later check, while failed calls for inspecting the failure and possibly correcting the source file. An accepted upload request alone does not establish that a viewer can see the media.

ERR-5033 reports a temporary processing delay and provides a status URL. Use it to inspect the existing upload. Starting another upload solely because processing is slow creates a second media object and makes the original trace harder to follow. For support, preserve the media ID, number and order of parts, completion time, status URL with sensitive parameters removed, latest state, and request IDs. Share file characteristics needed to diagnose the problem, but send private media only through an approved channel.
