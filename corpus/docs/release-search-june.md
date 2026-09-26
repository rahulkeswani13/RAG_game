---
id: release-search-june
title: "June search release notes"
type: changelog
version: "2026.06"
updatedAt: 2026-06-26
acl: public
---

# June search release notes

## Public release scope

These June release notes are public. They explain a search control; they do not grant access to posts outside each viewer's audience permissions.

The June search release added a language filter and preserved the existing public-profile visibility control.

The release note can be quoted in a public support answer. Diagnose a specific missing result using the post's current audience and language settings rather than treating the release note as a record of that post.

## Search with a language filter

The new filter narrows search results by the language selected for the query. It helps a member inspect public posts in a language they can read; it does not turn a private post into a public result. Public-profile visibility remains governed by the existing setting, so a search result should still be evaluated against the post's audience and the profile's current visibility.

A language filter can exclude a relevant post that uses mixed languages or a different language from the chosen one. If a result appears missing, repeat the same search without that filter before assuming indexing failed. 

## Diagnose a visibility report

First distinguish a new post that has not yet appeared in search from a post excluded by language, audience, or profile visibility. The June release did not change the public-profile visibility control. If a member expects a private post to appear, explain the audience boundary rather than advising them to remove it for the sake of search.

For an unexpected public result, capture the post ID, query, chosen language, and observation time. Avoid copying private content into a ticket. For a missing public result, add the post creation time and current audience setting. The postmortem for a dated search freshness incident can explain one historical window, but it should not be used as a standing explanation for every later search discrepancy.
