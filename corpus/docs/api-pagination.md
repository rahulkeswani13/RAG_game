---
id: api-pagination
title: "Paginate API results"
type: api
version: "2.0"
updatedAt: 2026-05-20
acl: public
---

# Paginate API results

## Handle the response

A `next_cursor` value is valid for 15 minutes and should be sent unchanged to retrieve the next result page.

## Diagnostics

A useful paginate api results support report includes the request time, API version, and relevant response field.

## Walk the result set

Start with the request that defines the filters and order you want. If the response contains next_cursor, send that value unchanged when requesting the following page. It is valid for 15 minutes. Treat it as an opaque continuation token: decoding, trimming, or reconstructing it from the last item ID can move the client to a different position or make the request invalid.

A list view can keep the current page and cursor together. When the user changes a filter, begin a new walk rather than applying an old cursor to a new query. Similarly, a background export should use the cursor promptly and save completed pages separately. If a job is paused longer than the validity window, restart the walk and de-duplicate records by stable IDs in the export. An expired cursor does not mean the underlying posts were deleted.

## Handle changing results

Pages describe a traversal, not a permanent snapshot of every resource. New posts or deletions can change what a later fresh traversal returns. Avoid presenting the number of pages already read as a guaranteed total. If the application needs an audit of a particular record, read it by ID rather than relying on where it happened to appear in one list.

Keep the initial query parameters, current page number, time the cursor was issued, and request IDs in a local trace. Do not log the app token or private response fields. When diagnosing an unexpectedly empty page, verify that the cursor was not modified and that the client did not switch API versions, credentials, or filters between calls. A support report should include the versioned route, response status, and the timing of consecutive pages, while redacting the cursor if it could expose private traversal state.
