# Query rewriting — blind review

World: `query-rewrite` · 68 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Restate the query for retrieval** — A query rewrite restates the user’s request as a search query while preserving its intent. “Plan A return fee?” can become “Plan A return fee policy.” Keep exact identifiers and constraints the user supplied; do not invent a different plan.

**Caption:** Preserve Plan A and the return-fee question in the search query.

**A rewrite retrieves; it does not answer** — Send the rewritten query to the retrieval index (the searchable collection of stored documents), then use returned source chunks as evidence. A polished query can still retrieve the wrong document. Check the result list, especially when a rewrite dropped a product code or added an unsupported restriction.

**Caption:** The rewrite is a search input; evidence still comes from retrieved chunks.

### Scenarios and questions

### query-rewrite.d1.s1 — scenario

**Prompt:** Punctuation and shorthand bury a specific return-policy query.

**Answer format:** One displayed option number.

**Situation:** A buyer enters “return policy?? fee cap (order placed last week).” Retrieval ranks a shipping-fee FAQ above the return-fee policy.

**Input artifact:** Query: return policy?? fee cap (order placed last week)

1. Add a premium-member filter to narrow the result set
2. Keep the noisy query and retrieve many extra results
3. Rewrite as “return fee cap for an order placed last week”

### query-rewrite.d1.s2 — scenario

**Prompt:** Ticket ERR-2041 is exact, but the rewrite drops its code.

**Answer format:** One displayed option number.

**Situation:** A user submits ERR-2041 with a refund-status question. A rewrite paraphrases it as “why is my money late,” and keyword retrieval misses the ticket document.

**Input artifact:** Ticket: ERR-2041 refund status

1. Drop the identifier and describe the purchase in general terms
2. Replace the code with a broad payment-delay phrase
3. Keep ERR-2041 and add refund status

### query-rewrite.d1.s3 — scenario

**Prompt:** The rewrite adds a membership filter the user never supplied.

**Answer format:** One displayed option number.

**Situation:** A user queries for the return window. The rewrite adds “30 days” and “Prime members,” so retrieval misses the standard policy.

**Input artifact:** query: What is the return window?

1. Keep the broad query and retrieve many more documents
2. Add a membership tier to make the query more specific
3. Search for the return window without an extra condition

### query-rewrite.d1.q1 — mcq

**Prompt:** What does retrieval receive from the application?

**Answer format:** One displayed option number.

1. The full chat history, even when the request omits prior turns
2. The query text the application sends to the index
3. The generator prompt, even when retrieval gets a separate query

### query-rewrite.d1.q2 — mcq

**Prompt:** What should a useful query rewrite do?

**Answer format:** One displayed option number.

1. Add a product constraint the user did not specify
2. Create a standalone query while preserving the user’s stated intent
3. Drop a ticket code when a natural paraphrase reads better

### query-rewrite.d1.q3 — mcq

**Prompt:** Why rewrite a vague query before retrieval?

**Answer format:** One displayed option number.

1. A larger generator can supply a missing document from its memory
2. A stricter prompt can make retrieval find terms missing from the query
3. An incomplete query can retrieve documents about the wrong subject

### query-rewrite.d1.q4 — mcq

**Prompt:** The query contains checkout error E-4471. Which rewrite is riskiest?

**Answer format:** One displayed option number.

1. Checkout issue without E-4471
2. Checkout error E-4471
3. E-4471 checkout error status

### query-rewrite.d1.q5 — multi

**Prompt:** Pick TWO marks of a useful query rewrite.

**Answer format:** All correct displayed option numbers, comma separated.

1. It uses polished phrasing even when the meaning shifts
2. It contains enough detail to stand alone
3. It preserves constraints the user actually stated
4. It adds an assumed deadline to narrow the search

### query-rewrite.d1.q6 — ordering

**Prompt:** Put the rewrite-then-retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Hear the messy query
2. Look up documents with that string
3. Restate it as a standalone search string
4. Write from the documents you found

