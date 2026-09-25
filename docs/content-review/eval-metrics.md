# Eval metrics — content review

World: `eval-metrics` · 70 items

## Level 1

### Teaching panels

**Check retrieval and answer support** — Evaluation compares what a RAG system did with an expected result. For one question, check whether retrieval returned the needed source chunk and whether the answer’s claims are supported by the chunks supplied. Record these as separate outcomes.

**Caption:** Check evidence found and claims supported as separate results.

**Visual key:** `two-jobs-score`

- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**A single score hides the failure** — An overall quality number can conceal a retrieval miss or an unsupported answer. Keep the two checks visible for each question so you know whether to improve search or generation. Use source text and expected answers, not memory of how the bot felt.

**Caption:** A retrieval miss and an unsupported claim need different fixes.

**Visual key:** `name-score-answers`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### eval-metrics.d1.s1 — scenario

**Prompt:** One quality score hides a missed source and an unsupported claim.

**Situation:** The candidate misses the refund-cap chunk, then states a cap that no retrieved text supports. Its single 72% score still appears acceptable.

**Input artifact:** Candidate run: The required refund chunk is absent; one answer claim has no support.

1. Average both checks into one dashboard score and release based on that single result
   - Wrong answer. A single average can hide a retrieval miss or an unsupported claim.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Score: One blended value.
   - Evidence: Failure: The two causes are hidden.
   - Outcome: The dashboard still cannot identify the failed step.
2. Add the required chunk, then measure retrieval and claim support separately
   - **Best answer.** Adding the missing source can improve retrieval, while separate checks expose claim support.
   - Evidence: Retrieval: Required chunk now appears.
   - Evidence: Answer: Claims checked against supplied text.
   - Outcome: The candidate can be judged on both jobs.
3. Polish the answer wording and assume the missing chunk matters less
   - Wrong answer. Polished wording does not retrieve the missing refund-cap chunk.
   - Misconception: `plausibility-is-support`
   - Evidence: Answer: Wording is revised, but the cap claim remains unsupported.
   - Evidence: Retrieval: Required chunk remains absent.
   - Outcome: The answer still lacks the policy source after its wording changes.

**Explanation:** Separate checks show whether retrieval or answer support needs repair.

### eval-metrics.d1.s2 — scenario

**Prompt:** Reviewers prefer the candidate, but its answers still miss an exception.

**Situation:** Three teammates like the new tone. The known exception chunk is absent from several answers, and no one compared the versions against expected results.

**Input artifact:** Review sample: Three positive tone ratings; no retrieval or support checks.

1. Keep one overall score and raise its threshold to reduce disagreement
   - Wrong answer. A stricter blended score still hides which job failed.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Threshold: Higher on one score.
   - Evidence: Diagnosis: Retrieval and support remain blended.
   - Outcome: The score changes while the cause stays unclear.
2. Ship because reviewer preferences are the clearest quality evidence
   - Wrong answer. Preferences do not establish retrieval coverage or claim support.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Decision: Based on tone ratings.
   - Evidence: Expected results: Not checked.
   - Outcome: The known exception remains missing after release.
3. Compare both versions with expected evidence and claims for each question
   - **Best answer.** Expected results make the comparison repeatable and show which job changed.
   - Evidence: Questions: Same examples for both versions.
   - Evidence: Checks: Evidence and claims scored separately.
   - Outcome: The review can locate a regression instead of scoring tone.

**Explanation:** A repeatable comparison checks both jobs against expected results.

### eval-metrics.d1.s3 — scenario

**Prompt:** The answer follows its sources, but retrieval missed the required rule.

**Situation:** Every generated claim matches the supplied chunks. The refund exception is absent from those chunks, yet the team marks the whole run as successful.

**Input artifact:** Answer sample: Claims match supplied text; required refund exception is missing.

1. Record the retrieval miss separately from the supported claims
   - **Best answer.** The answer can be supported by its supplied text while retrieval misses the needed source.
   - Evidence: Retrieval: Required exception not found.
   - Evidence: Answer: Claims supported by supplied chunks.
   - Outcome: The report shows a retrieval failure and supported answer claims.
2. Count only answer support because retrieval is a separate component
   - Wrong answer. A separate component still needs its own score in the full system.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Report: Answer support only.
   - Evidence: Retrieval: Omitted from evaluation.
   - Outcome: The report cannot show this retrieval failure.
3. Mark the whole run successful because every claim matches a chunk
   - Wrong answer. Supported claims do not prove that retrieval found the required evidence.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Status: Overall pass.
   - Evidence: Retrieval: Missing exception is not counted.
   - Outcome: The missing rule disappears inside the pass.

**Explanation:** A supported answer can still follow a retrieval miss.

### eval-metrics.d1.q1 — mcq

**Prompt:** Why score retrieval and claim support separately?

1. Average them because both checks describe overall answer quality.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Keep two results visible so each failed step can be located.
   - Separate results show whether retrieval missed evidence or a claim lacked support.
3. Score answer fluency only because retrieval already returned chunks.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 2: Keep two results visible so each failed step can be located.

**Explanation:** Separate results show whether retrieval missed evidence or a claim lacked support.

### eval-metrics.d1.q2 — mcq

**Prompt:** What does a fixed expected-results list make possible?

