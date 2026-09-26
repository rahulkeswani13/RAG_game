---
id: api-auth-refresh
title: "Refresh an app token"
type: api
version: "2.0"
updatedAt: 2026-02-02
acl: public
---

# Refresh an app token

## Handle the response

A refresh token can be exchanged once for a new app token while the application remains approved.

## Diagnostics

A useful refresh an app token support report includes the request time, API version, and relevant response field.

## Rotate credentials after an exchange

Treat the refresh token as a one-use credential. An application should store the newly issued token pair before sending another authenticated request, then replace the old pair in its credential store. A process that keeps the previous refresh token in memory can fail on its next rotation even though the earlier exchange succeeded. Coordinate workers that share one application credential so that only one worker performs the exchange and the others read the replacement.

For example, a scheduled post request can receive ERR-4017 because its app token expired. Exchange the current refresh token once, persist the replacement, and retry the post request with the new app token. Do not keep retrying the expired app token. The retry may still fail if the application no longer has the scope required by the endpoint; refreshing a credential does not approve a new scope.

## Recover from an uncertain result

A connection can close after the service accepts a refresh but before the client receives the response. Because the token is single-use, repeating that exchange with the old refresh token is not a reliable recovery strategy. Check whether another worker or the credential store received and saved the replacement. If no valid replacement exists, treat the pair as needing reauthorization through the application's normal approval flow instead of guessing a token value.

Record the request time, application identifier, versioned endpoint, response status, and request ID for support. Never put either token in a log line, analytics event, or bug report. If a request failed immediately after rotation, compare the token generation used by the failing worker with the generation in the shared store; that often identifies a stale cache.
