---
id: api-post-length
title: "Post text limit"
type: api
version: "2.0"
updatedAt: 2026-04-30
acl: public
---

# Post text limit

## Handle the response

The API accepts up to 500 Unicode code points in the `text` field before media attachments are counted.

## Diagnostics

A useful post text limit support report includes the request time, API version, and relevant response field.

## Count the text that is sent

The v2 limit is 500 Unicode code points in text. A Unicode code point is not the same as a UTF-8 byte or a JavaScript UTF-16 code unit. Emoji and some other visible characters can occupy more than one code unit, so a client that checks only string.length may reject valid text early. Conversely, a visual character made from several code points can use more of the limit than it appears to. Count the serialized text value using code-point iteration before POST /v2/posts.

For example, normalize the draft in the editor, then validate the value that will actually be submitted. If a client library inserts a prefix or changes line endings, validate after that transformation too. The server checks the request body's schema for the version in the URL. A length rejection belongs to that submitted field, not to how many characters a local editor appeared to show.

## Keep attachment rules separate

The 500-code-point rule applies to text before media attachments are counted. It does not imply that a media upload can be skipped or that an accepted media ID is ready. Upload media through its own workflow, wait for ready, then create the post with text, audience, and media_ids as appropriate. Truncating text silently can change meaning or remove a disclosure; let the author edit it instead.

If the API rejects a body that your client counted as within the limit, capture the code-point count of the exact serialized text, API version, field path from the error envelope, and request ID. Do not include private post text in a general support ticket. A sanitized count and short, non-sensitive reproduction often identify whether the discrepancy came from counting, serialization, or version selection.
