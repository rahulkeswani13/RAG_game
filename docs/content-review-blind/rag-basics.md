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
