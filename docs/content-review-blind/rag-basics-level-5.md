# Retrieval-Augmented Generation (RAG) — blind review

World: `rag-basics` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Cite supported claims or stop** — A citation lets a reader trace a claim to its supporting source. Check that the cited text actually supports the claim; a citation by itself proves nothing. If retrieved sources do not answer the query, state the gap or ask for the missing source.

**Caption:** Support each factual claim or state that the source is missing.

**Choose index, model tuning, or long context** — An index is a searchable structure built from documents so retrieval can find relevant passages; refresh it when facts change. Fine-tuning changes model behavior through examples; it does not keep source facts current. A long context window—the text a model can consider in one request—fits a one-off document. Repeated queries across a large collection suit retrieval.

**Caption:** Index changing facts, tune behavior, and use long context for one-off reads.

### Scenarios and questions

### rag-basics.d5.s1 — scenario

**Prompt:** A vendor says a long context window can replace retrieval for this corpus.

**Answer format:** One displayed option number.

**Situation:** The collection has two million documents and changes daily. The assistant serves about 40,000 queries per day, each asking about a small part of the collection.

**Input artifact:** Each question: Which design fits repeated queries across this corpus?

1. Keep a searchable index and retrieve relevant passages per query.
2. Fine-tune model weights on a weekly snapshot of the collection.
3. Route each query to its current department handbook as context.

### rag-basics.d5.s2 — scenario

**Prompt:** The available sources do not support the requested contract detail.

**Answer format:** One displayed option number.

**Situation:** A contract assistant retrieves the relevant agreement, but the clause does not specify the requested exception. The assistant must decide what to say.

**Input artifact:** Intern question: Does this clause include an early termination exception?

1. Cite the clause it supports and state that the exception is unspecified.
2. Cite the closest paragraph and infer the likely exception.
3. Ask a larger model to infer the exception from similar contracts.

### rag-basics.d5.s3 — scenario

**Prompt:** A team needs one summary of a large contract, with no expected follow-up queries.

**Answer format:** One displayed option number.

**Situation:** A 300-page vendor contract fits within the model’s available context budget. Legal needs one summary today, and the document will not join a recurring search collection.

**Input artifact:** Frozen questions: Which architecture is proportionate to this request?

1. Provide the contract as context for this one request.
2. Add the supplier’s compliance handbook for broader contract context.
3. Build a temporary index over the contract before the one summary.

### rag-basics.d5.q1 — mcq

**Prompt:** Fine-tuning is a stronger fit when the goal is adapting…

**Answer format:** One displayed option number.

1. A source document needed once for a summary.
2. Frequently changing return windows.
3. A daily-updated product catalog.
4. Consistent response style and output format.

### rag-basics.d5.q2 — mcq

**Prompt:** What is the recurring cost of sending a full long context on every query?

**Answer format:** One displayed option number.

1. A citation lets later requests refer to the source without resending its text.
2. The model reuses source facts learned during the first request.
3. A larger context limit reduces the tokens processed in each request.
4. Each request processes the document tokens again.

### rag-basics.d5.q3 — mcq

**Prompt:** Where should frequently changing factual knowledge live?

**Answer format:** One displayed option number.

1. In long context sent with every request.
2. In a prompt template that describes likely facts.
3. In the base model parameters alone.
4. In a searchable source index refreshed as facts change.

### rag-basics.d5.q4 — mcq

**Prompt:** A cited contract states its duration but not its renewal fee. What is defensible?

**Answer format:** One displayed option number.

1. State the supported duration and say the fee is unspecified.
2. Add more citations so the inferred fee appears reliable.
3. Cite the nearest fee mentioned elsewhere in the agreement.
4. Infer the fee from the model’s learned contract examples.

### rag-basics.d5.q5 — multi

**Prompt:** Pick TWO requirements that favor retrieval from source documents.

**Answer format:** All correct displayed option numbers, comma separated.

1. One document fits a one-time long-context request.
2. Output style must remain consistent across responses.
3. Knowledge changes frequently.
4. Factual answers need checkable sources.

### rag-basics.d5.q6 — ordering

**Prompt:** Order a sourced response when an index is available.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the user’s query
2. Check that each drafted factual claim cites its source before sending
3. Draft an answer from evidence or state the gap
4. Search the index for source documents
5. Select relevant results for context

### rag-basics.d5.q7 — matching

**Prompt:** Match each requirement to the fitting knowledge strategy.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. One document is used for one request
2. Retrieved sources omit the requested detail
3. Facts change across source documents
4. Output style needs adjustment

**Right terms:**
1. Fine-tune model behavior
2. Cite support and state the gap
3. Provide it in a long context
4. Refresh the searchable index

### rag-basics.d5.q8 — mcq

**Prompt:** What does a searchable index provide to a RAG system?

**Answer format:** One displayed option number.

1. A structure for finding source documents at query time.
2. A set of source facts the model retains after it searches.
3. A reason to trust every answer that includes a matching result.
4. A reason to send the full collection to generation for every query.

### rag-basics.d5.q9 — mcq

**Prompt:** Where should a private policy that changes daily live if answers must cite it?

**Answer format:** One displayed option number.

1. In a weekly prompt instruction.
2. In a refreshed searchable source index.
3. In the full source archive sent with every request.
4. Only in base model parameters.

### rag-basics.d5.q10 — mcq

**Prompt:** What does a citation tell the reader?

**Answer format:** One displayed option number.

1. The linked passage necessarily supports the nearby factual claim.
2. The linked source is the latest version available for this answer.
3. The cited passage ranked first in search and fully supports the answer.
4. It points to source text that still needs a support check.
