# Agentic RAG — content review

World: `agentic-rag` · 66 items

## Level 1

### Teaching panels

**Retrieve, check, and retrieve again** — An agentic RAG loop lets a system inspect retrieved evidence, identify a missing fact, and call retrieval again before answering. A second search should address a real gap. If the evidence already supports the answer, another call adds work without a clear benefit.

**Caption:** Search, check the evidence, and search again only for a missing fact.

**Visual key:** `look-then-check`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

**Each retrieval call has a purpose** — The tool loop is a sequence of search calls informed by their results. After the first call, check which claim lacks evidence, then decide whether another search can find it. Drafting a claim from memory and adding a citation later does not ground it. The 55% and 60% starting bars describe the bot’s current evidence results, not your grade; higher is better.

**Caption:** An observed evidence gap justifies the next retrieval call.

**Visual key:** `name-tool-loop`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

### Scenarios and questions

### agentic-rag.d1.s1 — scenario

**Prompt:** A fee answer ships although retrieval missed the required exception.

**Situation:** A customer asks for the refund fee cap. Retrieval returns a general policy, but the draft states a cap that this source does not support.

**Input artifact:** Answer draft: Fee cap stated; general refund policy retrieved.

1. Check the draft; retrieve the missing exception
   - **Best answer.** The check exposes a gap, so the next search has a clear target.
   - Evidence: Check: The draft states a cap absent from retrieved evidence.
   - Evidence: Search: Target the missing exception.
   - Outcome: The next search addresses the specific evidence gap.
2. Send the unsupported fee answer to keep response time low
   - Wrong answer. The retrieved policy does not support the amount in the draft.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Check: The draft does not match the retrieved policy.
   - Evidence: Action: Send it without another retrieval.
   - Outcome: The unsupported fee cap reaches the customer.
3. Infer the fee cap from a similar refund policy
   - Wrong answer. A related policy cannot establish this product’s stated fee cap.
   - Misconception: `plausibility-is-support`
   - Evidence: Comparison: A similar product has a different policy.
   - Evidence: Action: Infer the missing cap.
   - Outcome: The answer substitutes an unverified product rule.

**Explanation:** The tool loop checks retrieved evidence before another targeted search.

### agentic-rag.d1.s2 — scenario

**Prompt:** The retrieved policy supports the fee cap, but the agent keeps searching.

**Situation:** The required policy is present in the retrieved evidence. Further searches return nearby product rules, and the answer combines them with the supported fee cap.

**Input artifact:** Retrieved evidence: Matching policy contains the requested fee cap.

1. Check support and answer from the matching policy
   - **Best answer.** The required claim has support, so another search adds no needed evidence.
   - Evidence: Check: The matching policy supports the fee cap.
   - Evidence: Answer: Use that policy for the response.
   - Outcome: The supported policy stays clear in the answer.
2. Search again for broader coverage after the cap is supported
   - Wrong answer. An extra call adds latency without addressing an evidence gap.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Check: The fee cap already has support.
   - Evidence: Search: Run another broad call.
   - Outcome: The extra search returns unrelated product rules.
3. Include every nearby product policy in the answer context
   - Wrong answer. Unrelated policies can compete with the source that supports the fee cap.
   - Misconception: `more-context-better`
   - Evidence: Sources: Several neighboring product policies.
   - Evidence: Action: Include them all with the matching rule.
   - Outcome: The answer can mix rules from different products.

**Explanation:** A useful retrieval loop checks support and avoids needless searches.

### agentic-rag.d1.s3 — scenario

**Prompt:** The agent drafts a 14-day return window before retrieval finds a 30-day policy.

**Situation:** The answer draft states a 14-day return window from memory. A later retrieval finds the policy’s 30-day window, but the answer keeps its original number.

**Input artifact:** Draft and source: Draft says 14 days; retrieved policy says 30 days.

1. Retrieve the policy, draft from it, then check support
   - **Best answer.** The retrieved 30-day rule can ground a corrected draft before it ships.
   - Evidence: Retrieval: Policy states a 30-day credit window.
   - Evidence: Draft: Use the retrieved window, then check it.
   - Outcome: The answer reflects the policy that retrieval found.
2. Keep the 14-day window and add a later citation
   - Wrong answer. A citation cannot support a claim that contradicts its source.
   - Misconception: `citation-proves-support`
   - Evidence: Draft: The 14-day claim remains.
   - Evidence: Citation: The cited policy states 30 days.
   - Outcome: The citation exposes rather than fixes the contradiction.
3. Rely on a stricter prompt instead of retrieving policy
   - Wrong answer. Instructions cannot supply the current credit window.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Prompt: Instructions ask for a careful answer.
   - Evidence: Retrieval: The current policy is never loaded.
   - Outcome: The answer still lacks the source needed for its claim.

**Explanation:** Retrieval must inform the draft before the answer makes a policy claim.

### agentic-rag.d1.q1 — mcq

**Prompt:** A tool loop checks evidence before deciding whether to search again. Which sequence fits?

1. Retrieve evidence, draft, check support, then search for a gap
   - The check identifies a gap that can justify another targeted retrieval.
2. Retrieve once and answer without checking the returned evidence
   - A single retrieval without an evidence check can leave unsupported claims.
   - Misconception: `tool-use-replaces-eval`
3. Repeat searches until the answer contains many documents
   - Repeated calls without a check do not target a known gap.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Retrieve evidence, draft, check support, then search for a gap

**Explanation:** A check identifies the gap that can justify another targeted retrieval.

### agentic-rag.d1.q2 — mcq

**Prompt:** The first retrieval misses a required policy exception. What should the agent do?

1. Send the draft with an inferred exception
   - An inference does not supply the policy evidence the draft lacks.
   - Misconception: `plausibility-is-support`
2. Search for the missing exception with a targeted query
   - The query now targets the evidence needed to support the claim.
3. Cite the general policy as proof of the exception
   - A citation cannot establish an exception the source does not contain.
   - Misconception: `citation-proves-support`

**Answer:** 2: Search for the missing exception with a targeted query

**Explanation:** A targeted search can find the exception missing from the retrieved source.

### agentic-rag.d1.q3 — mcq

**Prompt:** The retrieved policy supports the answer. What should the agent do next?

1. Search again for broader coverage
   - Another call has no identified gap to resolve.
   - Misconception: `topk-fixes-faithfulness`
2. Add nearby policies to the answer context
   - Unrelated product rules can confuse which policy supports the claim.
   - Misconception: `more-context-better`
3. Answer from the source after checking its support
   - The retrieved policy supports the answer, so no extra call is needed.

**Answer:** 3: Answer from the source after checking its support

**Explanation:** After the evidence check passes, the agent can answer from its sources.

### agentic-rag.d1.q4 — mcq

**Prompt:** Why can drafting from memory before retrieval leave an answer ungrounded?

