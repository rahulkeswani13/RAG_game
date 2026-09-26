---
id: help-report-login-issue
title: "Send a login diagnostic"
type: faq
version: "1.1"
updatedAt: 2026-05-10
acl: public
---

# Send a login diagnostic

## Apply the instruction

A login diagnostic includes browser version, request time, and a generated trace ID but never includes the account password.

## Evidence for support

When answering a send a login diagnostic question, ask for the handle, action time, and request ID if the page provides one.

## Send a diagnostic from the failed sign-in

Use the login diagnostic control when a sign-in attempt fails and the page offers it. The diagnostic records the browser version, request time, and a generated trace ID. It does not contain the account password. Keep the trace ID shown to you; support can use it to locate the failed request without needing you to repeat a secret or guess which attempt produced the error.

Before reporting, note whether the failure happened at password entry, a phone or email confirmation step, or an account lock. Those are different paths. If you changed phones and cannot receive a code at the old number, use the current account-recovery choice for an unavailable phone. If the screen shows a locked-account review, finish the outstanding security steps in Account settings. A diagnostic describes a failed request; it does not itself unlock the account.

## Protect details in the follow-up

Give support the handle, approximate time, trace ID, browser version, and exact error text. Do not send a password, one-time code, or full approval URL. If the diagnostic control itself fails, state that separately and include any request ID still visible on the screen. A screenshot can help if it is cropped to the error and does not expose account contacts or private messages.

If several attempts failed, identify the one matching the trace ID instead of combining errors from different browsers into a single description.