### query-rewrite.d1.q7 — matching

**Prompt:** Match each query problem to a useful rewrite.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Which fee applies?
2. Refunds are frustrating
3. ERR-2041 delay

**Right terms:**
1. Drop the venting words
2. Keep the ticket id
3. Specify the fee type and policy

### query-rewrite.d1.q8 — mcq

**Prompt:** A rewrite changes the requested product to a different one. What does that indicate?

**Answer format:** One displayed option number.

1. Retrieve more context and hope it restores the original intent
2. Accept it when the new sentence sounds more natural
3. Reject a rewrite that changes which product the user requested

### query-rewrite.d1.q9 — mcq

**Prompt:** When can the application send a query without rewriting it?

**Answer format:** One displayed option number.

1. The query names an exact ticket code and keeps its issue terms
2. The query replaces that code with a broad natural-language category
3. The query omits its target, expecting the index to infer it

### query-rewrite.d1.q10 — mcq

**Prompt:** Query rewrite means…

**Answer format:** One displayed option number.

1. Treat the system prompt as the retrieval request when query terms are missing
2. Restate a query so retrieval can find the right documents
3. Use the generator’s likely answer instead of searching the index

## Level 2

### Teaching panels

**Search with a hypothetical document** — Hypothetical document embeddings (HyDE) generates a short imagined answer passage. An embedding model, a text-to-vector encoder, turns that passage into a search vector for retrieving real documents. The imagined passage is a search probe, not evidence; it may include incorrect details.

**Caption:** Embed a hypothetical passage to find real source chunks.

**Keep generated probes out of citations** — HyDE can bridge a wording gap between a short query and a source document. Its generated passage can also be wrong. Use only retrieved real chunks as answer evidence and citations; test whether this extra step helps your queries before using it widely.

**Caption:** The probe guides search; retrieved documents support the answer.

### Scenarios and questions

### query-rewrite.d2.s1 — scenario

**Prompt:** The query says “heat pump”; the documents say “vapor-compression.”

**Answer format:** One displayed option number.

**Situation:** Short queries and technical documents can use different wording. Embedding only the two-word query misses the relevant mechanism documents.

**Input artifact:** Question: Heat pump

1. Embed a hypothetical document and retrieve real neighbors
2. Require exact word overlap and skip the hypothetical-document probe
3. Answer from the hypothetical passage without retrieval

### query-rewrite.d2.s2 — scenario

**Prompt:** A HyDE probe invents clause 14-B before the generator cites it.

**Answer format:** One displayed option number.

**Situation:** HyDE creates fluent hypothetical text that names clause 14-B. No retrieved document contains that clause, so it cannot support the answer.

**Input artifact:** Probe: A fluent policy that invents clause 14-B.

1. Cite clause 14-B because the generated probe sounds confident
2. Use the probe to retrieve documents and cite those sources
3. Use the probe as the answer after turning retrieval off

### query-rewrite.d2.s3 — scenario

**Prompt:** The exact part number P-9901 already matches its document.

**Answer format:** One displayed option number.

**Situation:** The part document is titled P-9901. A generated product description can bury the exact identifier and move retrieval away from it.

**Input artifact:** Part: P-9901

1. Replace P-9901 with a guessed product name
2. Run HyDE and bury the identifier in a product description
3. Skip HyDE and search P-9901 as written

### query-rewrite.d2.q1 — mcq

**Prompt:** With HyDE, what does the encoder turn into a search vector?

**Answer format:** One displayed option number.

1. The hypothetical document, treated as verified corpus text
2. The generated hypothetical document used as a probe
3. The hypothetical document, cited as the source for the answer

### query-rewrite.d2.q2 — mcq

**Prompt:** Why can a hypothetical document help with a short query?

**Answer format:** One displayed option number.

1. It guarantees the generated passage contains only corpus facts
2. It can bridge a vocabulary gap between short queries and documents
3. It can replace retrieval when a fluent generated passage exists