1. Ask reviewers which version felt clearer after seeing the outputs.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
2. Treat the latest generated answer as the expected correct result.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`
3. Compare each version on the same questions and expected evidence.
   - Fixed expected results make repeated comparisons consistent across versions.

**Answer:** 3: Compare each version on the same questions and expected evidence.

**Explanation:** Fixed expected results make repeated comparisons consistent across versions.

### eval-metrics.d1.q3 — mcq

**Prompt:** Retrieval misses a needed chunk, but the answer matches supplied text. What failed?

1. Answer support failed because retrieval omitted a different chunk.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Retrieval failed; record answer support as a separate result.
   - The answer may be supported while retrieval still misses required evidence.
3. The full run passed because the supplied text was followed.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 2: Retrieval failed; record answer support as a separate result.

**Explanation:** The answer may be supported while retrieval still misses required evidence.

### eval-metrics.d1.q4 — mcq

**Prompt:** Why should a team score before accepting a change?

1. A repeatable check can reveal a regression before wider use.
   - A repeatable check exposes changes that preference and polish can miss.
2. A positive teammate rating guarantees the expected evidence arrived.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. A polished answer proves every generated claim has source support.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: A repeatable check can reveal a regression before wider use.

**Explanation:** A repeatable check exposes changes that preference and polish can miss.

### eval-metrics.d1.q5 — multi

**Prompt:** Pick TWO checks to record for each answer.

1. Whether teammates preferred the answer tone.
   - Preference does not establish retrieval or support quality.
   - Misconception: `feedback-is-ground-truth`
2. Whether the required source chunk was retrieved.
   - Retrieval coverage shows whether required evidence arrived.
3. Whether each generated claim is supported by supplied text.
   - Claim support checks whether the answer uses supplied text.
4. Whether one blended score could hide a failed check.
   - The model version is useful metadata, not an answer-quality outcome.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 2: Whether the required source chunk was retrieved.; 3: Whether each generated claim is supported by supplied text.

**Explanation:** Record retrieval and claim support as separate evaluation results.

### eval-metrics.d1.q6 — ordering

**Prompt:** Put scoring in order.

1. Open the fixed expected results
2. Check whether required chunks arrived
3. Check whether claims have support
4. Choose which step needs repair

**Answer:** Open the fixed expected results → Check whether required chunks arrived → Check whether claims have support → Choose which step needs repair

**Explanation:** Check the expected results before diagnosing either job.

### eval-metrics.d1.q7 — matching

**Prompt:** Match the failure to the job.

1. Required chunk was missing ↔ Retrieval check failed
2. Claim lacked source support ↔ Answer-support check failed
3. One overall score only ↔ Separate failures are hidden

**Answer:** Required chunk was missing ↔ Retrieval check failed; Claim lacked source support ↔ Answer-support check failed; One overall score only ↔ Separate failures are hidden

**Explanation:** Each result points to a different system failure.

### eval-metrics.d1.q8 — mcq

**Prompt:** What makes a quality result useful to an engineer?

1. It compresses every outcome into one score for a status display.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. It ranks answer style without showing expected evidence or claims.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. It ties each measured outcome to a step the team can investigate.
   - A result linked to a step helps target the next investigation.

**Answer:** 3: It ties each measured outcome to a step the team can investigate.

**Explanation:** A result linked to a step helps target the next investigation.

### eval-metrics.d1.q9 — mcq

**Prompt:** A candidate changes retrieval. How should the team compare it?

1. Choose the version with the friendlier answer on one sample.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
2. Run the old and new versions on the same expected examples.
   - Using the same examples makes the comparison interpretable.
3. Change each version to easier examples so its score stays stable.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 2: Run the old and new versions on the same expected examples.

**Explanation:** Using the same examples makes the comparison interpretable.

### eval-metrics.d1.q10 — mcq

**Prompt:** Scoring the two RAG jobs means checking…

1. Whether needed evidence arrived and whether claims use that evidence.
   - The checks cover retrieval evidence and support for generated claims.
2. Whether the answer sounds confident and uses familiar terminology.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. Whether retrieval ran and the response stayed below its time limit.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Whether needed evidence arrived and whether claims use that evidence.

**Explanation:** The checks cover retrieval evidence and support for generated claims.

## Level 2

### Teaching panels

**Label questions and expected evidence** — For each representative question, record which source chunks are relevant and what claims the answer must support. Include exact identifiers, paraphrases, and known failures. These labels let you rerun the same checks after a system change.

**Caption:** Each row pairs a real question with expected evidence and answer checks.

**Visual key:** `gold-card`

- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)

**Keep a reviewed gold set** — A gold set is a fixed collection of labeled questions and expected results. Human reviewers should check the source and labels, including generated questions, before treating them as truth. A set containing only easy cases gives a misleading result.

**Caption:** A reviewed gold set makes comparisons repeatable.

**Visual key:** `name-gold-set`

- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)

### Scenarios and questions

### eval-metrics.d2.s1 — scenario

**Prompt:** Engineers disagree because no one can replay the same questions.

**Situation:** The team remembers different refund conversations. They have no reviewed rows that say which chunks should arrive and which claims are supported.

**Input artifact:** Evaluation set: No fixed questions, expected chunks, or reviewed claim labels.

1. Keep only common refund questions so the set stays easy to pass across every run
   - Wrong answer. Common cases alone do not represent hard requests and known failures.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Coverage: Popular questions only.
   - Evidence: Known misses: Not represented.
   - Outcome: The suite stays green while difficult failures remain unseen.
2. Label representative questions with their required chunks and supported claims
   - **Best answer.** A reviewed gold set makes expected evidence and claim checks repeatable.
   - Evidence: Rows: Question plus expected results.
   - Evidence: Review: Sources and labels verified.
   - Outcome: The next comparison can replay the same labeled cases.
3. Accept generated questions and labels without checking their sources
   - Wrong answer. Generated labels can be wrong until reviewers verify them against sources.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Rows: Generated automatically.
   - Evidence: Source review: Not performed.
   - Outcome: The set repeats unchecked labels as if they were correct.

**Explanation:** A reviewed gold set gives the team repeatable labeled examples.

### eval-metrics.d2.s2 — scenario

**Prompt:** The gold set contains only common refund questions.

**Situation:** The suite stays green, but users also send exact identifiers, paraphrases, and questions with no matching policy. Those cases have no labeled rows.

**Input artifact:** Gold set: Common refund questions only; identifiers and known misses are absent.

1. Use a public benchmark score as proof that this set is broad enough
   - Wrong answer. A public benchmark does not establish coverage for this workload.
   - Misconception: `public-benchmark-transfers`
   - Evidence: Benchmark: Different questions and corpus.
   - Evidence: Local set: Still missing known cases.
   - Outcome: The local coverage gap remains unmeasured.
2. Keep the common questions and assume they cover difficult requests
   - Wrong answer. Easy questions cannot stand in for identifiers and known failures.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Rows: Common questions remain.
   - Evidence: Coverage: Hard requests still absent.
   - Outcome: The score says nothing about the missing query types.
3. Add reviewed identifiers, paraphrases, and known failure cases
   - **Best answer.** A representative set includes the query types and failures that matter in use.
   - Evidence: Rows: Identifiers, paraphrases, and misses.
   - Evidence: Labels: Expected results reviewed.
   - Outcome: The suite can expose errors beyond the common path.

**Explanation:** A useful gold set includes representative questions and known misses.

### eval-metrics.d2.s3 — scenario

**Prompt:** A generated batch makes the evaluation set larger overnight.

**Situation:** The batch contains fluent questions, but some expected chunks came from the generator draft rather than a reviewed source. No one checked its labels.

**Input artifact:** Generated batch: Generated questions and expected chunks have not been source-checked.

1. Review a varied sample against source text before keeping its labels
   - **Best answer.** Human review catches synthetic labels that do not match the source corpus.
   - Evidence: Sample: Questions checked against sources.
   - Evidence: Labels: Only verified rows retained.
   - Outcome: Generated cases become usable after their labels pass review.
2. Copy policy headings into questions and treat the match as coverage
   - Wrong answer. Document wording alone does not show how users phrase questions.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Questions: Mirror source headings.
   - Evidence: Coverage: Natural query phrasing absent.
   - Outcome: The set rewards wording overlap instead of representative coverage.
3. Trust the generated questions because the batch adds enough volume
   - Wrong answer. More rows do not make unverified expected results correct.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Batch: All generated rows retained.
   - Evidence: Source review: Skipped.
   - Outcome: The score now depends on labels no one checked.

**Explanation:** Generated examples need source review before their labels count.

### eval-metrics.d2.q1 — mcq

**Prompt:** A gold set is…

1. Generated questions and labels accepted without checking their sources.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`
2. Reviewed questions with labeled relevant chunks and expected claims.
   - A gold set stores expected results that reviewers can verify and replay.
