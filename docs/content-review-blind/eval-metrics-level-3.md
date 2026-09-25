# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