### query-rewrite.d2.q3 — mcq

**Prompt:** A HyDE probe invents a date. What should the answer path do?

**Answer format:** One displayed option number.

1. Retrieve real documents and exclude the invented date from the answer
2. Keep the date as a likely policy detail because the probe is fluent
3. Cite the probe and include its date while real retrieval runs

### query-rewrite.d2.q4 — mcq

**Prompt:** When is HyDE a poor fit for retrieval?

**Answer format:** One displayed option number.

1. The question has no exact key and source wording differs
2. The query uses everyday words while the indexed document uses technical vocabulary
3. The query already contains an exact part number found in the index

### query-rewrite.d2.q5 — multi

**Prompt:** Pick TWO true statements about HyDE.

**Answer format:** All correct displayed option numbers, comma separated.

1. A plausible probe is verified evidence from the corpus
2. A generated probe may contain unsupported details
3. Retrieval still returns real documents to cite
4. The probe can be cited when its wording matches the query

### query-rewrite.d2.q6 — ordering

**Prompt:** Put the HyDE retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Write a hypothetical document
2. Hear the short question
3. Embed the fake passage
4. Retrieve real documents near that vector

### query-rewrite.d2.q7 — matching

**Prompt:** Match each HyDE component to its role.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Retrieved neighbor
2. Fake passage
3. User query

**Right terms:**
1. Input used to generate the hypothetical passage
2. Search probe, not a citation
3. The document you may cite

### query-rewrite.d2.q8 — mcq

**Prompt:** HyDE means…

**Answer format:** One displayed option number.

1. Generate a hypothetical document, embed it, and retrieve real neighbors
2. Rewrite the query conversationally, then skip corpus retrieval
3. Generate a plausible passage and use it as the grounded answer

### query-rewrite.d2.q9 — mcq

**Prompt:** After a hypothetical document is written, what does the encoder contribute?

**Answer format:** One displayed option number.

1. Add the generated passage to citations as though it were indexed
2. Certify its generated details as true before composing the answer
3. Map probe text to a vector that can locate nearby documents

### query-rewrite.d2.q10 — mcq

**Prompt:** A clear rewrite still uses different wording from relevant documents. When might HyDE help?

**Answer format:** One displayed option number.

1. The indexed documents are missing, so a probe can stand in for them
2. The query is an exact part number but needs more natural wording
3. The rewritten query still uses different terms from relevant documents

### query-rewrite.d2.q11 — querylab

**Prompt:** A user types “refund slow??”. Rewrite the query to name the refund service-level timeline. Keep the topic and the requested time measure.

**Answer format:** The rewritten query text.

1. Free-text query rewrite

## Level 3

### Teaching panels

**Try multiple query views** — Multi-query rewriting sends several distinct search queries for one information need, then merges their results. For “school laptop,” price and weight may be separate useful views. Extra queries can add evidence but can also return duplicates or irrelevant chunks.

**Caption:** Search distinct useful views and merge their retrieved chunks.

**Measure coverage and support** — Use Recall@k to check whether the merged results include relevant chunks. Check Faithfulness separately: generated claims still need support in the chunks supplied to generation. If more query variants only repeat the same results, their extra latency may not help.

**Caption:** More query variants help only if measured retrieval improves.

### Scenarios and questions

### query-rewrite.d3.s1 — scenario

**Prompt:** One rewrite chooses “cheap laptop” and misses “light laptop” results.

**Answer format:** One displayed option number.

**Situation:** The query “best laptop for school” has two plausible readings. A single rewrite commits to one, leaving relevant documents for the other reading out.

**Input artifact:** query: Best laptop for school

1. Commit to the cheaper reading and ignore the other one
2. Search near-duplicate cheap-laptop rewrites and merge those results
3. Search distinct rewrites and merge the retrieved documents

### query-rewrite.d3.s2 — scenario

**Prompt:** Twenty rewrites keep running after Recall@k has plateaued.

**Answer format:** One displayed option number.

