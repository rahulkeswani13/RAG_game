# Production RAG — blind review

World: `production` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Release with evidence and a rollback** — Before releasing a RAG change, replay labeled questions and check retrieval coverage and answer support separately. A passing sample is a starting point. Send the change to a small traffic slice, compare live results, and keep a rollback ready.

**Caption:** Replay labeled cases, trial a small traffic slice, and keep rollback ready.

**Name the canary release** — A canary release exposes a small share of live requests to a proposed version before wider rollout. Watch answer failures and response time against the current version. Expand only when the evidence holds; a polished demo does not cover unfamiliar user queries.

**Caption:** A small live trial gives evidence before wider release.

### Scenarios and questions

### production.d1.s1 — scenario

**Prompt:** The labeled replay passed, and a release owner proposes sending the change to every user.

**Answer format:** One displayed option number.

**Situation:** Live questions differ from the test set. The proposed version would go to full traffic unless a small watched slice is compared first.

**Input artifact:** Release state: Replay passed; unfamiliar live requests have not been compared.

1. Try a small live slice, compare results, keep rollback ready
2. Send everyone the change because the labeled replay passed
3. Prepare rollback, then release without watching a live slice

### production.d1.s2 — scenario

**Prompt:** One polished demo answer is being used to approve a release.

**Answer format:** One displayed option number.

**Situation:** The demo covers one familiar question. Labeled cases include recent failures, and no one compared a live slice.

**Input artifact:** Demo evidence: One familiar question passed; labeled cases and live behavior remain unchecked.

1. Replay labeled cases before a small watched release trial
2. Treat positive demo reactions as proof of release safety
3. Keep rollback ready and skip comparison on live traffic

### production.d1.s3 — scenario

**Prompt:** The labeled replay is flat, and the release owner wants a full rollout.

**Answer format:** One displayed option number.

**Situation:** The new version passed labeled cases. Live questions remain different, and the release has not faced a small monitored slice.

**Input artifact:** Rollout request: Labeled replay passed; no monitored live slice has run.

1. Rely on rollback without comparing canary outcomes
2. Expose a small share, watch results, keep rollback ready
3. Expand to all users because the offline replay stayed flat

### production.d1.q1 — mcq

**Prompt:** A canary release gives the team…

**Answer format:** One displayed option number.

1. A rollback plan without live monitoring
2. A full rollout after the labeled replay passes
3. A small live trial before the release expands

### production.d1.q2 — mcq

**Prompt:** Why does one polished demo fail to clear the release gate?

**Answer format:** One displayed option number.

1. A rollback plan guarantees stable answers after rollout
2. Positive reactions prove that answers work for every user
3. It may miss labeled failures and unfamiliar live questions

### production.d1.q3 — mcq

**Prompt:** A launch thread cannot replace a monitored live comparison because…

**Answer format:** One displayed option number.

1. A passing offline replay makes live comparison unnecessary
2. A small live comparison shows behavior the thread cannot
3. A prepared rollback makes monitoring unnecessary

### production.d1.q4 — mcq

**Prompt:** After a labeled replay passes, the next release step is…

**Answer format:** One displayed option number.

1. Skip comparison because rollback is already prepared
2. Send the change to every user on the flat score
3. Try a small live slice and monitor its results

### production.d1.q5 — multi

**Prompt:** Pick TWO checks before a release reaches a wider audience.

**Answer format:** All correct displayed option numbers, comma separated.

1. Canary a small live share while rollback is ready
2. Treat demo reactions as a substitute for live comparison
3. Replay labeled cases and check the release evidence
4. Start at full traffic after an offline replay passes

### production.d1.q6 — ordering

**Prompt:** Put the release checks in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Expose a small live share
2. Replay labeled questions
3. Expand traffic or roll back
4. Compare live results with the current version

### production.d1.q7 — matching

**Prompt:** Match each release condition to the next useful move.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Canary results remain stable
2. Known failure still appears in replay
3. Replay passed; live behavior is unknown

**Right terms:**
1. Expand traffic carefully
2. Try a monitored small slice
3. Hold release and fix the failure

### production.d1.q8 — mcq

**Prompt:** During a canary, the team should compare…

**Answer format:** One displayed option number.

1. User reports after live monitoring has already stopped
2. Positive reactions while ignoring unanswered questions
3. Answer failures and response time against the current version

### production.d1.q9 — mcq

**Prompt:** Before a live choice, 55% coverage and 60% support describe…

**Answer format:** One displayed option number.

1. The bot’s starting coverage and support, not your grade
2. A player score required to clear the level
3. Proof that the release is already safe for all traffic

### production.d1.q10 — mcq

**Prompt:** The labeled replay passed. How should the team release?

**Answer format:** One displayed option number.

1. Canary a small share before rollout
2. Keep rollback ready but skip live monitoring
3. Release to all users because the replay passed