3. Source headings copied into questions as proof of user coverage.
   - Copied source wording does not represent varied user questions.
   - Misconception: `eval-queries-match-docs`

**Answer:** 2: Reviewed questions with labeled relevant chunks and expected claims.

**Explanation:** A gold set stores expected results that reviewers can verify and replay.

### eval-metrics.d2.q2 — mcq

**Prompt:** Why keep the gold set fixed during a comparison?

1. Both versions face the same labeled cases and expected results.
   - A fixed set makes the two results comparable.
2. The model can update the labels after each answer.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`
3. Reviewers can replace hard questions with easier ones during a run.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: Both versions face the same labeled cases and expected results.

**Explanation:** A fixed set makes the two results comparable.

### eval-metrics.d2.q3 — mcq

**Prompt:** A set with only common refund questions may miss…

1. The policy headings that appear in its source documents.
   - Copied source wording does not represent varied user questions.
   - Misconception: `eval-queries-match-docs`
2. Identifiers, paraphrases, and failures outside the common path.
   - A narrow set leaves important user phrasing and failure types unmeasured.
3. Questions that reviewers can verify against source text.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 2: Identifiers, paraphrases, and failures outside the common path.

**Explanation:** A narrow set leaves important user phrasing and failure types unmeasured.

### eval-metrics.d2.q4 — mcq

**Prompt:** When can generated questions join a gold set?

1. After reviewers verify every retained question and label against source text.
   - Each retained gold row needs a checked question, source, and expected label.
2. As soon as the batch is large enough to smooth out errors.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`
3. When generated labels match the wording of source headings.
   - Copied source wording does not represent varied user questions.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: After reviewers verify every retained question and label against source text.

**Explanation:** Verify each retained gold row against source text before using its labels.

### eval-metrics.d2.q5 — multi

**Prompt:** Pick TWO fields that belong in a reviewed gold row.

1. A teammate’s rating without expected evidence.
   - A rating alone does not provide expected retrieval or answer results.
   - Misconception: `feedback-is-ground-truth`
2. A representative user question.
   - The question defines which request the row evaluates.
3. The relevant source chunks and expected claims.
   - Verified chunks and claims define the expected result.
4. An unchecked generated label and its confidence.
   - Confidence does not verify a generated label against sources.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: A representative user question.; 3: The relevant source chunks and expected claims.

**Explanation:** A gold row needs a question and reviewed expected results.

### eval-metrics.d2.q6 — ordering

**Prompt:** Put gold-set care in order.

1. Choose representative user questions
2. Label relevant chunks and expected claims
3. Review labels against source text
4. Freeze the reviewed set for comparison

**Answer:** Choose representative user questions → Label relevant chunks and expected claims → Review labels against source text → Freeze the reviewed set for comparison

**Explanation:** Reviewed labels let engineers replay the same questions.

### eval-metrics.d2.q7 — matching

**Prompt:** Match the row to the problem.

1. Question with reviewed chunks ↔ Usable gold row
2. Only common questions ↔ Coverage gap
3. Unchecked generated labels ↔ Unverified expected results

**Answer:** Question with reviewed chunks ↔ Usable gold row; Only common questions ↔ Coverage gap; Unchecked generated labels ↔ Unverified expected results

**Explanation:** Reliable rows have reviewed results and representative coverage.

### eval-metrics.d2.q8 — mcq

**Prompt:** Setting expected claims from the model’s last answer creates what risk?

1. A high model confidence score verifies every generated claim.
   - Model confidence does not prove that claims have source support.
   - Misconception: `plausibility-is-support`
2. The system grades its own output, so regressions can disappear.
   - Expected results need an independent source review.
3. The answer’s wording cannot be compared with retrieved text.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: The system grades its own output, so regressions can disappear.

**Explanation:** Expected results need an independent source review.

### eval-metrics.d2.q9 — mcq

**Prompt:** Why is a small reviewed set often more useful than an unchecked large one?

1. Reviewers can trust each expected result when interpreting a score.
   - Verified labels give the comparison a dependable target.
2. A small set automatically represents every difficult request.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
3. An unchecked set becomes reliable when it repeats common wording.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: Reviewers can trust each expected result when interpreting a score.

**Explanation:** Verified labels give the comparison a dependable target.

### eval-metrics.d2.q10 — mcq

**Prompt:** Which choice makes a gold set representative?

1. Keep only easy questions so the measured score stays stable.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
2. Copy source headings and assume users phrase questions the same way.
   - Copied source wording does not represent varied user questions.
   - Misconception: `eval-queries-match-docs`
3. Include verified common, difficult, and known failure questions.
   - Varied cases make the set more informative about actual query types.

**Answer:** 3: Include verified common, difficult, and known failure questions.

**Explanation:** Varied cases make the set more informative about actual query types.

### eval-metrics.d2.q11 — buckets