1. The answer is fluent enough to establish its policy claim
   - Fluency cannot establish whether a policy claim is supported.
   - Misconception: `plausibility-is-support`
2. Its claim exists before retrieved evidence can support it
   - The draft can preserve an unsupported claim after evidence arrives.
3. Retrieval works only when the user names a source
   - The system can retrieve relevant sources without a named document.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: Its claim exists before retrieved evidence can support it

**Explanation:** The claim exists before retrieved evidence is available to support it.

### agentic-rag.d1.q5 — multi

**Prompt:** Choose TWO reasons for another retrieval call.

1. A required policy source is missing
   - A missing source leaves a required answer fact unsupported.
2. The draft states a claim absent from retrieved evidence
   - A claim without retrieved support identifies a concrete evidence gap.
3. Every answer should use a fixed number of searches
   - A fixed call count ignores whether the evidence is already sufficient.
   - Misconception: `topk-fixes-faithfulness`
4. More documents would make the answer look thorough
   - More context can add unrelated information without resolving a gap.
   - Misconception: `more-context-better`

**Answer:** 1: A required policy source is missing; 2: The draft states a claim absent from retrieved evidence

**Explanation:** Search again when a required source or claim remains unsupported.

### agentic-rag.d1.q6 — ordering

**Prompt:** Order a basic retrieval and evidence check.

1. Search again only if a check finds a gap
2. Retrieve the source evidence
3. Check whether evidence supports the draft
4. Draft from the retrieved source

**Answer:** Retrieve the source evidence → Draft from the retrieved source → Check whether evidence supports the draft → Search again only if a check finds a gap

**Explanation:** Retrieve evidence, draft from it, check support, then search a gap.

### agentic-rag.d1.q7 — matching

**Prompt:** Match each retrieval miss to the step it skipped.

1. Drafted from memory first ↔ Skipped initial retrieval
2. Sent an unsupported claim ↔ Skipped evidence check
3. Searched after full support ↔ Added an unnecessary call

**Answer:** Drafted from memory first ↔ Skipped initial retrieval; Sent an unsupported claim ↔ Skipped evidence check; Searched after full support ↔ Added an unnecessary call

**Explanation:** A supported draft needs retrieval, checking, and a targeted follow-up.

### agentic-rag.d1.q8 — mcq

**Prompt:** How does an agentic retrieval loop differ from a single-pass call?

1. It runs a second search for every question
   - A second call should address an observed gap, not run by default.
   - Misconception: `topk-fixes-faithfulness`
2. A citation by itself proves the answer has support
   - A citation does not prove that its source supports the claim.
   - Misconception: `citation-proves-support`
3. It can target another search after finding a gap
   - The check provides a reason and target for another retrieval call.

**Answer:** 3: It can target another search after finding a gap

**Explanation:** A check can justify another search aimed at a specific evidence gap.

### agentic-rag.d1.q9 — mcq

**Prompt:** The two starting percentage bars describe…

1. A required score for clearing this level
   - The percentages are starting values rather than a player threshold.
   - Misconception: `feedback-is-ground-truth`
2. The bot’s current evidence results before your change
   - They describe the current bot and can move after your choice.
3. Proof that the retrieval loop has finished
   - Starting values do not show whether a later evidence check passed.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 2: The bot’s current evidence results before your change

**Explanation:** They describe the bot’s current evidence results, not your grade.

### agentic-rag.d1.q10 — mcq

**Prompt:** What makes a second retrieval call part of a useful tool loop?

1. A check finds a gap that the next query can target
   - An observed gap gives the next retrieval call a clear purpose.
2. The agent repeats each query on a fixed schedule
   - A fixed retry can repeat a miss without changing its target.
   - Misconception: `topk-fixes-faithfulness`
3. A longer prompt can replace retrieving source evidence
   - Instructions cannot supply current evidence from the source documents.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: A check finds a gap that the next query can target

**Explanation:** The check finds a gap, and the next query targets it.

## Level 2

### Teaching panels

**Specify the next search action** — Before another tool call, state what evidence is missing and write a query aimed at finding it. If the first search missed a return exception, the next query can target that exception. Repeating the same vague query gives no reason to expect a different result.

**Caption:** Name the missing evidence and the next query before searching.

**Visual key:** `next-look-first`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

**Plan, then act on the plan** — Plan-then-act connects a stated evidence need to a concrete retrieval call. The plan can change after new results arrive, but the system should run the relevant call and inspect its output. A plan with no action or an unrelated search does not close the evidence gap. A targeted cycle retrieves, generates a draft, checks support, retrieves for any remaining gap, then generates the final answer.

**Caption:** The next query follows the identified evidence gap.

**Visual key:** `name-plan-act`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

### Scenarios and questions

### agentic-rag.d2.s1 — scenario

**Prompt:** A broad refund search misses an exception, and the agent repeats it.

**Situation:** The customer asks whether a purchase made 45 days ago qualifies for a refund. Retrieval returns the general policy, but not the exception. The agent should specify the missing evidence before another call.

**Input artifact:** Search result: General refund policy returned; exception missing.

1. Name the missing exception, then run that targeted search
   - **Best answer.** The plan identifies the missing evidence and the action that can find it.
   - Evidence: Plan: Find the 45-day purchase exception.
   - Evidence: Action: Run a query for that exception.
   - Outcome: The next call has a defined evidence target.
2. Repeat the broad refund query and expect different results
   - Wrong answer. The same vague query gives no new reason to expect the exception.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Plan: No new evidence target.
   - Evidence: Action: Repeat the broad query.
   - Outcome: Retrieval may return the same general policy again.
3. Write a plan but answer before calling retrieval
   - Wrong answer. A written plan cannot return evidence until its search runs.
   - Misconception: `plan-is-action`
   - Evidence: Plan: Exception search is written down.
   - Evidence: Action: No retrieval call runs.
   - Outcome: The exception remains absent from the answer evidence.

**Explanation:** Plan then act names the missing evidence before running its search.

### agentic-rag.d2.s2 — scenario

**Prompt:** The agent writes a search plan but drafts an answer without running it.

**Situation:** The planned query targets a return exception, but retrieval never runs. The draft still relies on memory and has no source for the exception.

**Input artifact:** Planned query: Find the return exception; no retrieval call ran.

1. Run the planned search, inspect it, then draft
   - **Best answer.** Only the executed search can return evidence for the answer.
   - Evidence: Action: Run the query for the return exception.
   - Evidence: Review: Inspect the returned source before drafting.
   - Outcome: The draft can use evidence from the planned search.
2. Treat the written plan as completed retrieval work
   - Wrong answer. A plan records an action but does not execute or return it.
   - Misconception: `plan-is-action`
   - Evidence: Plan: The query is written down.
   - Evidence: Result: No source has been retrieved.
   - Outcome: The exception remains unsupported in the draft.
