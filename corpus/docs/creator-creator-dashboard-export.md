---
id: creator-creator-dashboard-export
title: "Export creator statements"
type: faq
version: "1.2"
updatedAt: 2026-02-22
acl: public
---

# Export creator statements

## Read the dashboard

Statement exports cover one calendar month at a time and download as CSV in the selected payout currency.

## Evidence for support

A support request about export creator statements should name the statement month and transfer ID when money is involved, or the decision ID when enrollment is involved.

## Select a statement

Choose the month whose cleared activity you want to inspect, rather than the month when a bank posted a transfer. The export is a snapshot of that statement in the currency selected for the payout account. A transfer can start later than the earnings period, so its date may not appear as a new row in the same export. Read the column headers before combining files from different months; a value in an estimated earnings card is not necessarily a finalized statement value.

## Use the CSV safely

Open the downloaded file in a spreadsheet that preserves identifiers as text. Automatic number or date formatting can alter a transfer ID or make a UTC date look like a local calendar day. Keep one unedited copy for comparison, then filter or annotate a working copy. When comparing months, check that each file uses the same payout currency and that refunds or chargebacks are matched to the correct statement. A blank transfer field can mean a row has no dispatched transfer yet; it is not evidence that the balance vanished.

## Report an export problem

If the download fails, record the selected month, browser, time, and the message displayed. If a row looks wrong, provide its label and the corresponding dashboard figure, with the filter state visible. Avoid uploading a full export to a public discussion: it can contain payment details even when no full bank number is shown. Support can compare the statement snapshot with the ledger and transfer record. For questions about an account's approval, use the enrollment decision ID instead of trying to infer that decision from a missing export.
