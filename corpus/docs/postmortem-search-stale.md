---
id: postmortem-search-stale
title: "Postmortem: stale search results"
type: postmortem
version: "2026.07.09"
updatedAt: 2026-07-09
acl: internal
---

# Postmortem: stale search results

## Incident scope

Postmortem: stale search results covers one dated service incident. Read its impact window and timeline before applying the remedy; the observed duration belongs to that event and is not a target for a later incident.

## Compare the trace

The search freshness incident affected new public posts for 42 minutes and did not change post audience settings.

For postmortem: stale search results, separate a user-visible delay from the state of the underlying post, transfer, or event. Preserve timestamps and request IDs, then compare them with the incident window before starting a second action.

## Operational follow-up

Incident notes should state impact, verified remediation, and remaining action items without raw customer data. Use the current operations runbook to identify response ownership; a historical postmortem does not replace the present on-call procedure.

## Observed impact

New public posts appeared late in search during the documented 42-minute incident. Their audience settings did not change. This distinction matters: a post could be visible through its own link while absent from search, and a private post was not made public by the stale index. The team compared post creation times with index visibility to isolate the freshness problem.

Search result counts or ordering from that window should be treated as a snapshot of a delayed index, not a complete account of what members published. The incident says nothing about posts created outside its window. If a member changed a post's audience afterward, use the current setting when explaining present visibility.

## Recovery validation

After the freshness path recovered, operators checked that affected public posts could be found through representative queries and that private posts still respected their visibility controls. A successful query for one post is a useful check, but it is not proof that every language filter or term returned a complete set. Record the query and filter used in any follow-up.

For a new search complaint, collect the post ID, creation time, audience setting, query text, selected language, and observation time. Compare the timestamps with this incident before invoking it. Do not advise a member to publish a duplicate post as a workaround; that can create duplicate content while the original is merely waiting for indexing.
