# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Check retrieval and answer support** — Evaluation compares what a RAG system did with an expected result. For one question, check whether retrieval returned the needed source chunk and whether the answer’s claims are supported by the chunks supplied. Record these as separate outcomes.

**Caption:** Check evidence found and claims supported as separate results.

**A single score hides the failure** — An overall quality number can conceal a retrieval miss or an unsupported answer. Keep the two checks visible for each question so you know whether to improve search or generation. Use source text and expected answers, not memory of how the bot felt.

**Caption:** A retrieval miss and an unsupported claim need different fixes.

### Scenarios and questions

### eval-metrics.d1.s1 — scenario

**Prompt:** One quality score hides a missed source and an unsupported claim.

**Answer format:** One displayed option number.

**Situation:** The candidate misses the refund-cap chunk, then states a cap that no retrieved text supports. Its single 72% score still appears acceptable.

**Input artifact:** Candidate run: The required refund chunk is absent; one answer claim has no support.

1. Add the required chunk, then measure retrieval and claim support separately
2. Polish the answer wording and assume the missing chunk matters less
3. Average both checks into one dashboard score and release based on that single result

### eval-metrics.d1.s2 — scenario

**Prompt:** Reviewers prefer the candidate, but its answers still miss an exception.

**Answer format:** One displayed option number.

**Situation:** Three teammates like the new tone. The known exception chunk is absent from several answers, and no one compared the versions against expected results.

**Input artifact:** Review sample: Three positive tone ratings; no retrieval or support checks.

1. Compare both versions with expected evidence and claims for each question
2. Ship because reviewer preferences are the clearest quality evidence
3. Keep one overall score and raise its threshold to reduce disagreement

### eval-metrics.d1.s3 — scenario

**Prompt:** The answer follows its sources, but retrieval missed the required rule.

**Answer format:** One displayed option number.

**Situation:** Every generated claim matches the supplied chunks. The refund exception is absent from those chunks, yet the team marks the whole run as successful.

**Input artifact:** Answer sample: Claims match supplied text; required refund exception is missing.

1. Count only answer support because retrieval is a separate component
2. Record the retrieval miss separately from the supported claims
3. Mark the whole run successful because every claim matches a chunk

### eval-metrics.d1.q1 — mcq

**Prompt:** Why score retrieval and claim support separately?

**Answer format:** One displayed option number.

1. Average them because both checks describe overall answer quality.
2. Keep two results visible so each failed step can be located.
3. Score answer fluency only because retrieval already returned chunks.

### eval-metrics.d1.q2 — mcq

**Prompt:** What does a fixed expected-results list make possible?

**Answer format:** One displayed option number.

1. Treat the latest generated answer as the expected correct result.
2. Ask reviewers which version felt clearer after seeing the outputs.
3. Compare each version on the same questions and expected evidence.

### eval-metrics.d1.q3 — mcq

**Prompt:** Retrieval misses a needed chunk, but the answer matches supplied text. What failed?

**Answer format:** One displayed option number.

1. Retrieval failed; record answer support as a separate result.
2. The full run passed because the supplied text was followed.
3. Answer support failed because retrieval omitted a different chunk.

### eval-metrics.d1.q4 — mcq

**Prompt:** Why should a team score before accepting a change?

**Answer format:** One displayed option number.

1. A repeatable check can reveal a regression before wider use.
2. A polished answer proves every generated claim has source support.
3. A positive teammate rating guarantees the expected evidence arrived.

### eval-metrics.d1.q5 — multi

**Prompt:** Pick TWO checks to record for each answer.

**Answer format:** All correct displayed option numbers, comma separated.

1. Whether each generated claim is supported by supplied text.
2. Whether the required source chunk was retrieved.
3. Whether teammates preferred the answer tone.
4. Whether one blended score could hide a failed check.

### eval-metrics.d1.q6 — ordering

