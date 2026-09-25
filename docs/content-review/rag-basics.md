# Retrieval-Augmented Generation (RAG) — content review

World: `rag-basics` · 68 items

## Level 1

### Teaching panels

**RAG joins lookup and generation** — Retrieval-augmented generation (RAG) pairs retrieval—finding relevant source documents—with generation, where a language model writes an answer using those results. Without retrieved evidence, a fluent answer can still be wrong.

**Caption:** Question → retrieve source text → generate from it

**Visual key:** `look-first`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)

**Retrieve before generation** — Retrieval finds source documents relevant to the query. Generation is the language model’s answer step, which receives those documents as evidence. Retrieval supplies material to use; it does not prove the final answer is correct.

**Caption:** Without retrieval, the model uses learned knowledge; with it, the model also sees source text.

**Visual key:** `closed-open`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)

### Scenarios and questions

### rag-basics.d1.s1 — scenario

**Prompt:** The assistant invents a return rule without a source.

**Situation:** A customer asks about returns. The assistant replies that they are free for a year, but no policy document was retrieved for this request.

**Input artifact:** Customer question: What is the return window?

1. Add an instruction to use the current returns policy.
   - Wrong answer. An instruction does not add the policy text needed to verify this answer.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: No policy document was returned.
   - Evidence: Answer: Free returns for one year.
   - Outcome: The prompt does not add the missing policy text, so the unsupported year remains.
2. Retrieve the returns policy and generate from its text.
   - **Best answer.** The retrieved policy supplies evidence for the answer.
   - Evidence: Source: Returns are accepted for 30 days with a receipt.
   - Evidence: Answer: Returns are accepted for 30 days with a receipt.
   - Outcome: The retrieved policy supplies evidence for the answer.
3. Ask for cautious wording when the policy details are missing.
   - Wrong answer. Cautious wording changes tone without supplying the missing policy facts.
   - Misconception: `plausibility-is-support`
   - Evidence: Source: No policy document was returned.
   - Evidence: Answer: Free returns for one year, but confirm the period with support.
   - Outcome: A caveat softens the wording but does not verify the invented duration.

**Explanation:** The assistant needs retrieved policy evidence before generating a factual answer.

### rag-basics.d1.s2 — scenario

**Prompt:** A support answer states a policy detail that never reached the model.

**Situation:** The current returns handbook says 30 days. The assistant answers 90 days, but the request contains only the customer’s question and no source document.

**Input artifact:** Customer question: How long do I have to return this?

1. Retrieve the current handbook text before generating the answer.
   - **Best answer.** The current source provides the policy detail the model lacks.
   - Evidence: Source: Returns: 30 days with a receipt.
   - Evidence: Answer: You have 30 days with a receipt.
   - Outcome: The current source provides the policy detail the model lacks.
2. Ask a larger model to answer from its learned knowledge.
   - Wrong answer. A larger model can still lack this current policy fact.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Source: No handbook text was included in the request.
   - Evidence: Answer: You have 90 days.
   - Outcome: A larger model can still lack this current policy fact.
3. Add an instruction to give the current return period.
   - Wrong answer. A prompt rule does not reveal which period is correct.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: No handbook text was included in the request.
   - Evidence: Answer: You have 90 days.
   - Outcome: A prompt rule does not reveal which period is correct.

**Explanation:** Retrieval gives generation current source text to use for factual answers.

### rag-basics.d1.s3 — scenario

**Prompt:** The assistant answers from learned knowledge without checking a source.

**Situation:** A product assistant gives a fluent explanation of a warranty term, but the request includes only the customer’s query and no supporting document.

**Input artifact:** Question: What does the warranty cover?

1. Retrieve the warranty terms and pass them to generation.
   - **Best answer.** The model can use the retrieved terms as evidence.
   - Evidence: Source: Warranty covers manufacturing defects for two years.
   - Evidence: Answer: The warranty covers manufacturing defects for two years.
   - Outcome: The model can use the retrieved terms as evidence.
2. Ask a larger model to infer coverage from learned knowledge.
   - Wrong answer. A larger model can still lack this warranty source.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Source: No warranty terms were supplied.
   - Evidence: Answer: The warranty covers every repair.
   - Outcome: A larger model can still lack this warranty source.
3. Require an instruction to answer only when warranty terms are known.
   - Wrong answer. An instruction cannot verify facts without source text.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: No warranty text was supplied.
   - Evidence: Answer: The warranty covers every repair.
   - Outcome: An instruction cannot verify facts without source text.

**Explanation:** A factual answer should use retrieved source material instead of unsupported memory.

### rag-basics.d1.q1 — mcq

**Prompt:** Before a RAG system generates an answer, what should it do with current source documents?

1. Retrieve current source documents before generating an answer.
   - Retrieval brings evidence into the request before answer generation.
2. Add an instruction to use current policy, and search only if challenged.
   - A prompt does not replace finding the source document.
   - Misconception: `prompt-replaces-retrieval`
3. Answer from the model’s training and mark the response as provisional.
   - A training caveat does not establish whether the policy is current.
   - Misconception: `retrain-for-fresh-facts`
4. Generate a draft first, then retrieve a likely policy source to check for conflicts.
   - A later source check cannot ground claims the answer already made.
   - Misconception: `citation-proves-support`

**Answer:** 1: Retrieve current source documents before generating an answer.

**Explanation:** Retrieval supplies source evidence before the model generates an answer.

### rag-basics.d1.q2 — mcq

**Prompt:** Why retrieve sources for factual questions that can change?

1. External documents may contain revisions missing from model training.
   - Current source documents can contain revisions that training missed.
2. The model must learn each new fact before it can answer.
   - Retrieval can use a new source without retraining model knowledge.
   - Misconception: `retrain-for-fresh-facts`
3. A prompt can emphasize the latest policy without including its source.
   - An instruction cannot provide policy facts absent from its content.
   - Misconception: `prompt-replaces-retrieval`
4. A high model confidence score suggests its remembered fact is current.
   - Confidence alone does not establish that a remembered fact is current.
   - Misconception: `plausibility-is-support`

**Answer:** 1: External documents may contain revisions missing from model training.

**Explanation:** Retrieved documents can supply facts absent from model training.

### rag-basics.d1.q3 — mcq

**Prompt:** Which action is retrieval in a RAG request?

1. Draft a response and add a source afterward.
   - A source added after drafting does not supply retrieval evidence.
   - Misconception: `citation-proves-support`
2. Find source documents relevant to the query.
   - Finding relevant source documents is the retrieval step.
3. Use an instruction to ask the model to recall policy from memory.
   - A prompt cannot provide missing policy evidence from memory.
   - Misconception: `prompt-replaces-retrieval`
4. Choose the most confident answer as factual evidence.
   - Confidence is not proof that a factual answer is supported.
   - Misconception: `plausibility-is-support`

**Answer:** 2: Find source documents relevant to the query.

**Explanation:** Retrieval searches for source documents relevant to the query.

### rag-basics.d1.q4 — mcq

**Prompt:** In this course, what counts as a source?

1. A support document that does not address the current query.
   - An unrelated document cannot support this query’s factual answer.
   - Misconception: `more-context-better`
2. A document containing information relevant to the query.
   - A source document provides information the answer can use.
3. A response template that repeats a policy detail without its document.
   - A response template does not establish the policy behind its text.
   - Misconception: `prompt-replaces-retrieval`
4. A policy fact the model recalls confidently from earlier training.
   - Model recollection may be stale and cannot be checked as source text.
   - Misconception: `plausibility-is-support`

**Answer:** 2: A document containing information relevant to the query.

**Explanation:** A source is a document that contains relevant information.

