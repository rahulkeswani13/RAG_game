---
id: postmortem-media-retry
title: "Postmortem: media retry storm"
type: postmortem
version: "2026.05.02"
updatedAt: 2026-05-02
acl: internal
---

# Postmortem: media retry storm

## Incident scope

Postmortem: media retry storm covers one dated service incident. Read its impact window and timeline before applying the remedy; the observed duration belongs to that event and is not a target for a later incident.

## Compare the trace

The media retry incident ended after the retry queue was capped at eight attempts per upload.

For postmortem: media retry storm, separate a user-visible delay from the state of the underlying post, transfer, or event. Preserve timestamps and request IDs, then compare them with the incident window before starting a second action.

## Operational follow-up

Incident notes should state impact, verified remediation, and remaining action items without raw customer data. Use the current operations runbook to identify response ownership; a historical postmortem does not replace the present on-call procedure.

## Impact and detection

During this incident, repeated retry attempts for media uploads consumed queue capacity and delayed completion signals. A delayed media status did not establish that the underlying post had failed or that uploading a second copy was safe. Operators compared upload request IDs with queue activity and post state before advising a retry. 

The retry queue was capped at eight attempts per upload to stop the storm. That cap addressed repeated work in the queue; it did not make a failed file valid or guarantee that every upload would complete. A client still needs to inspect the final media status before publishing or resubmitting.

## Follow-up checks

For a similar symptom, collect the upload request ID, creation time, last observed media state, and any retry responses. Compare them with the incident window and current service status. If the post exists with media attached, starting another upload can create confusing duplicate artifacts. If the media remains failed, use the present upload guidance to decide what correction is needed.

Operational review should verify that retry attempts stop at the cap and that failed jobs expose a clear terminal status. It should also check whether support messages distinguish delayed processing from a rejected file. Keep raw media and account identifiers out of broad incident notes; link the restricted case trace when deeper inspection is authorized.