**Prompt:** Put scoring in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Choose which step needs repair
2. Check whether claims have support
3. Check whether required chunks arrived
4. Open the fixed expected results

### eval-metrics.d1.q7 — matching

**Prompt:** Match the failure to the job.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Required chunk was missing
2. One overall score only
3. Claim lacked source support

**Right terms:**
1. Retrieval check failed
2. Separate failures are hidden
3. Answer-support check failed

### eval-metrics.d1.q8 — mcq

**Prompt:** What makes a quality result useful to an engineer?

**Answer format:** One displayed option number.

1. It ranks answer style without showing expected evidence or claims.
2. It ties each measured outcome to a step the team can investigate.
3. It compresses every outcome into one score for a status display.

### eval-metrics.d1.q9 — mcq

**Prompt:** A candidate changes retrieval. How should the team compare it?

**Answer format:** One displayed option number.

1. Run the old and new versions on the same expected examples.
2. Change each version to easier examples so its score stays stable.
3. Choose the version with the friendlier answer on one sample.

### eval-metrics.d1.q10 — mcq

**Prompt:** Scoring the two RAG jobs means checking…

**Answer format:** One displayed option number.

1. Whether retrieval ran and the response stayed below its time limit.
2. Whether the answer sounds confident and uses familiar terminology.
3. Whether needed evidence arrived and whether claims use that evidence.

## Level 2

### Teaching panels

**Label questions and expected evidence** — For each representative question, record which source chunks are relevant and what claims the answer must support. Include exact identifiers, paraphrases, and known failures. These labels let you rerun the same checks after a system change.

**Caption:** Each row pairs a real question with expected evidence and answer checks.

**Keep a reviewed gold set** — A gold set is a fixed collection of labeled questions and expected results. Human reviewers should check the source and labels, including generated questions, before treating them as truth. A set containing only easy cases gives a misleading result.

**Caption:** A reviewed gold set makes comparisons repeatable.

### Scenarios and questions

### eval-metrics.d2.s1 — scenario

**Prompt:** Engineers disagree because no one can replay the same questions.

**Answer format:** One displayed option number.

**Situation:** The team remembers different refund conversations. They have no reviewed rows that say which chunks should arrive and which claims are supported.

**Input artifact:** Evaluation set: No fixed questions, expected chunks, or reviewed claim labels.

1. Keep only common refund questions so the set stays easy to pass across every run
2. Label representative questions with their required chunks and supported claims
3. Accept generated questions and labels without checking their sources

### eval-metrics.d2.s2 — scenario

**Prompt:** The gold set contains only common refund questions.

**Answer format:** One displayed option number.

**Situation:** The suite stays green, but users also send exact identifiers, paraphrases, and questions with no matching policy. Those cases have no labeled rows.

**Input artifact:** Gold set: Common refund questions only; identifiers and known misses are absent.

1. Use a public benchmark score as proof that this set is broad enough
2. Keep the common questions and assume they cover difficult requests
3. Add reviewed identifiers, paraphrases, and known failure cases

### eval-metrics.d2.s3 — scenario

**Prompt:** A generated batch makes the evaluation set larger overnight.

**Answer format:** One displayed option number.

**Situation:** The batch contains fluent questions, but some expected chunks came from the generator draft rather than a reviewed source. No one checked its labels.

**Input artifact:** Generated batch: Generated questions and expected chunks have not been source-checked.

1. Trust the generated questions because the batch adds enough volume
2. Review a varied sample against source text before keeping its labels
3. Copy policy headings into questions and treat the match as coverage

### eval-metrics.d2.q1 — mcq

**Prompt:** A gold set is…

**Answer format:** One displayed option number.

1. Source headings copied into questions as proof of user coverage.
2. Reviewed questions with labeled relevant chunks and expected claims.
3. Generated questions and labels accepted without checking their sources.

### eval-metrics.d2.q2 — mcq

**Prompt:** Why keep the gold set fixed during a comparison?

**Answer format:** One displayed option number.