3. Run several unrelated searches before reviewing the plan
   - Wrong answer. Unrelated calls add work without addressing the identified exception.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Searches: Several unrelated topics are queried.
   - Evidence: Review: The planned exception query remains unrun.
   - Outcome: More calls do not provide the missing policy evidence.

**Explanation:** Plan then act requires the agent to run the planned retrieval call.

### agentic-rag.d2.s3 — scenario

**Prompt:** The agent abandons its planned exception search for a broad query.

**Situation:** The first result is a general refund policy. The next planned call should find its exception, but the agent searches for general refund information instead.

**Input artifact:** Next planned search: Find the exception to the general refund policy.

1. Run the planned search for the missing exception
   - **Best answer.** The planned query directly targets the evidence the first result lacks.
   - Evidence: Plan: Find the exception to the general rule.
   - Evidence: Action: Run that targeted retrieval.
   - Outcome: The next result can resolve the named policy gap.
2. Add a broad refund search before the targeted query
   - Wrong answer. A broader call adds results without improving the stated target.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Plan: The exception is already named.
   - Evidence: Action: Search broad topics first.
   - Outcome: The missing exception still has no targeted search.
3. Draft an exception from the general policy alone
   - Wrong answer. The general rule does not establish the missing exception.
   - Misconception: `plausibility-is-support`
   - Evidence: Source: Only the general refund rule arrived.
   - Evidence: Draft: An exception is inferred without evidence.
   - Outcome: The answer states a policy the source does not contain.

**Explanation:** The next search should follow the evidence gap named in the plan.

### agentic-rag.d2.q1 — mcq

**Prompt:** Plan then act means the agent…

1. State the missing evidence, then run a targeted search
   - The plan specifies an action that retrieval then executes.
2. Write a plan and use it as the answer
   - A written plan does not return the source needed for an answer.
   - Misconception: `plan-is-action`
3. Run several broad searches before choosing a target
   - Extra broad calls do not identify the evidence gap first.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: State the missing evidence, then run a targeted search

**Explanation:** Plan then act names the evidence need and runs its targeted query.

### agentic-rag.d2.q2 — mcq

**Prompt:** Why is repeating a broad query unlikely to find a missed exception?

1. A broad query cannot retrieve policy information
   - Broad queries can retrieve policy sources when they match the query.
   - Misconception: `dense-matches-exact-codes`
2. Repeated calls guarantee the same response time
   - Response time does not explain why the exception remains missing.
   - Misconception: `hybrid-parallel-is-free`
3. The query still does not target the missing evidence
   - The query needs to name the evidence the first result omitted.

**Answer:** 3: The query still does not target the missing evidence

**Explanation:** The repeated query still does not target the evidence that is missing.

### agentic-rag.d2.q3 — mcq

**Prompt:** A search plan exists, but the planned retrieval never runs. What is true?

1. The written plan counts as completed retrieval
   - A written plan cannot execute a search or return evidence.
   - Misconception: `plan-is-action`
2. No exception source can arrive until the query runs
   - Only the executed retrieval can return the missing source.
3. The agent should search the whole corpus before drafting
   - A targeted call follows the known gap more directly.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: No exception source can arrive until the query runs

**Explanation:** The evidence cannot arrive until the agent runs its planned query.

### agentic-rag.d2.q4 — mcq

**Prompt:** Why should the next search stay aimed at the identified evidence gap?

1. A broad extra call supplies better evidence by volume
   - More results do not ensure the missing exception is retrieved.
   - Misconception: `topk-fixes-faithfulness`
2. Any tool call is enough once an agent starts searching
   - A tool call must return relevant evidence for its goal.
   - Misconception: `tool-use-replaces-eval`
3. A targeted query addresses the exception that remains missing
   - The query follows the gap found in the first result.

**Answer:** 3: A targeted query addresses the exception that remains missing

**Explanation:** An unrelated result does not address the missing exception.

### agentic-rag.d2.q5 — multi

**Prompt:** Choose TWO actions that complete plan then act.

1. Name the evidence the next query should find
   - The plan defines a specific evidence target for the next call.
2. Run the query that targets that evidence
   - Executing the query is what returns evidence for inspection.
3. Treat the written plan as the returned source
   - A plan records intent but does not produce retrieved evidence.
   - Misconception: `plan-is-action`
4. Run every available search before reviewing results
   - Unrelated calls do not improve the plan’s identified target.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Name the evidence the next query should find; 2: Run the query that targets that evidence

**Explanation:** Plan then act specifies the next retrieval and then executes it.

### agentic-rag.d2.q6 — ordering

**Prompt:** Order a targeted plan then act search.

1. Run the targeted retrieval call
2. Inspect the request and current evidence
3. Write a query for the missing evidence
4. State which evidence is still missing

**Answer:** Inspect the request and current evidence → State which evidence is still missing → Write a query for the missing evidence → Run the targeted retrieval call

**Explanation:** Identify the gap, write the query, run it, then inspect its result.

### agentic-rag.d2.q7 — matching

**Prompt:** Match each search behavior to its plan then act failure.

1. Repeated the broad query ↔ Ignored the named evidence gap
2. Wrote a query but ran none ↔ Planned without acting
3. Searched an unrelated topic ↔ Left the plan’s target

**Answer:** Repeated the broad query ↔ Ignored the named evidence gap; Wrote a query but ran none ↔ Planned without acting; Searched an unrelated topic ↔ Left the plan’s target

**Explanation:** A useful plan targets a gap and the agent executes it.

### agentic-rag.d2.q8 — mcq

**Prompt:** The next retrieval query should use…

1. A random variation of the original wording
   - Changing wording without a target may repeat the same miss.
   - Misconception: `topk-fixes-faithfulness`
2. The evidence gap identified in the first result
   - The query should seek the evidence the first result lacked.
3. An unrelated query with a larger result count
   - A larger unrelated result set does not address the named gap.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: The evidence gap identified in the first result

**Explanation:** A useful query names the evidence still missing after the first search.

### agentic-rag.d2.q9 — mcq

**Prompt:** Plan then act remains a tool loop because…

1. The plan itself contains every required source
   - A plan describes a search; it does not contain source documents.
   - Misconception: `plan-is-action`
2. The agent still retrieves and inspects the returned evidence
   - The retrieval call runs, then the agent can review its result.
3. A check cannot follow a planned retrieval call
   - Inspecting the result is how the agent learns whether the gap remains.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 2: The agent still retrieves and inspects the returned evidence

**Explanation:** The agent runs retrieval and checks its result after planning.

### agentic-rag.d2.q10 — mcq

**Prompt:** The first search misses the exception. What should the next plan do?

1. Write the exception from memory
   - Memory does not provide the missing policy evidence.
   - Misconception: `plausibility-is-support`
