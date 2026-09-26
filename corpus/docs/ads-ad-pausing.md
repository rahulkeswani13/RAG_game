---
id: ads-ad-pausing
title: "Pause an ad campaign"
type: faq
version: "1.1"
updatedAt: 2026-01-14
acl: public
---

# Pause an ad campaign

## Compare like with like

Pausing a campaign stops new delivery within ten minutes but does not remove spend already accrued.

A per-thousand rate is a unit price, not a promised total.

## Evidence for billing

An owner asking about pause an ad campaign should attach the campaign ID and invoice ID; include transaction IDs when two charges appear to match.

## Read the state change

Use the campaign control to pause, then confirm the dashboard reflects the new state. Keep the time you made the change. The stop in new delivery can take the stated interval, so an impression reported shortly afterward is not by itself proof that pausing failed. Separate the time an impression happened from the later time it appeared in reporting. Already accrued spend remains on the account even when no further delivery is scheduled.

Pausing is useful when an offer expires, a destination stops working, or an advertiser needs to review targeting. It does not withdraw an ad from policy review and does not reverse a completed charge. If the concern is a duplicate transaction, use the billing dispute path with transaction evidence. If the concern is a creative under review, check that ad's status rather than relying on the campaign pause as an edit operation.

## Investigate activity after pause

Compare the recorded pause time, campaign status, delivery timestamp, and report update time. A report total that increases because earlier impressions finished processing is different from new delivery after the stop interval. Look at the campaign ID rather than a shared name; another active campaign may be using the same creative or destination.

If delivery appears to continue past the expected stop, leave the campaign paused while support investigates. Send the campaign ID, the time and timezone of the pause, a status screenshot, and the report rows in question. Do not repeatedly toggle pause and resume to test it: each toggle creates another interval and makes the trace ambiguous. Recheck the invoice separately for accrued spend after the reporting data settles.