1. Both versions face the same labeled cases and expected results.
2. Reviewers can replace hard questions with easier ones during a run.
3. The model can update the labels after each answer.

### eval-metrics.d2.q3 — mcq

**Prompt:** A set with only common refund questions may miss…

**Answer format:** One displayed option number.

1. Questions that reviewers can verify against source text.
2. Identifiers, paraphrases, and failures outside the common path.
3. The policy headings that appear in its source documents.

### eval-metrics.d2.q4 — mcq

**Prompt:** When can generated questions join a gold set?

**Answer format:** One displayed option number.

1. After reviewers verify every retained question and label against source text.
2. When generated labels match the wording of source headings.
3. As soon as the batch is large enough to smooth out errors.

### eval-metrics.d2.q5 — multi

**Prompt:** Pick TWO fields that belong in a reviewed gold row.

**Answer format:** All correct displayed option numbers, comma separated.

1. A representative user question.
2. A teammate’s rating without expected evidence.
3. An unchecked generated label and its confidence.
4. The relevant source chunks and expected claims.

### eval-metrics.d2.q6 — ordering

**Prompt:** Put gold-set care in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Choose representative user questions
2. Freeze the reviewed set for comparison
3. Label relevant chunks and expected claims
4. Review labels against source text

### eval-metrics.d2.q7 — matching

**Prompt:** Match the row to the problem.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Unchecked generated labels
2. Question with reviewed chunks
3. Only common questions

**Right terms:**
1. Usable gold row
2. Coverage gap
3. Unverified expected results

### eval-metrics.d2.q8 — mcq

**Prompt:** Setting expected claims from the model’s last answer creates what risk?

**Answer format:** One displayed option number.

1. The system grades its own output, so regressions can disappear.
2. A high model confidence score verifies every generated claim.
3. The answer’s wording cannot be compared with retrieved text.

### eval-metrics.d2.q9 — mcq

**Prompt:** Why is a small reviewed set often more useful than an unchecked large one?

**Answer format:** One displayed option number.

1. An unchecked set becomes reliable when it repeats common wording.
2. Reviewers can trust each expected result when interpreting a score.
3. A small set automatically represents every difficult request.

### eval-metrics.d2.q10 — mcq

**Prompt:** Which choice makes a gold set representative?

**Answer format:** One displayed option number.

1. Keep only easy questions so the measured score stays stable.
2. Include verified common, difficult, and known failure questions.
3. Copy source headings and assume users phrase questions the same way.

### eval-metrics.d2.q11 — buckets

**Prompt:** Sort each item by whether it belongs in a gold set.

**Answer format:** For each chip in displayed order, its bucket number.

**Buckets:** 1. Gold set / 2. Unverified opinion

1. Known miss labeled against source text
2. A teammate preferred the new tone
3. An unchecked generated label
4. Question plus reviewed relevant chunks

## Level 3

### Teaching panels

**Replay the labeled questions** — Offline evaluation runs the current and proposed systems on the same gold set before release. It can compare changes consistently, but it only covers cases in the set. Keep enough varied questions to expose the failures you care about.

**Caption:** Run both versions on the same fixed questions and compare results.

**Report the two scores separately** — Recall@k measures how much labeled relevant evidence appears in the first k results. Faithfulness measures whether generated claims are supported by context supplied to generation. Report both on the gold set; a combined average could hide a worsening retrieval score.

**Caption:** Show retrieval coverage and answer support as separate scores.

### Scenarios and questions

### eval-metrics.d3.s1 — scenario

**Prompt:** The team changed retrieval without replaying the reviewed set.

**Answer format:** One displayed option number.

**Situation:** The proposed version may improve one job and hurt the other. Reviewers liked a few answers, but no side-by-side run exists.

**Input artifact:** Version comparison: Current and proposed versions have not run on the same gold set.

