# Retrieval-Augmented Generation (RAG) — blind review

World: `rag-basics` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 2

### Teaching panels

**Select relevant sources** — A document collection can contain much more than one query needs. Retrieval finds sources likely to answer that query; generation should receive the relevant passages, not the entire collection.

**Caption:** Select the evidence for this query; leave unrelated documents out.

**More source text can add noise** — Sending every document adds unrelated text without guaranteeing better evidence. A focused selection makes it easier for the language model to use the relevant facts. Judge selection by whether the needed information reaches the model.

**Caption:** Relevant passages keep the evidence focused.

### Scenarios and questions

### rag-basics.d2.s1 — scenario

**Prompt:** Search results contain one relevant policy passage and unrelated material.

**Answer format:** One displayed option number.

**Situation:** A query asks for the return window. Search returns the current returns section, a shipping FAQ, and a travel reimbursement policy.

**Input artifact:** Customer question: What is the return window?

1. Pass the returns-policy passage that directly answers the query.
2. Pass every result because extra source text improves evidence.
3. Ask generation to ignore unrelated documents without selecting evidence.

### rag-basics.d2.s2 — scenario

**Prompt:** The complete support collection is included for every refund question.

**Answer format:** One displayed option number.

**Situation:** The assistant receives 4,000 support documents for each request, although a current returns passage answers the customer’s question.

**Input artifact:** Question: Can I return a damaged item?

1. Keep all documents and prompt the model to ignore most of them.
2. Keep all 4,000 documents so no possible detail is omitted.
3. Retrieve and pass the returns passages that address the question.

### rag-basics.d2.s3 — scenario

**Prompt:** Unrelated documents are changing the answer to a policy question.

**Answer format:** One displayed option number.

**Situation:** For a returns query, the request includes a handbook, product release notes, a travel policy, and a sales FAQ. The answer mixes clauses from unrelated documents.

**Input artifact:** Question: What is the return window?

1. Ask the model to prioritize returns while supplying all sources.
2. Send the full collection so generation can compare every policy detail.
3. Select the return-policy passages that address the query.

### rag-basics.d2.q1 — mcq

**Prompt:** Why select relevant passages instead of the entire source collection?

**Answer format:** One displayed option number.

1. To make the model’s learned knowledge update after each request.
2. To keep useful evidence in view and reduce unrelated text.
3. To avoid searching any source that may contain the answer.
4. To provide as much source text as possible for every query.

### rag-basics.d2.q2 — mcq

**Prompt:** What risk comes from supplying unrelated documents with relevant evidence?

**Answer format:** One displayed option number.

1. A relevant source in the set may be enough to trust every generated detail.
2. It lets the model compare a wider set of policy language.
3. It can carry recently seen facts into later requests without another lookup.
4. It adds noise that can distract generation from relevant facts.

### rag-basics.d2.q3 — mcq

**Prompt:** What risk can a larger set of retrieved sources create for generation?

**Answer format:** One displayed option number.

1. Relevance matters; unrelated source text can distract generation.
2. A source in the set supports any detail the model adds to its answer.
3. A high result count proves the needed source reached generation.
4. The model can reliably filter unrelated passages without changing answer quality.

### rag-basics.d2.q4 — mcq

**Prompt:** What should retrieval select for a query?

**Answer format:** One displayed option number.

1. Documents with the greatest word count.
2. An answer generated from the model’s learned knowledge.
3. Passages relevant to the requested information.
4. Every document from the source collection.

### rag-basics.d2.q5 — multi

**Prompt:** Pick TWO practices that keep supplied evidence relevant to a query.

**Answer format:** All correct displayed option numbers, comma separated.

1. Check that selected sources contain the needed information.
2. Pass every document to avoid leaving out any detail.
3. Ask the model to infer details when no source matches.
4. Include passages that directly address the query.

### rag-basics.d2.q6 — ordering

**Prompt:** Order the path from a question to a focused answer.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the user’s query
2. Retrieve relevant source documents
3. Generate from supplied evidence
4. Pass selected passages to generation

### rag-basics.d2.q7 — matching

**Prompt:** Match each query to the most relevant source.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Query about device coverage
2. Query about a return window
3. Query about delivery timing

**Right terms:**
1. Shipping policy
2. Product warranty terms
3. Current returns policy

### rag-basics.d2.q8 — mcq

**Prompt:** One result directly answers the question; four are unrelated. What should generation receive?

**Answer format:** One displayed option number.

1. All five results, with an instruction to prioritize the direct answer.
2. The result that directly answers the query.
3. No result, relying on the model’s learned policy knowledge instead.
4. All five results so the model can compare their policy details.

### rag-basics.d2.q9 — mcq

**Prompt:** A refund query needs evidence. Which result is most relevant?

**Answer format:** One displayed option number.

1. The full handbook plus every support ticket.
2. The current returns-policy passage on refund eligibility.
3. A prompt instruction listing likely eligibility conditions.
4. An old model-generated explanation of return rules.

### rag-basics.d2.q10 — mcq

**Prompt:** Search returns five results; only the second directly answers. What should be passed to generation?

**Answer format:** One displayed option number.

1. All five so generation can compare how each policy is phrased.
2. All five, with a prompt asking generation to prefer the second result.
3. No passage, relying on the model’s general return-policy knowledge.
4. The relevant passage, leaving unrelated results out.

### rag-basics.d2.q11 — cloze

**Prompt:** Complete the source selection rule.

**Answer format:** For each blank in order, the displayed word-bank number.

**Template:** For one query, pass ___ rather than ___.

1. the relevant passages
2. the model’s learned knowledge
3. the entire document collection

### rag-basics.d2.q12 — stages

**Prompt:** Order the request path after source documents are available.

**Answer format:** Displayed option numbers in the correct sequence.

1. Generate from supplied evidence
2. Pass selected evidence to generation
3. Retrieve relevant source documents
4. Read the user’s query