**Prompt:** Sort each item by whether it belongs in a gold set.

**Buckets:** 1. Gold set / 2. Unverified opinion

1. Question plus reviewed relevant chunks
2. A teammate preferred the new tone
3. Known miss labeled against source text
4. An unchecked generated label

**Answer:** Question plus reviewed relevant chunks → Gold set; A teammate preferred the new tone → Unverified opinion; Known miss labeled against source text → Gold set; An unchecked generated label → Unverified opinion

**Explanation:** A gold row needs reviewed expected results for replay.

## Level 3

### Teaching panels

**Replay the labeled questions** — Offline evaluation runs the current and proposed systems on the same gold set before release. It can compare changes consistently, but it only covers cases in the set. Keep enough varied questions to expose the failures you care about.

**Caption:** Run both versions on the same fixed questions and compare results.

**Visual key:** `offline-run`

- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)

**Report the two scores separately** — Recall@k measures how much labeled relevant evidence appears in the first k results. Faithfulness measures whether generated claims are supported by context supplied to generation. Report both on the gold set; a combined average could hide a worsening retrieval score.

**Caption:** Show retrieval coverage and answer support as separate scores.

**Visual key:** `name-offline-scores`

- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### eval-metrics.d3.s1 — scenario

**Prompt:** The team changed retrieval without replaying the reviewed set.

**Situation:** The proposed version may improve one job and hurt the other. Reviewers liked a few answers, but no side-by-side run exists.

**Input artifact:** Version comparison: Current and proposed versions have not run on the same gold set.

1. Blend Recall@k and Faithfulness before deciding which version wins
   - Wrong answer. A combined average can hide a regression in either named score.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Report: One blended number.
   - Evidence: Failure: The weaker score is obscured.
   - Outcome: The team cannot tell which job regressed.
2. Replay both versions on one gold set and report both scores separately
   - **Best answer.** The same cases make the comparison fair, and separate scores expose tradeoffs.
   - Evidence: Run: Both versions; same labeled questions.
   - Evidence: Scores: Recall@k and Faithfulness shown separately.
   - Outcome: Each version has comparable retrieval and support results.
3. Choose the version reviewers liked without running the gold set
   - Wrong answer. Preference does not measure labeled retrieval coverage or claim support.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Review: A few preferred answers.
   - Evidence: Run: No matched evaluation.
   - Outcome: The proposed change wins without comparable evidence.

**Explanation:** Offline evaluation compares versions on the same labeled questions.

### eval-metrics.d3.s2 — scenario

**Prompt:** Recall@k falls while Faithfulness rises on the same run.

**Situation:** The proposed version supports its generated claims better, but fewer required chunks appear in the first k results. A blended score looks unchanged.

**Input artifact:** Offline scores: Recall@k decreased; Faithfulness increased; the average is flat.

1. Raise k because more retrieved chunks will guarantee supported claims
   - Wrong answer. A larger k can include more required chunks, but it adds work and cannot guarantee claim support.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: k: Increased without a replay.
   - Evidence: Claims: Still need support checks.
   - Outcome: More results can improve coverage, but each generated claim still needs its own support check.
2. Accept the average because better Faithfulness offsets lower Recall@k
   - Wrong answer. A better support score does not restore missing retrieved evidence.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Average: Flat.
   - Evidence: Recall@k: Regression concealed.
   - Outcome: The weaker retrieval result reaches the decision unnoticed.
3. Keep both results visible and investigate the retrieval regression
   - **Best answer.** The separate scores preserve the retrieval failure instead of hiding it.
   - Evidence: Recall@k: Below the current version.
   - Evidence: Faithfulness: Higher; cannot offset retrieval loss.
   - Outcome: The team investigates the job that lost relevant evidence.

**Explanation:** Recall@k and Faithfulness measure different parts of the system.

### eval-metrics.d3.s3 — scenario

**Prompt:** Twelve easy questions pass, but the evaluation set has narrow coverage.

**Situation:** Every row uses common refund wording. The proposed version looks strong, but identifiers and known failure cases are not in the set.

**Input artifact:** Offline coverage: 12 common questions pass; exact identifiers and known misses are absent.

1. Add reviewed identifiers and known misses, then rerun both versions
   - **Best answer.** Broader labeled cases show whether the change handles the omitted failures.
   - Evidence: Set: Identifiers and known misses added.
   - Evidence: Run: Both versions replayed.
   - Outcome: The result covers more than the easy questions.
2. Mirror the source headings so the same wording stays reproducible
   - Wrong answer. Matching document wording does not represent varied user questions.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Set: Headings copied into questions.
   - Evidence: Query types: Identifiers remain absent.
   - Outcome: The replay is consistent but still unrepresentative.
3. Keep the set because twelve clean rows prove broad coverage
   - Wrong answer. A narrow set cannot establish performance on omitted query types.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Set: Still common questions only.
   - Evidence: Coverage: Not expanded.
   - Outcome: The clean result continues to miss the known gaps.

**Explanation:** A repeatable run still needs representative labeled cases.

### eval-metrics.d3.q1 — mcq

**Prompt:** Offline evaluation means…

1. Run current and proposed versions on the same reviewed gold set.
   - The shared set holds questions and expected results constant.
2. Choose the version users rate highest after seeing the answers.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. Let the proposed version generate its own expected labels.
   - Generated labels need source review before they count as expected truth.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: Run current and proposed versions on the same reviewed gold set.

**Explanation:** The shared set holds questions and expected results constant.

### eval-metrics.d3.q2 — mcq

**Prompt:** Recall@k measures whether…

1. Generated claims are supported by text supplied to generation.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Relevant labeled evidence appears among the first k results.
   - Recall@k measures retrieval coverage for labeled relevant chunks.
3. Every retrieved chunk should be supplied to generation.
   - Retrieved chunks still need selection before they enter the prompt.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 2: Relevant labeled evidence appears among the first k results.

**Explanation:** Recall@k measures retrieval coverage for labeled relevant chunks.

### eval-metrics.d3.q3 — mcq

**Prompt:** Faithfulness measures whether…

1. Generated claims are supported by text supplied to generation.
   - Faithfulness evaluates claim support against the text the model received.
2. Relevant labeled chunks appear among the first k results.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. Similarity scores rank every retrieved chunk as a supported claim.
   - A similarity rank does not prove a claim has support.
   - Misconception: `cosine-equals-relevance`

