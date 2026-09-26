---
id: api-test-environment
title: "Use the API test environment"
type: api
version: "1.0"
updatedAt: 2025-11-09
acl: public
---

# Use the API test environment

## Handle the response

The test environment accepts `test_` app tokens and never publishes posts to public Brackenpost feeds.

## Diagnostics

A useful use the api test environment support report includes the request time, API version, and relevant response field.

## Exercise an integration safely

Use a test_ app token for requests in the test environment. A post created there never appears on public Brackenpost feeds, which makes it suitable for checking request construction and response handling before a production rollout. Keep test and production credentials in separate configuration entries so an environment switch cannot silently carry a production token into a test run or a test token into a live job.

Run the same versioned endpoint paths and serialized body shape you intend to use in production. For a post workflow, check validation, returned post_id, read behavior, and any media readiness step separately. A successful test call shows that the client can speak to that environment; it does not prove that its production app token has the same approved scopes or that live traffic will stay below the v2 burst limit.

## Read test results carefully

When a test request fails, preserve its request ID, versioned path, response code, and error envelope. ERR-2041 points to a body field to correct; an expired app token calls for credential rotation. Do not treat every failure as an environmental difference. If a test post is absent from a public feed, that is expected and does not need a retry with a live credential.

Before moving to production, review which callbacks, webhook receivers, and local databases the test run touched. Label test records so they are not counted as customer activity or creator earnings. Use dummy media and accounts wherever possible, and redact tokens, secrets, and personal data from shared traces. If a behavior differs between environments, compare identical API versions and request bodies, then give support both request IDs rather than copying full private payloads into a ticket.
