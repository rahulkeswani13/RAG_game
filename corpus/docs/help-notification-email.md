---
id: help-notification-email
title: "Choose email notifications"
type: faq
version: "1.2"
updatedAt: 2026-04-04
acl: public
---

# Choose email notifications

## Apply the instruction

Email notification settings change future messages only; a notice already sent cannot be recalled.

## Evidence for support

When answering a choose email notifications question, ask for the handle, action time, and request ID if the page provides one.

## Choose future email categories

Open notification settings and select which eligible activity notices should reach the saved email. The change affects messages generated after the preference is saved. It cannot recall a message that has already left the system. Check that the account email you expect to receive mail at has been confirmed; an attempted email change does not become the recovery address until its confirmation link is opened.

Email preferences should be distinguished from account-security notices and from the daily digest. The digest groups eligible notifications at 09:00 in the profile time zone; it is a delivery format and schedule, while category settings decide what can qualify. A quiet-hours choice pauses non-security push alerts, not mail already sent. When investigating duplicate-looking messages, compare their event times and subjects before changing several settings at once.

## When a preference appears ignored

Record the category turned off, the time you saved the change, and the send time of a later email. A notice sent before the change may arrive after it and still be expected. Check whether the message is a security alert for a new browser rather than an activity notification. Give support the message subject and timestamp; do not forward password-reset or export approval links to demonstrate the problem.

When comparing settings with received mail, use the message send timestamp rather than only the inbox arrival timestamp; delivery can occur after a preference change.

## Separate delivery from eligibility

An email preference answers whether a future activity event may produce an email. It does not determine whether the underlying event happened, whether a push alert is paused by quiet hours, or whether a message already sent can be pulled back. Work through those questions in order. First confirm the selected category and save time. Then identify the event that produced the notice and its send time. Finally compare the destination with the confirmed account email. A message that arrived late may have been generated before the preference changed.

If the complaint is about a daily digest, check the profile time zone before treating 09:00 as the local clock time on a device set to another zone. A digest combines eligible events on its schedule; changing a category may reduce what appears in a later digest, but does not erase an earlier one. If the complaint is about a push alert during quiet hours, investigate that setting separately. Security alerts may still be delivered during quiet hours, and a sign-in alert to the saved email is not governed by the same activity categories.

## Diagnose a missing expected message

Check the confirmed address in account settings and the inbox's spam or filtering rules. An unconfirmed attempted email change leaves the old recovery address in place. For an expected activity notice, verify that the category is enabled and that an event of that category actually occurred after the change. For a sign-in notice, compare the browser verification event rather than assuming that every page load sends an alert. Avoid requesting multiple password resets as a test; those links authorize sensitive actions.

When support needs to investigate, provide the handle, category, event time, preference save time, and either the received subject or the missing notice you expected. Include the inbox arrival and message send times if both are available. Remove any live confirmation, recovery, or export links from screenshots. These details let support distinguish a setting that was not applied from normal delivery delay or a message that belongs to a different notification category.