1. Replay both versions on one gold set and report both scores separately
2. Blend Recall@k and Faithfulness before deciding which version wins
3. Choose the version reviewers liked without running the gold set

### eval-metrics.d3.s2 — scenario

**Prompt:** Recall@k falls while Faithfulness rises on the same run.

**Answer format:** One displayed option number.

**Situation:** The proposed version supports its generated claims better, but fewer required chunks appear in the first k results. A blended score looks unchanged.

**Input artifact:** Offline scores: Recall@k decreased; Faithfulness increased; the average is flat.

1. Accept the average because better Faithfulness offsets lower Recall@k
2. Keep both results visible and investigate the retrieval regression
3. Raise k because more retrieved chunks will guarantee supported claims

### eval-metrics.d3.s3 — scenario

**Prompt:** Twelve easy questions pass, but the evaluation set has narrow coverage.

**Answer format:** One displayed option number.

**Situation:** Every row uses common refund wording. The proposed version looks strong, but identifiers and known failure cases are not in the set.

**Input artifact:** Offline coverage: 12 common questions pass; exact identifiers and known misses are absent.

1. Add reviewed identifiers and known misses, then rerun both versions
2. Mirror the source headings so the same wording stays reproducible
3. Keep the set because twelve clean rows prove broad coverage

### eval-metrics.d3.q1 — mcq

**Prompt:** Offline evaluation means…

**Answer format:** One displayed option number.

1. Choose the version users rate highest after seeing the answers.
2. Run current and proposed versions on the same reviewed gold set.
3. Let the proposed version generate its own expected labels.

### eval-metrics.d3.q2 — mcq

**Prompt:** Recall@k measures whether…

**Answer format:** One displayed option number.

1. Generated claims are supported by text supplied to generation.
2. Every retrieved chunk should be supplied to generation.
3. Relevant labeled evidence appears among the first k results.

### eval-metrics.d3.q3 — mcq

**Prompt:** Faithfulness measures whether…

**Answer format:** One displayed option number.

1. Similarity scores rank every retrieved chunk as a supported claim.
2. Generated claims are supported by text supplied to generation.
3. Relevant labeled chunks appear among the first k results.

### eval-metrics.d3.q4 — mcq

**Prompt:** Why report Recall@k and Faithfulness separately?

**Answer format:** One displayed option number.

1. One can fall while the other rises, so a blend hides a regression.
2. The higher score can replace the lower one in a release decision.
3. The two scores use the same labels and move together.

### eval-metrics.d3.q5 — multi

**Prompt:** Pick TWO outcomes an offline run measures on its gold set.

**Answer format:** All correct displayed option numbers, comma separated.

1. Whether every future question will be handled correctly.
2. Whether generated claims are supported by text supplied to generation.
3. Whether relevant chunks appear among the first k results.
4. Whether users will prefer the new answer tone.

### eval-metrics.d3.q6 — ordering

**Prompt:** Put an offline ship check in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Run the proposed version on the same set
2. Read Recall@k and Faithfulness separately
3. Investigate any score that declined
4. Run the current version on the gold set

### eval-metrics.d3.q7 — matching

**Prompt:** Match the score to the question.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Both scores combined into one
2. Relevant chunks in the first k
3. Claims supported by supplied text

**Right terms:**
1. Faithfulness
2. A regression can be hidden
3. Recall@k

### eval-metrics.d3.q8 — mcq

**Prompt:** A set of twelve cases stays green. What does that establish?

**Answer format:** One displayed option number.

1. Those twelve labeled cases passed the current comparison.
2. The version is safe for every question users may send.
3. The easy cases in the set stand in for every difficult query type.

### eval-metrics.d3.q9 — mcq

**Prompt:** When should the team run offline evaluation?

**Answer format:** One displayed option number.

1. Before promoting a candidate, while both versions can use the same set.
2. Run only after expected labels come from the proposed version’s own answer.
3. Trust reviewer preferences instead of replaying the fixed set.

### eval-metrics.d3.q10 — mcq