**Situation:** Recall@k stopped improving after three diverse rewrites. More variants repeat the same documents while increasing latency and cost.

**Input artifact:** Paraphrases: Twenty queries. Recall@k already flattened after three.

1. Keep diverse rewrites and stop at the Recall@k plateau
2. Scale to forty rewrites even though coverage has flattened
3. Drop retrieval and generate from paraphrases alone

### query-rewrite.d3.s3 — scenario

**Prompt:** Two technical terms refer to the mechanism, but one query misses one wording.

**Answer format:** One displayed option number.

**Situation:** The documents use both “heat pump” and “vapor-compression.” Retrieval returns only one vocabulary match, so the generator lacks evidence for the other part of the mechanism.

**Input artifact:** Wordings: Heat pump and vapor-compression.

1. Use one wording and let the generator infer the other mechanism
2. Rewrite both terms into slang that matches neither document
3. Search both terms and merge real documents for generation

### query-rewrite.d3.q1 — mcq

**Prompt:** Multi-query retrieval means…

**Answer format:** One displayed option number.

1. Generate paraphrases for the generator to answer without another lookup
2. Run several distinct query rewrites, retrieve each, then merge results
3. Use one long query and assume it covers competing interpretations

### query-rewrite.d3.q2 — mcq

**Prompt:** Recall@k on a multi-query run queries…

**Answer format:** One displayed option number.

1. Whether a relevant document appears in the merged top results
2. Whether the generated answer stays supported by retrieved documents
3. Whether the query-to-document similarity crosses a fixed cutoff

### query-rewrite.d3.q3 — mcq

**Prompt:** Faithfulness after several queries queries…

**Answer format:** One displayed option number.

1. Whether the needed document appeared in at least one merged result
2. Whether answer terms overlap the context word for word
3. Whether the generated answer stays supported by retrieved documents

### query-rewrite.d3.q4 — mcq

**Prompt:** A fourth near-duplicate rewrite after a plateau usually…

**Answer format:** One displayed option number.

1. It adds diversity by repeating the same query terms in new order
2. It guarantees higher coverage because every paraphrase is different
3. It often repeats existing results while increasing latency and cost

### query-rewrite.d3.q5 — multi

**Prompt:** Pick TWO reasons to issue more than one query.

**Answer format:** All correct displayed option numbers, comma separated.

1. Relevant documents use different terminology
2. The query has two plausible interpretations
3. Adding more variants guarantees better coverage
4. One long query can cover every distinct interpretation

### query-rewrite.d3.q6 — ordering

**Prompt:** Put a multi-query retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Merge the retrieved result sets
2. Write from the merged documents
3. Issue each rewritten query to lookup
4. Split the messy query into a few search strings

### query-rewrite.d3.q7 — matching

**Prompt:** Match each measure to the question it answers.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Faithfulness
2. A fluent paraphrase
3. Recall@k

**Right terms:**
1. Answer claims are supported by the supplied documents
2. Not a quality dial
3. Needed document made a cut

### query-rewrite.d3.q8 — mcq

**Prompt:** Why is merging twenty near-duplicate rewrites a poor plan after coverage plateaus?

**Answer format:** One displayed option number.

1. A larger generator can recover documents that retrieval missed
2. More repeated rewrites can guarantee another coverage increase
3. It raises latency and cost after coverage has stopped improving

### query-rewrite.d3.q9 — mcq

**Prompt:** How does multi-query retrieval differ from HyDE?

**Answer format:** One displayed option number.

1. Run distinct searches and merge the retrieved documents
2. Use the hypothetical document itself as the answer source
3. Generate several paraphrases but send none of them to retrieval

### query-rewrite.d3.q10 — mcq

**Prompt:** The answer states a step from a required document that retrieval never returned. Which retrieval measure exposes that miss?

**Answer format:** One displayed option number.

1. The query count failed because the system used too few variants
2. Faithfulness failed because retrieved evidence was ignored
3. Recall@k failed because the required document never arrived

