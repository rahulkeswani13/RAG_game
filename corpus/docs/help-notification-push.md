---
id: help-notification-push
title: "Troubleshoot push notifications"
type: faq
version: "1.3"
updatedAt: 2026-02-28
acl: public
---

# Troubleshoot push notifications

## Apply the instruction

Push notices require both Brackenpost permission and operating-system permission on the device.

## Evidence for support

When answering a troubleshoot push notifications question, ask for the handle, action time, and request ID if the page provides one.

## Check the two permissions

First verify that push is enabled for the account in Brackenpost notification settings. Then check notification permission for the app or browser in the device's operating-system settings. Both permissions are required. Enabling one cannot override a denial at the other layer. If you use several devices, inspect the one that failed to receive the notice; permission on a laptop does not establish permission on a phone.

Next check whether quiet hours are active. They pause non-security push alerts, while account-security alerts still arrive. Also confirm that the activity category was eligible for push in the first place. A daily email digest at 09:00 is a different channel and does not prove that push is configured. If only one category is missing, compare category settings before reinstalling anything or signing out of every session.

## Give support a reproducible case

Provide the device type, operating-system version, Brackenpost push setting, device permission state, quiet-hours setting, and the time of an expected notice. State whether no pushes arrive or only a particular category is absent. Do not ask a friend to repeatedly trigger sensitive sign-in events just to test delivery. A screenshot of settings can help, but remove private notification content before sharing it.

A device-wide focus mode may silence a notice after both Brackenpost and operating-system permissions allow it, so record that state when delivery seems inconsistent across devices.