### rag-basics.d1.q5 — multi

**Prompt:** Pick TWO sources that can provide current, checkable policy facts.

1. The current policy document in the support collection.
   - The current policy document is an inspectable source of facts.
2. A confident answer the assistant gave on an earlier request.
   - A previous answer is still a claim, not an independent source.
   - Misconception: `plausibility-is-support`
3. The official policy text published by its owning team.
   - The published policy text can support a factual answer.
4. A prompt instruction that restates the expected policy.
   - A prompt instruction does not establish the underlying policy.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: The current policy document in the support collection.; 3: The official policy text published by its owning team.

**Explanation:** Current policy documents provide evidence that people can inspect.

### rag-basics.d1.q6 — ordering

**Prompt:** Put the basic RAG request steps in order.

1. Retrieve relevant source documents
2. Read the user’s query
3. Pass selected evidence to generation
4. Generate a response from supplied evidence

**Answer:** Read the user’s query → Retrieve relevant source documents → Pass selected evidence to generation → Generate a response from supplied evidence

**Explanation:** Read the query, retrieve evidence, then generate from that evidence.

### rag-basics.d1.q7 — matching

**Prompt:** Match each RAG term to its role.

1. Retrieval ↔ Finds source text relevant to the query
2. Generation ↔ Writes a response using supplied evidence
3. Source ↔ Document that provides factual information

**Answer:** Retrieval ↔ Finds source text relevant to the query; Generation ↔ Writes a response using supplied evidence; Source ↔ Document that provides factual information

**Explanation:** Retrieval finds evidence, and generation uses it to answer.

### rag-basics.d1.q8 — mcq

**Prompt:** What should retrieval deliver before generation?

1. The model’s answer from training, with a caveat about policy changes.
   - Training may omit current policy details and provides no source to inspect.
   - Misconception: `bigger-llm-fixes-retrieval`
2. Relevant source text that can inform the response.
   - Relevant source text gives generation evidence for its response.
3. An instruction describing the current policy when retrieval finds no source.
   - An instruction cannot supply a policy detail that retrieval did not find.
   - Misconception: `prompt-replaces-retrieval`
4. A likely source retrieved afterward to review the draft before release.
   - A later source check cannot ground an answer already generated.
   - Misconception: `citation-proves-support`

**Answer:** 2: Relevant source text that can inform the response.

**Explanation:** Retrieval provides relevant source text for generation to use.

### rag-basics.d1.q9 — mcq

**Prompt:** What does retrieval add when generation has no supplied source text?

1. A confident answer drawn from training, even when no source is supplied.
   - Confidence does not show that the answer follows retrieved source text.
   - Misconception: `plausibility-is-support`
2. Source text that can be inspected alongside the answer.
   - Retrieved source text gives the answer an inspectable basis.
3. A model update that remembers the source fact for later requests.
   - Retrieval supplies text to this request without updating model knowledge.
   - Misconception: `retrain-for-fresh-facts`
4. A prompt asking for a source-backed answer from retrieved text.
   - An instruction requests grounding but does not add the source text.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: Source text that can be inspected alongside the answer.

**Explanation:** Retrieved source text gives the response inspectable evidence.

### rag-basics.d1.q10 — mcq

**Prompt:** Which action is generation in this request loop?

1. Use the model's most confident remembered policy as the answer.
   - A confident recollection does not use retrieved evidence.
   - Misconception: `plausibility-is-support`
2. Draft a response using evidence supplied by retrieval.
   - Generation drafts the answer using the evidence provided.
3. Add an instruction to use current policy before generation.
   - An instruction does not retrieve the policy source.
   - Misconception: `prompt-replaces-retrieval`
4. Tell the model to answer only when it knows the policy.
   - An instruction is not the answer-generation step itself.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: Draft a response using evidence supplied by retrieval.

**Explanation:** Generation drafts the response using the supplied evidence.

### rag-basics.d1.q11 — stages

**Prompt:** Put the four steps in the order a grounded answer actually uses.

1. Read the question
2. Retrieve relevant source text
3. Pass source text to generation
4. Generate an answer from the source

**Answer:** Read the question → Retrieve relevant source text → Pass source text to generation → Generate an answer from the source

**Explanation:** Read the question, retrieve a source, pass it to generation, and answer from it.
**Tags:** `retrieval`

## Level 2

### Teaching panels

**Select relevant sources** — A document collection can contain much more than one query needs. Retrieval finds sources likely to answer that query; generation should receive the relevant passages, not the entire collection.

**Caption:** Select the evidence for this query; leave unrelated documents out.

**Visual key:** `few-pages`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)

**More source text can add noise** — Sending every document adds unrelated text without guaranteeing better evidence. A focused selection makes it easier for the language model to use the relevant facts. Judge selection by whether the needed information reaches the model.

**Caption:** Relevant passages keep the evidence focused.

