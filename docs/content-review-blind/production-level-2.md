# Production RAG — blind review

World: `production` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Supported answers can be stale** — An answer may accurately quote a retrieved price list that is already out of date. Freshness asks how recently a source change became searchable. If prices can change hourly, a nightly update cannot meet a one-hour freshness requirement.

**Caption:** Check source age as well as claim support.

**Set a freshness target** — A freshness SLA (service-level agreement) states the maximum promised delay between a source update and its searchable index version. Choose an update process and monitoring that can meet the promise. If the index is too old, withhold the affected claim or use a fresher source.

**Caption:** Define the maximum indexing delay and check that updates meet it.

### Scenarios and questions

### production.d2.s1 — scenario

**Prompt:** The retrieved document still lists last month’s price after the catalog changed yesterday.

**Answer format:** One displayed option number.

**Situation:** The citation resolves, but the live catalog has a newer price. Buyers would receive an outdated value.

**Input artifact:** Source update: The catalog changed yesterday; the indexed document still has last month’s price.

1. Keep the old price because its citation still resolves
2. Add a disclaimer while leaving the old index unchanged
3. Refresh the index before citing the changed price

### production.d2.s2 — scenario

**Prompt:** A policy changes at 09:00, but the next scheduled index update starts at 02:00.

**Answer format:** One displayed option number.

**Situation:** The freshness target allows no more than one hour between a source change and searchable content.

**Input artifact:** Update schedule: A one-hour freshness target conflicts with the next overnight index update.

1. Use change-triggered updates to meet the hourly target
2. Publish the old policy with a note that it may change
3. Keep nightly updates because most documents stay stable

### production.d2.s3 — scenario

**Prompt:** A source changed at 09:00, but search still returns its 08:00 indexed version.

**Answer format:** One displayed option number.

**Situation:** The source owner confirms a new rule. The index has not yet made that version searchable.

**Input artifact:** Indexed version: Search returns the 08:00 version after the source changed at 09:00.

1. Keep the old value and add a short caution to the answer
2. Trust the citation because the older document still resolves
3. Withhold the changed claim until its source is indexed

### production.d2.q1 — mcq

**Prompt:** A freshness SLA defines…

**Answer format:** One displayed option number.

1. A claim that a resolving citation proves the source is current
2. Maximum time from a source change until its update is searchable
3. A schedule to skip refresh when most sources stay stable

### production.d2.q2 — mcq

**Prompt:** A grounded answer uses last month’s price list after a change. This is…

**Answer format:** One displayed option number.

1. No issue when most source documents rarely change
2. A freshness failure despite a citation to the old document
3. A valid answer because the source link still resolves

### production.d2.q3 — mcq

**Prompt:** An overnight index update misses an hourly target because…

**Answer format:** One displayed option number.

1. A disclaimer makes the delayed update acceptable to users
2. Stable source content needs no update before another change
3. Its next update arrives after the one-hour promise expires

### production.d2.q4 — mcq

**Prompt:** A citation resolves to a document changed yesterday. It proves…

**Answer format:** One displayed option number.

1. The freshness target is met whenever lookup succeeds
2. The answer includes the latest revision of the source
3. The document exists, but not that its indexed version is current

### production.d2.q5 — multi

**Prompt:** Pick TWO checks that show changed source content is fresh.

**Answer format:** All correct displayed option numbers, comma separated.

1. Treat a resolved citation as proof of current content
2. Compare indexed update time with the freshness target
3. Confirm changed source content is searchable before use
4. Wait overnight despite the one-hour freshness promise

### production.d2.q6 — ordering

**Prompt:** Order the steps for using a changed source safely.

**Answer format:** Displayed option numbers in the correct sequence.

1. Detect that the source changed
2. Refresh the changed source in the index
3. Confirm the changed source is searchable
4. Use the current version in an answer

### production.d2.q7 — matching

**Prompt:** Match each freshness problem to the corrective action.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. One-hour target misses overnight update
2. Changed source is not searchable yet
3. Old catalog value remains searchable

**Right terms:**
1. Withhold the affected claim
2. Change the update process
3. Refresh the changed document

### production.d2.q8 — mcq

**Prompt:** A “prices may change” note on an old source fails because…

**Answer format:** One displayed option number.

1. The buyer still receives a value from the old source version
2. The note updates the index but leaves its update time unchanged
3. The note meets the freshness target without a source update

### production.d2.q9 — mcq

**Prompt:** How can a cited answer be supported and still be outdated?

**Answer format:** One displayed option number.

1. Its source can be old despite supporting the answer
2. A citation proves the source content is current
3. Search cannot return a version older than the source

### production.d2.q10 — mcq

**Prompt:** To meet an hourly freshness target, the team should…

**Answer format:** One displayed option number.

1. Use an update process that indexes changes within sixty minutes
2. Keep nightly updates and add a disclaimer for old values
3. Wait for another source change before refreshing the index

### production.d2.q11 — buckets

**Prompt:** Sort each source condition by whether it meets the freshness target.

**Answer format:** For each chip in displayed order, its bucket number.

**Buckets:** 1. Meets target / 2. Misses target

1. Overnight delay; one-hour target
2. 15-minute delay; 30-minute target
3. 90-minute delay; one-hour target
4. 12-minute delay; one-hour target