**Prompt:** Recall@k and Faithfulness answer different questions. Which pairing is correct?

**Answer format:** One displayed option number.

1. Recall@k checks claim support; Faithfulness checks retrieved evidence.
2. Both scores count how many chunks the model received.
3. Recall@k checks retrieved evidence; Faithfulness checks supplied-text support.

### eval-metrics.d3.q11 — numeric

**Prompt:** The gold set marks 4 relevant chunks. The first 5 results contain 3 of them. What is Recall@5, in percent?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number (%).

### eval-metrics.d3.q12 — numeric

**Prompt:** Eight of ten generated claims are supported by text supplied to generation. What is Faithfulness, in percent?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number (%).

### eval-metrics.d3.q13 — numeric

**Prompt:** The first 20 results contain 12 of 20 relevant chunks. How many additional relevant chunks make Recall@20 reach 80%?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number.

## Level 4

### Teaching panels

**Watch unfamiliar live requests** — Online signals come from real use after release. Track retries, reports of wrong answers, and abandoned requests alongside sampled answer reviews. They can reveal query types missing from the gold set, but a signal alone does not identify the cause.

**Caption:** Live signals reveal possible failures to inspect and label.

**Track time and cost in production** — Measure response latency and per-request cost for the running system, including slow and failed requests. The 0.9-second and $1.00 starting meters are the current bot’s measured baseline, not your grade. Lower is better when answer quality holds. Review reported failures and add verified cases to the gold set.

**Caption:** Measure real response time and cost while expanding the labeled cases.

### Scenarios and questions

### eval-metrics.d4.s1 — scenario

**Prompt:** The gold set stays green while reports rise for a new product name.

**Answer format:** One displayed option number.

**Situation:** Customers retry questions about a product introduced after the set was labeled. Sampled answers often omit its policy chunk.

**Input artifact:** Production signals: Retries and support reports rise for a product absent from the gold set.

1. Sample those failures, verify their sources, then add labeled rows
2. Ignore reports because the existing gold set remains green
3. Treat every retry as a verified label without reading its answer

### eval-metrics.d4.s2 — scenario

**Prompt:** Positive ratings rise, but response time and request cost also rise.

**Answer format:** One displayed option number.

**Situation:** The candidate answers more politely, yet the measured response time reaches 2.8 seconds and per-request spend grows. Required evidence is still sometimes missing.

**Input artifact:** Serving sample: Ratings rose; response time is 2.8 s; cost increased; retrieval still misses.

1. Compare response time and cost alongside both quality checks
2. Trust positive ratings and omit review of slower, costlier cases
3. Ship on positive ratings because user preference captures answer quality

### eval-metrics.d4.s3 — scenario

**Prompt:** A sampled production trace shows a failure, but no one reviews it.

**Answer format:** One displayed option number.

**Situation:** The request was retried twice and then abandoned. The trace includes the question and retrieved chunks, but expected results have not been checked.

**Input artifact:** Sampled trace: Two retries, one abandonment, and retrieved chunks available for review.

1. Discard the trace because the gold set already passed its checks
2. Assign correct labels from the retry count without reading the trace
3. Have a reviewer inspect the trace and verify its expected results

### eval-metrics.d4.q1 — mcq

**Prompt:** Online signals come from…

**Answer format:** One displayed option number.

1. Observed behavior and reviewed samples from real use.
2. A guarantee that every production claim has source support.
3. The frozen labels from the gold set alone.

### eval-metrics.d4.q2 — mcq

**Prompt:** The gold set passes while reports rise for a new product. What follows?

**Answer format:** One displayed option number.

1. The narrow set covers new-product requests because its current score is green.
2. A few positive ratings prove that the new product is covered.
3. The set may not cover that product, so review and label its cases.

### eval-metrics.d4.q3 — mcq

**Prompt:** When measuring response latency, which scope should count?

**Answer format:** One displayed option number.

