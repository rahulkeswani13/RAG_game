---
id: release-notifications-may
title: "May notification release notes"
type: changelog
version: "2026.05"
updatedAt: 2026-05-14
acl: public
---

# May notification release notes

## Public release scope

These May release notes are public. They describe a setting for routine push alerts; an individual account's notification history is separate private data.

The May notification release added a separate quiet-hours setting for non-security push alerts.

Use the public note to explain the setting's scope. For an account-specific delivery case, collect only the alert category, time, timezone, and visible setting needed to investigate it.

## How the setting applies

Quiet hours for non-security push alerts can now be set separately. A member who wants a pause from routine activity notifications can adjust this control without assuming it silences security notices. Check both the notification type and the selected time window when troubleshooting a push that arrived during quiet hours.

The release affects push delivery behavior for the specified class of alerts. It does not imply that every notification channel shares the same schedule. An email digest, an in-app notification, and a security push can have different reasons for appearing. Read the current notification settings before attributing a case to the May release.

## Investigate an unexpected alert

Ask for the alert category, approximate arrival time and timezone, the quiet-hours setting visible at that time, and the device receiving the push. Do not request the full notification body if it contains private conversation text. If the alert was a security notice, explain why the non-security quiet-hours switch is not the relevant control. If it was routine, check whether the configured window actually covered the arrival time.

A member may change settings after receiving an alert. Capture the change time rather than using the present screen as proof of the earlier configuration. If a routine push repeatedly arrives within an active quiet window, support can use the case details to investigate delivery; do not promise that toggling the setting will retroactively suppress a push already sent.
