# Eval metrics — blind review

World: `eval-metrics` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
