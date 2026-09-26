---
id: api-profile-endpoint
title: "Read a public profile"
type: api
version: "2.0"
updatedAt: 2026-03-12
acl: public
---

# Read a public profile

## Handle the response

The `GET /v2/profiles/{handle}` endpoint returns public profile fields and omits private contact settings, including the recovery email.

## Diagnostics

A useful read a public profile support report includes the request time, API version, and relevant response field.

## Use the public view

GET /v2/profiles/{handle} returns fields intended for a public profile. It omits private contact settings, including the recovery email. A client building a profile card should render only the fields actually returned, rather than combining this response with account-recovery data from another workflow. A public profile lookup cannot answer where to send a password reset.

Treat the handle in the path as the requested identifier, not as a guarantee that an account still uses the same public name forever. If an application keeps profile links, store enough context to refresh its displayed label when the public record changes. For many handles, the batch lookup accepts up to 100 and returns results in requested order; that is a separate route with its own version and should be checked before switching a single-handle client.

## Diagnose missing fields

The absence of recovery email is expected behavior, not a partial failure. Do not retry with posts.write or another unrelated scope hoping to reveal private contact settings. If a user needs to recover their own account, direct them to the account recovery flow instead of asking a third-party integration to expose a hidden field.

When a public field appears stale, capture the requested handle, response time, API version, status, and request ID. Compare a fresh read with the cached display before reporting a service error. A screenshot should avoid showing unrelated personal details. For a support case, describe the specific public field at issue and omit app tokens, refresh tokens, and any private contact data obtained through other authorized channels. Keeping the public response and private account data separate prevents a debugging trace from becoming an accidental disclosure.