**Visual key:** `few-pages`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on using long context](https://arxiv.org/abs/2307.03172)

### Scenarios and questions

### rag-basics.d2.s1 — scenario

**Prompt:** Search results contain one relevant policy passage and unrelated material.

**Situation:** A query asks for the return window. Search returns the current returns section, a shipping FAQ, and a travel reimbursement policy.

**Input artifact:** Customer question: What is the return window?

1. Pass the returns-policy passage that directly answers the query.
   - **Best answer.** The selected passage supplies focused evidence for this question.
   - Evidence: Source: Returns policy: 30 days with a receipt.
   - Evidence: Answer: You have 30 days with a receipt.
   - Outcome: The selected passage supplies focused evidence for this question.
2. Pass every result because extra source text improves evidence.
   - Wrong answer. Unrelated text adds noise without guaranteeing a better answer.
   - Misconception: `more-context-better`
   - Evidence: Source: Returns policy, shipping FAQ, travel reimbursement.
   - Evidence: Answer: The answer mixes return and shipping terms.
   - Outcome: Unrelated text adds noise without guaranteeing a better answer.
3. Ask generation to ignore unrelated documents without selecting evidence.
   - Wrong answer. An instruction does not replace evidence selection.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: Three documents are supplied, including two unrelated ones.
   - Evidence: Answer: The answer uses an unrelated travel policy.
   - Outcome: An instruction does not replace evidence selection.

**Explanation:** Selecting the relevant policy keeps unrelated material out of generation.

### rag-basics.d2.s2 — scenario

**Prompt:** The complete support collection is included for every refund question.

**Situation:** The assistant receives 4,000 support documents for each request, although a current returns passage answers the customer’s question.

**Input artifact:** Question: Can I return a damaged item?

1. Retrieve and pass the returns passages that address the question.
   - **Best answer.** Focused evidence supports the answer without unrelated documents.
   - Evidence: Source: Returns: damaged items can be returned within 30 days.
   - Evidence: Answer: Damaged items can be returned within 30 days.
   - Outcome: Focused evidence supports the answer without unrelated documents.
2. Keep all 4,000 documents so no possible detail is omitted.
   - Wrong answer. A larger context adds unrelated text and is not automatically safer.
   - Misconception: `more-context-better`
   - Evidence: Source: The full support collection is supplied.
   - Evidence: Answer: The answer includes unrelated account and shipping details.
   - Outcome: A larger context adds unrelated text and is not automatically safer.
3. Keep all documents and prompt the model to ignore most of them.
   - Wrong answer. A prompt rule cannot remove the distraction in supplied text.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: The full support collection is supplied with an ignore instruction.
   - Evidence: Answer: The answer includes unrelated account details.
   - Outcome: A prompt rule cannot remove the distraction in supplied text.

**Explanation:** A focused selection keeps relevant source material clear for generation.

### rag-basics.d2.s3 — scenario

**Prompt:** Unrelated documents are changing the answer to a policy question.

**Situation:** For a returns query, the request includes a handbook, product release notes, a travel policy, and a sales FAQ. The answer mixes clauses from unrelated documents.

**Input artifact:** Question: What is the return window?

1. Select the return-policy passages that address the query.
   - **Best answer.** Relevant passages keep the supplied evidence focused.
   - Evidence: Source: Returns policy: 30 days. Other documents cover travel and sales.
   - Evidence: Answer: The response answers with the 30-day return window.
   - Outcome: Relevant passages keep the supplied evidence focused.
2. Send the full collection so generation can compare every policy detail.
   - Wrong answer. More text can add noise rather than improve support.
   - Misconception: `more-context-better`
   - Evidence: Source: The request contains four unrelated source documents.
   - Evidence: Answer: The response combines return and travel details.
   - Outcome: More text can add noise rather than improve support.
3. Ask the model to prioritize returns while supplying all sources.
   - Wrong answer. An instruction does not remove unrelated source text from context.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: The request still contains four source documents plus a focus instruction.
   - Evidence: Answer: The response combines return and release-note details.
   - Outcome: A focus instruction leaves unrelated source text in the request.

**Explanation:** Pass only relevant passages so unrelated documents do not compete with evidence.

### rag-basics.d2.q1 — mcq

**Prompt:** Why select relevant passages instead of the entire source collection?

1. To avoid searching any source that may contain the answer.
   - Search must still identify sources that may answer the query.
   - Misconception: `prompt-replaces-retrieval`
2. To keep useful evidence in view and reduce unrelated text.
   - Relevant passages keep useful evidence clear and focused.
3. To make the model’s learned knowledge update after each request.
   - Supplying documents does not update the model’s learned knowledge.
   - Misconception: `retrain-for-fresh-facts`
4. To provide as much source text as possible for every query.
   - More source text can add noise without improving answer support.
   - Misconception: `more-context-better`

**Answer:** 2: To keep useful evidence in view and reduce unrelated text.

**Explanation:** Focused evidence reduces unrelated text in the model input.

### rag-basics.d2.q2 — mcq

**Prompt:** What risk comes from supplying unrelated documents with relevant evidence?

1. It lets the model compare a wider set of policy language.
   - A broader comparison can help, but unrelated text can still distract.
   - Misconception: `more-context-better`
2. It adds noise that can distract generation from relevant facts.
   - Irrelevant text can compete with the evidence that matters.
3. It can carry recently seen facts into later requests without another lookup.
   - Text supplied to one request does not update later model knowledge.
   - Misconception: `retrain-for-fresh-facts`
4. A relevant source in the set may be enough to trust every generated detail.
   - One relevant source does not support every claim the model adds.
   - Misconception: `citation-proves-support`

**Answer:** 2: It adds noise that can distract generation from relevant facts.

**Explanation:** Unrelated input can distract generation from relevant evidence.

### rag-basics.d2.q3 — mcq

**Prompt:** What risk can a larger set of retrieved sources create for generation?

1. The model can reliably filter unrelated passages without changing answer quality.
   - An instruction cannot ensure the model ignores every distracting passage.
   - Misconception: `more-context-better`
2. Relevance matters; unrelated source text can distract generation.
   - Relevant passages help generation focus on the requested facts.
3. A source in the set supports any detail the model adds to its answer.
   - A source being present does not prove that every claim follows it.
   - Misconception: `citation-proves-support`
4. A high result count proves the needed source reached generation.
   - The number of results does not establish whether they answer the query.
   - Misconception: `more-context-better`

**Answer:** 2: Relevance matters; unrelated source text can distract generation.

**Explanation:** Relevant evidence matters more than source volume alone.

### rag-basics.d2.q4 — mcq

**Prompt:** What should retrieval select for a query?

1. Every document from the source collection.
   - The entire collection usually contains unrelated material.
   - Misconception: `more-context-better`
2. Passages relevant to the requested information.
   - Relevant passages supply the evidence the query needs.
3. Documents with the greatest word count.
   - Document length does not establish relevance to the query.
   - Misconception: `chunk-size-universal`
4. An answer generated from the model’s learned knowledge.
   - A generated answer cannot verify its own factual evidence.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 2: Passages relevant to the requested information.

**Explanation:** Retrieval should select passages relevant to the query.

### rag-basics.d2.q5 — multi

**Prompt:** Pick TWO practices that keep supplied evidence relevant to a query.

1. Include passages that directly address the query.
   - Directly relevant passages keep evidence focused on the query.
2. Pass every document to avoid leaving out any detail.
   - Passing all documents adds unrelated source text without guarantee.
   - Misconception: `more-context-better`
3. Check that selected sources contain the needed information.
   - Checking source coverage catches missing information before generation.
4. Ask the model to infer details when no source matches.
   - Inference cannot replace source evidence for factual details.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Include passages that directly address the query.; 3: Check that selected sources contain the needed information.

**Explanation:** Select relevant sources and check that they cover the query.

### rag-basics.d2.q6 — ordering

**Prompt:** Order the path from a question to a focused answer.

1. Retrieve relevant source documents
2. Read the user’s query
3. Pass selected passages to generation
4. Generate from supplied evidence

**Answer:** Read the user’s query → Retrieve relevant source documents → Pass selected passages to generation → Generate from supplied evidence

**Explanation:** The query guides retrieval, then evidence informs generation.

### rag-basics.d2.q7 — matching

**Prompt:** Match each query to the most relevant source.

1. Query about a return window ↔ Current returns policy
2. Query about device coverage ↔ Product warranty terms
3. Query about delivery timing ↔ Shipping policy

**Answer:** Query about a return window ↔ Current returns policy; Query about device coverage ↔ Product warranty terms; Query about delivery timing ↔ Shipping policy

**Explanation:** The selected source should address the query directly.

### rag-basics.d2.q8 — mcq

**Prompt:** One result directly answers the question; four are unrelated. What should generation receive?

1. All five results so the model can compare their policy details.
   - Comparison adds noise when four results do not address the question.
   - Misconception: `more-context-better`
2. The result that directly answers the query.
   - The directly relevant source provides focused evidence.
3. All five results, with an instruction to prioritize the direct answer.
   - An instruction does not remove unrelated text from the request.
   - Misconception: `prompt-replaces-retrieval`
4. No result, relying on the model’s learned policy knowledge instead.
   - Model memory may be stale when a current policy document is available.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 2: The result that directly answers the query.

**Explanation:** Pass the relevant result and leave unrelated material out.

### rag-basics.d2.q9 — mcq

**Prompt:** A refund query needs evidence. Which result is most relevant?

1. The full handbook plus every support ticket.
   - The full handbook and tickets add unrelated material.
   - Misconception: `more-context-better`
2. The current returns-policy passage on refund eligibility.
   - The current returns passage answers the eligibility question.
3. An old model-generated explanation of return rules.
   - A prior generated answer is not an authoritative source.
   - Misconception: `retrain-for-fresh-facts`
4. A prompt instruction listing likely eligibility conditions.
   - An instruction does not establish the underlying policy.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: The current returns-policy passage on refund eligibility.

**Explanation:** The current policy passage directly addresses refund eligibility.

### rag-basics.d2.q10 — mcq

**Prompt:** Search returns five results; only the second directly answers. What should be passed to generation?

1. All five so generation can compare how each policy is phrased.
   - The four unrelated passages add noise without improving this answer.
   - Misconception: `more-context-better`
2. The relevant passage, leaving unrelated results out.
   - The passage that answers the query provides focused evidence.
3. All five, with a prompt asking generation to prefer the second result.
   - The prompt leaves the four unrelated passages in the model input.
   - Misconception: `prompt-replaces-retrieval`
4. No passage, relying on the model’s general return-policy knowledge.
   - Training may not contain this current return-policy detail.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 2: The relevant passage, leaving unrelated results out.

**Explanation:** Pass the relevant passage and omit unrelated results.

### rag-basics.d2.q11 — cloze

**Prompt:** Complete the source selection rule.

**Template:** For one query, pass ___ rather than ___.

1. the relevant passages
2. the entire document collection
3. the model’s learned knowledge

**Answer:** the relevant passages; the entire document collection

**Explanation:** Relevant passages keep evidence focused on the query.
**Tags:** `retrieval`

### rag-basics.d2.q12 — stages

**Prompt:** Order the request path after source documents are available.

1. Read the user’s query
2. Retrieve relevant source documents
3. Pass selected evidence to generation
4. Generate from supplied evidence

**Answer:** Read the user’s query → Retrieve relevant source documents → Pass selected evidence to generation → Generate from supplied evidence

**Explanation:** Read the query first, then retrieve relevant evidence for generation.

## Level 3

### Teaching panels

**Two independent failures** — A retrieval miss occurs when a relevant source is absent from the search results. A hallucination is a generated claim unsupported by the source text supplied to the model. These failures need different fixes: search quality or answer grounding.

**Caption:** Missing evidence and unsupported claims are different failures.

**Visual key:** `two-jobs`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**Measure retrieval and support separately** — Recall@k (the fraction of relevant sources found among the first k results) measures retrieval coverage. Faithfulness (the share of answer claims supported by source text supplied to the model) measures answer support. Higher is better for both scores.

**Caption:** Recall@k measures evidence found; faithfulness measures claims supported.

**Visual key:** `two-scores`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)
- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)