1. No retrieval time when parallel calls overlap in the request.
2. Only the time the language model spends generating tokens.
3. Elapsed time across retrieval, generation, and other serving steps.

### eval-metrics.d4.q4 — mcq

**Prompt:** Per-request cost should include…

**Answer format:** One displayed option number.

1. The serving work and model calls used to answer the request.
2. Only generation spend, excluding any added rewrite call.
3. No retrieval spend when two retrieval methods run in parallel.

### eval-metrics.d4.q5 — multi

**Prompt:** Pick TWO production signals that can point to failures.

**Answer format:** All correct displayed option numbers, comma separated.

1. Support reports about missing product information.
2. One unreviewed thumbs-up from an internal demo.
3. Repeated retries on similar questions.
4. A passing result on a narrow gold set.

### eval-metrics.d4.q6 — ordering

**Prompt:** Put a live miss back into scoring.

**Answer format:** Displayed option numbers in the correct sequence.

1. Add the reviewed question to the set
2. Sample the related production trace
3. Notice retries or reports rising
4. Verify expected chunks and claims

### eval-metrics.d4.q7 — matching

**Prompt:** Match the signal to what it can say.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Repeated retry
2. Cost per request
3. Response time in seconds

**Right terms:**
1. Latency; lower is better
2. Serving spend; lower is better
3. Behavioral signal to inspect

### eval-metrics.d4.q8 — mcq

**Prompt:** The meters show 0.9 seconds and $1.00 before selection. What do they label?

**Answer format:** One displayed option number.

1. An aggregate quality grade inferred from user thumbs.
2. LLM generation time only, with retrieval excluded.
3. The current bot’s response time and spend baseline.

### eval-metrics.d4.q9 — mcq

**Prompt:** Why inspect samples behind production ratings?

**Answer format:** One displayed option number.

1. A positive rating is a complete label for retrieval coverage.
2. A negative rating identifies the exact unsupported claim by itself.
3. Ratings can point to friction but do not verify sources or claims.

### eval-metrics.d4.q10 — mcq

**Prompt:** What can a retry rate say about a new release?

**Answer format:** One displayed option number.

1. Whether all unobserved users received a correct response.
2. How often requests were retried in the observed sample.
3. Whether every retried answer failed Faithfulness on the gold set.

### eval-metrics.d4.q11 — numeric

**Prompt:** The response-time target is 1.5 seconds; the measured time is 2.4 seconds. How many seconds above target is it?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number (s).

## Level 5

### Teaching panels

**Set separate release gates** — A release gate is a measured condition a proposed change must meet. Require retrieval coverage and answer support to stay above chosen thresholds on the gold set. The 55% Recall@k and 60% Faithfulness meters are the current bot’s starting scores, not your grade. If either score falls, investigate before release even if their average stays flat.

**Caption:** Check each quality threshold before releasing the change.

**Canary and keep a rollback** — A canary release sends a small share of traffic to the new version first. Compare live errors, response time, and reviewed answer failures with the current version. Roll back if the new path degrades; a passing offline set does not cover every live query.

**Caption:** Start with a small traffic slice, monitor it, and be ready to roll back.

### Scenarios and questions

### eval-metrics.d5.s1 — scenario

**Prompt:** Recall@k falls below its gate just before the planned release.

**Answer format:** One displayed option number.

**Situation:** Faithfulness holds, but the proposed version misses required chunks on the reviewed set. The launch message is ready to post.

**Input artifact:** Release check: Recall@k failed its threshold; Faithfulness passed; launch is planned.

1. Ignore a small set of misses because most reviewed cases remain easy
2. Block release because the retrieval threshold failed on reviewed cases
3. Average the two scores and ship because Faithfulness stayed above threshold

### eval-metrics.d5.s2 — scenario

**Prompt:** Both gold scores hold, but the proposed version has not seen full traffic.

**Answer format:** One displayed option number.

