---
id: help-data-export-format
title: "Read an export archive"
type: faq
version: "1.2"
updatedAt: 2026-03-04
acl: public
---

# Read an export archive

## Apply the instruction

The account export includes posts as JSON Lines, media as separate files, and a manifest that maps each file to its post ID.

## Evidence for support

When answering a read an export archive question, ask for the handle, action time, and request ID if the page provides one.

## Open the archive by its manifest

After downloading and extracting the archive, read the manifest first. It maps each media file to a post ID, so filenames alone are not a reliable way to decide which post used an image or video. The posts file uses JSON Lines: each line is one JSON record. A text editor can display the lines, and a JSON Lines reader can process them without loading the entire archive at once.

Keep the directory structure intact when moving the export between devices. If a media file seems detached from a post, search for the post ID in the manifest before deciding it is missing. Do not assume that the order of files in a folder is the order in which posts were published. The archive reflects what was prepared for that export request; it is not a live view that updates after the download.

## Handle and troubleshoot the file

Treat the archive as account data. Store it somewhere you control, and avoid uploading it to a public converter merely to read JSON Lines. If an archive cannot be extracted, record the export ID, file name, and error reported by the extraction tool. If it opens but an expected media file is absent, provide the post ID and manifest entry. The seven-day download window concerns obtaining the archive; it does not make an already downloaded local copy expire.