### Scenarios and questions

### rag-basics.d3.s1 — scenario

**Prompt:** The relevant policy source never appears in the retrieved results.

**Situation:** Customers ask about financial aid and receive fluent answers that omit it. The aid policy exists in the source collection but does not reach the model.

**Input artifact:** Question: Which aid programs are available?

1. Improve retrieval so the aid policy reaches the model.
   - **Best answer.** The retrieved aid policy now supports the programs named in the answer.
   - Evidence: Source: Retrieved aid policy: emergency grants and work-study are available.
   - Evidence: Answer: The answer names emergency grants and work-study from the policy.
   - Outcome: Improved retrieval returns the policy, giving generation evidence for the answer.
2. Replace the generator with a larger model and keep retrieval unchanged.
   - Wrong answer. A larger model cannot use source text that retrieval did not return.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Source: The aid policy remains absent from the retrieved results.
   - Evidence: Answer: The larger model still cannot name the organization’s aid programs.
   - Outcome: A larger generator adds processing cost but cannot inspect the missing policy.
3. Tell generation to mention aid even when no policy text arrives.
   - Wrong answer. A prompt cannot recover details from an absent source.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: Aid policy exists but is absent from results.
   - Evidence: Answer: The answer invents an aid program.
   - Outcome: A prompt cannot recover details from an absent source.

**Explanation:** A missing source is a retrieval failure, so improve which evidence arrives.

### rag-basics.d3.s2 — scenario

**Prompt:** The retrieved policy is present, but the answer adds an unsupported clause.

**Situation:** The return policy is included in the supplied source text. The assistant correctly states the 30-day period, then adds a free replacement term that the source never mentions.

**Input artifact:** Page in the prompt: What is the return period and remedy?

1. Require claims to stay within the policy or state what is missing.
   - **Best answer.** Generation now stays within the policy and states what it leaves unspecified.
   - Evidence: Source: Policy: 30-day returns; no free replacement term is stated.
   - Evidence: Answer: The answer gives the 30-day rule and says replacement terms are unspecified.
   - Outcome: The revised answer uses the policy and identifies the missing remedy.
2. Retrieve twenty more unrelated documents to support the extra clause.
   - Wrong answer. Additional unrelated text does not establish this policy claim.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Source: The policy is present; extra documents concern other topics.
   - Evidence: Answer: The answer still adds an unsupported replacement term.
   - Outcome: Additional unrelated text does not establish this policy claim.
3. Remove the returns policy from the source collection.
   - Wrong answer. Removing the relevant document makes supported answers harder to produce.
   - Misconception: `more-context-better`
   - Evidence: Source: The returns policy has been removed from available source documents.
   - Evidence: Answer: The 30-day period now has no policy text to support it.
   - Outcome: Removing the relevant policy removes the answer’s only source evidence.

**Explanation:** When evidence arrives but a claim exceeds it, improve answer support.

### rag-basics.d3.s3 — scenario

**Prompt:** Retrieval and answer support fail on different customer queries.

**Situation:** In a ten-query review, four answers lack the required source passage. On the other six, the passage arrives and the assistant stays within its terms.

**Input artifact:** Question: Which part should the team investigate first?

1. Improve retrieval for the four queries whose source is missing.
   - **Best answer.** Returning the missing policies lets generation answer from relevant source evidence.
   - Evidence: Source: Updated retrieval returns the required policy sources for all four queries.
   - Evidence: Answer: Each revised answer states the details supported by its retrieved policy.
   - Outcome: The retrieval change brings missing policy evidence into those requests.
2. Rewrite all answers to sound more cautious.
   - Wrong answer. Changing answer tone does not retrieve the four missing policy sources.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: Four required policy sources remain absent from the results.
   - Evidence: Answer: The four replies use cautious wording but still omit policy details.
   - Outcome: Cautious phrasing leaves the missing policy facts unavailable to generation.
3. Raise top-k to stop every answer from adding unsupported claims.
   - Wrong answer. A higher result count cannot ensure claims stay within retrieved evidence.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Source: Six supported sources remain; four misses gain two unrelated results.
   - Evidence: Answer: Supported replies remain grounded, while the four missing details stay unavailable.
   - Outcome: More candidates can add input without controlling how claims follow sources.

**Explanation:** The missing evidence points to retrieval as the first repair target.

### rag-basics.d3.q1 — mcq

**Prompt:** Recall@k answers which question?

1. Did the model assign high confidence to the generated answer?
   - Confidence does not measure whether retrieval found relevant sources.
   - Misconception: `plausibility-is-support`
2. How many retrieved passages reached generation for this request?
   - Input volume does not show whether a relevant source was included.
   - Misconception: `more-context-better`
3. Did a relevant source appear in the first k results?
   - Recall@k checks whether relevant sources appear among the first k results.
4. Did the answer’s factual claims stay supported by supplied sources?
   - That measures answer support rather than retrieval coverage.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 3: Did a relevant source appear in the first k results?

**Explanation:** Recall@k measures whether relevant sources appear in top k.

### rag-basics.d3.q2 — mcq

**Prompt:** Faithfulness measures whether…

1. The model sounds certain about its answer.
   - Confidence does not establish claim support from retrieved text.
   - Misconception: `plausibility-is-support`
2. The answer shares many words with the source.
   - Word overlap is not the same as claim-level support.
   - Misconception: `faithfulness-is-word-overlap`
3. Retrieval returned a large result set.
   - More results do not guarantee that claims follow evidence.
   - Misconception: `topk-fixes-faithfulness`
4. Generated claims are supported by retrieved source text.
   - Faithfulness checks whether claims follow the retrieved source text.

**Answer:** 4: Generated claims are supported by retrieved source text.

**Explanation:** Faithfulness evaluates support for claims in the response.

### rag-basics.d3.q3 — mcq