**Situation:** The candidate passes its reviewed set. New requests may still expose gaps, and the team can watch sampled errors, response time, and cost during a small rollout.

**Input artifact:** Release plan: Gold checks pass; live behavior is not yet observed for this version.

1. Send the candidate to everyone because a passing set covers future requests
2. Release to a small share, monitor the signals, and keep rollback ready
3. Skip monitoring because positive user ratings replace a rollback plan

### eval-metrics.d5.s3 — scenario

**Prompt:** The release uses separate thresholds, and only one score fails.

**Answer format:** One displayed option number.

**Situation:** Faithfulness meets its target, but Recall@k is below its minimum. A single blended target would allow the candidate through.

**Input artifact:** Gate report: Recall@k below minimum; Faithfulness meets target; blended average passes.

1. Excuse the misses because the common questions passed the review set
2. Use the blended average because it passes the combined target
3. Fail the candidate on Recall@k even though Faithfulness passes

### eval-metrics.d5.q1 — mcq

**Prompt:** A release gate is…

**Answer format:** One displayed option number.

1. An approval from positive ratings after the change ships.
2. A blended score that can pass when one required job fails.
3. A measured condition a candidate must meet before promotion.

### eval-metrics.d5.q2 — mcq

**Prompt:** Why set separate thresholds for Recall@k and Faithfulness?

**Answer format:** One displayed option number.

1. Each quality job can fail independently and needs its own minimum.
2. One passing average makes both thresholds unnecessary.
3. A high Faithfulness score proves retrieval found every needed chunk.

### eval-metrics.d5.q3 — mcq

**Prompt:** Gold checks pass. What is a safer next rollout step?

**Answer format:** One displayed option number.

1. Skip monitoring because a high rating replaces a rollback plan.
2. Send the candidate to a small share and watch production signals.
3. Send it to everyone because labeled cases cover unseen requests.

### eval-metrics.d5.q4 — mcq

**Prompt:** Why keep rollback available during a canary?

**Answer format:** One displayed option number.

1. Live behavior may regress even after a passing offline run.
2. Positive ratings guarantee every claim has source support.
3. A gold set proves no future request can fail.

### eval-metrics.d5.q5 — multi

**Prompt:** Pick TWO requirements for a safe release gate.

**Answer format:** All correct displayed option numbers, comma separated.

1. Positive ratings replace review of production failures.
2. Recall@k and Faithfulness each meet their own threshold.
3. A blended average passes even if one threshold fails.
4. A canary rollout has monitoring and rollback ready.

### eval-metrics.d5.q6 — ordering

**Prompt:** Put a gated change in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Block it if either threshold fails
2. Monitor signals and roll back if quality drops
3. Canary a passing candidate to a small share
4. Run the candidate on the reviewed gold set

### eval-metrics.d5.q7 — matching

**Prompt:** Match the result to the action.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k misses its threshold
2. Both gold scores pass
3. Live quality declines

**Right terms:**
1. Roll back the candidate
2. Canary a small share
3. Block promotion

### eval-metrics.d5.q8 — mcq

**Prompt:** Recall@k misses its gate while Faithfulness passes. What should happen?

**Answer format:** One displayed option number.

1. Block promotion because one required quality condition failed.
2. Average the scores and release if the combined value passes.
3. Trust positive ratings because they outweigh the retrieval miss.

### eval-metrics.d5.q9 — mcq

**Prompt:** The bot starts at Recall@k 55% and Faithfulness 60%. These values are…

**Answer format:** One displayed option number.

1. A combined passing score that proves release readiness.
2. Proof the gold set covers every difficult query type.
3. The current bot’s starting scores, not the player’s grade.

### eval-metrics.d5.q10 — mcq

**Prompt:** A release gate should…

**Answer format:** One displayed option number.

1. Average both scores and rely on ratings after full release.
2. Block a failed threshold, then canary a pass and monitor it.
3. Replace the failed threshold with positive user ratings.
