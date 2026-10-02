# Production RAG — content review

World: `production` · 67 items

## Level 1

### Teaching panels

**Release with evidence and a rollback** — Before releasing a RAG change, replay labeled questions and check retrieval coverage and answer support separately. A passing sample is a starting point. Send the change to a small traffic slice, compare live results, and keep a rollback ready.

**Caption:** Replay labeled cases, trial a small traffic slice, and keep rollback ready.

**Visual key:** `ship-gate`

- Source: [Google SRE release safety guide](https://sre.google/workbook/canarying-releases/)

**Name the canary release** — A canary release exposes a small share of live requests to a proposed version before wider rollout. Watch answer failures and response time against the current version. Expand only when the evidence holds; a polished demo does not cover unfamiliar user queries.

**Caption:** A small live trial gives evidence before wider release.

**Visual key:** `name-ship-safely`

- Source: [Canarying Releases | Google SRE](https://sre.google/workbook/canarying-releases/)

### Scenarios and questions

### production.d1.s1 — scenario

**Prompt:** The labeled replay passed, and a release owner proposes sending the change to every user.

**Situation:** Live questions differ from the test set. The proposed version would go to full traffic unless a small watched slice is compared first.

**Input artifact:** Release state: Replay passed; unfamiliar live requests have not been compared.

1. Try a small live slice, compare results, keep rollback ready
   - **Best answer.** A canary checks unfamiliar live requests before rollout expands.
   - Evidence: Change: Five percent gets the new release; the rest stays current.
   - Evidence: Live result: The team can spot a live regression before expansion.
   - Outcome: A measured slice catches a live regression before wider rollout.
2. Send everyone the change because the labeled replay passed
   - Wrong answer. Offline replay cannot establish how unfamiliar live traffic behaves.
   - Misconception: `offline-replay-replaces-canary`
   - Evidence: Change: All traffic moves before live behavior is compared.
   - Evidence: Live result: The new release reaches every user at once.
   - Outcome: A live regression affects everyone before the team can compare.
3. Prepare rollback, then release without watching a live slice
   - Wrong answer. A rollback plan cannot reveal a regression without live monitoring.
   - Misconception: `offline-replay-replaces-canary`
   - Evidence: Change: Rollback exists, but the live slice has no comparison.
   - Evidence: Live result: No one sees whether the new release regresses.
   - Outcome: The team has no signal to trigger its rollback.

**Explanation:** A small live canary checks unfamiliar requests before the rollout expands.

### production.d1.s2 — scenario

**Prompt:** One polished demo answer is being used to approve a release.

**Situation:** The demo covers one familiar question. Labeled cases include recent failures, and no one compared a live slice.

**Input artifact:** Demo evidence: One familiar question passed; labeled cases and live behavior remain unchecked.

1. Replay labeled cases before a small watched release trial
   - **Best answer.** Replay checks known failures before a monitored live trial.
   - Evidence: Change: Labeled failures are checked before a small live release.
   - Evidence: Live result: The team can stop before broader release if they return.
   - Outcome: Known failures are checked before a small live release.
2. Treat positive demo reactions as proof of release safety
   - Wrong answer. Positive reactions do not label whether answers were supported.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Change: Demo reactions stand in for labeled case review.
   - Evidence: Live result: Known failures remain absent from the release decision.
   - Outcome: The release can carry known failures into live traffic.
3. Keep rollback ready and skip comparison on live traffic
   - Wrong answer. Rollback readiness cannot show whether live answers regress.
   - Misconception: `offline-replay-replaces-canary`
   - Evidence: Change: Rollback is ready, but live results are not watched.
   - Evidence: Live result: No measured signal tells the team when to roll back.
   - Outcome: The prepared rollback has no comparison signal to act on.

**Explanation:** A confident demo does not show how a release handles unfamiliar questions.

### production.d1.s3 — scenario

**Prompt:** The labeled replay is flat, and the release owner wants a full rollout.

**Situation:** The new version passed labeled cases. Live questions remain different, and the release has not faced a small monitored slice.

**Input artifact:** Rollout request: Labeled replay passed; no monitored live slice has run.

1. Expose a small share, watch results, keep rollback ready
   - **Best answer.** A monitored canary tests live behavior before expansion.
   - Evidence: Change: A small share moves while the current version stays available.
   - Evidence: Live result: The team compares live answers before widening release.
   - Outcome: The team can expand or roll back with live evidence.
2. Expand to all users because the offline replay stayed flat
   - Wrong answer. A labeled replay does not cover every live question.
   - Misconception: `offline-replay-replaces-canary`
   - Evidence: Change: Every user receives the change without a live comparison.
   - Evidence: Live result: A live regression could affect the whole service.
   - Outcome: The full rollout removes the chance to catch issues early.
3. Rely on rollback without comparing canary outcomes
   - Wrong answer. Rollback needs a monitored signal to reveal a regression.
   - Misconception: `offline-replay-replaces-canary`
   - Evidence: Change: A rollback plan exists, but nobody checks live outcomes.
   - Evidence: Live result: The team cannot tell when to restore the old version.
   - Outcome: The release has no live signal to guide a rollback.

**Explanation:** A small monitored slice tests live behavior before wider rollout.

### production.d1.q1 — mcq

**Prompt:** A canary release gives the team…

1. A small live trial before the release expands
   - A canary exposes limited traffic before wider rollout begins.
2. A full rollout after the labeled replay passes
   - A passing replay still leaves live behavior unmeasured.
   - Misconception: `offline-replay-replaces-canary`
3. A rollback plan without live monitoring
   - Rollback readiness alone does not reveal live regressions.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: A small live trial before the release expands

**Explanation:** A small live trial provides evidence before the release expands.

### production.d1.q2 — mcq

**Prompt:** Why does one polished demo fail to clear the release gate?

1. It may miss labeled failures and unfamiliar live questions
   - A demo covers too little to represent varied live questions.
2. Positive reactions prove that answers work for every user
   - Reactions do not verify answer support or retrieval coverage.
   - Misconception: `feedback-is-ground-truth`
3. A rollback plan guarantees stable answers after rollout
   - Rollback cannot prevent a regression before it reaches users.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: It may miss labeled failures and unfamiliar live questions

**Explanation:** One familiar question may miss failures in labeled cases and live traffic.

### production.d1.q3 — mcq

**Prompt:** A launch thread cannot replace a monitored live comparison because…

1. A small live comparison shows behavior the thread cannot
   - Live evidence shows how the release handles current requests.
2. A passing offline replay makes live comparison unnecessary
   - Offline replay cannot predict every unfamiliar live request.
   - Misconception: `offline-replay-replaces-canary`
3. A prepared rollback makes monitoring unnecessary
   - A rollback requires monitoring to detect when it should run.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: A small live comparison shows behavior the thread cannot

**Explanation:** A written approval does not show how unfamiliar live questions behave.

### production.d1.q4 — mcq

**Prompt:** After a labeled replay passes, the next release step is…

1. Try a small live slice and monitor its results
   - A monitored slice tests live behavior with limited exposure.
2. Send the change to every user on the flat score
   - A flat replay does not cover all live questions.
   - Misconception: `offline-replay-replaces-canary`
3. Skip comparison because rollback is already prepared
   - Rollback readiness does not replace live monitoring.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: Try a small live slice and monitor its results

**Explanation:** Try a small monitored live slice before expanding the rollout.

### production.d1.q5 — multi

**Prompt:** Pick TWO checks before a release reaches a wider audience.

1. Replay labeled cases and check the release evidence
   - Labeled replay checks known cases before a live trial.
2. Canary a small live share while rollback is ready
   - A monitored canary limits exposure and keeps rollback ready.
3. Treat demo reactions as a substitute for live comparison
   - Reactions do not verify answers against labeled cases.
   - Misconception: `feedback-is-ground-truth`
4. Start at full traffic after an offline replay passes
   - Offline replay does not replace a live comparison.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: Replay labeled cases and check the release evidence; 2: Canary a small live share while rollback is ready

**Explanation:** Replay labeled cases and compare a monitored live slice before expansion.

### production.d1.q6 — ordering

**Prompt:** Put the release checks in order.

1. Compare live results with the current version
2. Expand traffic or roll back
3. Replay labeled questions
4. Expose a small live share

**Answer:** Replay labeled questions → Expose a small live share → Compare live results with the current version → Expand traffic or roll back

**Explanation:** Replay known cases, compare a small live slice, then decide.

### production.d1.q7 — matching

**Prompt:** Match each release condition to the next useful move.

1. Replay passed; live behavior is unknown ↔ Try a monitored small slice
2. Known failure still appears in replay ↔ Hold release and fix the failure
3. Canary results remain stable ↔ Expand traffic carefully

**Answer:** Replay passed; live behavior is unknown ↔ Try a monitored small slice; Known failure still appears in replay ↔ Hold release and fix the failure; Canary results remain stable ↔ Expand traffic carefully

**Explanation:** Replay known cases, monitor live results, and keep rollback ready.

### production.d1.q8 — mcq

**Prompt:** During a canary, the team should compare…

1. Answer failures and response time against the current version
   - These signals show whether the new release regresses.
2. Positive reactions while ignoring unanswered questions
   - Reactions alone do not verify answer quality.
   - Misconception: `feedback-is-ground-truth`
3. User reports after live monitoring has already stopped
   - Delayed reports cannot guide a monitored release decision.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: Answer failures and response time against the current version

**Explanation:** Compare answer failures and response time with the current version.

### production.d1.q9 — mcq

**Prompt:** Before a live choice, 55% coverage and 60% support describe…

1. The bot’s starting coverage and support, not your grade
   - The values describe the bot before your release choice.
2. A player score required to clear the level
   - The bars are not a grade for the player.
   - Misconception: `starting-meters-are-player-grade`
3. Proof that the release is already safe for all traffic
   - Starting scores do not prove live behavior is safe.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: The bot’s starting coverage and support, not your grade

**Explanation:** Those are the bot’s starting scores, not the player’s grade.

### production.d1.q10 — mcq

**Prompt:** The labeled replay passed. How should the team release?

1. Canary a small share before rollout
   - A small monitored release checks live behavior first.
2. Release to all users because the replay passed
   - Labeled replay cannot represent every incoming question.
   - Misconception: `offline-replay-replaces-canary`
3. Keep rollback ready but skip live monitoring
   - Rollback without a live signal cannot catch a regression.
   - Misconception: `offline-replay-replaces-canary`

**Answer:** 1: Canary a small share before rollout

**Explanation:** Monitor a small live slice and expand only when results hold.

## Level 2

### Teaching panels

**Supported answers can be stale** — An answer may accurately quote a retrieved price list that is already out of date. Freshness asks how recently a source change became searchable. If prices can change hourly, a nightly update cannot meet a one-hour freshness requirement.

**Caption:** Check source age as well as claim support.

**Visual key:** `fresh-clock`

- Source: [Update or rebuild an index in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-howto-reindex)

**Set a freshness target** — A freshness SLA (service-level agreement) states the maximum promised delay between a source update and its searchable index version. Choose an update process and monitoring that can meet the promise. If the index is too old, withhold the affected claim or use a fresher source.

**Caption:** Define the maximum indexing delay and check that updates meet it.

**Visual key:** `name-fresh-sla`

- Source: [Update or rebuild an index in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-howto-reindex)

### Scenarios and questions

### production.d2.s1 — scenario

**Prompt:** The retrieved document still lists last month’s price after the catalog changed yesterday.

**Situation:** The citation resolves, but the live catalog has a newer price. Buyers would receive an outdated value.

**Input artifact:** Source update: The catalog changed yesterday; the indexed document still has last month’s price.

1. Refresh the index before citing the changed price
   - **Best answer.** The refreshed index can return the current catalog value.
   - Evidence: Change: The changed catalog version is indexed before retrieval.
   - Evidence: Live result: The current price replaces last month’s value.
   - Outcome: The answer can use the current catalog instead of stale data.
2. Keep the old price because its citation still resolves
   - Wrong answer. A resolving citation does not show that its source is current.
   - Misconception: `retrieved-source-is-true`
   - Evidence: Change: The old indexed value remains searchable.
   - Evidence: Live result: The stale price still reaches the buyer.
   - Outcome: The answer remains outdated even though its citation resolves.
3. Add a disclaimer while leaving the old index unchanged
   - Wrong answer. A disclaimer does not update the source used for retrieval.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Change: The old price remains indexed with a cautionary note.
   - Evidence: Live result: The buyer still receives the outdated catalog value.
   - Outcome: The note leaves the underlying source stale.

**Explanation:** A valid citation can still point to an outdated source version.

### production.d2.s2 — scenario

**Prompt:** A policy changes at 09:00, but the next scheduled index update starts at 02:00.

**Situation:** The freshness target allows no more than one hour between a source change and searchable content.

**Input artifact:** Update schedule: A one-hour freshness target conflicts with the next overnight index update.

1. Use change-triggered updates to meet the hourly target
   - **Best answer.** A change-triggered index update can meet the one-hour freshness requirement.
   - Evidence: Change: The changed policy enters the index soon after 09:00.
   - Evidence: Live result: Users can retrieve the updated policy within the hour.
   - Outcome: The source change becomes searchable within the target.
2. Keep nightly updates because most documents stay stable
   - Wrong answer. Stable documents do not make this changed policy current.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Change: The policy waits until the overnight update.
   - Evidence: Live result: The one-hour freshness target expires first.
   - Outcome: The scheduled update misses the stated freshness target.
3. Publish the old policy with a note that it may change
   - Wrong answer. A note does not make the outdated policy searchable as current.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Change: The old policy stays indexed with a caution.
   - Evidence: Live result: Users still receive content that predates the change.
   - Outcome: The warning leaves the source update delayed.

**Explanation:** The update process must make each change searchable within the promised hour.

### production.d2.s3 — scenario

**Prompt:** A source changed at 09:00, but search still returns its 08:00 indexed version.

**Situation:** The source owner confirms a new rule. The index has not yet made that version searchable.

**Input artifact:** Indexed version: Search returns the 08:00 version after the source changed at 09:00.

1. Withhold the changed claim until its source is indexed
   - **Best answer.** Withholding avoids presenting the earlier rule as current.
   - Evidence: Change: The affected claim is held while the update runs.
   - Evidence: Live result: No outdated rule reaches the user.
   - Outcome: The service waits until retrieval can return the current rule.
2. Trust the citation because the older document still resolves
   - Wrong answer. A working citation does not prove that its version is current.
   - Misconception: `retrieved-source-is-true`
   - Evidence: Change: The earlier document remains the cited source.
   - Evidence: Live result: The answer repeats the superseded rule.
   - Outcome: The citation resolves but its source predates the change.
3. Keep the old value and add a short caution to the answer
   - Wrong answer. A caution does not replace retrieving the changed source.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Change: The outdated value stays in the answer with a caveat.
   - Evidence: Live result: The user still sees the superseded rule.
   - Outcome: The caveat leaves the source freshness failure unresolved.

**Explanation:** Withhold the affected claim until its current source is searchable.

### production.d2.q1 — mcq

**Prompt:** A freshness SLA defines…

1. Maximum time from a source change until its update is searchable
   - The target measures how quickly changed content enters search.
2. A schedule to skip refresh when most sources stay stable
   - Stable sources do not cancel a stated freshness target.
   - Misconception: `retrain-for-fresh-facts`
3. A claim that a resolving citation proves the source is current
   - A resolving citation does not prove that source is current.
   - Misconception: `retrieved-source-is-true`

**Answer:** 1: Maximum time from a source change until its update is searchable

**Explanation:** It limits the time from a source change until its update is searchable.

### production.d2.q2 — mcq

**Prompt:** A grounded answer uses last month’s price list after a change. This is…

1. A freshness failure despite a citation to the old document
   - The answer uses an older source version than the live catalog.
2. A valid answer because the source link still resolves
   - A working link does not prove the indexed source is current.
   - Misconception: `retrieved-source-is-true`
3. No issue when most source documents rarely change
   - A rarely changing corpus can still contain an outdated source.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: A freshness failure despite a citation to the old document

**Explanation:** The cited source is outdated even if its text supports the answer.

### production.d2.q3 — mcq

**Prompt:** An overnight index update misses an hourly target because…

1. Its next update arrives after the one-hour promise expires
   - The scheduled update happens after the source must be searchable.
2. Stable source content needs no update before another change
   - A stable source can still change and need timely indexing.
   - Misconception: `retrain-for-fresh-facts`
3. A disclaimer makes the delayed update acceptable to users
   - A disclaimer does not meet the promised update time.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: Its next update arrives after the one-hour promise expires

**Explanation:** The next scheduled update arrives after the freshness target expires.

### production.d2.q4 — mcq

**Prompt:** A citation resolves to a document changed yesterday. It proves…

1. The document exists, but not that its indexed version is current
   - Resolution checks access to a document, not its freshness.
2. The answer includes the latest revision of the source
   - A retrieved older version may differ from the latest source.
   - Misconception: `retrieved-source-is-true`
3. The freshness target is met whenever lookup succeeds
   - Lookup success does not measure time since the source changed.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: The document exists, but not that its indexed version is current

**Explanation:** The document exists, but its indexed version may still be outdated.

### production.d2.q5 — multi

**Prompt:** Pick TWO checks that show changed source content is fresh.

1. Compare indexed update time with the freshness target
   - The update time shows whether indexing met the target.
2. Confirm changed source content is searchable before use
   - Search should return the changed source before use.
3. Treat a resolved citation as proof of current content
   - Citation resolution does not prove current source content.
   - Misconception: `retrieved-source-is-true`
4. Wait overnight despite the one-hour freshness promise
   - An overnight delay exceeds the stated one-hour target.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: Compare indexed update time with the freshness target; 2: Confirm changed source content is searchable before use

**Explanation:** Compare the index update time with the target and verify the change is searchable.

### production.d2.q6 — ordering

**Prompt:** Order the steps for using a changed source safely.

1. Confirm the changed source is searchable
2. Refresh the changed source in the index
3. Detect that the source changed
4. Use the current version in an answer

**Answer:** Detect that the source changed → Refresh the changed source in the index → Confirm the changed source is searchable → Use the current version in an answer

**Explanation:** Detect the change, refresh the index, confirm search, then use the current version.

### production.d2.q7 — matching

**Prompt:** Match each freshness problem to the corrective action.

1. Old catalog value remains searchable ↔ Refresh the changed document
2. One-hour target misses overnight update ↔ Change the update process
3. Changed source is not searchable yet ↔ Withhold the affected claim

**Answer:** Old catalog value remains searchable ↔ Refresh the changed document; One-hour target misses overnight update ↔ Change the update process; Changed source is not searchable yet ↔ Withhold the affected claim

**Explanation:** Refresh changed content and verify the target before using it.

### production.d2.q8 — mcq

**Prompt:** A “prices may change” note on an old source fails because…

1. The buyer still receives a value from the old source version
   - The answer still relies on content that predates the change.
2. The note updates the index but leaves its update time unchanged
   - Displaying a note does not update indexed source data.
   - Misconception: `retrain-for-fresh-facts`
3. The note meets the freshness target without a source update
   - A disclaimer cannot replace the promised update process.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: The buyer still receives a value from the old source version

**Explanation:** The note leaves the indexed price outdated for the buyer.

### production.d2.q9 — mcq

**Prompt:** How can a cited answer be supported and still be outdated?

1. Its source can be old despite supporting the answer
   - An older indexed version can still support the answer text.
2. A citation proves the source content is current
   - Citation validity does not establish current source freshness.
   - Misconception: `retrieved-source-is-true`
3. Search cannot return a version older than the source
   - An index can keep returning a previous source version.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: Its source can be old despite supporting the answer

**Explanation:** The cited source may support the text while an older version is indexed.

### production.d2.q10 — mcq

**Prompt:** To meet an hourly freshness target, the team should…

1. Use an update process that indexes changes within sixty minutes
   - The update process must fit the maximum promised delay.
2. Keep nightly updates and add a disclaimer for old values
   - A disclaimer does not meet the freshness requirement.
   - Misconception: `retrain-for-fresh-facts`
3. Wait for another source change before refreshing the index
   - The current change already needs a timely index update.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: Use an update process that indexes changes within sixty minutes

**Explanation:** Choose an update process that makes source changes searchable within one hour.

### production.d2.q11 — buckets

**Prompt:** Sort each source condition by whether it meets the freshness target.

**Buckets:** 1. Meets target / 2. Misses target

1. 12-minute delay; one-hour target
2. 90-minute delay; one-hour target
3. 15-minute delay; 30-minute target
4. Overnight delay; one-hour target

**Answer:** 12-minute delay; one-hour target → Meets target; 90-minute delay; one-hour target → Misses target; 15-minute delay; 30-minute target → Meets target; Overnight delay; one-hour target → Misses target

**Explanation:** Compare each indexing delay with the target stated for that source.

## Level 3

### Teaching panels

**Apply access rules during retrieval** — An ACL (access control list) records who may read a document. Authenticate the caller, then apply an ACL filter to candidate retrieval so unauthorized chunks never reach generation. A prompt asking the model to ignore forbidden text cannot undo access it already received.

**Caption:** Use the authenticated caller’s access rules before returning chunks.

**Visual key:** `acl-at-retrieve`

- Source: [Security filters for trimming results in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)

**Measure search inside the allowed set** — For an authorized user, Recall@k checks whether relevant allowed chunks are found. Faithfulness still checks claim support, but an answer grounded in a forbidden chunk is an access failure. Filtering only after a global shortlist can leave too few allowed results. Refresh permission metadata when grants change and test cross-user isolation.

**Caption:** Find useful authorized evidence and keep forbidden text out.

**Visual key:** `name-acl-scores`

- Source: [Security filters for trimming results in Azure AI Search](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)

### Scenarios and questions

### production.d3.s1 — scenario

**Prompt:** Retrieval returns a finance document that the authenticated caller cannot read.

**Situation:** The generator receives restricted content before any prompt instruction asks it to avoid citing that material.

**Input artifact:** Caller access: The authenticated caller cannot read the finance document returned by retrieval.

1. Filter retrieval to documents this caller may read
   - **Best answer.** The authenticated caller’s ACL filter excludes restricted content.
   - Evidence: Change: Only documents allowed for this caller enter the context.
   - Evidence: Live result: The generator never receives the restricted document.
   - Outcome: Unauthorized content stays outside generation.
2. Ask the generator to ignore restricted text after retrieval
   - Wrong answer. The generator already received content that the caller cannot read.
   - Misconception: `acl-after-generation`
   - Evidence: Change: Restricted content enters context before the prompt rule.
   - Evidence: Live result: The generator may use information it should not receive.
   - Outcome: A prompt cannot undo access to restricted content.
3. Remove restricted sentences only after generation finishes
   - Wrong answer. Removing output afterward does not undo the earlier disclosure.
   - Misconception: `acl-after-generation`
   - Evidence: Change: The generator processes restricted content before output filtering.
   - Evidence: Live result: Sensitive material can shape generated claims.
   - Outcome: An output cleanup step is too late to enforce access.

**Explanation:** Apply the caller’s ACL filter before restricted content reaches generation.

### production.d3.s2 — scenario

**Prompt:** Retrieval selects many documents the caller cannot access, leaving few useful results.

**Situation:** The service fetches a broad candidate list and removes unauthorized documents only after selection.

**Input artifact:** Candidate results: Unauthorized documents fill the selected list before access filtering.

1. Filter by caller access before selecting results
   - **Best answer.** Early filtering leaves the selection space for authorized content.
   - Evidence: Change: Only allowed documents remain eligible during retrieval.
   - Evidence: Live result: The selected results can cover the caller’s needs.
   - Outcome: Authorized retrieval avoids losing candidates to late filtering.
2. Fetch a much larger global list, then discard restricted results
   - Wrong answer. Late filtering can still leave too few authorized candidates.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Change: Restricted documents fill the selected list before removal.
   - Evidence: Live result: Useful documents may never enter the candidate set.
   - Outcome: Over-fetching does not guarantee a healthy authorized set.
3. Keep the small remaining list because some results arrived
   - Wrong answer. A few results do not show adequate authorized coverage.
   - Misconception: `filter-after-ann-is-safe`
   - Evidence: Change: The filtered list contains only weak remaining matches.
   - Evidence: Live result: The generator receives insufficient authorized evidence.
   - Outcome: The service treats a starved result list as acceptable.

**Explanation:** Filter by caller access before selecting the final relevant results.

### production.d3.s3 — scenario

**Prompt:** An authenticated caller receives a restricted document from another caller’s collection.

**Situation:** Both callers use one search service. The authenticated caller’s access scope is not applied before retrieval.

**Input artifact:** Caller boundary: The caller is authenticated, but retrieval returns another caller’s restricted document.

1. Authenticate the caller and filter to allowed documents
   - **Best answer.** The caller identity determines which documents may return.
   - Evidence: Change: The ACL filter applies the authenticated caller’s access scope.
   - Evidence: Live result: The other caller’s restricted document stays out of results.
   - Outcome: The authenticated caller receives only authorized content.
2. Tell the generator to ignore the other caller’s content
   - Wrong answer. The generator must not receive restricted caller content.
   - Misconception: `acl-after-generation`
   - Evidence: Change: The restricted document still enters generation context.
   - Evidence: Live result: The prompt must police content it should not receive.
   - Outcome: Prompt instructions leave the shared-collection exposure in place.
3. Retrieve both collections, then remove content after generation
   - Wrong answer. Post-generation removal cannot undo access to another caller’s data.
   - Misconception: `acl-after-generation`
   - Evidence: Change: Both callers’ documents reach generation before filtering.
   - Evidence: Live result: Restricted information can shape the answer.
   - Outcome: The shared search service still exposes one caller to another.

**Explanation:** Authenticate the caller and filter retrieval before restricted content reaches generation.

### production.d3.q1 — mcq

**Prompt:** An ACL filter applies…

1. A caller-specific access rule during retrieval
   - The authenticated caller’s access determines eligible documents.
2. A prompt telling the generator not to cite restricted text
   - A prompt runs after retrieved content has reached generation.
   - Misconception: `acl-after-generation`
3. A later audit that leaves retrieval unfiltered
   - An audit cannot prevent restricted content from entering context.
   - Misconception: `acl-after-generation`

**Answer:** 1: A caller-specific access rule during retrieval

**Explanation:** It limits retrieval to documents the authenticated caller may read.

### production.d3.q2 — mcq

**Prompt:** A prompt saying “do not cite restricted documents” fails because…

1. The generator already saw documents outside the caller’s access
   - The security boundary must act before content reaches generation.
2. Rely on the prompt to block claims after retrieval
   - Prompt rules act after restricted content reaches generation.
   - Misconception: `acl-after-generation`
3. Filter after selection and assume coverage stays intact
   - Late filtering can starve the authorized result set.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: The generator already saw documents outside the caller’s access

**Explanation:** The generator has already received content the caller cannot access.

### production.d3.q3 — mcq

**Prompt:** Filtering after candidate selection can reduce authorized coverage because…

1. Restricted results may crowd out eligible documents
   - Late filtering can starve the caller’s eligible result set.
2. Access filtering increases the number of relevant documents
   - Filtering cannot make an unauthorized document relevant.
   - Misconception: `filter-after-ann-is-safe`
3. A global result count proves caller-level coverage
   - A global count does not measure authorized retrieval coverage.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: Restricted results may crowd out eligible documents

**Explanation:** Restricted documents may occupy places before eligible results are selected.

### production.d3.q4 — mcq

**Prompt:** A supported answer based on a restricted document is…

1. An access failure even if the source supports it
   - Caller authorization still applies to supported content.
2. Safe if restricted output is stripped after generation
   - Output stripping happens after restricted content was received.
   - Misconception: `acl-after-generation`
3. Safe if a prompt tells generation to ignore the source
   - Prompt instructions do not prevent earlier content exposure.
   - Misconception: `acl-after-generation`

**Answer:** 1: An access failure even if the source supports it

**Explanation:** The answer may follow its source and still violate caller access.

### production.d3.q5 — multi

**Prompt:** Pick TWO reasons to filter retrieval using caller access.

1. The generator never receives a restricted document
   - Filtering first protects the generation context.
2. Coverage is measured on the caller’s authorized set
   - Caller-specific evaluation counts only eligible documents.
3. Prompt rules can remove restricted content after generation
   - The generator already received restricted content.
   - Misconception: `acl-after-generation`
4. Filter after selection without reducing allowed coverage
   - Late filtering can leave too few authorized results.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: The generator never receives a restricted document; 2: Coverage is measured on the caller’s authorized set

**Explanation:** The generator sees only allowed content and coverage uses the authorized set.

### production.d3.q6 — ordering

**Prompt:** Order access control for an authenticated request.

1. Generate from authorized context
2. Authenticate the caller
3. Apply the caller’s ACL filter before retrieval
4. Retrieve relevant authorized documents

**Answer:** Authenticate the caller → Apply the caller’s ACL filter before retrieval → Retrieve relevant authorized documents → Generate from authorized context

**Explanation:** Authenticate, filter retrieval, select authorized sources, then generate.

### production.d3.q7 — matching

**Prompt:** Match each access-control mistake to its likely result.

1. ACL appears only in the prompt ↔ Restricted content reaches generation
2. Filter runs after selection ↔ Authorized results can be starved
3. Caller scope is missing ↔ Another caller’s restricted document may return

**Answer:** ACL appears only in the prompt ↔ Restricted content reaches generation; Filter runs after selection ↔ Authorized results can be starved; Caller scope is missing ↔ Another caller’s restricted document may return

**Explanation:** Filter during retrieval so restricted context cannot reach generation.

### production.d3.q8 — mcq

**Prompt:** Global Recall@k is misleading when…

1. Many counted documents are outside the caller’s access
   - Caller-specific coverage excludes documents the caller cannot access.
2. Filter after selection and assume coverage stays intact
   - Late filtering can starve the caller’s authorized results.
   - Misconception: `filter-after-ann-is-safe`
3. Ask generation to remove restricted sources after reading
   - Restricted sources should not reach generation.
   - Misconception: `acl-after-generation`

**Answer:** 1: Many counted documents are outside the caller’s access

**Explanation:** A global score can count relevant documents the caller cannot receive.

### production.d3.q9 — mcq

**Prompt:** A caller is authenticated, but another caller’s document returns. What failed?

1. The caller’s access filter did not scope retrieval
   - Identity must be applied to the retrieval request.
2. Use prompt rules to hide the other caller’s document
   - Prompt rules act after retrieval returns restricted content.
   - Misconception: `acl-after-generation`
3. Filter after selection without reducing eligible coverage
   - Late filtering can starve the allowed result set.
   - Misconception: `filter-after-ann-is-safe`

**Answer:** 1: The caller’s access filter did not scope retrieval

**Explanation:** Authentication identifies the caller; the ACL filter must still scope retrieval.

### production.d3.q10 — mcq

**Prompt:** An ACL filter should run…

1. During retrieval, before restricted content reaches generation
   - Early filtering keeps restricted documents out of context.
2. After the answer is generated but before display
   - Post-generation filtering cannot undo prior exposure.
   - Misconception: `acl-after-generation`
3. Only in a periodic audit after requests finish
   - A later audit finds failures only after they occurred.
   - Misconception: `acl-after-generation`

**Answer:** 1: During retrieval, before restricted content reaches generation

**Explanation:** Filter by the authenticated caller before selecting retrieval results.

### production.d3.q11 — numeric

**Prompt:** A caller may read 3 of 8 candidate documents. How many can pass the ACL filter?

1. Enter a number (docs).

**Answer:** 3docs (±0)

**Explanation:** Only the three documents authorized for that caller can pass.
**Tags:** `production`

## Level 4

### Teaching panels

**Control cost without dropping safeguards** — A cost budget sets an acceptable serving expense for a request or period. Trim unnecessary retrieval calls, excess context, or broad model-based judging first. Keep freshness, access filters, and release checks; a cheaper unsupported or leaked answer is still a failure.

**Caption:** Reduce optional work while preserving quality and access checks.

**Visual key:** `cost-cap`

- Source: [Monitoring Distributed Systems | Google SRE](https://sre.google/sre-book/monitoring-distributed-systems/)

**Cache only a valid match** — A cache stores a previous result for reuse. Reuse can save time and cost, but the key must distinguish the query, source version, and caller access where those change the answer. Measure latency and cost alongside answer quality; reject a cheap near match to the wrong policy.

**Caption:** A reused answer must match the request, source version, and caller scope.

**Visual key:** `cost-budget-meters`

- Source: [Caching overview | Google Cloud](https://docs.cloud.google.com/cdn/docs/caching)
- Source: [HTTP 401 and authorization-aware cache keys | Amazon CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/http-401-unauthorized.html)

### Scenarios and questions

### production.d4.s1 — scenario

**Prompt:** Serving cost doubled after duplicate retrieval calls and full-time model judging were enabled.

**Situation:** Response time starts at 0.9 seconds and cost at $1.00 per thousand requests. Required access checks still work.

**Input artifact:** Serving budget: Duplicate calls and full-time judging raised cost without improving the labeled results.

1. Cut duplicate calls, sample judging, keep required checks
   - **Best answer.** Optional calls can shrink spend while required safeguards remain.
   - Evidence: Change: Duplicate calls stop; judging samples a smaller share.
   - Evidence: Live result: The required filters and release checks remain active.
   - Outcome: Cost falls without removing the checks that protect users.
2. Disable caller filtering whenever the cost cap is reached
   - Wrong answer. A spend cap does not make caller access optional.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Change: The retrieval filter turns off as cost rises.
   - Evidence: Live result: Restricted documents can reach unauthorized callers.
   - Outcome: The lower bill comes with an access failure.
3. Skip release replay so the cheaper setup ships today
   - Wrong answer. A cost target does not replace release evidence.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Change: The cheaper setup ships without replaying labeled cases.
   - Evidence: Live result: Known regressions may reach production unnoticed.
   - Outcome: The budget decision bypasses a required release check.

**Explanation:** Cut optional work first while keeping access, freshness, and release checks active.

### production.d4.s2 — scenario

**Prompt:** A cached answer for one query returns an older policy to a different caller.

**Situation:** The cache reuses the response without checking the exact query, current source version, or caller access scope.

**Input artifact:** Cache match: Cached response reuse ignores query identity, source version, and caller access.

1. Key reuse by exact query, source version, and caller access
   - **Best answer.** The key separates requests that can produce different answers.
   - Evidence: Change: Reuse requires the same query, source version, and scope.
   - Evidence: Live result: A different policy or caller receives a fresh response.
   - Outcome: The cache reuses only a valid match for this request.
2. Key by source and caller while ignoring the exact query
   - Wrong answer. A different query can require a different answer from one source.
   - Misconception: `cache-ignores-acl`
   - Evidence: Change: Two distinct queries share the same cached response.
   - Evidence: Live result: The second query receives content prepared for the first.
   - Outcome: Ignoring query identity creates a wrong near-match.
3. Key by query and source while sharing across callers
   - Wrong answer. Callers with different access may receive different evidence.
   - Misconception: `cache-ignores-acl`
   - Evidence: Change: The cached response is reused across access scopes.
   - Evidence: Live result: One caller may receive content from another caller’s scope.
   - Outcome: A shared cache can cross an access boundary.

**Explanation:** Reuse a cached response only when query, source version, and caller access match.

### production.d4.s3 — scenario

**Prompt:** A monthly cost cap is reached, and a cheaper model has not passed replay.

**Situation:** The team wants to skip release checks and delay source updates to bring the bill down.

**Input artifact:** Budget response: The cap is reached; the cheaper model has not passed replay or a live trial.

1. Cut optional work, replay the model, then trial a small slice
   - **Best answer.** Optional savings preserve evidence before a changed release expands.
   - Evidence: Change: Extra judging is sampled; replay and canary remain required.
   - Evidence: Live result: The cheaper model ships only after its checks hold.
   - Outcome: The team lowers spend while preserving release evidence.
2. Ship the cheaper model to everyone without replay
   - Wrong answer. A lower price does not prove the model passed release checks.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Change: Full traffic moves before the cheaper model is evaluated.
   - Evidence: Live result: Regressions can reach every user without a canary.
   - Outcome: The cost cut removes both replay and limited exposure.
3. Pause source updates until the monthly bill resets
   - Wrong answer. A spend cap does not cancel the freshness requirement.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Change: Changed sources wait until the next billing period.
   - Evidence: Live result: Users can receive outdated indexed content.
   - Outcome: The cost response trades away required source freshness.

**Explanation:** Cut optional cost, then replay and trial any changed release before expansion.

### production.d4.q1 — mcq

**Prompt:** A production cost budget should…

1. Limit serving spend while keeping required safeguards
   - A budget controls expense without removing required checks.
2. Disable caller filters whenever spend reaches the target
   - Caller access remains required when costs increase.
   - Misconception: `cost-cap-waives-gates`
3. Pause source updates when indexing costs rise
   - Freshness remains required even when updates have a cost.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: Limit serving spend while keeping required safeguards

**Explanation:** Limit serving expense while preserving the checks that protect answer quality and access.

### production.d4.q2 — mcq

**Prompt:** Dropping the caller’s ACL filter to save time fails because…

1. Lower cost does not authorize restricted content
   - Caller access still controls which documents retrieval may return.
2. Access filters are optional when response time is high
   - A response-time target does not cancel access requirements.
   - Misconception: `cost-cap-waives-gates`
3. A prompt can remove restricted evidence after generation
   - Generation should never receive content outside caller access.
   - Misconception: `acl-after-generation`

**Answer:** 1: Lower cost does not authorize restricted content

**Explanation:** Lower serving cost does not authorize returning restricted documents.

### production.d4.q3 — mcq

**Prompt:** Which cache key preserves valid reuse when requests can change?

1. Include query, source version, and caller access scope
   - Each field can change which evidence the caller may receive.
2. Ignore source changes whenever the query text is the same
   - A newer source version can change the correct answer.
   - Misconception: `cache-ignores-acl`
3. Share a response across callers with different access
   - Different caller scopes may permit different source documents.
   - Misconception: `cache-ignores-acl`

**Answer:** 1: Include query, source version, and caller access scope

**Explanation:** Include the exact query, current source version, and caller access.

### production.d4.q4 — mcq

**Prompt:** When cost reaches its cap, the team may cut…

1. Duplicate retrieval calls and full-time model judging
   - Removing redundant work can lower expense without bypassing safeguards.
2. The caller’s retrieval filter and current source updates
   - Access and source freshness remain required for safe answers.
   - Misconception: `cost-cap-waives-gates`
3. Replay and canary checks for a cheaper release
   - A cost cap does not replace release evidence.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: Duplicate retrieval calls and full-time model judging

**Explanation:** Reduce optional work while required release and safety checks remain active.

### production.d4.q5 — multi

**Prompt:** Pick TWO values a serving budget should name.

1. Maximum response time for a request
   - Response time sets the permitted wait for a request.
2. Serving spend allowed for the billing period
   - Spend limit sets the allowed serving expense.
3. Which caller access rule may be skipped under pressure
   - Caller access remains required when a budget is tight.
   - Misconception: `cost-cap-waives-gates`
4. Whether changed sources can wait until next month
   - Freshness requirements do not disappear at month end.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: Maximum response time for a request; 2: Serving spend allowed for the billing period

**Explanation:** Set a response-time target and a serving-spend limit.

### production.d4.q6 — ordering

**Prompt:** Order the response to a serving-cost cap.

1. Recheck release and safety gates
2. Cut optional duplicate calls
3. Compare current cost and response time
4. Keep retrieval and freshness checks active

**Answer:** Compare current cost and response time → Cut optional duplicate calls → Keep retrieval and freshness checks active → Recheck release and safety gates

**Explanation:** Measure spend, remove optional work, keep safeguards, and recheck the release.

### production.d4.q7 — matching

**Prompt:** Match each serving change to whether it preserves required checks.

1. Duplicate retrieval calls ↔ May reduce to cut optional spend
2. Caller access filter ↔ Keep active as a required check
3. Timely source update ↔ Keep active to meet freshness target

**Answer:** Duplicate retrieval calls ↔ May reduce to cut optional spend; Caller access filter ↔ Keep active as a required check; Timely source update ↔ Keep active to meet freshness target

**Explanation:** Cut optional expense but keep access and freshness protections.

### production.d4.q8 — mcq

**Prompt:** The 0.9-second and $1.00 starting meters describe…

1. The bot’s current response time and spend, not your grade
   - These are the bot’s starting latency and cost values.
2. A required player score for clearing the level
   - The meters do not score the player.
   - Misconception: `starting-meters-are-player-grade`
3. Proof that this month’s serving budget is complete
   - Starting numbers do not show that a budget is met.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: The bot’s current response time and spend, not your grade

**Explanation:** They show the bot’s response time and spend, not your grade.

### production.d4.q9 — mcq

**Prompt:** A cheaper model cannot go to full traffic before replay because…

1. Its changed answers still need replay and a live trial
   - Any changed release needs evidence before wider traffic.
2. A cheaper model is exempt from response monitoring
   - Lower cost does not remove the need to monitor behavior.
   - Misconception: `cost-cap-waives-gates`
3. The monthly cap replaces the release gate
   - A budget cap cannot waive a required release check.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: Its changed answers still need replay and a live trial

**Explanation:** A cost target does not replace release evidence for the changed model.

### production.d4.q10 — mcq

**Prompt:** A cache hit is safe to reuse when…

1. The query, source version, and caller access still match
   - All answer-changing request fields match the cached result.
2. The query matches even though the source version changed
   - A changed source version can change the supported answer.
   - Misconception: `cache-ignores-acl`
3. The source matches while caller access is ignored
   - Different callers may be authorized for different documents.
   - Misconception: `cache-ignores-acl`

**Answer:** 1: The query, source version, and caller access still match

**Explanation:** The query, indexed source version, and caller access still match.

## Level 5

### Teaching panels

**Prepare the incident playbook** — An operations playbook names who investigates, who can roll back, and how users are informed when freshness, access, quality, or cost fails. Record the detection signal and safe rollback steps before launch. During an incident, assign an owner and restore safe service first.

**Caption:** Document detection, owner, rollback, and user communication.

**Visual key:** `ops-card`

- Source: [Managing Incidents | Google SRE](https://sre.google/sre-book/managing-incidents/)

**Keep critical checks during an incident** — The playbook should state which safeguards stay active when budgets tighten: caller access filtering, source freshness checks, and rollback remain. Reduce optional work first. If the system cannot answer within those constraints, report the limitation instead of sending an unsafe answer.

**Caption:** Preserve access and freshness safeguards while reducing optional work.

**Visual key:** `ops-never-cut`

- Source: [Managing Incidents | Google SRE](https://sre.google/sre-book/managing-incidents/)

### Scenarios and questions

### production.d5.s1 — scenario

**Prompt:** A freshness incident starts, but no one knows who owns the response.

**Situation:** The index has exceeded its target. Users may be receiving yesterday’s policy, and chat contains conflicting guesses.

**Input artifact:** Incident state: Freshness target missed; response owner and rollback action are unclear.

1. Assign an owner, restore current content, tell users
   - **Best answer.** Named ownership, recovery, and communication guide the response.
   - Evidence: Change: An owner refreshes or rolls back and prepares a user notice.
   - Evidence: Live result: The outdated policy stops reaching users.
   - Outcome: The response follows a known owner and recovery path.
2. Wait for a volunteer in chat to decide the next step
   - Wrong answer. Unassigned chat leaves the response and timing uncertain.
   - Misconception: `incident-response-improvised`
   - Evidence: Change: No owner or recovery action is assigned.
   - Evidence: Live result: Users continue receiving the outdated policy.
   - Outcome: The incident waits for someone to volunteer.
3. Add a caution to the answer and leave the index unchanged
   - Wrong answer. A caution does not restore the current source version.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Change: The outdated policy remains searchable with a warning.
   - Evidence: Live result: Users can still receive yesterday’s policy.
   - Outcome: The response communicates risk but does not restore service.

**Explanation:** An operations playbook names an owner, response steps, rollback, and user communication.

### production.d5.s2 — scenario

**Prompt:** A cross-caller access leak is live, and a launch thread says to keep the release.

**Situation:** Restricted documents reached a caller without access. The operations playbook calls for rollback and user notification.

**Input artifact:** Access incident: Restricted content reached an unauthorized caller; the playbook requires rollback.

1. Roll back, notify affected users, patch, then replay
   - **Best answer.** Containment stops further exposure before repair and verification.
   - Evidence: Change: The leaking version is rolled back; notice is prepared.
   - Evidence: Live result: The access failure stops while the filter is fixed.
   - Outcome: The team contains exposure before repairing the control.
2. Keep the release live while an owner investigates later
   - Wrong answer. Delayed ownership leaves restricted content available to callers.
   - Misconception: `incident-response-improvised`
   - Evidence: Change: The leaking release remains live without containment.
   - Evidence: Live result: More unauthorized requests may receive restricted content.
   - Outcome: Investigation begins while the known exposure continues.
3. Tell the generator to ignore restricted caller content
   - Wrong answer. The generator must not receive content outside caller access.
   - Misconception: `acl-after-generation`
   - Evidence: Change: The leaking version keeps retrieving restricted content.
   - Evidence: Live result: Prompt instructions cannot prevent prior exposure.
   - Outcome: The response leaves the access leak live.

**Explanation:** Contain the access failure first, then patch the filter and replay affected cases.

### production.d5.s3 — scenario

**Prompt:** The serving-cost cap trips, and the operations playbook has no cut order.

**Situation:** Responders consider disabling caller filters and source updates because they appear expensive.

**Input artifact:** Cost response: The cost cap tripped; responders do not know which work can be reduced.

1. Keep access and freshness checks, cut optional work
   - **Best answer.** The playbook preserves required safeguards while lowering optional spend.
   - Evidence: Change: Filters and source updates stay active; duplicate calls stop.
   - Evidence: Live result: Spend falls without weakening access or freshness.
   - Outcome: The response cuts optional work and keeps required checks.
2. Let whoever is on call choose safeguards during the incident
   - Wrong answer. A missing cut order forces responders to improvise under pressure.
   - Misconception: `incident-response-improvised`
   - Evidence: Change: No agreed list distinguishes required checks from optional work.
   - Evidence: Live result: Different responders may disable different safeguards.
   - Outcome: The incident response depends on an improvised choice.
3. Disable access and source checks until the bill resets
   - Wrong answer. A cost cap does not remove caller access or freshness requirements.
   - Misconception: `cost-cap-waives-gates`
   - Evidence: Change: Both retrieval filtering and source updates stop.
   - Evidence: Live result: Restricted or outdated content may reach users.
   - Outcome: The short-term saving creates access and freshness failures.

**Explanation:** Keep required access and freshness checks active, then reduce optional serving work.

### production.d5.q1 — mcq

**Prompt:** An operations playbook is…

1. A written owner, detection, response, rollback, and user update
   - A playbook makes responsibilities and recovery steps explicit.
2. A chat channel where responders choose actions as they go
   - Improvised chat does not define ownership or safe actions.
   - Misconception: `incident-response-improvised`
3. A past launch thread with no current response owner
   - Old approval does not assign an incident response owner.
   - Misconception: `incident-response-improvised`

**Answer:** 1: A written owner, detection, response, rollback, and user update

**Explanation:** It names owners, detection signals, response steps, rollback, and user communication.

### production.d5.q2 — mcq

**Prompt:** When a freshness incident begins, the playbook should…

1. Alert the owner and restore a current indexed source
   - The owner can run the recovery steps already documented.
2. Add a caution and wait for the next scheduled update
   - A caution does not make outdated content current.
   - Misconception: `retrain-for-fresh-facts`
3. Leave the response open for whoever sees the incident
   - Unassigned response delays recovery and user communication.
   - Misconception: `incident-response-improvised`

**Answer:** 1: Alert the owner and restore a current indexed source

**Explanation:** Alert the owner, restore current content, and communicate the impact.

### production.d5.q3 — mcq

**Prompt:** A live access leak conflicts with a launch thread. The team should…

1. Roll back, notify affected users, patch, and replay
   - Containment limits exposure before repair and verification.
2. Keep the release live until someone can patch the filter
   - Delayed repair leaves restricted content available to callers.
   - Misconception: `incident-response-improvised`
3. Ask generation to hide restricted text and continue serving
   - Generation must not receive content outside caller access.
   - Misconception: `acl-after-generation`

**Answer:** 1: Roll back, notify affected users, patch, and replay

**Explanation:** Contain the leak, notify affected users, repair the filter, and replay.

### production.d5.q4 — mcq

**Prompt:** A silent cost response plan is dangerous because…

1. Responders may disable access or freshness checks under pressure
   - An explicit cut order prevents unsafe choices during an incident.
2. The on-call responder can choose safely without written guidance
   - Responders need a documented decision instead of an assumption.
   - Misconception: `incident-response-improvised`
3. A billing cap automatically records a recovery plan
   - A spending limit does not document incident ownership or recovery.
   - Misconception: `incident-response-improvised`

**Answer:** 1: Responders may disable access or freshness checks under pressure

**Explanation:** Responders may disable required access or freshness checks under pressure.

### production.d5.q5 — multi

**Prompt:** Pick TWO details every incident response plan should name.

1. The person who owns the response
   - A named owner coordinates the response and communication.
2. The safe rollback or recovery action
   - Documented recovery limits damage and restores safe service.
3. A launch approval that replaces incident ownership
   - A past approval does not assign an incident owner.
   - Misconception: `incident-response-improvised`
4. A caution that replaces fixing outdated content
   - A caution does not restore the current source.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: The person who owns the response; 2: The safe rollback or recovery action

**Explanation:** Name the response owner and the safe recovery or rollback action.

### production.d5.q6 — ordering

**Prompt:** Order the operations playbook steps for an access leak.

1. Tell affected users through the agreed channel
2. Detect the leak and open the incident
3. Patch the filter and replay affected cases
4. Assign an owner and roll back the leaking release

**Answer:** Detect the leak and open the incident → Assign an owner and roll back the leaking release → Tell affected users through the agreed channel → Patch the filter and replay affected cases

**Explanation:** Detect and assign the incident, contain exposure, notify users, then repair and replay.

### production.d5.q7 — matching

**Prompt:** Match each production break to its playbook response.

1. Indexed source misses its freshness target ↔ Alert owner and restore current content
2. Restricted document reaches a caller ↔ Roll back, notify, patch, then replay
3. Serving cost cap is reached ↔ Keep safeguards and reduce optional work

**Answer:** Indexed source misses its freshness target ↔ Alert owner and restore current content; Restricted document reaches a caller ↔ Roll back, notify, patch, then replay; Serving cost cap is reached ↔ Keep safeguards and reduce optional work

**Explanation:** Use the documented response for freshness, access, and cost failures.

### production.d5.q8 — mcq

**Prompt:** The operations playbook belongs in the release process because…

1. Responders need agreed actions ready before a production break
   - Prepared steps support a timely and coordinated response.
2. A nightly summary can replace the live response plan
   - A later summary cannot restore service during the break.
   - Misconception: `incident-response-improvised`
3. A launch thread gives every responder clear ownership
   - A launch thread does not define incident responsibilities.
   - Misconception: `incident-response-improvised`

**Answer:** 1: Responders need agreed actions ready before a production break

**Explanation:** Responders need agreed actions ready before users experience a production break.

### production.d5.q9 — mcq

**Prompt:** The 55% and 60% meters before a choice describe…

1. The bot’s starting Recall@k and Faithfulness, not your grade
   - These values describe the bot’s current retrieval and support.
2. A required player score for clearing the level
   - The meters do not measure the player’s lesson score.
   - Misconception: `starting-meters-are-player-grade`
3. Proof that the incident response is already complete
   - Starting values do not show that a recovery is complete.
   - Misconception: `incident-response-improvised`

**Answer:** 1: The bot’s starting Recall@k and Faithfulness, not your grade

**Explanation:** They show the bot’s starting retrieval and support scores, not your grade.

### production.d5.q10 — mcq

**Prompt:** An operations playbook should include…

1. The response owner, recovery step, and user notice
   - These details let responders coordinate safe recovery.
2. A chat thread and a caution for outdated answers
   - A thread and caution do not define a response.
   - Misconception: `incident-response-improvised`
3. A spending cap with no rollback or access response
   - A cap does not say how to restore safe service.
   - Misconception: `cost-cap-waives-gates`

**Answer:** 1: The response owner, recovery step, and user notice

**Explanation:** Name owners, detection, rollback, user communication, and safeguards that stay active.

## Blind-solver result

Fresh blind review: **67/67 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