### query-rewrite.d3.q11 — querylab

**Prompt:** User query: “best laptop for school”. Write a search query about laptop weight for school use, not just price.

**Answer format:** The rewritten query text.

1. Free-text query rewrite

## Level 4

### Teaching panels

**Resolve a follow-up from supplied history** — A follow-up such as “Does that apply to annual plans?” needs its earlier subject. If the earlier turn named a refund policy, rewrite the search query as “refund policy for annual plans.” Use the actual conversation history; if the reference is unclear, ask instead of guessing.

**Caption:** Use the earlier turn to make the follow-up query self-contained.

**Budget the extra work** — A rewrite adds model time and cost before retrieval. Speed is the wait to the first generated token, including rewrite and retrieval. Cost counts rewrite, retrieval, and generation work for the whole request. The bot starts at 0.9 seconds and $1.00; those are its current values, not your grade. Lower is better when quality holds. Skip rewriting acknowledgments and already specific queries.

**Caption:** Use a rewrite when it improves retrieval enough to justify time and cost.

### Scenarios and questions

### query-rewrite.d4.s1 — scenario

**Prompt:** The follow-up says “that,” but the standalone query needs the prior topic.

**Answer format:** One displayed option number.

**Situation:** The prior turn names the refund SLA. The current query queries whether “that” applies to annual plans, so retrieval cannot identify the subject until the application resolves it.

**Input artifact:** Follow-up: Does that apply to annual plans?

1. Skip retrieval and let a larger generator infer the SLA
2. Search the word “that” and rely on retrieval to see chat history
3. Resolve the prior topic and query for refund SLA on annual plans

### query-rewrite.d4.s2 — scenario

**Prompt:** The rewrite maps “the second option” to the wrong plan.

**Answer format:** One displayed option number.

**Situation:** Conversation history lists two plans. The rewrite attaches the first plan’s name, so retrieval returns the wrong document despite fluent wording.

**Input artifact:** Follow-up: the second option

1. Guess the popular plan so the rewritten sentence sounds fluent
2. Send “second option” unchanged and expect retrieval to inspect history
3. Copy the second plan’s recorded name into the query

### query-rewrite.d4.s3 — scenario

**Prompt:** A rewrite call adds wait and cost to acknowledgments that need no search.

**Answer format:** One displayed option number.

**Situation:** The path starts at 0.9 seconds and $1.00 per 1,000 requests. Running a rewrite on “thanks” adds a model call without producing a search query.

**Input artifact:** Lines: Thanks and ok sit next to real follow-ups.

1. Rewrite every utterance with history so all queries sound complete
2. Disable history resolution and let generation infer every reference
3. Rewrite only follow-ups that need earlier context

### query-rewrite.d4.q1 — mcq

**Prompt:** A follow-up such as “what about annual plans?” fails retrieval because…

**Answer format:** One displayed option number.

1. The query omits the earlier topic needed to interpret the follow-up
2. The retrieval service can read prior turns from the chat interface
3. A larger generator can restore the missing document after retrieval

### query-rewrite.d4.q2 — mcq

**Prompt:** The job of a conversational rewrite is to…

**Answer format:** One displayed option number.

1. Assume the index can infer missing nouns from unsent chat history
2. Send the whole conversation to the generator and skip retrieval
3. Combine the current turn with only relevant history for a standalone query

### query-rewrite.d4.q3 — mcq

**Prompt:** Speed on a conversational rewrite path measures…

**Answer format:** One displayed option number.

1. Wait from request start to the first generated token, including rewriting
2. Answer-generation time alone, excluding retrieval and rewriting
3. Time spent rewriting every utterance, even without a search

### query-rewrite.d4.q4 — mcq

**Prompt:** Cost on a conversational rewrite path measures…

**Answer format:** One displayed option number.

1. The retrieval bill alone, excluding the rewrite model’s tokens
2. The generation bill alone, with search and rewrite charged elsewhere
3. The per-request bill for rewriting, retrieval, and generation

