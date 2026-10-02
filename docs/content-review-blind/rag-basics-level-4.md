# Retrieval-Augmented Generation (RAG) — blind review

World: `rag-basics` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 4

### Teaching panels

**Trim the evidence and cite claims** — Context is the retrieved text supplied to the language model. Keep the passages that answer the query, and add a citation—a pointer to the source passage—for each factual claim. A citation lets readers check support; it does not guarantee support.

**Caption:** Keep relevant context and point each factual claim to its source.

**Track wait and cost** — Latency is elapsed time from request to response. Measure time to first token, the first unit of generated text. On token-priced APIs, input tokens add to the bill. Longer prompts can increase processing time, though the effect depends on the model and request. Remove unnecessary passages, then measure; aim for lower wait and cost while retaining needed evidence.

**Caption:** Measure time to first token and input cost; lower is better for both.

### Scenarios and questions

### rag-basics.d4.s1 — scenario

**Prompt:** First-token latency is 2.5 seconds; the target is 800 milliseconds.

**Answer format:** One displayed option number.

**Situation:** The request sends twenty long retrieved passages before generation. A trace shows most pre-generation wait comes from processing this input.

**Input artifact:** Question: How would you reduce first-token wait?

1. Move to a larger model before changing the supplied context.
2. Keep the five passages most relevant to the query and remeasure.
3. Keep all twenty passages to give the answer more context.

### rag-basics.d4.s2 — scenario

**Prompt:** Retrieval recall is 0.92, but faithfulness is only 0.55.

**Answer format:** One displayed option number.

**Situation:** The needed policy passages usually arrive. The assistant still adds fluent claims that those passages do not support.

**Input artifact:** Pages in the prompt: Which quality should the team address?

1. Constrain claims to retrieved evidence and cite supporting passages.
2. Increase the number of retrieved passages to prevent unsupported claims.
3. Switch to a larger language model and assume it will follow the policy.

### rag-basics.d4.s3 — scenario

**Prompt:** The relevant passage is buried under nineteen unrelated passages.

**Answer format:** One displayed option number.

**Situation:** Retrieval returns the needed policy near the top, then adds nineteen unrelated passages. Responses take longer and include claims absent from the policy.

**Input artifact:** Question: What is the best first adjustment?

1. Keep the relevant ranked passages and remove unrelated results.
2. Raise k and add more passages without removing the unrelated ones.
3. Add an instruction to disregard unrelated text while keeping all passages.

### rag-basics.d4.q1 — mcq

**Prompt:** Which measurement captures first-token latency?

**Answer format:** One displayed option number.

1. Time spent only by the retrieval service.
2. Tokens generated per second after the first token.
3. Total time until the complete response finishes.
4. Elapsed time from request start to first generated token.

### rag-basics.d4.q2 — mcq

**Prompt:** A trace attributes most first-token wait to processing long input context. What should you test first?

**Answer format:** One displayed option number.

1. Increase context size to provide more evidence.
2. Trim unrelated passages while retaining relevant evidence.
3. Use a larger model to recover missing retrieval results.
4. Add a prompt instruction to shorten input processing.

### rag-basics.d4.q3 — mcq

**Prompt:** What should a factual citation point to?

**Answer format:** One displayed option number.

1. The source passage that supports the stated claim.
2. Any retrieved document included in the request.
3. A nearby result with similar subject matter.
4. The model’s most confident generated wording.

### rag-basics.d4.q4 — mcq

**Prompt:** A claim has a citation. What additional check is still needed?

**Answer format:** One displayed option number.

1. Confirm that a citation marker is present.
2. Reword the answer to sound more certain.
3. Increase the number of cited passages.
4. Check that the cited text supports the claim.

### rag-basics.d4.q5 — multi

**Prompt:** Pick TWO observations that point to retrieval rather than generation.

**Answer format:** All correct displayed option numbers, comma separated.

1. The answer contradicts its source, and the team expects higher top-k to prevent it.
2. The answer adds a plausible policy exception absent from the supplied source.
3. A required source is absent from the retrieved results.
4. Relevant queries repeatedly omit their matching source.

### rag-basics.d4.q6 — ordering

**Prompt:** Order one request from query to generated answer.

**Answer format:** Displayed option numbers in the correct sequence.

1. Generate from supplied evidence
2. Retrieve relevant source documents
3. Pass selected evidence to generation
4. Read the user’s query

### rag-basics.d4.q7 — matching

**Prompt:** Match each symptom to the measurement that captures it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Answer adds claims absent from context
2. Relevant source text is missing
3. Prompt input charges exceed target
4. First token arrives after a long wait

**Right terms:**
1. Input-token cost
2. Retrieval coverage
3. End-to-end first-token latency
4. Faithfulness

### rag-basics.d4.q8 — mcq

**Prompt:** Raising the result count from 5 to 50 without filtering tends to…

**Answer format:** One displayed option number.

1. Reduce wait because search can finish before the model starts reading.
2. Make the model’s stored policy facts current by sending newer source text.
3. Increase input and often add less useful text.
4. Improve support because generation can compare a broader evidence set.

### rag-basics.d4.q9 — mcq

**Prompt:** Why keep retrieval recall and faithfulness as separate measures?

**Answer format:** One displayed option number.

1. They distinguish missing evidence from unsupported claims.
2. Both scores reward answers that repeat source wording.
3. High recall ensures every answer claim is supported.
4. Counting citations proves both retrieval coverage and claim support.

### rag-basics.d4.q10 — mcq

**Prompt:** Why can sending every retrieved result hurt an answer?

**Answer format:** One displayed option number.

1. It can make a matching source stand in for checking every factual claim.
2. It avoids input charges because the documents already exist in the collection.
3. It can reduce wait because search already collected the documents.
4. It adds input wait and cost while unrelated text can distract.
