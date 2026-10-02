# Retrieval-Augmented Generation (RAG) — blind review

World: `rag-basics` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**RAG joins lookup and generation** — Retrieval-augmented generation (RAG) pairs retrieval—finding relevant source documents—with generation, where a language model writes an answer using those results. Without retrieved evidence, a fluent answer can still be wrong.

**Caption:** Question → retrieve source text → generate from it

**Retrieve before generation** — Retrieval finds source documents relevant to the query. Generation is the language model’s answer step, which receives those documents as evidence. Retrieval supplies material to use; it does not prove the final answer is correct.

**Caption:** Without retrieval, the model uses learned knowledge; with it, the model also sees source text.

### Scenarios and questions

### rag-basics.d1.s1 — scenario

**Prompt:** The assistant invents a return rule without a source.

**Answer format:** One displayed option number.

**Situation:** A customer asks about returns. The assistant replies that they are free for a year, but no policy document was retrieved for this request.

**Input artifact:** Customer question: What is the return window?

1. Retrieve the returns policy and generate from its text.
2. Add an instruction to use the current returns policy.
3. Ask for cautious wording when the policy details are missing.

### rag-basics.d1.s2 — scenario

**Prompt:** A support answer states a policy detail that never reached the model.

**Answer format:** One displayed option number.

**Situation:** The current returns handbook says 30 days. The assistant answers 90 days, but the request contains only the customer’s question and no source document.

**Input artifact:** Customer question: How long do I have to return this?

1. Add an instruction to give the current return period.
2. Retrieve the current handbook text before generating the answer.
3. Ask a larger model to answer from its learned knowledge.

### rag-basics.d1.s3 — scenario

**Prompt:** The assistant answers from learned knowledge without checking a source.

**Answer format:** One displayed option number.

**Situation:** A product assistant gives a fluent explanation of a warranty term, but the request includes only the customer’s query and no supporting document.

**Input artifact:** Question: What does the warranty cover?

1. Require an instruction to answer only when warranty terms are known.
2. Retrieve the warranty terms and pass them to generation.
3. Ask a larger model to infer coverage from learned knowledge.

### rag-basics.d1.q1 — mcq

**Prompt:** Before a RAG system generates an answer, what should it do with current source documents?

**Answer format:** One displayed option number.

1. Add an instruction to use current policy, and search only if challenged.
2. Retrieve current source documents before generating an answer.
3. Generate a draft first, then retrieve a likely policy source to check for conflicts.
4. Answer from the model’s training and mark the response as provisional.

### rag-basics.d1.q2 — mcq

**Prompt:** Why retrieve sources for factual questions that can change?

**Answer format:** One displayed option number.

1. The model must learn each new fact before it can answer.
2. External documents may contain revisions missing from model training.
3. A high model confidence score suggests its remembered fact is current.
4. A prompt can emphasize the latest policy without including its source.

### rag-basics.d1.q3 — mcq

**Prompt:** Which action is retrieval in a RAG request?

**Answer format:** One displayed option number.

1. Use an instruction to ask the model to recall policy from memory.
2. Find source documents relevant to the query.
3. Draft a response and add a source afterward.
4. Choose the most confident answer as factual evidence.

### rag-basics.d1.q4 — mcq

**Prompt:** In this course, what counts as a source?

**Answer format:** One displayed option number.

1. A document containing information relevant to the query.
2. A policy fact the model recalls confidently from earlier training.
3. A response template that repeats a policy detail without its document.
4. A support document that does not address the current query.

### rag-basics.d1.q5 — multi

**Prompt:** Pick TWO sources that can provide current, checkable policy facts.

**Answer format:** All correct displayed option numbers, comma separated.

1. The official policy text published by its owning team.
2. A prompt instruction that restates the expected policy.
3. The current policy document in the support collection.
4. A confident answer the assistant gave on an earlier request.

### rag-basics.d1.q6 — ordering

**Prompt:** Put the basic RAG request steps in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the user’s query
2. Retrieve relevant source documents
3. Generate a response from supplied evidence
4. Pass selected evidence to generation

### rag-basics.d1.q7 — matching

**Prompt:** Match each RAG term to its role.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Generation
2. Source
3. Retrieval

**Right terms:**
1. Writes a response using supplied evidence
2. Document that provides factual information
3. Finds source text relevant to the query

### rag-basics.d1.q8 — mcq

**Prompt:** What should retrieval deliver before generation?

**Answer format:** One displayed option number.

1. Relevant source text that can inform the response.
2. A likely source retrieved afterward to review the draft before release.
3. The model’s answer from training, with a caveat about policy changes.
4. An instruction describing the current policy when retrieval finds no source.

### rag-basics.d1.q9 — mcq

**Prompt:** What does retrieval add when generation has no supplied source text?

**Answer format:** One displayed option number.

1. Source text that can be inspected alongside the answer.
2. A prompt asking for a source-backed answer from retrieved text.
3. A model update that remembers the source fact for later requests.
4. A confident answer drawn from training, even when no source is supplied.

### rag-basics.d1.q10 — mcq

**Prompt:** Which action is generation in this request loop?

**Answer format:** One displayed option number.

1. Tell the model to answer only when it knows the policy.
2. Draft a response using evidence supplied by retrieval.
3. Use the model's most confident remembered policy as the answer.
4. Add an instruction to use current policy before generation.

### rag-basics.d1.q11 — stages

**Prompt:** Put the four steps in the order a grounded answer actually uses.

**Answer format:** Displayed option numbers in the correct sequence.

1. Generate an answer from the source
2. Retrieve relevant source text
3. Pass source text to generation
4. Read the question