### query-rewrite.d4.q5 — multi

**Prompt:** Pick TWO query forms that need conversation-history resolution.

**Answer format:** All correct displayed option numbers, comma separated.

1. ERR-2041 refund status
2. Does that still apply to annual plans?
3. What is the refund SLA for annual plans?
4. What about the second option?

### query-rewrite.d4.q6 — ordering

**Prompt:** Put a follow-up retrieval path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Write from those documents
2. Copy needed nouns from earlier turns
3. Hear the short follow-up
4. Look up documents with that string

### query-rewrite.d4.q7 — matching

**Prompt:** Match each conversational line to the right query treatment.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. thanks
2. Does that apply yearly?
3. the second option

**Right terms:**
1. Skip rewrite and lookup
2. Name the policy + yearly
3. Use the second plan's name

### query-rewrite.d4.q8 — mcq

**Prompt:** The initial 0.9 s and $1.00 meters describe…

**Answer format:** One displayed option number.

1. The bot’s current wait and bill, used as starting values
2. A measured cost that excludes the query-rewrite call
3. A measured wait that excludes rewriting and retrieval

### query-rewrite.d4.q9 — mcq

**Prompt:** History compared two plans. The follow-up says “the second option,” but the rewrite omits history and misses that plan’s document. Which check suffers first?

**Answer format:** One displayed option number.

1. Recall@k, because the intended document never entered results
2. Faithfulness, because rewriting directly changes support for answer claims
3. A larger generator, which can restore the document after a miss

### query-rewrite.d4.q10 — mcq

**Prompt:** A rewrite attaches the wrong earlier topic to a follow-up. What failed?

**Answer format:** One displayed option number.

1. The sentence is acceptable when its grammar is fluent
2. The query now names a different subject than the user intended
3. The index can recover the intended topic from unsent history

### query-rewrite.d4.q11 — querylab

**Prompt:** The conversation named the refund SLA. The user now types “what about annual?”. Write a standalone query that names the refund SLA and annual plans.

**Answer format:** The rewritten query text.

1. Free-text query rewrite

## Level 5

### Teaching panels

**Evaluate retrieval, not prose style** — Compare original queries with rewrites on the same labeled questions. Track relevant chunks found at k, plus response time and cost. A fluent rewrite that loses an exact identifier fails the retrieval task even if it reads well.

**Caption:** Compare retrieval results for original and rewritten queries.

**Keep identifiers and check a held-out set** — For ERR-2041, keep the code intact or bypass rewriting. A shadow test runs the candidate on live requests without changing the answer users see. First configure the identifier bypass, compare that candidate path with raw queries on held-out cases, then shadow the winner before promotion. The 55% Recall@k and 60% Faithfulness meters show the current bot before your choice, not your grade.

**Caption:** Preserve exact codes and validate changes on unseen questions.

### Scenarios and questions

### query-rewrite.d5.s1 — scenario

**Prompt:** The new rewriter sounds clearer, but labeled retrieval loses the needed documents.

**Answer format:** One displayed option number.

**Situation:** Reviewers prefer the prose, yet raw retrieval still finds the labeled documents. The rewriter removes identifiers and Recall@k falls.

**Input artifact:** Labeled queries: The new rewriter sounds clearer. Gold documents disappeared.

1. Ship the fluent rewrite because reviewers prefer its wording
2. Add many variants to hide the rewrite’s missed identifiers
3. Keep raw retrieval because labeled coverage fell after rewriting

### query-rewrite.d5.s2 — scenario

**Prompt:** ERR-2041 rewrites drop the exact code and miss the ticket document.

**Answer format:** One displayed option number.

**Situation:** Raw lookup finds this identifier class. The rewriter paraphrases ERR-2041 away, and retrieval no longer returns the ticket document.

**Input artifact:** Ticket: ERR-2041 rewritten as the late payment case

