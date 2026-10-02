---
id: help-accessibility-reduced-motion
title: "Reduce interface motion"
type: faq
version: "1.0"
updatedAt: 2025-11-28
acl: public
---

# Reduce interface motion

## Apply the instruction

The Reduce motion setting removes nonessential movement while preserving status text and focus changes.

## Evidence for support

When answering a reduce interface motion question, ask for the handle, action time, and request ID if the page provides one.

## Check the setting on the affected screen

Turn on Reduce motion in the interface preferences, then revisit the screen where the movement was distracting. The setting changes decorative transitions; it does not remove information needed to understand whether an action succeeded. A confirmation label, error message, and keyboard focus indication should remain readable even when the visual movement is suppressed.

If an item still seems to move, distinguish an animated transition from a page changing after navigation or a result list updating after a filter. Reducing motion does not freeze content that the member explicitly changed. Record the affected page and action, and compare the same action with the setting off if that is comfortable. A short screen recording can help, but a written description is enough; there is no need to trigger uncomfortable movement repeatedly.

## When a report needs review

Support should ask which device and browser were used, whether the preference was enabled in Brackenpost, and what still moved. Describe whether the problem occurs on initial load, after pressing a control, or while scrolling. Avoid promising that every status change becomes static. The relevant defect is unnecessary motion persisting while the preference is active or status information becoming difficult to perceive after motion is removed.

If focus is hard to see after turning the setting on, report that as an accessibility issue even when the distracting animation itself has stopped.
