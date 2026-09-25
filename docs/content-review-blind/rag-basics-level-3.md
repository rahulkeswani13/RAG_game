# Retrieval-Augmented Generation (RAG) — blind review

World: `rag-basics` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Two independent failures** — A retrieval miss occurs when a relevant source is absent from the search results. A hallucination is a generated claim unsupported by the source text supplied to the model. These failures need different fixes: search quality or answer grounding.

**Caption:** Missing evidence and unsupported claims are different failures.

**Measure retrieval and support separately** — Recall@k (the fraction of relevant sources found among the first k results) measures retrieval coverage. Faithfulness (the share of answer claims supported by source text supplied to the model) measures answer support. Higher is better for both scores.

**Caption:** Recall@k measures evidence found; faithfulness measures claims supported.

### Scenarios and questions

### rag-basics.d3.s1 — scenario

**Prompt:** The relevant policy source never appears in the retrieved results.

**Answer format:** One displayed option number.

**Situation:** Customers ask about financial aid and receive fluent answers that omit it. The aid policy exists in the source collection but does not reach the model.

**Input artifact:** Question: Which aid programs are available?

1. Replace the generator with a larger model and keep retrieval unchanged.
2. Tell generation to mention aid even when no policy text arrives.
3. Improve retrieval so the aid policy reaches the model.

### rag-basics.d3.s2 — scenario

**Prompt:** The retrieved policy is present, but the answer adds an unsupported clause.

**Answer format:** One displayed option number.

**Situation:** The return policy is included in the supplied source text. The assistant correctly states the 30-day period, then adds a free replacement term that the source never mentions.

**Input artifact:** Page in the prompt: What is the return period and remedy?

1. Retrieve twenty more unrelated documents to support the extra clause.
2. Remove the returns policy from the source collection.
3. Require claims to stay within the policy or state what is missing.

### rag-basics.d3.s3 — scenario

**Prompt:** Retrieval and answer support fail on different customer queries.

**Answer format:** One displayed option number.

**Situation:** In a ten-query review, four answers lack the required source passage. On the other six, the passage arrives and the assistant stays within its terms.

**Input artifact:** Question: Which part should the team investigate first?

1. Improve retrieval for the four queries whose source is missing.
2. Rewrite all answers to sound more cautious.
3. Raise top-k to stop every answer from adding unsupported claims.

### rag-basics.d3.q1 — mcq

**Prompt:** Recall@k answers which question?

**Answer format:** One displayed option number.

1. Did the answer’s factual claims stay supported by supplied sources?
2. Did the model assign high confidence to the generated answer?
3. Did a relevant source appear in the first k results?
4. How many retrieved passages reached generation for this request?

### rag-basics.d3.q2 — mcq

**Prompt:** Faithfulness measures whether…

**Answer format:** One displayed option number.

1. The model sounds certain about its answer.
2. Generated claims are supported by retrieved source text.
3. The answer shares many words with the source.
4. Retrieval returned a large result set.

### rag-basics.d3.q3 — mcq

**Prompt:** Why track retrieval recall and faithfulness separately?

**Answer format:** One displayed option number.

1. Increasing top k resolves both types of failure.
2. A stronger model can infer facts when retrieval misses them.
3. A confident answer can replace measuring retrieval and support.
4. Each failure needs a different repair.

### rag-basics.d3.q4 — mcq

**Prompt:** The required source is absent from the retrieved results. Which job failed?

**Answer format:** One displayed option number.

1. Generation, because a larger model may recall the missing policy.
2. Generation, because training examples can substitute for this query’s source.
3. Retrieval coverage, because the source never arrived.
4. Generation, because a stricter instruction can make the model infer current policy.

### rag-basics.d3.q5 — multi

**Prompt:** Pick TWO findings that show unsupported generation after retrieval succeeds.

**Answer format:** All correct displayed option numbers, comma separated.

1. The needed source is present in the supplied source text.
2. The answer adds a factual claim absent from that source.
3. The answer repeats source wording without checking whether each claim is supported.
4. Increasing top k is expected to prevent unsupported claims.

### rag-basics.d3.q6 — ordering

**Prompt:** Order the checks used to distinguish a retrieval miss from an unsupported answer.

**Answer format:** Displayed option numbers in the correct sequence.

1. Remeasure retrieval coverage and answer support
2. Improve search or answer grounding for that failure
3. Name the failure as missing evidence or unsupported claims
4. Check whether the needed source reached retrieval results
5. Check whether answer claims follow the supplied source text

### rag-basics.d3.q7 — matching

**Prompt:** Match each observed symptom to the score that measures it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Relevant sources arrive and claims follow them
2. Answer claim unsupported by source text
3. Relevant source missing from top k

**Right terms:**
1. Recall@k
2. Both scores are high
3. Faithfulness

### rag-basics.d3.q8 — mcq

**Prompt:** A fluent extra claim is absent from the retrieved source. This is…

**Answer format:** One displayed option number.

1. A faithfulness failure in generation.
2. A reason to increase top k automatically.
3. Evidence that retrieval recall is low.
4. Proof the answer confidence is insufficient.

### rag-basics.d3.q9 — mcq

**Prompt:** What is the operational reason to separate Recall@k and Faithfulness?

**Answer format:** One displayed option number.

1. They show whether increasing top-k also fixes unsupported claims.
2. They both reward answers for repeating words from a source.
3. They separate missing evidence from unsupported claims.
4. They make the dashboard more complete.

### rag-basics.d3.q10 — mcq

**Prompt:** Required source passages are missing from results. What should the team investigate?

**Answer format:** One displayed option number.

1. Request a longer answer from the generator.
2. Changing answer wording without changing retrieval.
3. Generator style and answer length.
4. Retrieval coverage for the affected queries.