**Answer:** 1: Generated claims are supported by text supplied to generation.

**Explanation:** Faithfulness evaluates claim support against the text the model received.

### eval-metrics.d3.q4 — mcq

**Prompt:** Why report Recall@k and Faithfulness separately?

1. The two scores use the same labels and move together.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. The higher score can replace the lower one in a release decision.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. One can fall while the other rises, so a blend hides a regression.
   - Separate results preserve changes in both retrieval and claim support.

**Answer:** 3: One can fall while the other rises, so a blend hides a regression.

**Explanation:** Separate results preserve changes in both retrieval and claim support.

### eval-metrics.d3.q5 — multi

**Prompt:** Pick TWO outcomes an offline run measures on its gold set.

1. Whether every future question will be handled correctly.
   - The run only covers its labeled examples, not all future questions.
   - Misconception: `eval-queries-match-docs`
2. Whether relevant chunks appear among the first k results.
   - That is the retrieval coverage measured by Recall@k.
3. Whether generated claims are supported by text supplied to generation.
   - That is claim support measured by Faithfulness.
4. Whether users will prefer the new answer tone.
   - Preference alone does not measure either named quality score.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: Whether relevant chunks appear among the first k results.; 3: Whether generated claims are supported by text supplied to generation.

**Explanation:** Offline results describe measured cases, not every future request.

### eval-metrics.d3.q6 — ordering

**Prompt:** Put an offline ship check in order.

1. Run the current version on the gold set
2. Run the proposed version on the same set
3. Read Recall@k and Faithfulness separately
4. Investigate any score that declined

**Answer:** Run the current version on the gold set → Run the proposed version on the same set → Read Recall@k and Faithfulness separately → Investigate any score that declined

**Explanation:** A matched replay makes the two versions comparable.

### eval-metrics.d3.q7 — matching

**Prompt:** Match the score to the question.

1. Relevant chunks in the first k ↔ Recall@k
2. Claims supported by supplied text ↔ Faithfulness
3. Both scores combined into one ↔ A regression can be hidden

**Answer:** Relevant chunks in the first k ↔ Recall@k; Claims supported by supplied text ↔ Faithfulness; Both scores combined into one ↔ A regression can be hidden

**Explanation:** The named scores measure separate evaluation results.

### eval-metrics.d3.q8 — mcq

**Prompt:** A set of twelve cases stays green. What does that establish?

1. Those twelve labeled cases passed the current comparison.
   - The result supports a conclusion about those twelve cases only.
2. The version is safe for every question users may send.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
3. The easy cases in the set stand in for every difficult query type.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: Those twelve labeled cases passed the current comparison.

**Explanation:** The result supports a conclusion about those twelve cases only.

### eval-metrics.d3.q9 — mcq

**Prompt:** When should the team run offline evaluation?

1. Trust reviewer preferences instead of replaying the fixed set.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
2. Before promoting a candidate, while both versions can use the same set.
   - A pre-release replay can reveal a regression before wider use.
3. Run only after expected labels come from the proposed version’s own answer.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: Before promoting a candidate, while both versions can use the same set.

**Explanation:** A pre-release replay can reveal a regression before wider use.

### eval-metrics.d3.q10 — mcq

**Prompt:** Recall@k and Faithfulness answer different questions. Which pairing is correct?

1. Recall@k checks claim support; Faithfulness checks retrieved evidence.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Both scores count how many chunks the model received.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. Recall@k checks retrieved evidence; Faithfulness checks supplied-text support.
   - The first score covers retrieval; the second checks supplied-text support.

**Answer:** 3: Recall@k checks retrieved evidence; Faithfulness checks supplied-text support.

**Explanation:** The first score covers retrieval; the second checks supplied-text support.

### eval-metrics.d3.q11 — numeric

**Prompt:** The gold set marks 4 relevant chunks. The first 5 results contain 3 of them. What is Recall@5, in percent?

1. Enter a number (%).

**Answer:** 75% (±1)

**Explanation:** Three of four relevant chunks gives 75% Recall@5.
**Tags:** `context-recall`

### eval-metrics.d3.q12 — numeric

**Prompt:** Eight of ten generated claims are supported by text supplied to generation. What is Faithfulness, in percent?

1. Enter a number (%).

**Answer:** 80% (±1)

**Explanation:** Eight supported claims out of ten gives 80% Faithfulness.
**Tags:** `faithfulness`

### eval-metrics.d3.q13 — numeric

**Prompt:** The first 20 results contain 12 of 20 relevant chunks. How many additional relevant chunks make Recall@20 reach 80%?

1. Enter a number.

**Answer:** 4 (±0)

**Explanation:** Eighty percent of twenty is sixteen; four more reaches that target.
**Tags:** `context-recall`

## Level 4

### Teaching panels

**Watch unfamiliar live requests** — Online signals come from real use after release. Track retries, reports of wrong answers, and abandoned requests alongside sampled answer reviews. They can reveal query types missing from the gold set, but a signal alone does not identify the cause.

**Caption:** Live signals reveal possible failures to inspect and label.

**Visual key:** `live-signals`