**Prompt:** Why track retrieval recall and faithfulness separately?

1. Each failure needs a different repair.
   - Retrieval misses and unsupported claims occur at different stages.
2. Increasing top k resolves both types of failure.
   - More results do not ensure claims follow retrieved evidence.
   - Misconception: `topk-fixes-faithfulness`
3. A confident answer can replace measuring retrieval and support.
   - Confidence cannot replace measuring retrieval and claim support.
   - Misconception: `plausibility-is-support`
4. A stronger model can infer facts when retrieval misses them.
   - A larger model cannot use a source it never receives.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: Each failure needs a different repair.

**Explanation:** Separate measures identify which part needs a different repair.

### rag-basics.d3.q4 — mcq

**Prompt:** The required source is absent from the retrieved results. Which job failed?

1. Generation, because a larger model may recall the missing policy.
   - A larger generator cannot inspect the source it never receives.
   - Misconception: `bigger-llm-fixes-retrieval`
2. Retrieval coverage, because the source never arrived.
   - The required source never reached the model through retrieval.
3. Generation, because a stricter instruction can make the model infer current policy.
   - Instructions cannot supply facts that are absent from the request.
   - Misconception: `prompt-replaces-retrieval`
4. Generation, because training examples can substitute for this query’s source.
   - Training knowledge does not repair retrieval’s missing source for this query.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 2: Retrieval coverage, because the source never arrived.

**Explanation:** Missing retrieved evidence indicates a retrieval coverage failure.

### rag-basics.d3.q5 — multi

**Prompt:** Pick TWO findings that show unsupported generation after retrieval succeeds.

1. The needed source is present in the supplied source text.
   - The relevant source arrived, so retrieval succeeded for this case.
2. The answer repeats source wording without checking whether each claim is supported.
   - Repeating words from a source does not verify every factual claim.
   - Misconception: `faithfulness-is-word-overlap`
3. The answer adds a factual claim absent from that source.
   - The generated claim exceeds what the source supports.
4. Increasing top k is expected to prevent unsupported claims.
   - More retrieved results do not guarantee faithful claims.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: The needed source is present in the supplied source text.; 3: The answer adds a factual claim absent from that source.

**Explanation:** Source presence with an unsupported claim indicates a faithfulness failure.

### rag-basics.d3.q6 — ordering

**Prompt:** Order the checks used to distinguish a retrieval miss from an unsupported answer.

1. Check whether answer claims follow the supplied source text
2. Check whether the needed source reached retrieval results
3. Name the failure as missing evidence or unsupported claims
4. Improve search or answer grounding for that failure
5. Remeasure retrieval coverage and answer support

**Answer:** Check whether the needed source reached retrieval results → Check whether answer claims follow the supplied source text → Name the failure as missing evidence or unsupported claims → Improve search or answer grounding for that failure → Remeasure retrieval coverage and answer support

**Explanation:** Check source arrival and claim support before choosing which step to improve.

### rag-basics.d3.q7 — matching

**Prompt:** Match each observed symptom to the score that measures it.

1. Relevant source missing from top k ↔ Recall@k
2. Answer claim unsupported by source text ↔ Faithfulness
3. Relevant sources arrive and claims follow them ↔ Both scores are high

**Answer:** Relevant source missing from top k ↔ Recall@k; Answer claim unsupported by source text ↔ Faithfulness; Relevant sources arrive and claims follow them ↔ Both scores are high

**Explanation:** Recall measures retrieval coverage; faithfulness measures claim support.

### rag-basics.d3.q8 — mcq

**Prompt:** A fluent extra claim is absent from the retrieved source. This is…

1. A faithfulness failure in generation.
   - An unsupported generated claim is a faithfulness failure.
2. Evidence that retrieval recall is low.
   - The relevant source may have arrived despite the unsupported claim.
   - Misconception: `topk-fixes-faithfulness`
3. A reason to increase top k automatically.
   - Increasing top k does not ensure claims follow evidence.
   - Misconception: `topk-fixes-faithfulness`
4. Proof the answer confidence is insufficient.
   - Confidence does not determine whether a claim is supported.
   - Misconception: `plausibility-is-support`

**Answer:** 1: A faithfulness failure in generation.

**Explanation:** The answer contains a claim its evidence does not support.

### rag-basics.d3.q9 — mcq

**Prompt:** What is the operational reason to separate Recall@k and Faithfulness?

1. They make the dashboard more complete.
   - A larger dashboard alone does not help diagnose failures.
   - Misconception: `more-context-better`
2. They separate missing evidence from unsupported claims.
   - One measure targets retrieval; the other targets claim support.
3. They show whether increasing top-k also fixes unsupported claims.
   - Raising top-k may add evidence, but it does not ensure claims follow it.
   - Misconception: `topk-fixes-faithfulness`
4. They both reward answers for repeating words from a source.
   - Copied words do not prove that a source supports every answer claim.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 2: They separate missing evidence from unsupported claims.

**Explanation:** The two measures identify different failures and owners.

### rag-basics.d3.q10 — mcq

**Prompt:** Required source passages are missing from results. What should the team investigate?

1. Generator style and answer length.
   - Style cannot supply source material that never arrived.
   - Misconception: `bigger-llm-fixes-retrieval`
2. Changing answer wording without changing retrieval.
   - Rewording does not make missing source material arrive.
   - Misconception: `prompt-replaces-retrieval`
3. Retrieval coverage for the affected queries.
   - Retrieval coverage measures whether relevant sources arrive.
4. Request a longer answer from the generator.
   - A longer answer cannot make missing source material arrive.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 3: Retrieval coverage for the affected queries.

**Explanation:** Missing relevant sources point to retrieval coverage.

## Level 4

### Teaching panels

**Trim the evidence and cite claims** — Context is the retrieved text supplied to the language model. Keep the passages that answer the query, and add a citation—a pointer to the source passage—for each factual claim. A citation lets readers check support; it does not guarantee support.

**Caption:** Keep relevant context and point each factual claim to its source.

**Visual key:** `trim-cite`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**Track wait and cost** — Latency is elapsed time from request to response. Measure time to first token, the first unit of generated text. On token-priced APIs, input tokens add to the bill. Longer prompts can increase processing time, though the effect depends on the model and request. Remove unnecessary passages, then measure; aim for lower wait and cost while retaining needed evidence.

**Caption:** Measure time to first token and input cost; lower is better for both.

**Visual key:** `speed-cost`

