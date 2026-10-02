# Reranking — blind review

World: `reranking` · 65 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Every candidate needs a score** — A cross-encoder scores each query–chunk pair separately. Increasing the candidate count from 40 to 200 means scoring five times as many pairs for one query. Measure the quality gain against added response time; more candidates do not guarantee a better final answer.

**Caption:** More candidates mean more pair scores and potentially more wait.

**Keep retrieval and generation checks separate** — Recall@k asks whether relevant chunks reached the candidate set; reranking cannot recover an absent one. Reranking may improve which retrieved chunks reach the generator, but Faithfulness still needs a separate check of claims against source text.

**Caption:** Check candidate coverage and claim support independently.

### Scenarios and questions

### reranking.d3.s1 — scenario

**Prompt:** Recall is strong, but the top five contains near-matches.

**Answer format:** One displayed option number.

**Situation:** Initial retrieval places the gold policy document in the top fifty on nearly every query. The top five still contain near-matches, and the generator cites them instead.

**Input artifact:** Top five: The needed document arrived. The order is a mess.

1. Retrieve four hundred documents and skip the second pass
2. Cross-encode the top fifty, then keep the most relevant five
3. Ask the generator to infer which near-match is supported

### reranking.d3.s2 — scenario

**Prompt:** Scoring two hundred candidates makes response time too long.

**Answer format:** One displayed option number.

**Situation:** Cross-encoding improved answers, but each request now scores two hundred pairs. Users notice the added response time, while measured answer quality changes little beyond the top forty.

**Input artifact:** Pairs: Two hundred pairs scored before generation.

1. Cut initial retrieval to five, assuming the cross-encoder can restore omitted candidates
2. Score the top forty and keep five, then compare quality and response time
3. Score all two hundred pairs on every request

### reranking.d3.s3 — scenario

**Prompt:** Quality has flattened, but someone wants to score one thousand pairs.

**Answer format:** One displayed option number.

**Situation:** A cross-encoder adds response time on the top thousand candidates, even though measured answer quality flattened after about fifty pairs.

**Input artifact:** Pairs: A thousand hits, past where quality flattened.

1. Keep the candidate count near the measured plateau and recheck it
2. Score one thousand pairs on every request for extra safety
3. Cut initial retrieval to five because reranking can restore omissions

### reranking.d3.q1 — mcq

**Prompt:** Why retrieve fifty candidates if you will only keep five?

**Answer format:** One displayed option number.

1. Send all fifty candidates to the generator without re-ordering
2. Retrieve only five because reranking can add any missing document
3. Keep enough candidates for relevant documents to survive to the final five

### reranking.d3.q2 — mcq

**Prompt:** Recall@k after you add a reranker mainly asks…

**Answer format:** One displayed option number.

1. How much response time passed before the first answer token?
2. Did initial retrieval find the needed document?
3. Did the answer stay within what its sources support?

### reranking.d3.q3 — mcq

**Prompt:** Why can a better-ranked top five help faithfulness?

**Answer format:** One displayed option number.

1. More candidates guarantee every generated claim has source support
2. It can put documents that support the answer where the generator reads them
3. A high cross-encoder score proves every claim in the answer

### reranking.d3.q4 — multi

**Prompt:** Pick TWO constraints of a cross-encoder pass.

**Answer format:** All correct displayed option numbers, comma separated.

1. It can retrieve documents absent from initial retrieval
2. It can score only candidates that initial retrieval returned
3. A pair score can be reused for unrelated queries
4. Every query-document pair adds scoring work before generation

### reranking.d3.q5 — ordering

**Prompt:** Order the steps of a shortlist resize trial.

**Answer format:** Displayed option numbers in the correct sequence.

1. Compare trial sizes to find where answer quality flattens
2. Check that the gold document still enters each trial shortlist
3. Measure baseline Recall@k and Faithfulness on labeled questions
4. Apply the tested smaller shortlist only after the checks pass

### reranking.d3.q6 — matching

**Prompt:** Match each dial to what it asks.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Faithfulness
2. Recall@k
3. Pair count

**Right terms:**
1. Did the answer stay on those documents?
2. How much response time pair scoring adds
3. Did the needed document make the cut?

### reranking.d3.q7 — mcq

**Prompt:** After quality plateaus, you score one thousand pairs. What likely changes?

**Answer format:** One displayed option number.

1. Recall rises because the cross-encoder retrieved more documents
2. Response time rises without a comparable quality gain
3. Ranking quality keeps improving as every added pair is scored

### reranking.d3.q8 — mcq

**Prompt:** Shrinking initial retrieval to five to save the second pass usually…

**Answer format:** One displayed option number.

1. Lets the cross-encoder restore relevant documents it did not receive
2. Lowers coverage because a useful document may be cut before scoring
3. Guarantees faithful answers by giving the generator fewer sources

### reranking.d3.q9 — mcq

**Prompt:** Which measurement proves the second pass earns its keep?

**Answer format:** One displayed option number.

1. Compare answer quality with the added response time on representative queries
2. Count pair scores without checking whether answers improved
3. Measure generator time only and omit cross-encoder response time

### reranking.d3.q10 — mcq

**Prompt:** Which lever most directly changes cross-encoder work per request?

**Answer format:** One displayed option number.

1. The size of the full library after retrieval fixed its shortlist
2. The number of query-document pairs scored
3. The number of output tokens generated after ranking
