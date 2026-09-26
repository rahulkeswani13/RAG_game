---
id: release-export-july
title: "July export release notes"
type: changelog
version: "2026.07"
updatedAt: 2026-07-24
acl: public
---

# July export release notes

## Public release scope

These July release notes are public. They describe the export package format, while the archive itself remains accessible only through the account owner's export flow.

The July export release added a manifest file that maps media filenames to post IDs.

The public note can be shared when someone asks what changed. A support reply about a particular archive should identify the export request without exposing its private files or approval link.

## What changed for an account export

The manifest gives each exported media filename a corresponding post ID. That mapping helps an account holder connect a downloaded image or video with the post it came from, especially when filenames alone are not descriptive. 

The release does not change who may request an export. A requester still uses the account export flow and receives material within that flow's scope. A support agent should not locate a media file by searching a different member's export or paste a raw manifest into a public conversation.

## Diagnose a confusing package

If a downloaded filename cannot be matched to a visible post, first check the manifest in the same export package. Do not pair it with a manifest from a different request. Check that the filename is spelled exactly as stored, including any extension or suffix. A post ID is an identifier for the source post, not proof that the post is still publicly visible; a member may have changed its audience or deleted it after the export was prepared.

For a support case, record the export request reference, the package date, the relevant redacted filename, and the manifest entry. Avoid forwarding the whole package, because it can contain private account material unrelated to the question. If the manifest itself is absent, report that as a package issue rather than inventing a mapping from filenames.