1. Add a hypothetical probe and expect it to recover ERR-2041
2. Bypass rewriting for identifiers and preserve ERR-2041
3. Add descriptive ticket terms while still dropping ERR-2041

### query-rewrite.d5.s3 — scenario

**Prompt:** A rewriter change needs evidence before a broad rollout.

**Answer format:** One displayed option number.

**Situation:** A prior change shipped on style preference and caused regressions. Labeled queries are available, along with a shadow path for the candidate.

**Input artifact:** Change: A rewriter change, with labeled queries and a shadow slot.

1. Ship globally because reviewers prefer the new wording
2. Trust a public benchmark ranking instead of target-query results
3. Compare labeled retrieval, then shadow the measured winner

### query-rewrite.d5.q1 — mcq

**Prompt:** A rewriter change should ship only after it improves…

**Answer format:** One displayed option number.

1. Retrieval coverage on labeled queries versus the current path
2. How many alternate terms the model generates for each query
3. How polished the rewritten sentences sound to reviewers

### query-rewrite.d5.q2 — mcq

**Prompt:** Raw retrieval meets its Recall@k target, and a trial rewrite finds no new relevant chunks. What does keeping the rewrite add?

**Answer format:** One displayed option number.

1. More rewrites guarantee higher coverage even when current results are strong
2. It adds latency without a measured coverage gain
3. A larger generator makes retrieval coverage unnecessary

### query-rewrite.d5.q3 — mcq

**Prompt:** What is a sound guard against a rewrite regression?

**Answer format:** One displayed option number.

1. Trust a public benchmark ranking to predict the private query set
2. Compare documents retrieved by raw and rewritten queries
3. Choose the fluent wording with the highest reviewer preference

### query-rewrite.d5.q4 — mcq

**Prompt:** An exact identifier query should usually…

**Answer format:** One displayed option number.

1. Bypass rewriting and preserve the identifier verbatim
2. Use HyDE to paraphrase the code before keyword retrieval
3. Replace the code with a natural paragraph and rely on dense retrieval

### query-rewrite.d5.q5 — multi

**Prompt:** Pick TWO signals that a rewriter is earning its keep.

**Answer format:** All correct displayed option numbers, comma separated.

1. Recall@k rises on labeled queries
2. A known class of missed documents now appears
3. More variants help even when coverage stays flat
4. Reviewers prefer the more polished sentences

### query-rewrite.d5.q6 — ordering

**Prompt:** Put a rewriter change through a safe promotion path.

**Answer format:** Displayed option numbers in the correct sequence.

1. Bypass the rewriter on id-shaped queries
2. Promote the winner
3. Compare rewrite vs raw on labeled queries
4. Shadow the winner on live traffic

### query-rewrite.d5.q7 — matching

**Prompt:** Match each rewrite failure to a useful mitigation.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Code paraphrased away
2. Fluent but misses gold documents
3. Recall@k already high

**Right terms:**
1. Skip the rewrite
2. Bypass rewriter on ids
3. Keep the raw path

### query-rewrite.d5.q8 — mcq

**Prompt:** When choosing between rewriter variants, prioritize…

**Answer format:** One displayed option number.

1. Whether the rewrite generates more synonyms than the current path
2. Whether the rewritten sentence matches the team’s preferred voice
3. Whether required documents arrive after rewriting, not prose style

### query-rewrite.d5.q9 — mcq

**Prompt:** The 55% and 60% late meters describe…

**Answer format:** One displayed option number.

1. A vector-similarity score and a token-confidence grounding score
2. the bot’s starting Recall@k and Faithfulness, not a player grade
3. The percentage of documents whose wording exactly matches the query

### query-rewrite.d5.q10 — mcq

**Prompt:** Rewrite evaluation means…

**Answer format:** One displayed option number.

1. Pick the paragraph teammates prefer and ship it to everyone
2. Use a public benchmark ranking instead of testing target queries
3. Compare raw and rewritten retrieval on labeled queries, then gate identifiers