2. Repeat the same broad query unchanged
   - An unchanged broad query has no new target for retrieval.
   - Misconception: `topk-fixes-faithfulness`
3. Revise the query to target the missing exception
   - The revised query names what the first result did not return.

**Answer:** 3: Revise the query to target the missing exception

**Explanation:** Revise the query to target the exception before drafting its answer.

### agentic-rag.d2.q11 — stages

**Prompt:** Arrange a second targeted retrieval cycle after a support check.

1. retrieve
2. generate
3. check grounding
4. retrieve again
5. generate final

**Answer:** retrieve → generate → check grounding → retrieve again → generate final

**Explanation:** After the check finds a gap, run the planned search and draft again.
**Tags:** `agentic-rag`

## Level 3

### Teaching panels

**Some queries need dependent searches** — A multi-hop question requires one retrieved fact to form a later query. To find who owns a studio, first retrieve the studio’s name from the supplied project, then search for that studio’s owner. The second query depends on the first result.

**Caption:** The first result supplies the entity for the second search.

**Visual key:** `chain-of-looks`

- Source: [Research on multihop question answering](https://arxiv.org/abs/1809.09600)

**Check both hops and the answer** — For multi-hop retrieval, check whether each needed source arrived, then whether the final claim follows from those sources. Recall@k measures evidence coverage, while Faithfulness checks support for the generated answer. Two individually true facts can still be joined into a false conclusion.

**Caption:** Both evidence steps must be present and the final claim must follow.

**Visual key:** `name-multi-hop`

- Source: [Research on multihop question answering](https://arxiv.org/abs/1809.09600)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### agentic-rag.d3.s1 — scenario

**Prompt:** The answer needs a studio name, then the owner of that studio.

**Situation:** Retrieval finds the console’s product document, but it does not name the studio or its owner. The owner search depends on first finding the studio name.

**Input artifact:** Dependent search: Find studio name first; owner query needs that name.

1. Find the studio name, then search for its owner
   - **Best answer.** The first result supplies the studio name required by the second query.
   - Evidence: First search: Retrieve the studio named by the console document.
   - Evidence: Second search: Query for that studio’s owner.
   - Outcome: Both required sources can support the final answer.
2. Use one search to retrieve both unknown entities
   - Wrong answer. The owner query lacks the studio name until the first result arrives.
   - Misconception: `single-hop-suffices-for-dependent-query`
   - Evidence: Query: Ask for studio and owner together.
   - Evidence: Result: The query lacks the studio name.
   - Outcome: The second entity remains difficult to retrieve precisely.
3. Search for the console maker and treat it as the studio owner
   - Wrong answer. A console manufacturer is not necessarily the owner of the studio that built it.
   - Misconception: `plausibility-is-support`
   - Evidence: Maker source: Names a console manufacturer, not the studio owner.
   - Outcome: The ownership claim has no source tying the maker to the studio.

**Explanation:** A multi-hop question needs an earlier retrieved fact to form its later query.

### agentic-rag.d3.s2 — scenario

**Prompt:** Hop one finds the studio, but hop two repeats the original query.

**Situation:** The first result names Northline Studio. The owner source is indexed under that name, but the second search still asks only about the console.

**Input artifact:** First search result: Northline Studio is named as the console developer.

1. Search for the owner of Northline Studio
   - **Best answer.** The first result supplies the exact entity needed for the owner query.
   - Evidence: First result: Northline Studio.
   - Evidence: Second query: Find that studio’s owner.
   - Outcome: Retrieval can target the source that names the owner.
2. Repeat the console query and expect the owner result
   - Wrong answer. The repeated query still omits the studio name found earlier.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: First result: Northline Studio.
   - Evidence: Second query: Ask about the console again.
   - Outcome: The owner source may remain outside the returned results.
3. Infer the owner from the studio’s product description
   - Wrong answer. A product description does not establish who owns its studio.
   - Misconception: `plausibility-is-support`
   - Evidence: First result: Studio name only.
   - Evidence: Answer draft: Owner inferred without its source.
   - Outcome: The answer invents a relationship the result does not state.

**Explanation:** The later query must use the entity returned by the earlier search.

### agentic-rag.d3.s3 — scenario

**Prompt:** Two retrieved facts are true, but the answer joins them incorrectly.

**Situation:** One source says Pro includes support. Another says Enterprise includes a custom domain. The answer claims Pro includes a custom domain, merging facts about different plans.

**Input artifact:** Two retrieved facts: Pro includes support; Enterprise includes a custom domain.

1. Keep each claim tied to its own plan source
   - **Best answer.** The answer should preserve the product named by each source.
   - Evidence: Pro source: Pro includes support.
   - Evidence: Enterprise source: Enterprise includes a custom domain.
   - Outcome: The final answer does not transfer a feature between plans.
2. Lower Recall@k because the answer merged two claims
   - Wrong answer. Both sources arrived, so the retrieval coverage did not fail.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Retrieved sources: Both plan documents are present.
   - Evidence: Metric changed: Coverage is reduced instead of answer support.
   - Outcome: The score hides a generation error despite complete retrieval.
3. Drop the Enterprise source to prevent any combined answer
   - Wrong answer. Removing needed evidence leaves the domain question unanswered.
   - Misconception: `single-hop-suffices-for-dependent-query`
   - Evidence: Pro source: Support claim remains.
   - Evidence: Enterprise source: Domain evidence is discarded.
   - Outcome: The answer lacks evidence for the domain claim.

**Explanation:** Faithfulness can fail even when both required retrieval results arrive.

### agentic-rag.d3.q1 — mcq

**Prompt:** A multi-hop question requires…

1. A later query needs a fact from an earlier result
   - The first result supplies information needed to form the later query.
2. The user asks two unrelated questions at once
   - Two unrelated questions do not create a dependent search chain.
   - Misconception: `single-hop-suffices-for-dependent-query`
3. Any retrieval loop with an evidence check
   - A check-and-retrieve loop is not necessarily multi-hop.
   - Misconception: `single-hop-suffices-for-dependent-query`

**Answer:** 1: A later query needs a fact from an earlier result

**Explanation:** A multi-hop query uses a fact retrieved earlier to form a later search.

### agentic-rag.d3.q2 — mcq

**Prompt:** After retrieving the studio name, repeating the original console query will…

1. Find the owner because the first result is retained automatically
   - A retained result does not make the query target the owner source.
   - Misconception: `single-hop-suffices-for-dependent-query`
2. Miss the studio name needed to find its owner
   - The original query still omits the entity returned in hop one.
3. Guarantee a different result on its next retrieval
   - Repeating a query does not guarantee a new result.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: Miss the studio name needed to find its owner

**Explanation:** The unchanged query omits the studio name needed for its owner search.

### agentic-rag.d3.q3 — mcq

**Prompt:** Overall Recall@k can fall while the first search succeeds when…

1. The two sources use different product names
   - Different names do not prove that a required source is missing.
   - Misconception: `dense-matches-exact-codes`
2. The final answer cites only one source after both sources arrived
   - If both sources arrived, the citation choice is an answer-support issue, not a retrieval miss.
   - Misconception: `recall-faithfulness-confused`
3. The required owner source never arrived
   - The question needs the owner source as well as the studio result.

**Answer:** 3: The required owner source never arrived

**Explanation:** The required owner source is absent, so evidence coverage remains incomplete.

### agentic-rag.d3.q4 — mcq

**Prompt:** Both sources arrive, but the answer assigns Enterprise’s domain feature to Pro. What failed?

1. Recall@k, because one source was not retrieved
   - Both plan sources arrived, so retrieval coverage is present.
   - Misconception: `recall-faithfulness-confused`
2. Faithfulness: the answer assigned a feature to the wrong plan
   - The answer assigns a source-supported feature to the wrong plan.
3. Search quality, because two sources arrived
   - Two returned sources do not establish that the answer used them correctly.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 2: Faithfulness: the answer assigned a feature to the wrong plan

**Explanation:** Faithfulness fails because the generated claim does not follow from its sources.

### agentic-rag.d3.q5 — multi

**Prompt:** Choose TWO signs of a dependent multi-hop retrieval chain.

1. The second query uses an entity found by the first
   - The first result provides the entity needed in the later query.
2. The later search waits for the earlier result
   - The dependent query cannot be formed until the earlier result arrives.
3. Both searches repeat the original query
   - Repeating a query does not make the searches dependent.
   - Misconception: `topk-fixes-faithfulness`
4. A single search takes longer than two searches
   - Response time does not define a multi-hop evidence dependency.
   - Misconception: `single-hop-suffices-for-dependent-query`

**Answer:** 1: The second query uses an entity found by the first; 2: The later search waits for the earlier result

**Explanation:** The second query uses the first result and cannot precede it.

### agentic-rag.d3.q6 — ordering

**Prompt:** Order retrieval for a question about a console’s studio and owner.

1. Answer from both retrieved sources
2. Read the question about the console
3. Search for the owner of that studio
4. Retrieve the studio named by the console source

**Answer:** Read the question about the console → Retrieve the studio named by the console source → Search for the owner of that studio → Answer from both retrieved sources

**Explanation:** Retrieve the studio first, use its name for the owner search, then answer.

### agentic-rag.d3.q7 — matching

**Prompt:** Match each multi-hop failure to the affected evidence check.

1. Owner source never retrieved ↔ Recall@k falls
2. Two sources arrived; answer merged plans ↔ Faithfulness falls
3. Second query omitted the studio name ↔ Dependent search missed

**Answer:** Owner source never retrieved ↔ Recall@k falls; Two sources arrived; answer merged plans ↔ Faithfulness falls; Second query omitted the studio name ↔ Dependent search missed

**Explanation:** Missing sources reduce recall; unsupported joins reduce faithfulness.

### agentic-rag.d3.q8 — mcq

**Prompt:** Why can a single retrieval miss a multi-hop owner question?

1. The first query does not yet contain the studio name
   - The owner query becomes specific only after the studio is retrieved.
2. A multi-hop question does not require retrieval
   - Multi-hop questions require retrieval for each needed source.
   - Misconception: `single-hop-suffices-for-dependent-query`
3. One search returns every related entity in the corpus
   - A broad result set does not guarantee that every entity appears.
   - Misconception: `more-context-better`

**Answer:** 1: The first query does not yet contain the studio name

**Explanation:** The first query cannot name an entity that its result has not revealed.

### agentic-rag.d3.q9 — mcq

**Prompt:** Hop one returns Northline Studio. What should the owner search use?

1. A guessed owner from model memory
   - Memory does not establish who owns the studio.
   - Misconception: `plausibility-is-support`
2. The original console query without its new entity
   - The original query still does not name the studio.
   - Misconception: `topk-fixes-faithfulness`
3. The retrieved name Northline Studio
   - The retrieved entity makes the dependent query specific.

**Answer:** 3: The retrieved name Northline Studio

**Explanation:** The second query should name the studio found in the first result.

### agentic-rag.d3.q10 — mcq

**Prompt:** In multi-hop retrieval, a later search…

1. Can use evidence retrieved earlier to form its query
   - An earlier result can supply the entity needed for a later query.
2. Repeats the same query to increase the result count
   - Repeating the same query does not establish a dependency.
   - Misconception: `topk-fixes-faithfulness`
3. Checks any draft without needing an earlier retrieval
   - A check alone does not form a multi-hop retrieval chain.
   - Misconception: `single-hop-suffices-for-dependent-query`

**Answer:** 1: Can use evidence retrieved earlier to form its query

**Explanation:** The later query uses a fact that an earlier retrieval supplied.

## Level 4

### Teaching panels

**Define when the loop stops** — A stop rule ends retrieval when the needed evidence is sufficient, the call limit is reached, or further search has no useful lead. At the limit, report uncertainty instead of inventing a missing result. A satisfied evidence check should not trigger another search.

**Caption:** Stop on enough evidence, a call cap, or an unresolved gap.

**Visual key:** `pass-cap-refuse`

- Source: [Research on adaptive retrieval and reflection](https://arxiv.org/abs/2310.11511)

**Count the cost of each call** — Every extra retrieval or model call can add response time and serving cost. Track end-to-end latency, cost, and whether the extra call found useful evidence. Keep the call limit explicit and test how often the loop stops with a supported answer.

**Caption:** Extra calls need measured evidence gain, time, and cost.

**Visual key:** `stop-budget`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

### Scenarios and questions

### agentic-rag.d4.s1 — scenario

**Prompt:** The configured cap is six searches; none found the owner source.

**Situation:** The bot starts at 0.9 seconds and $1.00 per 1,000 answers; lower is better. Its configured limit is six searches. Six targeted calls found no owner source or new lead for another query.

**Input artifact:** Search result: Configured cap: six calls. Six targeted searches found no owner source or new lead.

1. Stop at the cap and report the owner is unverified
   - **Best answer.** The limit is reached and retrieval has no source for the owner.
   - Evidence: Call count: The configured limit is six.
   - Evidence: Evidence: No source identifies an owner.
   - Outcome: The response reports the unresolved evidence gap.
2. Keep searching without a limit until an owner appears
   - Wrong answer. Unbounded retries can add time and cost without new evidence.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Call count: No limit is configured.
   - Evidence: Search: Repeat calls after six misses.
   - Outcome: The system can spend more without verifying an owner.
3. Infer the owner from the studio description
   - Wrong answer. A description does not establish the missing ownership fact.
   - Misconception: `plausibility-is-support`
   - Evidence: Evidence: No source names the owner.
   - Evidence: Answer: An owner is inferred anyway.
   - Outcome: The answer presents an unsupported relationship as fact.

**Explanation:** A stop rule reports an evidence gap when the call limit is reached.

### agentic-rag.d4.s2 — scenario

**Prompt:** Both required sources support the answer, but another search is queued.

**Situation:** The evidence check passed after the second call. A third broad search may return unrelated product documents and increase the bot’s wait and bill without adding support.

**Input artifact:** Evidence check: Both required sources support the requested claims.

1. Use the checked evidence and end retrieval now
   - **Best answer.** The required sources support the answer, so another call has no target.
   - Evidence: Check: Both required claims have source support.
   - Evidence: Action: Draft from the checked evidence.
   - Outcome: The supported answer avoids an unnecessary third call.
2. Run a third search to increase coverage after the check passed
   - Wrong answer. The extra call adds latency and cost without a missing claim to address.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Check: No evidence gap remains.
   - Evidence: Action: Run another broad search.
   - Outcome: The call can add unrelated results without new support.
3. Add every nearby product document to the answer context
   - Wrong answer. Unrelated sources can introduce claims about other products.
   - Misconception: `more-context-better`
   - Evidence: Sources: Several neighboring product documents.
   - Evidence: Action: Include all of them.
   - Outcome: Extra context can confuse which policy supports each claim.

**Explanation:** A passed evidence check is a clear reason to end retrieval.

### agentic-rag.d4.s3 — scenario

**Prompt:** A vague query repeats without a cap and never finds the owner source.

**Situation:** The first search misses. Later calls repeat the same vague query, cost rises, and no returned source names the owner.

**Input artifact:** Repeated search: Same vague query; no owner source; no call cap.

1. Set a call cap and report any unresolved owner gap
   - **Best answer.** The cap bounds repeated work while preserving an honest answer.
   - Evidence: Limit: Set a maximum number of calls.
   - Evidence: Outcome: Report the missing owner source.
   - Outcome: The loop cannot spend indefinitely on the same miss.
2. Remove limits so repeated searches eventually find an owner
   - Wrong answer. Repeating a vague query does not guarantee a useful new result.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Limit: No maximum call count.
   - Evidence: Search: Repeat the unchanged query.
   - Outcome: Wait and cost can grow while the evidence gap remains.
3. Skip evidence checks and infer an owner from context
   - Wrong answer. Context that omits ownership cannot support an owner claim.
   - Misconception: `plausibility-is-support`
   - Evidence: Check: No source supports ownership.
   - Evidence: Answer: Infer an owner anyway.
   - Outcome: The answer states an unverified relationship.

**Explanation:** A call limit prevents repeated misses from running without end.

### agentic-rag.d4.q1 — mcq

**Prompt:** A stop rule is…

1. A defined condition for ending retrieval
   - The rule gives the loop a clear evidence or call limit.
2. A fluent answer that sounds complete
   - Fluency does not show whether the answer has source support.
   - Misconception: `plausibility-is-support`
3. A policy that prohibits every second search
   - A second search can be useful when evidence is missing.
   - Misconception: `single-hop-suffices-for-dependent-query`

**Answer:** 1: A defined condition for ending retrieval

**Explanation:** A stop rule states when enough evidence or a call limit ends retrieval.

### agentic-rag.d4.q2 — mcq

**Prompt:** The call cap is reached, and no source names the owner. What should the agent do?

1. Keep searching after the configured limit
   - Continuing past the limit removes the bound on retrieval work.
   - Misconception: `topk-fixes-faithfulness`
2. Infer the owner from a related product source
   - A related source does not establish this studio’s owner.
   - Misconception: `plausibility-is-support`
3. Stop and say the sources do not identify the owner
   - The answer should report the evidence gap honestly.

**Answer:** 3: Stop and say the sources do not identify the owner

**Explanation:** It should stop and report that the available sources do not identify an owner.

### agentic-rag.d4.q3 — mcq

**Prompt:** The evidence check passes on the second search. What is the next action?

1. Search again to collect unrelated context
   - Unrelated results do not improve already sufficient support.
   - Misconception: `topk-fixes-faithfulness`
2. Draft from the checked evidence and end retrieval
   - The check confirms the available evidence supports the answer.
3. Restart the first search to confirm its result
   - Repeating a successful search adds work without a new gap.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: Draft from the checked evidence and end retrieval

**Explanation:** The required sources support the answer, so retrieval can end.

### agentic-rag.d4.q4 — mcq

**Prompt:** Why does an uncapped loop of repeated misses create a production problem?

1. An unchanged retry may eventually find the missing source
   - Repeating an unsuccessful query without new evidence can waste calls.
   - Misconception: `topk-fixes-faithfulness`
2. Repeated misses add time and cost without narrowing the gap
   - Each call can add latency and cost while the gap remains.
3. Retrieval calls do not affect end-to-end response time
   - Retrieval is part of the work the user waits for.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 2: Repeated misses add time and cost without narrowing the gap

**Explanation:** Repeated misses can raise response time and cost without adding evidence.

### agentic-rag.d4.q5 — multi

**Prompt:** Choose TWO conditions that can end retrieval.

1. The check confirms that needed claims have support
   - Sufficient source support means another search has no required target.
2. The call cap is reached while a needed source is absent
   - The cap bounds further calls, so the missing claim must be reported.
3. The response reads fluently despite a missing source
   - Fluency does not establish whether the missing claim is supported.
   - Misconception: `plausibility-is-support`
4. A nearby document could make the context longer
   - More unrelated context does not resolve the evidence gap.
   - Misconception: `more-context-better`

**Answer:** 1: The check confirms that needed claims have support; 2: The call cap is reached while a needed source is absent

**Explanation:** Sufficient support ends the search; a reached cap can require reporting a gap.

### agentic-rag.d4.q6 — ordering

**Prompt:** The owner source remains missing after each call. Order the capped search loop.

1. At the cap, report that the owner remains unsupported
2. Run one planned retrieval call
3. If the source stays missing, continue until the configured call cap
4. After that call, check whether a source names the owner

**Answer:** Run one planned retrieval call → After that call, check whether a source names the owner → If the source stays missing, continue until the configured call cap → At the cap, report that the owner remains unsupported

**Explanation:** Run a planned call, inspect its result, repeat only to the cap, then report an unresolved gap.

### agentic-rag.d4.q7 — matching

**Prompt:** Match each stopping condition to its next action.

1. Evidence check passed ↔ Draft the supported answer
2. Call cap reached, source missing ↔ Report the unresolved gap
3. Sources do not support the claim ↔ Refuse that unsupported claim

**Answer:** Evidence check passed ↔ Draft the supported answer; Call cap reached, source missing ↔ Report the unresolved gap; Sources do not support the claim ↔ Refuse that unsupported claim

**Explanation:** The evidence result determines whether to answer or report uncertainty.

### agentic-rag.d4.q8 — mcq

**Prompt:** The bot starts at 0.9 seconds and $1.00 per 1,000 answers. These show…

1. The bot’s starting response time and serving cost
   - The values describe the bot now, and lower wait and cost are better.
2. A required time and cost score for the player
   - They are baseline values for the bot rather than a player grade.
   - Misconception: `feedback-is-ground-truth`
3. Evidence that extra searches have no serving cost
   - Additional calls can add both response time and serving cost.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: The bot’s starting response time and serving cost

**Explanation:** These are the bot’s starting wait and cost; lower values are better.

### agentic-rag.d4.q9 — mcq

**Prompt:** Why does disabling the evidence check merely to stop sooner fail?

1. The answer may ship without support from its retrieved sources
   - The check reveals whether the retrieved sources support the draft.
2. Checks only apply to single-pass retrieval
   - A tool loop also needs to inspect its retrieval results.
   - Misconception: `tool-use-replaces-eval`
3. A stop condition makes evidence review unnecessary
   - The loop needs evidence review to choose a safe stopping action.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 1: The answer may ship without support from its retrieved sources

**Explanation:** Without a check, the agent can ship a claim its sources do not support.

### agentic-rag.d4.q10 — mcq

**Prompt:** Which description fits a retrieval stop rule?

1. Continue until every related source has been searched
   - Searching every related source can add cost after support is sufficient.
   - Misconception: `topk-fixes-faithfulness`
2. Invent a plausible claim whenever evidence is missing
   - A plausible claim is not a substitute for missing evidence.
   - Misconception: `plausibility-is-support`
3. End on sufficient support or report a gap at the cap
   - The rule ends useful retrieval and bounds unresolved searches.

**Answer:** 3: End on sufficient support or report a gap at the cap

**Explanation:** End when support is sufficient or the limit requires an uncertainty report.

## Level 5

### Teaching panels

**Evaluate the path as well as the answer** — Agent evaluation reviews the tool trace: which queries ran, what evidence each returned, and why the loop stopped. A supported final answer can still follow unnecessary calls. Score evidence coverage, claim support, and wasted work separately.

**Caption:** Inspect the retrieval trace and final answer together.

**Visual key:** `path-not-last-line`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)

**Compare traces on the same task** — Two runs may produce the same correct answer with different search paths. Prefer the path that found required evidence with fewer irrelevant calls and an appropriate stop. Review failures where the final answer looked right but the trace contained unsupported leaps.

**Caption:** Compare needed evidence, unnecessary calls, and stopping behavior.

**Visual key:** `name-agent-eval`

- Source: [Research on reasoning and tool actions](https://arxiv.org/abs/2210.03629)
- Source: [Research on adaptive retrieval and reflection](https://arxiv.org/abs/2310.11511)

### Scenarios and questions

### agentic-rag.d5.s1 — scenario

**Prompt:** The answer is grounded, but its retrieval path contains four useless calls.

**Situation:** The user receives a supported answer, but four extra searches raised the serving bill to four times its target. Reviewers need a score for the path as well as the final answer.

**Input artifact:** Completed run: Grounded final answer; four searches added no needed evidence.

1. Score useful searches, the stop, and the grounded answer
   - **Best answer.** The score should credit needed evidence and expose wasted calls.
   - Evidence: Path: Four calls found no needed evidence.
   - Evidence: Answer: The final claim has support.
   - Outcome: The evaluation recognizes the answer and the inefficient path.
2. Score only the final answer and ignore earlier searches
   - Wrong answer. A correct answer does not show that the retrieval path was efficient.
   - Misconception: `tool-use-replaces-eval`
   - Evidence: Path: Four unnecessary calls are omitted.
   - Evidence: Score: Only the final answer is reviewed.
   - Outcome: The serving cost and wasted retrieval work go unreported.
3. Reward the run because its trace contains many searches
   - Wrong answer. Call count does not show whether retrieval found useful evidence.
   - Misconception: `tool-use-replaces-eval`
   - Evidence: Path: Four calls add no needed evidence.
   - Evidence: Score: More calls receive more credit.
   - Outcome: The evaluation rewards waste instead of useful retrieval.

**Explanation:** Agent evaluation checks useful retrieval steps and the final supported answer.

### agentic-rag.d5.s2 — scenario

**Prompt:** A nightly score rewards long retrieval paths, so teams add dummy calls.

**Situation:** The current score treats the number of searches as effort. Teams add calls after evidence is sufficient, increasing response time and cost.

**Input artifact:** Scoring behavior: More calls score higher even after evidence is sufficient.

1. Score useful evidence gains and a correct stop
   - **Best answer.** The score should favor needed retrieval and end when support is sufficient.
   - Evidence: Searches: Credit calls that add needed evidence.
   - Evidence: Stop: Credit ending after support is sufficient.
   - Outcome: Dummy calls no longer improve the evaluation.
2. Keep rewarding every call as proof of stronger reasoning
   - Wrong answer. A longer path can add cost without improving evidence or the answer.
   - Misconception: `tool-use-replaces-eval`
   - Evidence: Searches: All calls earn effort credit.
   - Evidence: Stop: No check for sufficient evidence.
   - Outcome: Teams have a reason to add unnecessary calls.
3. Ban every second search, even when evidence is missing
   - Wrong answer. A later search may be needed to retrieve a dependent fact.
   - Misconception: `single-hop-suffices-for-dependent-query`
   - Evidence: Searches: The first call is the only allowed call.
   - Evidence: Gap: Missing evidence cannot be retrieved.
   - Outcome: Some supported answers become impossible to complete.

**Explanation:** Evaluate whether each retrieval call helped and whether the agent stopped correctly.

### agentic-rag.d5.s3 — scenario

**Prompt:** Two traces end with the same supported answer, but one wanders.

**Situation:** Trace A makes unrelated calls and continues after the evidence check passes. Trace B follows its plan, retrieves the required sources, and ends on time.

**Input artifact:** Two retrieval traces: A wanders after a pass; B follows its plan.

1. Prefer B: needed sources retrieved and loop ended on time
   - **Best answer.** Trace B reaches the same supported answer with a sounder path.
   - Evidence: Trace A: Unrelated calls continue after the check passes.
   - Evidence: Trace B: Planned calls end when sources support the answer.
   - Outcome: B avoids extra work while preserving the grounded result.
2. Prefer A because more calls show a stronger retrieval effort
   - Wrong answer. Extra calls do not prove better evidence or more careful reasoning.
   - Misconception: `tool-use-replaces-eval`
   - Evidence: Trace A: More calls, including unrelated searches.
   - Evidence: Trace B: Fewer calls with the required sources.
   - Outcome: The longer trace is rewarded despite its unnecessary work.
3. Treat the equal final answers as proof that both paths are equal
   - Wrong answer. Matching answers do not reveal the cost or quality of each path.
   - Misconception: `tool-use-replaces-eval`
   - Evidence: Final answers: Both are grounded and identical.
   - Evidence: Retrieval paths: One path has unnecessary calls.
   - Outcome: A final-only comparison hides a meaningful path difference.

**Explanation:** A useful evaluation distinguishes paths that have the same final answer.

### agentic-rag.d5.q1 — mcq

**Prompt:** Agent evaluation reviews…

1. Useful searches, the stop decision, and the final answer
   - These checks show whether the path and result are both sound.
2. Only the final answer after all calls are hidden
   - A final answer cannot show whether calls were useful or wasteful.
   - Misconception: `tool-use-replaces-eval`
3. The number of calls as a measure of effort
   - Call count alone does not measure evidence quality.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 1: Useful searches, the stop decision, and the final answer

**Explanation:** Agent evaluation scores the retrieval path, stopping behavior, and answer support.

### agentic-rag.d5.q2 — mcq

**Prompt:** A grounded answer follows four useless extra searches. How should it score?

1. Pass the entire run because the ending is grounded
   - The grounded ending does not make the extra calls useful.
   - Misconception: `tool-use-replaces-eval`
2. Pass the answer and fail its inefficient retrieval path
   - The answer is supported, while the path wasted retrieval work.
3. Reward the path because it made many calls
   - More calls do not show better evidence or a correct stop.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 2: Pass the answer and fail its inefficient retrieval path

**Explanation:** The answer is grounded, but its path still contains costly waste.

### agentic-rag.d5.q3 — mcq

**Prompt:** A score rewards raw search count. What behavior will it encourage?

1. Add searches that do not improve the evidence
   - Teams can improve the score by adding useless calls.
2. Stop after the required sources support the answer
   - A raw count score gives no special reward for stopping early.
   - Misconception: `tool-use-replaces-eval`
3. Limit calls to those justified by a missing claim
   - A count-only score does not reward the reason for each call.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 1: Add searches that do not improve the evidence

**Explanation:** Teams may add unnecessary calls to improve a count-based score.

### agentic-rag.d5.q4 — mcq

**Prompt:** Two traces reach the same grounded answer. Which path should score better?

1. The trace with more calls and broader searches
   - More calls do not improve an already grounded answer.
   - Misconception: `tool-use-replaces-eval`
2. The trace that followed its plan and stopped on time
   - The path found needed evidence without continuing unnecessarily.
3. The trace that changed tools after its check passed
   - Changing tools after a passed check adds no needed support.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: The trace that followed its plan and stopped on time

**Explanation:** The stronger path follows its plan and ends once support is sufficient.

### agentic-rag.d5.q5 — multi

**Prompt:** Choose TWO parts of the retrieval path that agent evaluation should score.

1. Whether each search addressed a real evidence need
   - Each call should target evidence needed to answer the request.
2. Whether the stop condition was met appropriately
   - A correct stop avoids unsupported answers and unnecessary calls.
3. Whether the agent used every available search tool
   - Using every tool can add irrelevant retrieval without better evidence.
   - Misconception: `tool-use-replaces-eval`
4. Whether the final sentence used many words
   - Sentence length does not show whether the path was useful.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 1: Whether each search addressed a real evidence need; 2: Whether the stop condition was met appropriately

**Explanation:** Score why each search ran and whether retrieval ended appropriately.

### agentic-rag.d5.q6 — ordering

**Prompt:** Order a review of an agent retrieval trace.

1. Score the final answer and its source support
2. Read the planned searches
3. Check whether retrieval stopped appropriately
4. Review the evidence reason for each search

**Answer:** Read the planned searches → Review the evidence reason for each search → Check whether retrieval stopped appropriately → Score the final answer and its source support

**Explanation:** Read the plan, inspect search reasons, check the stop, and score the answer.

### agentic-rag.d5.q7 — matching

**Prompt:** Match each retrieval trace failure to the evaluation result.

1. Four calls add no required evidence ↔ Repeated calls wasted time without evidence gain
2. Search continued after a passed check ↔ The stop rule failed
3. Only the final answer was scored ↔ Earlier path decisions went unreviewed

**Answer:** Four calls add no required evidence ↔ Repeated calls wasted time without evidence gain; Search continued after a passed check ↔ The stop rule failed; Only the final answer was scored ↔ Earlier path decisions went unreviewed

**Explanation:** Trace review separates wasted calls, failed stopping, and missing path review.

### agentic-rag.d5.q8 — mcq

**Prompt:** Why should agent evaluation review a trace while the loop runs?

1. A grounded ending makes every earlier call irrelevant
   - The ending does not explain whether the retrieval path was useful.
   - Misconception: `tool-use-replaces-eval`
2. A longer trace proves the system searched more carefully
   - Trace length does not measure whether calls found needed evidence.
   - Misconception: `tool-use-replaces-eval`
3. Unnecessary calls already add wait and serving cost
   - Calls consume user time and serving budget as they happen.

**Answer:** 3: Unnecessary calls already add wait and serving cost

**Explanation:** Unnecessary calls already affect user wait and serving cost.

### agentic-rag.d5.q9 — mcq

**Prompt:** The bot starts at 55% Recall@k and 60% Faithfulness. What do the values mean?

1. A player threshold that must be reached to clear the level
   - The values describe the bot’s current run rather than player progress.
   - Misconception: `feedback-is-ground-truth`
2. Proof that any retrieved source supports each final claim
   - Retrieved evidence still needs to support each generated claim.
   - Misconception: `retrieved-source-is-true`
3. The bot’s current evidence coverage and answer support
   - They are starting measurements for retrieval coverage and answer support.

**Answer:** 3: The bot’s current evidence coverage and answer support

**Explanation:** They are the bot’s starting evidence coverage and answer support, not your grade.

### agentic-rag.d5.q10 — mcq

**Prompt:** When does an agent evaluation support shipping a retrieval loop?

1. A long retrieval path ends with fluent language
   - A fluent ending does not establish a useful or efficient path.
   - Misconception: `tool-use-replaces-eval`
2. The final answer passes while calls and stopping stay unreviewed
   - Final-only scoring misses wasted calls and stopping failures.
   - Misconception: `tool-use-replaces-eval`
3. Needed evidence arrives, the loop stops correctly, and claims stay supported
   - These checks cover the retrieval path, stopping behavior, and answer support.

**Answer:** 3: Needed evidence arrives, the loop stops correctly, and claims stay supported

**Explanation:** Needed searches found support, the loop stopped on time, and the answer stayed grounded.

## Blind-solver result

Fresh blind review: **66/66 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