- Source: [Monitoring Distributed Systems | Google SRE](https://sre.google/sre-book/monitoring-distributed-systems/)

**Track time and cost in production** — Measure response latency and per-request cost for the running system, including slow and failed requests. The 0.9-second and $1.00 starting meters are the current bot’s measured baseline, not your grade. Lower is better when answer quality holds. Review reported failures and add verified cases to the gold set.

**Caption:** Measure real response time and cost while expanding the labeled cases.

**Visual key:** `online-budget`

- Source: [Monitoring Distributed Systems | Google SRE](https://sre.google/sre-book/monitoring-distributed-systems/)

### Scenarios and questions

### eval-metrics.d4.s1 — scenario

**Prompt:** The gold set stays green while reports rise for a new product name.

**Situation:** Customers retry questions about a product introduced after the set was labeled. Sampled answers often omit its policy chunk.

**Input artifact:** Production signals: Retries and support reports rise for a product absent from the gold set.

1. Ignore reports because the existing gold set remains green
   - Wrong answer. A green narrow set does not cover newly observed production questions.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Reports: Ignored.
   - Evidence: Gold set: Still lacks the new product.
   - Outcome: The known production gap remains outside evaluation.
2. Sample those failures, verify their sources, then add labeled rows
   - **Best answer.** Reviewed production failures expose missing coverage and can guide a targeted repair.
   - Evidence: Sample: New product failures reviewed.
   - Evidence: Gold set: Verified questions added.
   - Outcome: The next offline run can include the newly observed query type.
3. Treat every retry as a verified label without reading its answer
   - Wrong answer. A retry signals trouble but does not say which source or claim is wrong.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Retries: Copied directly into labels.
   - Evidence: Source review: Skipped.
   - Outcome: The new rows record a signal without verified expected results.

**Explanation:** Production signals identify cases that reviewers should inspect.

### eval-metrics.d4.s2 — scenario

**Prompt:** Positive ratings rise, but response time and request cost also rise.

**Situation:** The candidate answers more politely, yet the measured response time reaches 2.8 seconds and per-request spend grows. Required evidence is still sometimes missing.

**Input artifact:** Serving sample: Ratings rose; response time is 2.8 s; cost increased; retrieval still misses.

1. Trust positive ratings and omit review of slower, costlier cases
   - Wrong answer. Positive ratings cannot verify quality or justify hiding slow cases.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Ratings: Positive.
   - Evidence: Slow cases: Removed from the review.
   - Outcome: The report omits service behavior that still affects users.
2. Ship on positive ratings because user preference captures answer quality
   - Wrong answer. Ratings alone cannot establish evidence coverage or claim support.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Ratings: Positive.
   - Evidence: Time and cost: Worse; not considered.
   - Outcome: The candidate ships with slower and more expensive responses.
3. Compare response time and cost alongside both quality checks
   - **Best answer.** A candidate only helps if quality holds while serving time and cost stay acceptable.
   - Evidence: Quality: Retrieval and support checked.
   - Evidence: Serving: Time and cost compared.
   - Outcome: The release decision includes quality, response time, and spend.

**Explanation:** Review service time and cost while checking answer quality.

### eval-metrics.d4.s3 — scenario

**Prompt:** A sampled production trace shows a failure, but no one reviews it.

**Situation:** The request was retried twice and then abandoned. The trace includes the question and retrieved chunks, but expected results have not been checked.

**Input artifact:** Sampled trace: Two retries, one abandonment, and retrieved chunks available for review.

1. Have a reviewer inspect the trace and verify its expected results
   - **Best answer.** Review connects the behavior signal to the actual evidence and supported claims.
   - Evidence: Trace: Question and chunks inspected.
   - Evidence: Labels: Expected results verified.
   - Outcome: The failure can become a trustworthy labeled example.
2. Discard the trace because the gold set already passed its checks
   - Wrong answer. A passing set cannot explain a failure on an omitted production request.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Trace: Discarded.
   - Evidence: Gold set: Unchanged.
   - Outcome: The unseen failure cannot improve the next evaluation.
3. Assign correct labels from the retry count without reading the trace
   - Wrong answer. Retries show friction but cannot identify the correct evidence or answer.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Trace: Not reviewed.
   - Evidence: Labels: Inferred from retries alone.
   - Outcome: The cause stays unknown and the label may be wrong.

**Explanation:** Reviewers must verify a trace before its labels count.

### eval-metrics.d4.q1 — mcq

**Prompt:** Online signals come from…

1. Observed behavior and reviewed samples from real use.
   - Production behavior can reveal cases the fixed set did not include.
2. The frozen labels from the gold set alone.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
3. A guarantee that every production claim has source support.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: Observed behavior and reviewed samples from real use.

**Explanation:** Production behavior can reveal cases the fixed set did not include.

### eval-metrics.d4.q2 — mcq

**Prompt:** The gold set passes while reports rise for a new product. What follows?

1. The narrow set covers new-product requests because its current score is green.
   - Common cases do not establish results for new-product requests.
   - Misconception: `eval-queries-match-docs`
2. A few positive ratings prove that the new product is covered.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. The set may not cover that product, so review and label its cases.
   - The reported requests may fall outside the current labeled coverage.

**Answer:** 3: The set may not cover that product, so review and label its cases.

**Explanation:** The reported requests may fall outside the current labeled coverage.

### eval-metrics.d4.q3 — mcq

**Prompt:** When measuring response latency, which scope should count?

1. Only the time the language model spends generating tokens.
   - End-to-end latency also includes retrieval and other serving steps.
   - Misconception: `hybrid-parallel-is-free`
2. Elapsed time across retrieval, generation, and other serving steps.
   - End-to-end latency includes the serving steps before and during generation.
3. No retrieval time when parallel calls overlap in the request.
   - Parallel calls still consume resources even when their work overlaps.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 2: Elapsed time across retrieval, generation, and other serving steps.

**Explanation:** End-to-end latency includes the serving steps before and during generation.

### eval-metrics.d4.q4 — mcq

**Prompt:** Per-request cost should include…

1. The serving work and model calls used to answer the request.
   - A per-request total should include the work used to serve that request.
2. Only generation spend, excluding any added rewrite call.
   - An added query-rewriting call still contributes to request cost.
   - Misconception: `hybrid-parallel-is-free`
3. No retrieval spend when two retrieval methods run in parallel.
   - Parallel calls still consume resources even when their work overlaps.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: The serving work and model calls used to answer the request.

**Explanation:** A per-request total should include the work used to serve that request.

### eval-metrics.d4.q5 — multi

**Prompt:** Pick TWO production signals that can point to failures.

1. One unreviewed thumbs-up from an internal demo.
   - One rating does not verify retrieval coverage or claim support.
   - Misconception: `feedback-is-ground-truth`
2. Repeated retries on similar questions.
   - Repeated retries can reveal an issue worth inspecting.
3. Support reports about missing product information.
   - Specific reports help reviewers find uncovered query types.
4. A passing result on a narrow gold set.
   - A narrow offline set cannot show what users report outside it.
   - Misconception: `eval-queries-match-docs`

**Answer:** 2: Repeated retries on similar questions.; 3: Support reports about missing product information.

**Explanation:** Production signals are leads that reviewers should investigate.

### eval-metrics.d4.q6 — ordering

**Prompt:** Put a live miss back into scoring.

1. Notice retries or reports rising
2. Sample the related production trace
3. Verify expected chunks and claims
4. Add the reviewed question to the set

**Answer:** Notice retries or reports rising → Sample the related production trace → Verify expected chunks and claims → Add the reviewed question to the set

**Explanation:** A reviewer verifies a production case before adding labels.

### eval-metrics.d4.q7 — matching

**Prompt:** Match the signal to what it can say.

1. Repeated retry ↔ Behavioral signal to inspect
2. Response time in seconds ↔ Latency; lower is better
3. Cost per request ↔ Serving spend; lower is better

**Answer:** Repeated retry ↔ Behavioral signal to inspect; Response time in seconds ↔ Latency; lower is better; Cost per request ↔ Serving spend; lower is better

**Explanation:** Signals describe behavior, while latency and cost measure service.

### eval-metrics.d4.q8 — mcq

**Prompt:** The meters show 0.9 seconds and $1.00 before selection. What do they label?

1. LLM generation time only, with retrieval excluded.
   - End-to-end latency also includes retrieval and other serving steps.
   - Misconception: `hybrid-parallel-is-free`
2. An aggregate quality grade inferred from user thumbs.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. The current bot’s response time and spend baseline.
   - The values establish a baseline for the running bot.

**Answer:** 3: The current bot’s response time and spend baseline.

**Explanation:** The values establish a baseline for the running bot.

### eval-metrics.d4.q9 — mcq

**Prompt:** Why inspect samples behind production ratings?

1. A positive rating is a complete label for retrieval coverage.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
2. Ratings can point to friction but do not verify sources or claims.
   - Reviewers need the answer and supplied evidence to verify the cause.
3. A negative rating identifies the exact unsupported claim by itself.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: Ratings can point to friction but do not verify sources or claims.

**Explanation:** Reviewers need the answer and supplied evidence to verify the cause.

### eval-metrics.d4.q10 — mcq

**Prompt:** What can a retry rate say about a new release?

1. How often requests were retried in the observed sample.
   - A retry rate summarizes observed behavior in that sample.
2. Whether every retried answer failed Faithfulness on the gold set.
   - A retry rate does not identify which source or claim failed.
   - Misconception: `feedback-is-ground-truth`
3. Whether all unobserved users received a correct response.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: How often requests were retried in the observed sample.

**Explanation:** A retry rate summarizes observed behavior in that sample.

### eval-metrics.d4.q11 — numeric

**Prompt:** The response-time target is 1.5 seconds; the measured time is 2.4 seconds. How many seconds above target is it?

1. Enter a number (s).

**Answer:** 0.9s (±0.01)

**Explanation:** The measured response time exceeds its target by 0.9 seconds.

## Level 5

### Teaching panels

**Set separate release gates** — A release gate is a measured condition a proposed change must meet. Require retrieval coverage and answer support to stay above chosen thresholds on the gold set. The 55% Recall@k and 60% Faithfulness meters are the current bot’s starting scores, not your grade. If either score falls, investigate before release even if their average stays flat.

**Caption:** Check each quality threshold before releasing the change.

**Visual key:** `gate-bar`

- Source: [Google SRE release safety guide](https://sre.google/workbook/canarying-releases/)

**Canary and keep a rollback** — A canary release sends a small share of traffic to the new version first. Compare live errors, response time, and reviewed answer failures with the current version. Roll back if the new path degrades; a passing offline set does not cover every live query.

**Caption:** Start with a small traffic slice, monitor it, and be ready to roll back.

**Visual key:** `ship-or-stop`

- Source: [Canarying Releases | Google SRE](https://sre.google/workbook/canarying-releases/)

### Scenarios and questions

### eval-metrics.d5.s1 — scenario

**Prompt:** Recall@k falls below its gate just before the planned release.

**Situation:** Faithfulness holds, but the proposed version misses required chunks on the reviewed set. The launch message is ready to post.

**Input artifact:** Release check: Recall@k failed its threshold; Faithfulness passed; launch is planned.

1. Average the two scores and ship because Faithfulness stayed above threshold
   - Wrong answer. A passing support score cannot cancel a failed retrieval threshold.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Average: Passes.
   - Evidence: Recall@k: Failure concealed.
   - Outcome: The release sends a version with a known retrieval regression.
2. Block release because the retrieval threshold failed on reviewed cases
   - **Best answer.** Separate gates prevent a passing score from masking a known retrieval regression.
   - Evidence: Recall@k: Below its threshold.
   - Evidence: Release: Blocked until investigated.
   - Outcome: The worse candidate does not reach the full audience.
3. Ignore a small set of misses because most reviewed cases remain easy
   - Wrong answer. A threshold failure on reviewed cases still matters, even when other cases pass.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Misses: Below the specified threshold.
   - Evidence: Decision: Excused as easy-case noise.
   - Outcome: The release gate no longer enforces its stated condition.

**Explanation:** A failed per-job threshold blocks release despite the other score.

### eval-metrics.d5.s2 — scenario

**Prompt:** Both gold scores hold, but the proposed version has not seen full traffic.

**Situation:** The candidate passes its reviewed set. New requests may still expose gaps, and the team can watch sampled errors, response time, and cost during a small rollout.

**Input artifact:** Release plan: Gold checks pass; live behavior is not yet observed for this version.

1. Skip monitoring because positive user ratings replace a rollback plan
   - Wrong answer. Ratings alone do not detect every retrieval or support regression.
   - Misconception: `feedback-is-ground-truth`
   - Evidence: Signals: Not reviewed.
   - Evidence: Rollback: Not prepared.
   - Outcome: The team may miss a quality regression after rollout.
2. Send the candidate to everyone because a passing set covers future requests
   - Wrong answer. Passing labeled examples cannot guarantee behavior on unseen requests.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Traffic: Full rollout immediately.
   - Evidence: Coverage: Unseen requests assumed safe.
   - Outcome: A gap can affect everyone before the team detects it.
3. Release to a small share, monitor the signals, and keep rollback ready
   - **Best answer.** A canary limits exposure while the team checks real behavior and can reverse a regression.
   - Evidence: Traffic: Small share receives the candidate.
   - Evidence: Control: Signals watched; rollback ready.
   - Outcome: A live regression can be caught before full rollout.

**Explanation:** Passing gold checks support a canary, not an unobserved full rollout.

### eval-metrics.d5.s3 — scenario

**Prompt:** The release uses separate thresholds, and only one score fails.

**Situation:** Faithfulness meets its target, but Recall@k is below its minimum. A single blended target would allow the candidate through.

**Input artifact:** Gate report: Recall@k below minimum; Faithfulness meets target; blended average passes.

1. Fail the candidate on Recall@k even though Faithfulness passes
   - **Best answer.** Each gate checks a distinct job, so one passing score cannot cancel the other failure.
   - Evidence: Recall@k: Fails its own minimum.
   - Evidence: Faithfulness: Passes separately.
   - Outcome: The failed retrieval condition blocks the candidate.
2. Excuse the misses because the common questions passed the review set
   - Wrong answer. Passing common questions does not erase a failed measured threshold.
   - Misconception: `eval-queries-match-docs`
   - Evidence: Common cases: They pass.
   - Evidence: Known misses: Still below the threshold.
   - Outcome: The required threshold is ignored because easy cases passed.
3. Use the blended average because it passes the combined target
   - Wrong answer. A blend conceals the one failed condition the gate must enforce.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Average: Combined target passes.
   - Evidence: Recall@k: Below minimum.
   - Outcome: The candidate passes despite missing required evidence.

**Explanation:** A release gate fails when either required score misses its threshold.

### eval-metrics.d5.q1 — mcq

**Prompt:** A release gate is…

1. A blended score that can pass when one required job fails.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. A measured condition a candidate must meet before promotion.
   - A gate turns measured requirements into a release decision.
3. An approval from positive ratings after the change ships.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: A measured condition a candidate must meet before promotion.

**Explanation:** A gate turns measured requirements into a release decision.

### eval-metrics.d5.q2 — mcq

**Prompt:** Why set separate thresholds for Recall@k and Faithfulness?

1. Each quality job can fail independently and needs its own minimum.
   - Separate thresholds stop one metric from canceling the other.
2. A high Faithfulness score proves retrieval found every needed chunk.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. One passing average makes both thresholds unnecessary.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Each quality job can fail independently and needs its own minimum.

**Explanation:** Separate thresholds stop one metric from canceling the other.

### eval-metrics.d5.q3 — mcq

**Prompt:** Gold checks pass. What is a safer next rollout step?

1. Send it to everyone because labeled cases cover unseen requests.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
2. Skip monitoring because a high rating replaces a rollback plan.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`
3. Send the candidate to a small share and watch production signals.
   - A small rollout tests behavior beyond the reviewed cases.

**Answer:** 3: Send the candidate to a small share and watch production signals.

**Explanation:** A small rollout tests behavior beyond the reviewed cases.

### eval-metrics.d5.q4 — mcq

**Prompt:** Why keep rollback available during a canary?

1. Live behavior may regress even after a passing offline run.
   - The offline set cannot cover every production case.
2. A gold set proves no future request can fail.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`
3. Positive ratings guarantee every claim has source support.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 1: Live behavior may regress even after a passing offline run.

**Explanation:** The offline set cannot cover every production case.

### eval-metrics.d5.q5 — multi

**Prompt:** Pick TWO requirements for a safe release gate.

1. A blended average passes even if one threshold fails.
   - A blend can hide the failed score.
   - Misconception: `recall-faithfulness-confused`
2. Recall@k and Faithfulness each meet their own threshold.
   - Each score must meet the condition for the job it measures.
3. A canary rollout has monitoring and rollback ready.
   - A small monitored rollout limits exposure if live behavior regresses.
4. Positive ratings replace review of production failures.
   - Ratings alone do not establish source coverage or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: Recall@k and Faithfulness each meet their own threshold.; 3: A canary rollout has monitoring and rollback ready.

**Explanation:** Safe release needs separate offline passes and live controls.

### eval-metrics.d5.q6 — ordering

**Prompt:** Put a gated change in order.

1. Run the candidate on the reviewed gold set
2. Block it if either threshold fails
3. Canary a passing candidate to a small share
4. Monitor signals and roll back if quality drops

**Answer:** Run the candidate on the reviewed gold set → Block it if either threshold fails → Canary a passing candidate to a small share → Monitor signals and roll back if quality drops

**Explanation:** The gate comes before a monitored limited rollout.

### eval-metrics.d5.q7 — matching

**Prompt:** Match the result to the action.

1. Recall@k misses its threshold ↔ Block promotion
2. Both gold scores pass ↔ Canary a small share
3. Live quality declines ↔ Roll back the candidate

**Answer:** Recall@k misses its threshold ↔ Block promotion; Both gold scores pass ↔ Canary a small share; Live quality declines ↔ Roll back the candidate

**Explanation:** Each release result maps to a specific action.

### eval-metrics.d5.q8 — mcq

**Prompt:** Recall@k misses its gate while Faithfulness passes. What should happen?

1. Average the scores and release if the combined value passes.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Block promotion because one required quality condition failed.
   - A required gate fails when its retrieval condition misses the target.
3. Trust positive ratings because they outweigh the retrieval miss.
   - A rating alone does not verify retrieved evidence or claim support.
   - Misconception: `feedback-is-ground-truth`

**Answer:** 2: Block promotion because one required quality condition failed.

**Explanation:** A required gate fails when its retrieval condition misses the target.

### eval-metrics.d5.q9 — mcq

**Prompt:** The bot starts at Recall@k 55% and Faithfulness 60%. These values are…

1. The current bot’s starting scores, not the player’s grade.
   - The displayed values establish the candidate comparison baseline.
2. A combined passing score that proves release readiness.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
3. Proof the gold set covers every difficult query type.
   - Common cases do not represent difficult requests or known failures.
   - Misconception: `eval-queries-match-docs`

**Answer:** 1: The current bot’s starting scores, not the player’s grade.

**Explanation:** The displayed values establish the candidate comparison baseline.

### eval-metrics.d5.q10 — mcq

**Prompt:** A release gate should…

1. Average both scores and rely on ratings after full release.
   - This collapses evidence retrieval and claim support into one result.
   - Misconception: `recall-faithfulness-confused`
2. Replace the failed threshold with positive user ratings.
   - Ratings alone do not verify the required retrieval result.
   - Misconception: `feedback-is-ground-truth`
3. Block a failed threshold, then canary a pass and monitor it.
   - This process preserves independent checks and limits rollout exposure.

**Answer:** 3: Block a failed threshold, then canary a pass and monitor it.

**Explanation:** This process preserves independent checks and limits rollout exposure.

## Blind-solver result

Fresh blind review: **70/70 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