- Source: [Latency optimization | OpenAI API](https://developers.openai.com/api/docs/guides/latency-optimization)
- Source: [Pricing | OpenAI API](https://developers.openai.com/api/docs/pricing)

### Scenarios and questions

### rag-basics.d4.s1 — scenario

**Prompt:** First-token latency is 2.5 seconds; the target is 800 milliseconds.

**Situation:** The request sends twenty long retrieved passages before generation. A trace shows most pre-generation wait comes from processing this input.

**Input artifact:** Question: How would you reduce first-token wait?

1. Keep the five passages most relevant to the query and remeasure.
   - **Best answer.** The relevant evidence stays while shorter input reduces wait and cost.
   - Evidence: Source: Five relevant passages remain; fifteen unrelated passages are removed.
   - Evidence: Answer: The policy answer stays supported, and first-token wait falls to 800ms.
   - Outcome: A focused context tests whether unnecessary input drove the measured wait.
2. Move to a larger model before changing the supplied context.
   - Wrong answer. A larger model may increase processing time and leaves the long input intact.
   - Misconception: `hybrid-parallel-is-free`
   - Evidence: Source: Twenty long passages remain in the request.
   - Evidence: Answer: The first-token target is still missed.
   - Outcome: A larger model may increase processing time and leaves the long input intact.
3. Keep all twenty passages to give the answer more context.
   - Wrong answer. Keeping every passage preserves input delay and adds cost.
   - Misconception: `more-context-better`
   - Evidence: Source: The measured request contains twenty long passages.
   - Evidence: Answer: The twenty passages remain in the request.
   - Outcome: Keeping every passage preserves the input-processing delay and adds cost.

**Explanation:** Trim the supplied context, then measure first-token latency again.

### rag-basics.d4.s2 — scenario

**Prompt:** Retrieval recall is 0.92, but faithfulness is only 0.55.

**Situation:** The needed policy passages usually arrive. The assistant still adds fluent claims that those passages do not support.

**Input artifact:** Pages in the prompt: Which quality should the team address?

1. Constrain claims to retrieved evidence and cite supporting passages.
   - **Best answer.** The passages arrive, so the failure is whether claims follow them.
   - Evidence: Source: The policy is present; the answer adds an absent clause.
   - Evidence: Answer: The changed answer cites the supported policy terms.
   - Outcome: The passages arrive, so the failure is whether claims follow them.
2. Increase the number of retrieved passages to prevent unsupported claims.
   - Wrong answer. More context does not guarantee claims will stay supported.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Source: The requested policy already reaches the model in most cases.
   - Evidence: Answer: The answer still adds an unsupported clause despite extra passages.
   - Outcome: More context does not guarantee claims will stay supported.
3. Switch to a larger language model and assume it will follow the policy.
   - Wrong answer. More model capacity does not verify that its claims follow the supplied policy.
   - Misconception: `plausibility-is-support`
   - Evidence: Source: The needed policy is present in the supplied context.
   - Evidence: Answer: The unsupported clause remains in the answer.
   - Outcome: A different model can still add claims absent from the supplied policy.

**Explanation:** High retrieval coverage with unsupported claims points to generation support.

### rag-basics.d4.s3 — scenario

**Prompt:** The relevant passage is buried under nineteen unrelated passages.

**Situation:** Retrieval returns the needed policy near the top, then adds nineteen unrelated passages. Responses take longer and include claims absent from the policy.

**Input artifact:** Question: What is the best first adjustment?

1. Keep the relevant ranked passages and remove unrelated results.
   - **Best answer.** Removing unrelated passages reduces input while preserving the needed policy evidence.
   - Evidence: Source: Only the relevant policy passages remain in the request.
   - Evidence: Answer: The answer states the policy without the unsupported extra claim.
   - Outcome: Focused context keeps needed evidence while reducing input wait and cost.
2. Raise k and add more passages without removing the unrelated ones.
   - Wrong answer. Raising k does not remove irrelevant context or verify answer claims.
   - Misconception: `more-context-better`
   - Evidence: Source: Additional passages join the twenty already in the request.
   - Evidence: Answer: The answer still sees unrelated material and adds an unsupported claim.
   - Outcome: More passages increase input size without fixing the unsupported claim.
3. Add an instruction to disregard unrelated text while keeping all passages.
   - Wrong answer. The instruction does not remove the unrelated text or its input processing cost.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Source: The request still contains twenty passages plus a focus instruction.
   - Evidence: Answer: The answer still receives unrelated passages and adds an unsupported claim.
   - Outcome: An instruction may guide attention but leaves all passages in the request.

**Explanation:** Trim unrelated context while retaining the relevant policy evidence.

### rag-basics.d4.q1 — mcq

**Prompt:** Which measurement captures first-token latency?

1. Elapsed time from request start to first generated token.
   - This measures the wait from request start to first output.
2. Total time until the complete response finishes.
   - This measures full-response latency rather than first-token latency.
   - Misconception: `hybrid-parallel-is-free`
3. Time spent only by the retrieval service.
   - Retrieval time is only one part of request latency.
   - Misconception: `hybrid-parallel-is-free`
4. Tokens generated per second after the first token.
   - Generation speed after first output is a different measurement.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: Elapsed time from request start to first generated token.

**Explanation:** First-token latency ends when the first output token arrives.

### rag-basics.d4.q2 — mcq

**Prompt:** A trace attributes most first-token wait to processing long input context. What should you test first?

1. Increase context size to provide more evidence.
   - More context can increase processing time and input charges.
   - Misconception: `more-context-better`
2. Trim unrelated passages while retaining relevant evidence.
   - Removing unrelated passages tests the measured input-processing delay.
3. Add a prompt instruction to shorten input processing.
   - A prompt instruction does not shorten processing of supplied text.
   - Misconception: `prompt-replaces-retrieval`
4. Use a larger model to recover missing retrieval results.
   - A larger model does not remove the long input or recover retrieval misses.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 2: Trim unrelated passages while retaining relevant evidence.

**Explanation:** Trimming irrelevant context tests the measured source of delay.

### rag-basics.d4.q3 — mcq

**Prompt:** What should a factual citation point to?

1. The model’s most confident generated wording.
   - Confidence does not provide a verifiable source for the claim.
   - Misconception: `plausibility-is-support`
2. The source passage that supports the stated claim.
   - The cited passage should contain evidence for the claim.
3. A nearby result with similar subject matter.
   - Topical similarity alone does not establish support.
   - Misconception: `citation-proves-support`
4. Any retrieved document included in the request.
   - A retrieved document may not support the specific claim.
   - Misconception: `citation-proves-support`

**Answer:** 2: The source passage that supports the stated claim.

**Explanation:** A citation should identify source text that supports the claim.

### rag-basics.d4.q4 — mcq

**Prompt:** A claim has a citation. What additional check is still needed?

1. Confirm that a citation marker is present.
   - A marker alone does not establish that the claim is supported.
   - Misconception: `citation-proves-support`
2. Increase the number of cited passages.
   - More citations can add noise without validating the claim.
   - Misconception: `more-context-better`
3. Check that the cited text supports the claim.
   - The cited passage must contain support for the stated claim.
4. Reword the answer to sound more certain.
   - A more confident tone does not verify support in the cited passage.
   - Misconception: `plausibility-is-support`

**Answer:** 3: Check that the cited text supports the claim.

**Explanation:** Verify the cited source actually supports the claim.

### rag-basics.d4.q5 — multi

**Prompt:** Pick TWO observations that point to retrieval rather than generation.

1. A required source is absent from the retrieved results.
   - The required source did not arrive for the model to use.
2. The answer adds a plausible policy exception absent from the supplied source.
   - The source arrived, so the unsupported addition is an answer-generation issue.
   - Misconception: `plausibility-is-support`
3. Relevant queries repeatedly omit their matching source.
   - Repeated omissions show that retrieval misses relevant sources.
4. The answer contradicts its source, and the team expects higher top-k to prevent it.
   - More retrieved text does not ensure that claims stay within the source.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: A required source is absent from the retrieved results.; 3: Relevant queries repeatedly omit their matching source.

**Explanation:** Repeatedly missing relevant sources points to retrieval coverage.

### rag-basics.d4.q6 — ordering

**Prompt:** Order one request from query to generated answer.

1. Pass selected evidence to generation
2. Read the user’s query
3. Generate from supplied evidence
4. Retrieve relevant source documents

**Answer:** Read the user’s query → Retrieve relevant source documents → Pass selected evidence to generation → Generate from supplied evidence

**Explanation:** Read the query, retrieve evidence, provide it, then generate.

### rag-basics.d4.q7 — matching

**Prompt:** Match each symptom to the measurement that captures it.

1. Relevant source text is missing ↔ Retrieval coverage
2. Answer adds claims absent from context ↔ Faithfulness
3. First token arrives after a long wait ↔ End-to-end first-token latency
4. Prompt input charges exceed target ↔ Input-token cost

**Answer:** Relevant source text is missing ↔ Retrieval coverage; Answer adds claims absent from context ↔ Faithfulness; First token arrives after a long wait ↔ End-to-end first-token latency; Prompt input charges exceed target ↔ Input-token cost

**Explanation:** Measure evidence coverage, claim support, first-token latency, and input cost separately.

### rag-basics.d4.q8 — mcq

**Prompt:** Raising the result count from 5 to 50 without filtering tends to…

1. Reduce wait because search can finish before the model starts reading.
   - More supplied text can still add processing before the first token.
   - Misconception: `hybrid-parallel-is-free`
2. Improve support because generation can compare a broader evidence set.
   - More results do not ensure that claims follow the supporting sources.
   - Misconception: `topk-fixes-faithfulness`
3. Increase input and often add less useful text.
   - A larger input can increase charges and add irrelevant material.
4. Make the model’s stored policy facts current by sending newer source text.
   - Request context supplies text now but does not update stored knowledge.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 3: Increase input and often add less useful text.

**Explanation:** A much larger input costs more and can add unrelated text.

### rag-basics.d4.q9 — mcq

**Prompt:** Why keep retrieval recall and faithfulness as separate measures?

1. They distinguish missing evidence from unsupported claims.
   - Retrieval misses and unsupported claims need different diagnoses.
2. Both scores reward answers that repeat source wording.
   - Copied words do not prove a source arrived or that it supports every claim.
   - Misconception: `faithfulness-is-word-overlap`
3. High recall ensures every answer claim is supported.
   - High retrieval recall does not guarantee supported generation.
   - Misconception: `topk-fixes-faithfulness`
4. Counting citations proves both retrieval coverage and claim support.
   - A citation count cannot show whether needed evidence arrived or supports the claims.
   - Misconception: `citation-proves-support`

**Answer:** 1: They distinguish missing evidence from unsupported claims.

**Explanation:** Separate measures identify distinct failures and repairs.

### rag-basics.d4.q10 — mcq

**Prompt:** Why can sending every retrieved result hurt an answer?

1. It can reduce wait because search already collected the documents.
   - Retrieval completion does not remove input processing for supplied text.
   - Misconception: `hybrid-parallel-is-free`
2. It avoids input charges because the documents already exist in the collection.
   - The request still processes and bills the context it receives.
   - Misconception: `more-context-better`
3. It can make a matching source stand in for checking every factual claim.
   - A retrieved source does not prove that every answer detail is supported.
   - Misconception: `citation-proves-support`
4. It adds input wait and cost while unrelated text can distract.
   - Unrelated passages can raise costs and distract generation.

**Answer:** 4: It adds input wait and cost while unrelated text can distract.

**Explanation:** Unrelated input adds cost and can distract from evidence.

## Level 5

### Teaching panels

**Cite supported claims or stop** — A citation lets a reader trace a claim to its supporting source. Check that the cited text actually supports the claim; a citation by itself proves nothing. If retrieved sources do not answer the query, state the gap or ask for the missing source.

**Caption:** Support each factual claim or state that the source is missing.

**Visual key:** `cite-or-stop`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**Choose index, model tuning, or long context** — An index is a searchable structure built from documents so retrieval can find relevant passages; refresh it when facts change. Fine-tuning changes model behavior through examples; it does not keep source facts current. A long context window—the text a model can consider in one request—fits a one-off document. Repeated queries across a large collection suit retrieval.

**Caption:** Index changing facts, tune behavior, and use long context for one-off reads.

**Visual key:** `three-levers`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on using long context](https://arxiv.org/abs/2307.03172)
- Source: [Model optimization | OpenAI API](https://developers.openai.com/api/docs/guides/model-optimization)

### Scenarios and questions

### rag-basics.d5.s1 — scenario

**Prompt:** A vendor says a long context window can replace retrieval for this corpus.

**Situation:** The collection has two million documents and changes daily. The assistant serves about 40,000 queries per day, each asking about a small part of the collection.

**Input artifact:** Each question: Which design fits repeated queries across this corpus?

1. Keep a searchable index and retrieve relevant passages per query.
   - **Best answer.** An index avoids sending the full collection with every request.
   - Evidence: Source: Two million documents support about 40,000 daily queries.
   - Evidence: Answer: Each request receives a focused set of passages.
   - Outcome: An index avoids sending the full collection with every request.
2. Route each query to its current department handbook as context.
   - Wrong answer. A broad handbook is processed repeatedly and may omit sources from other departments.
   - Misconception: `more-context-better`
   - Evidence: Source: The full department handbook is repeated in every request.
   - Evidence: Answer: Generation selects a likely clause from the broad handbook context.
   - Outcome: Repeated handbooks still add broad input across 40,000 daily requests.
3. Fine-tune model weights on a weekly snapshot of the collection.
   - Wrong answer. Weekly tuning lags daily changes and does not provide source passages.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Source: The collection changes daily.
   - Evidence: Answer: The model still relies on a stale snapshot.
   - Outcome: Weekly tuning lags daily changes and does not provide source passages.

**Explanation:** Retrieval amortizes the searchable index across repeated requests.

### rag-basics.d5.s2 — scenario

**Prompt:** The available sources do not support the requested contract detail.

**Situation:** A contract assistant retrieves the relevant agreement, but the clause does not specify the requested exception. The assistant must decide what to say.

**Input artifact:** Intern question: Does this clause include an early termination exception?

1. Cite the clause it supports and state that the exception is unspecified.
   - **Best answer.** The answer separates the supported fact from the missing detail.
   - Evidence: Source: The agreement states the term but no exception.
   - Evidence: Answer: The answer cites the term and states the exception is unspecified.
   - Outcome: The answer separates the supported fact from the missing detail.
2. Cite the closest paragraph and infer the likely exception.
   - Wrong answer. A nearby citation does not support an unstated exception.
   - Misconception: `citation-proves-support`
   - Evidence: Source: The agreement contains no early termination exception.
   - Evidence: Answer: The answer states an inferred exception as fact.
   - Outcome: A nearby citation does not support an unstated exception.
3. Ask a larger model to infer the exception from similar contracts.
   - Wrong answer. A larger model cannot establish what this agreement says.
   - Misconception: `bigger-llm-fixes-retrieval`
   - Evidence: Source: The retrieved agreement omits the requested exception.
   - Evidence: Answer: The answer supplies a plausible but unsupported term.
   - Outcome: A larger model cannot establish what this agreement says.

**Explanation:** Cite what the contract supports and stop where the evidence ends.

### rag-basics.d5.s3 — scenario

**Prompt:** A team needs one summary of a large contract, with no expected follow-up queries.

**Situation:** A 300-page vendor contract fits within the model’s available context budget. Legal needs one summary today, and the document will not join a recurring search collection.

**Input artifact:** Frozen questions: Which architecture is proportionate to this request?

1. Provide the contract as context for this one request.
   - **Best answer.** A single document that fits can use a long context directly.
   - Evidence: Source: One 300-page contract is needed once and fits the context.
   - Evidence: Answer: The model receives the contract for this summary request.
   - Outcome: A single document that fits can use a long context directly.
2. Add the supplier’s compliance handbook for broader contract context.
   - Wrong answer. The added handbook can distract from the specific agreement the user asked about.
   - Misconception: `more-context-better`
   - Evidence: Source: The supplier handbook is included beside the requested contract.
   - Evidence: Answer: The summary draws language from both the agreement and handbook.
   - Outcome: Additional reference text can shift a one-off summary from its contract.
3. Build a temporary index over the contract before the one summary.
   - Wrong answer. A temporary index adds setup when the contract already fits this single request.
   - Misconception: `retrain-for-fresh-facts`
   - Evidence: Source: The single contract is indexed before the summary request.
   - Evidence: Answer: The summary uses passages from the temporary contract index.
   - Outcome: Index setup adds retrieval work for a document that already fits the request.

**Explanation:** A long context can fit a one-off document without a persistent retrieval index.

### rag-basics.d5.q1 — mcq

**Prompt:** Fine-tuning is a stronger fit when the goal is adapting…

1. Frequently changing return windows.
   - Frequently changing facts belong in refreshable source documents.
   - Misconception: `retrain-for-fresh-facts`
2. Consistent response style and output format.
   - Examples can adapt how the model responds and formats output.
3. A daily-updated product catalog.
   - Daily facts become stale if they live only in tuned parameters.
   - Misconception: `retrain-for-fresh-facts`
4. A source document needed once for a summary.
   - A one-off document can be supplied as long context.
   - Misconception: `more-context-better`

**Answer:** 2: Consistent response style and output format.

**Explanation:** Fine-tuning can adapt model behavior and output style.

### rag-basics.d5.q2 — mcq

**Prompt:** What is the recurring cost of sending a full long context on every query?

1. Each request processes the document tokens again.
   - Repeated long input is processed and billed with each request.
2. The model reuses source facts learned during the first request.
   - A request does not permanently teach the model its supplied source facts.
   - Misconception: `retrain-for-fresh-facts`
3. A citation lets later requests refer to the source without resending its text.
   - A citation points to a source but does not include its document tokens.
   - Misconception: `citation-proves-support`
4. A larger context limit reduces the tokens processed in each request.
   - Context capacity changes the limit, not the tokens the request sends.
   - Misconception: `more-context-better`

**Answer:** 1: Each request processes the document tokens again.

**Explanation:** Each repeated request pays to process its supplied context.

### rag-basics.d5.q3 — mcq

**Prompt:** Where should frequently changing factual knowledge live?

1. In the base model parameters alone.
   - Model parameters do not update as source facts change.
   - Misconception: `retrain-for-fresh-facts`
2. In a prompt template that describes likely facts.
   - A template cannot supply facts that are not written in it.
   - Misconception: `prompt-replaces-retrieval`
3. In long context sent with every request.
   - Repeated full context scales input with each request.
   - Misconception: `more-context-better`
4. In a searchable source index refreshed as facts change.
   - A searchable index can be refreshed as source documents change.

**Answer:** 4: In a searchable source index refreshed as facts change.

**Explanation:** A refreshed index makes changing source facts searchable.

### rag-basics.d5.q4 — mcq

**Prompt:** A cited contract states its duration but not its renewal fee. What is defensible?

1. Infer the fee from the model’s learned contract examples.
   - Learned examples do not establish this contract’s renewal fee.
   - Misconception: `bigger-llm-fixes-retrieval`
2. Cite the nearest fee mentioned elsewhere in the agreement.
   - A nearby fee may refer to a different contract term.
   - Misconception: `citation-proves-support`
3. State the supported duration and say the fee is unspecified.
   - The duration is supported, while the fee remains unspecified.
4. Add more citations so the inferred fee appears reliable.
   - Additional citations cannot make an unsupported fee reliable.
   - Misconception: `citation-proves-support`

**Answer:** 3: State the supported duration and say the fee is unspecified.

**Explanation:** State supported details and make the missing fee explicit.

### rag-basics.d5.q5 — multi

**Prompt:** Pick TWO requirements that favor retrieval from source documents.

1. Knowledge changes frequently.
   - Frequently changing source facts can be updated without retraining.
2. Output style must remain consistent across responses.
   - Consistent tone and format are behavior goals for tuning.
   - Misconception: `retrain-for-fresh-facts`
3. Factual answers need checkable sources.
   - Source retrieval lets readers inspect factual evidence.
4. One document fits a one-time long-context request.
   - A single fitting document can use long context directly.
   - Misconception: `more-context-better`

**Answer:** 1: Knowledge changes frequently.; 3: Factual answers need checkable sources.

**Explanation:** Retrieval suits changing knowledge that needs source evidence.

### rag-basics.d5.q6 — ordering

**Prompt:** Order a sourced response when an index is available.

1. Draft an answer from evidence or state the gap
2. Read the user’s query
3. Select relevant results for context
4. Search the index for source documents
5. Check that each drafted factual claim cites its source before sending

**Answer:** Read the user’s query → Search the index for source documents → Select relevant results for context → Draft an answer from evidence or state the gap → Check that each drafted factual claim cites its source before sending

**Explanation:** Search and select evidence, draft an answer or state the gap, then check citations before sending.

### rag-basics.d5.q7 — matching

**Prompt:** Match each requirement to the fitting knowledge strategy.

1. Facts change across source documents ↔ Refresh the searchable index
2. Output style needs adjustment ↔ Fine-tune model behavior
3. One document is used for one request ↔ Provide it in a long context
4. Retrieved sources omit the requested detail ↔ Cite support and state the gap

**Answer:** Facts change across source documents ↔ Refresh the searchable index; Output style needs adjustment ↔ Fine-tune model behavior; One document is used for one request ↔ Provide it in a long context; Retrieved sources omit the requested detail ↔ Cite support and state the gap

**Explanation:** Choose the architecture that fits how the knowledge changes.

### rag-basics.d5.q8 — mcq

**Prompt:** What does a searchable index provide to a RAG system?

1. A structure for finding source documents at query time.
   - A searchable index organizes source material for retrieval.
2. A reason to trust every answer that includes a matching result.
   - An index can find sources, but claims still need support checks.
   - Misconception: `citation-proves-support`
3. A set of source facts the model retains after it searches.
   - An index exposes source text without storing it in model knowledge.
   - Misconception: `retrain-for-fresh-facts`
4. A reason to send the full collection to generation for every query.
   - Retrieval selects relevant sources instead of repeating the whole collection.
   - Misconception: `more-context-better`

**Answer:** 1: A structure for finding source documents at query time.

**Explanation:** The index helps retrieval find relevant source documents.

### rag-basics.d5.q9 — mcq

**Prompt:** Where should a private policy that changes daily live if answers must cite it?

1. Only in base model parameters.
   - Base model parameters do not track daily policy changes.
   - Misconception: `retrain-for-fresh-facts`
2. In a weekly prompt instruction.
   - A prompt cannot provide a reliable copy of changing source facts.
   - Misconception: `prompt-replaces-retrieval`
3. In a refreshed searchable source index.
   - The current indexed source can be retrieved and cited per query.
4. In the full source archive sent with every request.
   - Sending the entire archive repeatedly adds unnecessary input.
   - Misconception: `more-context-better`

**Answer:** 3: In a refreshed searchable source index.

**Explanation:** A refreshed searchable index supports current cited answers.

### rag-basics.d5.q10 — mcq

**Prompt:** What does a citation tell the reader?

1. The linked passage necessarily supports the nearby factual claim.
   - A citation marker does not prove that the passage supports the claim.
   - Misconception: `citation-proves-support`
2. It points to source text that still needs a support check.
   - The reader can check the cited passage against the claim.
3. The linked source is the latest version available for this answer.
   - A citation does not establish that its source is current.
   - Misconception: `retrieved-source-is-true`
4. The cited passage ranked first in search and fully supports the answer.
   - Search rank indicates ordering, not whether a passage entails each claim.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: It points to source text that still needs a support check.

**Explanation:** A citation identifies source text the reader can inspect.

## Blind-solver result

Fresh blind review: **68/68 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
