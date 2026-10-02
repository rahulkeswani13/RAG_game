---
id: ads-ad-utm-tags
title: "Add campaign tracking tags"
type: faq
version: "1.0"
updatedAt: 2025-12-01
acl: public
---

# Add campaign tracking tags

## Compare like with like

Campaign tracking tags accept up to five key-value pairs and are copied to the landing-page URL.

A per-thousand rate is a unit price, not a promised total.

## Evidence for billing

An owner asking about add campaign tracking tags should attach the campaign ID and invoice ID; include transaction IDs when two charges appear to match.

## Build the destination

Start with a working landing-page URL, then add no more than the supported number of tracking key-value pairs. Use stable names that the advertiser's own analytics can recognize. Preview the final destination after saving; the tags are copied into the URL a visitor follows, so a malformed separator or an already tagged base URL can produce an unexpected address.

The tags describe a visit for downstream analytics. They do not change Brackenpost's campaign ID, invoice, or impression count. If an external analytics tool reports fewer visits than the campaign reports clicks, examine the destination, consent settings, redirects, and the tool's own collection before claiming that billing is wrong. A click and a measured page load are different events.

## Check a changed campaign

When editing tags, record the old and new destination previews and the time of the change. Historical visits may retain the earlier tags; an analytics report spanning both versions can therefore split one campaign into multiple labels. Reconcile at the campaign ID when comparing delivery, then break down the external labels for attribution.

If a link fails, test the complete landing URL without exposing private tokens in a support note. Include the campaign ID, a redacted preview of the resulting URL, and the redirect behavior. Do not paste customer identifiers into public tracking parameters, since the landing URL may be copied or shared. A tagging mistake calls for a destination correction; it does not by itself establish a duplicate charge or qualify a refund.
