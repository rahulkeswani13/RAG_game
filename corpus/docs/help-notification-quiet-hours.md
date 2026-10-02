---
id: help-notification-quiet-hours
title: "Set quiet hours"
type: faq
version: "1.0"
updatedAt: 2026-01-28
acl: public
---

# Set quiet hours

## Apply the instruction

Quiet hours pause non-security push alerts, while account-security alerts continue to arrive.

## Evidence for support

When answering a set quiet hours question, ask for the handle, action time, and request ID if the page provides one.

## Pause routine phone alerts

Set a quiet-hours interval in notification preferences for the period when you do not want non-security push alerts. Account-security alerts still arrive during that interval so an unexpected sign-in can be noticed. This setting changes push delivery behavior; it does not delete the underlying notification or undo an email that has already been sent.

If an alert arrives during the interval, first identify its category. A security alert for a new browser is expected to bypass quiet hours. A promotional or activity alert would need a closer look. Also check the profile time zone used for time-based preferences if the interval seems offset from the local clock. The daily digest is sent at 09:00 in that profile zone and is a separate email schedule, not a quiet-hours override.

## Investigate the schedule

Record the start and end times saved, the profile time zone, the device, and the notice time. A screenshot of the setting is useful if it excludes private notification text. If you changed the interval after the notice was prepared, report when the setting was saved as well. For complete silence from an app on one device, use its operating-system notification permission; quiet hours intentionally leave security pushes available.

For a window that crosses midnight, describe both the starting and ending day when reporting a mismatch; a single clock time may not locate the affected interval.
