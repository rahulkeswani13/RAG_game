# Context engineering — content review

World: `context-eng` · 68 items

## Level 1

### Teaching panels

**Select context for the answer** — Context is the retrieved text placed in the language model’s prompt. Select chunks that answer the current query and keep their source identifiers. Adding many unrelated chunks can distract the model and crowd the prompt.

**Caption:** Give the model relevant source chunks, not every retrieved result.

**Visual key:** `pack-few`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on using long context](https://arxiv.org/abs/2307.03172)

**Choose what enters the prompt** — Context assembly selects which retrieved chunks the generator can read. Duplicates and unrelated chunks can crowd out evidence, so inspect the final prompt. In this lab, the starting 55% shows the bot’s needed chunks found; 60% shows answers supported by supplied text. Higher is better on both. These are current bot scores, not your grade.

**Caption:** The final prompt determines which evidence is available to generation.

**Visual key:** `name-pack`

- Source: [Research on using long context](https://arxiv.org/abs/2307.03172)

### Scenarios and questions

### context-eng.d1.s1 — scenario

**Prompt:** Search found the refund exception, but the model gives a generic answer. What should enter the prompt?

**Situation:** Search returned twenty policy chunks. One states the refund exception; nineteen cover nearby topics. The current prompt includes all twenty, and the model overlooks the exception.

**Input artifact:** Search results: The refund exception and nineteen nearby policy chunks.

1. Keep the exception and remove unrelated chunks
   - **Best answer.** The exception is already retrieved, and selecting it makes its terms available to generation.
   - Evidence: Selected context: The exception chunk with its source identifier.
   - Evidence: Excluded context: Nineteen unrelated policy chunks.
   - Outcome: The model can answer from the supplied refund terms.
2. Include all twenty retrieved chunks in the final prompt
   - Wrong answer. Unrelated chunks take up prompt space, and the model can still overlook the exception.
   - Misconception: `more-context-better`
   - Evidence: Selected context: All twenty chunks, including unrelated policies.
   - Evidence: Answer: A generic refund statement unsupported by the exception.
   - Outcome: The crowded prompt still does not ground the refund terms.
3. Use model memory instead of retrieved source chunks
   - Wrong answer. Model memory does not provide the current policy text for this refund.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Selected context: No retrieved policy chunks.
   - Evidence: Answer: Refund conditions inferred from model memory.
   - Outcome: The response invents conditions absent from the supplied text.

**Explanation:** Select the retrieved chunk that answers the query. Unrelated text can crowd it out.

### context-eng.d1.s2 — scenario

**Prompt:** Search found the fee cap, but the prompt contains warehouse hours. What should change?

**Situation:** Search returned a chunk with the warehouse hours and another with the fee cap. Context assembly kept the hours and omitted the cap. The model responds with hours instead of the requested limit.

**Input artifact:** Query: What is the fee cap? Search returned hours and cap chunks.

1. Include the fee-cap chunk and omit warehouse-hours text
   - **Best answer.** The selected chunk contains the requested limit and its source.
   - Evidence: Prompt: The fee-cap chunk.
   - Evidence: Omitted: Warehouse hours unrelated to this query.
   - Outcome: The model can answer with the retrieved fee limit.
2. Raise retrieval top-k because the fee-cap chunk was not found
   - Wrong answer. The cap was retrieved already; a larger result set does not fix assembly.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Search results: The fee-cap chunk is already present.
   - Evidence: Final prompt: Warehouse hours only.
   - Outcome: More retrieval results still leave the fee-cap chunk outside the prompt.
3. Guess the fee cap from model memory without source text
   - Wrong answer. A remembered value may conflict with the current policy and has no supplied support.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Prompt: No fee-cap source text.
   - Evidence: Answer: A guessed limit with no supporting chunk.
   - Outcome: The response states a limit absent from the prompt.

**Explanation:** The cap chunk was retrieved but excluded during context assembly. Keep the evidence that answers the query.

### context-eng.d1.s3 — scenario

**Prompt:** Repeated policy chunks crowd out the SKU conditions. Which context should remain?

**Situation:** Search returned two copies of the same exception plus chunks for three product SKUs. The prompt repeats the exception, and the model mixes SKU conditions.

**Input artifact:** Retrieved chunks: Two copies of one exception and conditions for three SKUs.

1. Keep one exception chunk and the target SKU details
   - **Best answer.** One copy preserves the exception while leaving context for the requested SKU.
   - Evidence: Exception: One copy retained.
   - Evidence: SKU details: The requested product conditions remain.
   - Outcome: The model has distinct evidence for the exception and target SKU.
2. Keep both exception copies and all three SKU chunks
   - Wrong answer. Duplicate exception text and unrelated SKU conditions compete with the requested product’s rule.
   - Misconception: `more-context-better`
   - Evidence: Exception: Two identical copies retained.
   - Evidence: SKU details: Some conditions fall beyond the useful context.
   - Outcome: Repeated exception text and other SKU conditions can crowd the target rule.
3. Keep more SKU chunks and drop the exception
   - Wrong answer. The prompt is shorter, but the exception cannot support the requested answer.
   - Misconception: `more-context-better`
   - Evidence: Exception: Omitted from the final prompt.
   - Evidence: SKU details: Several products remain.
   - Outcome: The model can report SKU terms but cannot answer the exception query.

**Explanation:** A duplicate adds no new evidence. Keep one exception and the details for the target SKU.

### context-eng.d1.q1 — mcq

**Prompt:** For a query about refund eligibility, the context should include…

1. The exception chunk and conditions needed to apply it
   - The retrieved exception supplies the policy evidence for this query.
2. All retrieved chunks, including repeated and unrelated text
   - Unrelated chunks take up prompt space without adding needed evidence.
   - Misconception: `more-context-better`
3. A likely answer from model memory without source text
   - Model memory does not provide the current policy source.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: The exception chunk and conditions needed to apply it

**Explanation:** Select retrieved chunks that answer the query and preserve their source identifiers.

### context-eng.d1.q2 — mcq

**Prompt:** Adding unrelated chunks to a prompt can…

1. Crowd relevant evidence out or distract generation
   - Extra text can hide useful evidence or distract the model.
2. Guarantee the model uses the most relevant source
   - More context does not guarantee that the model uses the best source.
   - Misconception: `more-context-better`
3. Make every retrieved chunk necessary for the answer
   - Retrieval results still need selection for each query.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Crowd relevant evidence out or distract generation

**Explanation:** Unrelated context can crowd useful evidence and make the prompt longer.

### context-eng.d1.q3 — mcq

**Prompt:** Search returned the fee-cap chunk, but the final prompt contains hours only. What failed?

1. Context assembly omitted a retrieved chunk
   - The fee-cap chunk was found but did not enter the prompt.
2. Retrieval returned the wrong source for this query
   - Search did find the relevant chunk, so retrieval was not the failure.
   - Misconception: `topk-is-the-context-budget`
3. The model should rely on its training data
   - Training data cannot replace the current policy source.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Context assembly omitted a retrieved chunk

**Explanation:** The relevant chunk was retrieved, then excluded during context assembly.

### context-eng.d1.q4 — mcq

**Prompt:** A duplicate policy chunk in context…

1. Uses prompt space without adding distinct evidence
   - One copy already contains the policy evidence.
2. Raises recall because repeated text counts twice
   - A repeated result does not count as another relevant source.
   - Misconception: `more-context-better`
3. Proves the exception is more authoritative
   - Repetition does not establish source authority.
   - Misconception: `retrieved-source-is-true`

**Answer:** 1: Uses prompt space without adding distinct evidence

**Explanation:** Remove duplicates when they consume room needed for distinct evidence.

### context-eng.d1.q5 — multi

**Prompt:** Pick TWO checks when selecting retrieved chunks.

1. Does this chunk answer the current query?
   - Query relevance determines whether the chunk belongs in context.
2. Does it add evidence not already included?
   - Distinct evidence is more useful than a duplicate.
3. Will including it fill the entire available prompt?
   - Filling capacity is not a selection goal.
   - Misconception: `more-context-better`
4. Can the model supply missing policy details from memory?
   - Memory does not replace the current source text.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Does this chunk answer the current query?; 2: Does it add evidence not already included?

**Explanation:** Select chunks that answer the query and add distinct evidence.

### context-eng.d1.q6 — ordering

**Prompt:** Order the steps for assembling context.

1. Send the checked context to the generator
2. Read the query
3. Check that selected chunks cover the answer need
4. Select relevant retrieved chunks and remove duplicates

**Answer:** Read the query → Select relevant retrieved chunks and remove duplicates → Check that selected chunks cover the answer need → Send the checked context to the generator

**Explanation:** Read the query, select and deduplicate evidence, check its coverage, then send it to generation.

### context-eng.d1.q7 — matching

**Prompt:** Match each context problem to its result.

1. Many unrelated chunks ↔ Relevant evidence can be overlooked
2. Hours without the fee cap ↔ Query remains unanswered
3. The same exception twice ↔ No distinct evidence added

**Answer:** Many unrelated chunks ↔ Relevant evidence can be overlooked; Hours without the fee cap ↔ Query remains unanswered; The same exception twice ↔ No distinct evidence added

**Explanation:** Unrelated text can crowd evidence out; wrong selection misses the query; duplicates add no distinct fact.

### context-eng.d1.q8 — mcq

**Prompt:** Why should context assembly select from retrieval results?

1. Irrelevant text can crowd out evidence for the answer
   - Selection keeps query-relevant evidence available to generation.
2. More retrieved chunks guarantee every claim is used
   - More text may distract the model instead of improving the answer.
   - Misconception: `more-context-better`
3. Top-k defines how many chunks the prompt must contain
   - Retrieval count and final prompt size are separate decisions.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Irrelevant text can crowd out evidence for the answer

**Explanation:** The final prompt should contain evidence that answers the query.

### context-eng.d1.q9 — mcq

**Prompt:** The 55% and 60% bars describe…

1. The bot now: relevant chunks found and answers supported
   - These are the bot’s starting source-finding and source-use scores, not your grade.
2. One combined score for retrieval and answer support
   - Retrieval coverage and answer support measure different outcomes.
   - Misconception: `recall-faithfulness-confused`
3. The share of answer words copied from the sources
   - Answer support is not a count of copied words.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: The bot now: relevant chunks found and answers supported

**Explanation:** These values describe the bot before your choice, not your grade.

### context-eng.d1.q10 — mcq

**Prompt:** Context assembly means…

1. Selecting retrieved chunks for the final prompt
   - Assembly selects retrieved evidence for the final prompt.
2. Sending every retrieved chunk straight to generation
   - Sending every result skips query-specific selection.
   - Misconception: `topk-is-the-context-budget`
3. Training the model on these source documents
   - Training changes model behavior, not context assembly.
   - Misconception: `retrain-for-fresh-facts`

**Answer:** 1: Selecting retrieved chunks for the final prompt

**Explanation:** Context assembly selects retrieved evidence for the final prompt.

## Level 2

### Teaching panels

**Position can change what gets used** — Long-context studies found that models can use relevant information less reliably when it appears in the middle of a long input than near its beginning or end. This is a tendency, not a rule for every model or prompt. Test whether moving key evidence helps your cases.

**Caption:** Evidence in the middle of a long prompt may be overlooked.

**Visual key:** `lost-middle`

- Source: [Research on long-context position effects](https://arxiv.org/abs/2307.03172)

**Name lost in the middle** — Lost in the middle describes that measured drop in use of relevant information at middle positions. Avoid padding an already sufficient short prompt. When order matters on your tests, place crucial chunks where the model uses them more reliably.

**Caption:** Measure position effects before changing prompt order.

**Visual key:** `name-u-shape`

- Source: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)

### Scenarios and questions

### context-eng.d2.s1 — scenario

**Prompt:** The refund exception is present in a long prompt, but the answer misses it. What should you test?

**Situation:** The exception chunk is in the final prompt among nineteen other chunks. The model uses details near the beginning and end, then guesses a refund condition absent from the source.

**Input artifact:** Prompt positions: The needed exception is in the middle of a long prompt.

1. Move the exception chunk to a tested edge position
   - **Best answer.** The same evidence remains available, while the important chunk moves out of the weak middle.
   - Evidence: Before: Exception chunk in the middle.
   - Evidence: After: Same chunk moved near the beginning.
   - Outcome: The model uses the supplied exception and stops guessing.
2. Add nearby chunks around it for fuller context
   - Wrong answer. More text deepens the prompt and leaves the exception in its current position.
   - Misconception: `more-context-better`
   - Evidence: Before: One long prompt with a middle exception.
   - Evidence: After: A longer prompt with the exception still in the middle.
   - Outcome: The model still misses the exception and guesses a condition.
3. Leave it in the middle because retrieval already found it
   - Wrong answer. Retrieval coverage does not guarantee the model will use a middle chunk.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Evidence: Exception remains in the prompt middle.
   - Evidence: Answer: The model repeats an unsupported refund rule.
   - Outcome: The output remains unsupported despite retrieval success.

**Explanation:** Long-context models can use middle evidence less reliably. Test a position change with the same chunks.

### context-eng.d2.s2 — scenario

**Prompt:** A three-chunk prompt already answers correctly. Should the team add seventeen more chunks?

**Situation:** Three chunks cover warehouse hours, the fee cap, and the target SKU. The model answers from the fee-cap chunk in the middle. A proposal would append seventeen unrelated chunks.

**Input artifact:** Current prompt: Three relevant chunks already support the correct answer.

1. Keep the three-chunk prompt that already answers correctly
   - **Best answer.** The current context contains the evidence, and evaluation shows the model uses it.
   - Evidence: Prompt: Three chunks: hours, cap, and SKU.
   - Evidence: Answer: The model answers from the fee-cap chunk.
   - Outcome: The tested answer remains grounded without added input.
2. Append seventeen nearby chunks for broader coverage
   - Wrong answer. Added text creates a longer middle without fixing a known answer miss.
   - Misconception: `more-context-better`
   - Evidence: Prompt: Twenty chunks, including seventeen unrelated items.
   - Evidence: Answer: The model overlooks the cap and guesses a limit.
   - Outcome: The model misses the cap and guesses a limit in the longer prompt.
3. Remove the fee-cap chunk because it sits in the middle
   - Wrong answer. The model loses the evidence that currently supports its correct answer.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Prompt: Hours and SKU only; the cap chunk is omitted.
   - Evidence: Answer: The model cannot state the requested limit from context.
   - Outcome: The answer no longer includes the supported fee cap.

**Explanation:** Lost-in-the-middle effects concern long inputs. Do not add text when a short prompt already works.

### context-eng.d2.s3 — scenario

**Prompt:** Two needed chunks sit in the middle of a long prompt; unrelated text occupies both ends. What should change?

**Situation:** The fee-cap and refund-exception chunks are present in the middle. Unrelated account and shipping text starts and ends the prompt. The model guesses both policy limits.

**Input artifact:** Current order: Unrelated chunks are at both ends; needed policy chunks are in the middle.

1. Move the exception and fee-cap chunks to reliable edges
   - **Best answer.** This keeps the same retrieved evidence and puts both rules where tests show stronger use.
   - Evidence: Beginning: Fee-cap chunk.
   - Evidence: End: Refund-exception chunk.
   - Evidence: Middle: Unrelated account and shipping details.
   - Outcome: The model answers from both supplied policy chunks.
2. Preserve the original retrieved order and leave both chunks in the middle
   - Wrong answer. Reproducibility does not improve answers when the current order misses both rules.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Beginning and end: Unrelated chunks.
   - Evidence: Middle: Both needed policy chunks.
   - Outcome: The model repeats its current unsupported guesses from the same order.
3. Add neighboring account and shipping chunks while leaving both policy rules in the middle
   - Wrong answer. Extra neighboring text increases the prompt length without moving the needed rules to tested positions.
   - Misconception: `more-context-better`
   - Evidence: Added text: More nearby account and shipping text.
   - Evidence: Policy chunks: Still in the middle.
   - Outcome: The longer prompt still buries both needed policy rules.

**Explanation:** The measured position effect makes useful evidence less reliable in a long prompt. Test placing both chunks near an edge.

### context-eng.d2.q1 — mcq

**Prompt:** Lost in the middle describes a finding that…

1. Models can use middle evidence less reliably in long inputs
   - The measured effect concerns model use of evidence by position.
2. Retrieval removes chunks whose rank is in the middle
   - A chunk can be retrieved and still appear in the prompt middle.
   - Misconception: `topk-is-the-context-budget`
3. Every chunk at the end of a prompt is ignored
   - The study found a tendency, not a rule that end evidence is ignored.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Models can use middle evidence less reliably in long inputs

**Explanation:** Long-context studies found a measured position effect, not a universal rule.

### context-eng.d2.q2 — mcq

**Prompt:** A needed chunk is present, but the answer misses it. First inspect…

1. Its position in the long prompt and the generated answer
   - The chunk arrived, so examine its position and use in generation.
2. Whether retrieval returned that chunk at all
   - The scenario states the chunk is already present.
   - Misconception: `topk-is-the-context-budget`
3. Whether the query needs a larger context window
   - A larger window does not explain a missed middle chunk.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Its position in the long prompt and the generated answer

**Explanation:** Presence does not guarantee use when relevant text sits mid-input.

### context-eng.d2.q3 — mcq

**Prompt:** If a long prompt hides the exception, first test…

1. Moving the exception to a reliable prompt position
   - A controlled position change tests the observed effect.
2. Adding more retrieved chunks around it
   - Extra context can lengthen the input while leaving the exception mid-prompt.
   - Misconception: `more-context-better`
3. Keeping the order despite repeated answer misses
   - A stable order can still perform poorly on evaluation.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Moving the exception to a reliable prompt position

**Explanation:** Test moving relevant evidence without changing the retrieved set.

### context-eng.d2.q4 — mcq

**Prompt:** A short prompt already answers correctly. The team should…

1. Keep it short until evaluation shows a problem
   - The current prompt works, so no change is justified.
2. Append unrelated chunks to use more capacity
   - Extra context can create a longer middle without fixing a measured problem.
   - Misconception: `more-context-better`
3. Remove the fee-cap chunk because it is in the middle
   - Removing supported evidence can make the correct answer unavailable.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Keep it short until evaluation shows a problem

**Explanation:** Do not create a long-context position problem without a measured need.

### context-eng.d2.q5 — multi

**Prompt:** Pick TWO positions where evidence may be used more reliably in a long prompt.

1. Near the beginning
   - Long-context studies report stronger use near the beginning in tested settings.
2. Near the end
   - They also report stronger use near the end in tested settings.
3. Near the middle
   - Middle positions can show a measured use drop.
   - Misconception: `context-order-does-not-matter`
4. Among repeated unrelated chunks
   - Repeated unrelated text can add distraction without helping position.
   - Misconception: `more-context-better`

**Answer:** 1: Near the beginning; 2: Near the end

**Explanation:** In tested long prompts, evidence near either end may be used more reliably.

### context-eng.d2.q6 — ordering

**Prompt:** Order the steps for investigating a missed exception.

1. Generate an answer from the revised order
2. Notice that the answer missed a present chunk
3. Move that chunk to a tested edge position
4. Locate the chunk in the current prompt

**Answer:** Notice that the answer missed a present chunk → Locate the chunk in the current prompt → Move that chunk to a tested edge position → Generate an answer from the revised order

**Explanation:** First identify that the answer missed evidence, then locate its position, change that position, and compare the answer.

### context-eng.d2.q7 — matching

**Prompt:** Match each prompt position or change to its likely result.

1. Needed chunk near the beginning ↔ Often used in tested long prompts
2. Needed chunk in a long middle ↔ May be overlooked by the model
3. Pad a prompt that already works ↔ Creates a longer prompt and extra middle context

**Answer:** Needed chunk near the beginning ↔ Often used in tested long prompts; Needed chunk in a long middle ↔ May be overlooked by the model; Pad a prompt that already works ↔ Creates a longer prompt and extra middle context

**Explanation:** The beginning and end may be stronger positions; a long middle can be weaker; padding can create extra middle context.

### context-eng.d2.q8 — mcq

**Prompt:** A chunk is present in a long prompt but not used because…

1. Middle evidence may receive less reliable use
   - Long-context models can overlook evidence at middle positions.
2. Retrieval automatically deletes middle chunks
   - Retrieval and context assembly are separate stages.
   - Misconception: `topk-is-the-context-budget`
3. Prompt order does not affect evidence use
   - Studies report that position can affect evidence use.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Middle evidence may receive less reliable use

**Explanation:** A present chunk can still go unused because of its position.

### context-eng.d2.q9 — mcq

**Prompt:** Unrelated text at both prompt edges and rules in the middle can fail because…

1. Useful rules occupy positions where use may be less reliable
   - Important evidence may be less reliable in a long prompt middle.
2. Keeping source identifiers requires leaving chunks in their original order
   - Source identifiers can stay attached when chunks are reordered.
   - Misconception: `context-order-does-not-matter`
3. A model must ignore the first and last prompt sections
   - Evidence at the ends may be used more reliably in tested settings.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Useful rules occupy positions where use may be less reliable

**Explanation:** Position the evidence according to measured model behavior.

### context-eng.d2.q10 — mcq

**Prompt:** A position problem is separate from a retrieval miss when…

1. The needed chunk arrived but went unused in the prompt
   - The chunk reached context, so position or generation use needs review.
2. Search failed to return any relevant source for the query
   - A retrieval miss is different from a present chunk being overlooked.
   - Misconception: `topk-is-the-context-budget`
3. The generator received no source text in its final prompt
   - The scenario states that source text reached the prompt.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: The needed chunk arrived but went unused in the prompt

**Explanation:** A retrieved chunk can reach the prompt and still be overlooked.

### context-eng.d2.q11 — cloze

**Prompt:** Complete the position finding.

**Template:** In a long prompt, relevant evidence near the ___ or ___ may be used more reliably than evidence in the middle.

1. beginning
2. end
3. middle

**Answer:** beginning; end

**Explanation:** Long-context studies found that evidence near the beginning or end may be used more reliably than evidence in the middle.
**Tags:** `citation`

## Level 3

### Teaching panels

**Fit evidence in the token budget** — A token budget is the input allowance within a model’s context window, which limits how many tokens it can receive. Reserve space for instructions, the query, and selected chunks; check the actual input before the call. If an app truncates excess text, it can remove needed evidence.

**Caption:** Inspect the final tokenized input so needed evidence fits.

**Visual key:** `token-budget`

- Source: [Conversation state and context windows | OpenAI API](https://developers.openai.com/api/docs/guides/conversation-state)
- Source: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)

**Measure the two failure points** — Recall@k checks whether relevant chunks arrived in retrieval. Then inspect whether context assembly kept them in the final prompt. Faithfulness checks whether generated claims are supported by the text the model received. Losing a chunk during assembly is a separate failure to diagnose.

**Caption:** Retrieved, included, and cited are separate checks.

**Visual key:** `name-budget-scores`

- Source: [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401)
- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### context-eng.d3.s1 — scenario

**Prompt:** The exception was retrieved but dropped before generation because the final prompt exceeded its token budget. What should change?

**Situation:** Search returned the refund exception, but context assembly truncated the prompt before that chunk. The model then guesses a refund deadline not stated in the text it received.

**Input artifact:** Input stages: Retrieved results include the exception; the final prompt does not.

1. Trim duplicates and unrelated chunks so the exception fits
   - **Best answer.** The retrieved set stays fixed while the needed chunk enters the final prompt.
   - Evidence: Retrieved results: Exception chunk is present.
   - Evidence: Final prompt: Duplicates and unrelated chunks removed; exception retained.
   - Outcome: The generated deadline now matches the supplied exception.
2. Increase top-k because the exception was not retrieved
   - Wrong answer. The exception already appears in results; a larger result set does not fix prompt truncation.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Retrieved results: Exception already present.
   - Evidence: Final prompt: The same assembly limit still drops it.
   - Outcome: The model still receives no exception and guesses a deadline.
3. Treat the omission itself as a Faithfulness failure
   - Wrong answer. A dropped chunk is an assembly miss; Faithfulness evaluates generated claims against supplied text.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Final prompt: Exception omitted before generation.
   - Evidence: Answer check: No claim is scored until compared with supplied text.
   - Outcome: The diagnosis conflates context assembly with claim support.

**Explanation:** This is an assembly failure, not a retrieval miss. Trim lower-value text so the required chunk reaches generation.

### context-eng.d3.s2 — scenario

**Prompt:** A long prompt buries needed evidence despite spare token capacity. What should the policy do?

**Situation:** This request supplies sixty chunks, including forty-five duplicate or unrelated chunks around a needed warranty exception. The exception sits in the middle, and the model gives an unsupported term. Recall@k is unchanged.

**Input artifact:** Token budget: Sixty supplied chunks: fifteen useful, forty-five duplicate or unrelated; the exception is buried mid-input. The prompt fits the token limit.

1. Keep useful chunks, trim noise, then test the exception near an edge
   - **Best answer.** Trim noise and test a better position instead of assuming more capacity helps.
   - Evidence: Retained: The warranty exception and needed conditions.
   - Evidence: Trimmed: Duplicate and unrelated chunks.
   - Evidence: Retest: Move the exception near the start and compare answers.
   - Outcome: In the retest, the shorter prompt uses the exception at the tested position.
2. Fill the available window with every retrieved chunk
   - Wrong answer. Every chunk increases input use, and the exception can remain in the weak middle.
   - Misconception: `more-context-better`
   - Evidence: Final prompt: All sixty retrieved chunks retained.
   - Evidence: Exception: Still located in the long prompt middle.
   - Outcome: In this test, the exception remains overlooked while wait and cost rise.
3. Increase the token limit and keep the same unrelated context
   - Wrong answer. More available capacity does not decide which chunks answer a query.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Window: Raised even though the current prompt already fits.
   - Evidence: Prompt: Same long sequence and mid-input exception.
   - Outcome: The model may still miss the exception at higher cost.

**Explanation:** Token capacity does not guarantee evidence use. Trim noise and retest the exception’s position.

### context-eng.d3.s3 — scenario

**Prompt:** Both plan chunks reach the final prompt, but the answer assigns Enterprise’s custom domain to Pro. What should be corrected?

**Situation:** The query asks which features each plan includes. Retrieved chunks and the final prompt state Pro has priority support and Enterprise has a custom domain. The generated answer merges the two plans.

**Input artifact:** Supplied plan facts: Pro: priority support. Enterprise: custom domain. The answer attributes both to Pro.

1. Correct the plan attribution and check Faithfulness against each source
   - **Best answer.** Both chunks remain in context, and the corrected answer matches their plan labels.
   - Evidence: Pro source: Priority support.
   - Evidence: Enterprise source: Custom domain.
   - Evidence: Answer: Each feature stays with its named plan.
   - Outcome: The corrected answer matches both supplied plan details.
2. Raise top-k because the answer combined two plan details
   - Wrong answer. Both relevant chunks arrived; more retrieval results do not correct the claim.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Retrieved: Both relevant plan chunks.
   - Evidence: Answer: Custom domain incorrectly assigned to Pro.
   - Outcome: More results leave the incorrect plan attribution in the answer.
3. Drop the Enterprise chunk to avoid conflicting plan details
   - Wrong answer. Removing a relevant source hides valid information and leaves the Pro claim unsupported.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Final prompt: Only the Pro chunk remains.
   - Evidence: Answer: Enterprise’s feature is omitted; the incorrect Pro claim remains.
   - Outcome: The response loses valid evidence and still makes an unsupported claim.

**Explanation:** Retrieval and assembly succeeded. Faithfulness falls because the generated claim does not match the supplied plan details.

### context-eng.d3.q1 — mcq

**Prompt:** A token budget is…

1. A limit on the tokens sent in the model input
   - The model input must fit within the available context limit.
2. A target that every prompt should fill completely
   - Unused capacity does not require extra context.
   - Misconception: `more-context-better`
3. The number of retrieved chunks, regardless of their token lengths
   - Chunk count does not tell you how many input tokens they use.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: A limit on the tokens sent in the model input

**Explanation:** Check the final tokenized input so required evidence fits before generation.

### context-eng.d3.q2 — mcq

**Prompt:** Search found the exception, but assembly removed it before generation. This is…

1. An assembly miss; retrieval Recall@k stays unchanged
   - The retrieved set did not change, but the final prompt omitted evidence.
2. A retrieval miss that automatically lowers Faithfulness
   - Recall@k measures retrieval coverage; Faithfulness checks answer support.
   - Misconception: `topk-is-the-context-budget`
3. A Faithfulness failure even before any answer is checked
   - Faithfulness evaluates generated claims against supplied text.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: An assembly miss; retrieval Recall@k stays unchanged

**Explanation:** A dropped chunk is an assembly failure, not automatically a Faithfulness failure.

### context-eng.d3.q3 — mcq

**Prompt:** Faithfulness measures whether…

1. Generated claims are supported by the text supplied to the model
   - Claim support is evaluated against the model’s supplied context.
2. The retriever found every relevant chunk in its top results
   - Retrieval coverage is measured separately with Recall@k.
   - Misconception: `recall-faithfulness-confused`
3. The answer repeats the same words as its source text
   - Faithfulness does not require verbatim word overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Generated claims are supported by the text supplied to the model

**Explanation:** Faithfulness evaluates claim support against the text the model received.

### context-eng.d3.q4 — mcq

**Prompt:** When a token budget is tight, trim first…

1. Duplicates and unrelated chunks first
   - Duplicates and unrelated chunks add the least query-specific value.
2. The query itself, so more source chunks fit
   - The query is needed to direct generation.
   - Misconception: `more-context-better`
3. The sole chunk that supports the answer
   - Removing the sole support leaves the answer without evidence.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Duplicates and unrelated chunks first

**Explanation:** Keep query-relevant evidence and trim lower-value context first.

### context-eng.d3.q5 — multi

**Prompt:** Pick TWO checks when Faithfulness is low after a long prompt.

1. Did the relevant retrieved chunk survive into the final prompt?
   - Assembly can omit a retrieved chunk before generation.
2. Does each generated claim match the supplied source text?
   - Faithfulness requires checking generated claims against supplied text.
3. Does retrieval top-k equal the token budget?
   - Retrieval result count and token capacity are separate controls.
   - Misconception: `topk-is-the-context-budget`
4. Does healthy Recall@k prove every claim is supported?
   - Recall@k does not prove generated claims are supported.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Did the relevant retrieved chunk survive into the final prompt?; 2: Does each generated claim match the supplied source text?

**Explanation:** Check final-prompt inclusion and generated claim support independently.

### context-eng.d3.q6 — ordering

**Prompt:** Order the steps for fitting answer evidence into a token budget.

1. Send the final prompt to generation
2. Identify the chunk that supports the answer
3. Remove duplicates and unrelated chunks
4. Count tokens in the final prompt

**Answer:** Identify the chunk that supports the answer → Remove duplicates and unrelated chunks → Count tokens in the final prompt → Send the final prompt to generation

**Explanation:** Identify required evidence, trim low-value text, verify the final token count, then send the prompt to generation.

### context-eng.d3.q7 — matching

**Prompt:** Match each observed failure to the check that measures it.

1. Relevant chunk absent from retrieval ↔ Recall@k may fall
2. Retrieved chunk omitted before generation ↔ Assembly miss; Recall@k unchanged
3. Generated claim lacks supplied support ↔ Faithfulness may fall

**Answer:** Relevant chunk absent from retrieval ↔ Recall@k may fall; Retrieved chunk omitted before generation ↔ Assembly miss; Recall@k unchanged; Generated claim lacks supplied support ↔ Faithfulness may fall

**Explanation:** Missing retrieval affects Recall@k; dropped evidence is assembly; unsupported generated claims affect Faithfulness.

### context-eng.d3.q8 — mcq

**Prompt:** Recall@k is healthy, but Faithfulness falls after a long request. First inspect…

1. The final prompt and each generated claim
   - The chunk may be missing from final context or the answer may misstate it.
2. Only whether retrieval returned enough chunks
   - Healthy retrieval coverage does not guarantee assembly or support.
   - Misconception: `recall-faithfulness-confused`
3. Whether the model copied source wording exactly
   - Faithfulness checks support, not exact word overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: The final prompt and each generated claim

**Explanation:** Check what reached generation and whether the answer stays supported.

### context-eng.d3.q9 — mcq

**Prompt:** Two supplied plan details are true, but the answer assigns one to the wrong plan. This is…

1. A Faithfulness failure in the generated answer
   - The answer claim conflicts with the source text it received.
2. A Recall@k failure because the details were retrieved
   - Both relevant plan chunks arrived in the prompt.
   - Misconception: `recall-faithfulness-confused`
3. Proof that the model needs a larger context window
   - A larger window does not repair incorrect attribution.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: A Faithfulness failure in the generated answer

**Explanation:** Faithfulness falls when a generated claim is not supported by its supplied source.

### context-eng.d3.q10 — mcq

**Prompt:** Budgeting tokens means…

1. Fit required instructions, query, and evidence within the input limit
   - The final input must leave room for instructions, query, and needed evidence.
2. Fill every available token position with retrieved chunks
   - A context window is a limit, not a target to fill.
   - Misconception: `more-context-better`
3. Increase retrieval top-k until the prompt reaches its limit
   - Retrieval count and final-prompt capacity are different controls.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Fit required instructions, query, and evidence within the input limit

**Explanation:** Inspect the final tokenized input and preserve the evidence needed to answer.

### context-eng.d3.q11 — hunt

**Prompt:** The plan details support two claims. Select the claim that is not supported.

**Context:** Pro includes priority support. / Enterprise includes a custom domain. / Plan features do not transfer between tiers.

1. Pro includes priority support.
2. Enterprise includes a custom domain.
3. Pro includes a custom domain.

**Answer:** 3: Pro includes a custom domain.

**Explanation:** The context assigns priority support to Pro and a custom domain to Enterprise; it does not transfer the domain to Pro.
**Tags:** `context-eng`

### context-eng.d3.q12 — judge

**Prompt:** Both plan chunks are in context. Which answer stays faithful to them?

**Context:** Pro includes priority support. Enterprise includes a custom domain. Plan features do not transfer between tiers.

1. A: Pro includes priority support. A custom domain is listed for Enterprise, not Pro.
2. B: Pro includes priority support and a custom domain.

**Answer:** A: A keeps each feature with the plan named by its source. B transfers Enterprise’s custom domain to Pro.

**Explanation:** Answer A keeps each feature with its named plan. Answer B transfers Enterprise’s custom domain to Pro.
**Tags:** `context-eng`

## Level 4

### Teaching panels

**Order evidence deliberately** — If tests show a position effect, put the most useful chunks in positions the model reads reliably, while preserving their source identifiers. Do not assume document order is best. Compare answer support when the same chunks are presented in different orders.

**Caption:** Test prompt order using the same evidence and questions.

**Visual key:** `order-edges`

- Source: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)

**Measure time and token cost** — More input tokens can increase API cost and may change latency depending on the model and service. Record time to first output and the input-token bill while comparing prompt layouts. Removing unrelated chunks can save tokens without discarding needed evidence.

**Caption:** Keep useful context while measuring wait and input cost.

**Visual key:** `order-budget`

- Source: [Latency optimization | OpenAI API](https://developers.openai.com/api/docs/guides/latency-optimization)
- Source: [Pricing | OpenAI API](https://developers.openai.com/api/docs/pricing)

### Scenarios and questions

### context-eng.d4.s1 — scenario

**Prompt:** The exception is retrieved, but its current position leads to an unsupported answer. Which change should you test first?

**Situation:** The same twenty retrieved chunks are in the prompt, with the refund exception near the middle. The model uses unrelated terms instead. The bot currently takes 0.9 seconds to first output and shows $1.00 input cost.

**Input artifact:** Baseline: 0.9 seconds to first output; $1.00 per 1,000 requests.

1. Move the exception chunk to a tested reliable edge position
   - **Best answer.** The context keeps the same chunks and token count while testing a different position.
   - Evidence: Before: Exception near the middle.
   - Evidence: After: Same exception at a tested edge position.
   - Evidence: Input volume: Unchanged.
   - Outcome: The model uses the exception without added wait or input cost.
2. Append twenty more chunks and retain the current positions
   - Wrong answer. Added input raises wait and cost while leaving the exception in its current position.
   - Misconception: `more-context-better`
   - Evidence: Added: Twenty related chunks.
   - Evidence: Exception: Still near the middle.
   - Outcome: The answer remains unsupported and input use rises.
3. Keep the current order because all retrieved chunks are present
   - Wrong answer. Presence alone does not remove the measured position effect in a long prompt.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Prompt: Same long order and middle exception.
   - Evidence: Answer: Model repeats an unsupported condition.
   - Outcome: The output remains unsupported with unchanged latency and cost.

**Explanation:** Reordering the same chunks changes no token volume. Test the exception at a position the model uses reliably.

### context-eng.d4.s2 — scenario

**Prompt:** A template keeps the retrieved list’s original order. Tests show the exception is often missed. What should change?

**Situation:** The retrieved exception is the eighth of sixteen chunks in the original list. The model answers from the first chunk with a wrong limit. The same evidence can be reordered while preserving source identifiers.

**Input artifact:** Current order: Exception chunk 8 of 16; generated answer uses chunk 1.

1. Move the exception near a tested edge and retain its source ID
   - **Best answer.** The exception gets a reliable position and remains traceable to its source.
   - Evidence: Position: Exception moved near the beginning.
   - Evidence: Source ID: Retained with the chunk.
   - Outcome: The model uses the exception and retains its source identifier.
2. Keep the original retrieved order so every request uses the same sequence
   - Wrong answer. A repeatable order still performs poorly when it repeatedly places evidence in the middle.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Position: Exception remains eighth.
   - Evidence: Source ID: Retained, but the answer still uses chunk 1.
   - Outcome: The model repeats the unsupported limit in a stable order.
3. Sort by chunk identifier and ignore the position test results
   - Wrong answer. Identifier order can reproduce the same weak position without improving evidence use.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Position: Order follows identifiers rather than test results.
   - Evidence: Source ID: Retained.
   - Outcome: The exception can remain in the middle and go unused.

**Explanation:** Original retrieval order does not predict which evidence the model will use. Compare a tested order and preserve source identifiers.

### context-eng.d4.s3 — scenario

**Prompt:** Random order makes answer support vary across requests. What ordering should the system use?

**Situation:** The same exception chunk sometimes appears first and sometimes in the middle. Faithfulness scores vary across repeated tests, while token count and input cost remain constant.

**Input artifact:** Repeated tests: Same chunks; random order; answer support changes with position.

1. Use a tested order that places the exception reliably
   - **Best answer.** A consistent placement reduces position-driven variation without adding tokens.
   - Evidence: Ordering: Exception occupies a tested reliable position.
   - Evidence: Input volume: Same chunks and token count.
   - Outcome: Repeated answers use the exception more consistently.
2. Shuffle more often so each position receives equal exposure
   - Wrong answer. Equal exposure averages positions but leaves each individual answer vulnerable to a weak position.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Ordering: Randomized on every request.
   - Evidence: Answer support: Continues to vary with position.
   - Outcome: Some responses still miss the exception.
3. Duplicate every chunk before randomizing the prompt
   - Wrong answer. Duplicates increase input size and still leave useful evidence in unpredictable positions.
   - Misconception: `more-context-better`
   - Evidence: Ordering: Randomized, with repeated chunks.
   - Evidence: Input volume: Higher than baseline.
   - Outcome: The model still misses the exception on some requests.

**Explanation:** Random order does not remove a position effect. Use a repeatable ordering rule based on measured answer support.

### context-eng.d4.q1 — mcq

**Prompt:** Context order can matter because…

1. Position can change how the same evidence is used
   - Long-context studies measure position effects on the same evidence.
2. The retrieval results change when their prompt order changes
   - Reordering a prompt does not change which documents were retrieved.
   - Misconception: `context-order-does-not-matter`
3. Models ignore every chunk placed in the middle
   - The measured effect is a tendency, not a universal rule.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Position can change how the same evidence is used

**Explanation:** Compare answer support when the same chunks appear in different orders.

### context-eng.d4.q2 — mcq

**Prompt:** A present chunk is unused in a long prompt. A low-cost first test is…

1. Move that chunk to a position supported by evaluation
   - Reordering the same input does not add tokens.
2. Add twenty more chunks around the current position
   - More context raises input use and may deepen the middle.
   - Misconception: `more-context-better`
3. Raise the token limit and leave the order unchanged
   - Capacity alone does not fix where evidence appears.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Move that chunk to a position supported by evaluation

**Explanation:** Test a position change before increasing input size or capacity.

### context-eng.d4.q3 — mcq

**Prompt:** Keeping retrieved chunks in their original list order may fail because…

1. Original list position does not show which chunk answers the query
   - A useful chunk may land in a weak prompt position.
2. Source identifiers cannot stay with chunks after sorting
   - Source identifiers can travel with chunks when reordered.
   - Misconception: `context-order-does-not-matter`
3. The model must read chunks in their original file order
   - The model can receive a deliberate order.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Original list position does not show which chunk answers the query

**Explanation:** Source order does not necessarily match useful prompt order.

### context-eng.d4.q4 — mcq

**Prompt:** Randomly shuffling the same prompt on each request…

1. Makes evidence position vary by request
   - The same chunk can occupy a strong or weak position each time.
2. Removes the measured position effect
   - Shuffling does not remove the model’s measured position tendency.
   - Misconception: `context-order-does-not-matter`
3. Guarantees every chunk receives equal attention in every request
   - Equal exposure does not guarantee reliable use in each answer.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Makes evidence position vary by request

**Explanation:** Use a tested, repeatable order when position affects answers.

### context-eng.d4.q5 — multi

**Prompt:** Pick TWO ordering moves to test on a long prompt.

1. Place the most useful chunk near a tested reliable beginning
   - The beginning can be a reliable position in tested long inputs.
2. Place another needed chunk near a tested reliable end
   - The end can also be reliable in tested long inputs.
3. Shuffle all chunks for every request
   - Random order makes evidence positions unpredictable.
   - Misconception: `context-order-does-not-matter`
4. Keep chronological order regardless of answer support
   - Chronology should not override measured prompt performance.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Place the most useful chunk near a tested reliable beginning; 2: Place another needed chunk near a tested reliable end

**Explanation:** Keep the chunks fixed and test useful evidence near either reliable edge.

### context-eng.d4.q6 — ordering

**Prompt:** Order a controlled test of context position.

1. Generate an answer from the revised order
2. Keep the query and chunk set fixed
3. Compare answer support across prompt orders
4. Place useful chunks at tested positions

**Answer:** Keep the query and chunk set fixed → Place useful chunks at tested positions → Generate an answer from the revised order → Compare answer support across prompt orders

**Explanation:** Hold the query and chunks fixed, change the useful chunk’s position, generate from the revised order, then compare answer support.

### context-eng.d4.q7 — matching

**Prompt:** Match each order pattern to its likely result.

1. Needed chunk near tested beginning ↔ Often used in evaluation
2. Needed chunk in long middle ↔ May be overlooked
3. Random order on each request ↔ Position and support vary

**Answer:** Needed chunk near tested beginning ↔ Often used in evaluation; Needed chunk in long middle ↔ May be overlooked; Random order on each request ↔ Position and support vary

**Explanation:** A tested edge may help; a long middle may be overlooked; random order can vary from request to request.

### context-eng.d4.q8 — mcq

**Prompt:** The bot’s starting 0.9s and $1.00 values represent…

1. Current time to first output and input cost, not your grade
   - These are the bot’s current wait and input-cost values before your choice.
2. Model generation time alone, separate from all other latency
   - The displayed time measures the request to first output, not generation alone.
   - Misconception: `hybrid-parallel-is-free`
3. One combined score for finding and supporting evidence
   - Quality scores are shown separately from latency and cost.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Current time to first output and input cost, not your grade

**Explanation:** Lower time and input cost are better when answer support holds.

### context-eng.d4.q9 — mcq

**Prompt:** Why preserve source identifiers when reordering chunks?

1. Readers can trace answer claims back to their source chunks
   - Identifiers keep claims traceable to source chunks after reordering.
2. A source identifier proves the chunk supports every claim
   - An identifier alone does not prove its source supports a claim.
   - Misconception: `citation-proves-support`
3. The generator can infer a missing source from prompt order
   - Order cannot recreate a source reference that was removed.
   - Misconception: `citation-proves-support`

**Answer:** 1: Readers can trace answer claims back to their source chunks

**Explanation:** Keep source identifiers attached so readers can verify claims.

### context-eng.d4.q10 — mcq

**Prompt:** Ordering is useful after selecting relevant chunks because…

1. It changes where evidence appears without changing retrieval
   - Ordering tests model use of evidence already in context.
2. It creates a missing chunk that search did not return
   - A prompt cannot contain a chunk that retrieval never returned.
   - Misconception: `topk-is-the-context-budget`
3. It makes unrelated text answer the query
   - Reordering does not make an irrelevant source answer the query.
   - Misconception: `more-context-better`

**Answer:** 1: It changes where evidence appears without changing retrieval

**Explanation:** Select relevant evidence first, then test its prompt positions.

## Level 5

### Teaching panels

**Write a context assembly policy** — A context policy specifies how to select, order, and trim retrieved chunks before generation. Keep chunks needed for the question and their source identifiers. When the budget is tight, remove duplicates and unrelated text before arranging the retained chunks. Test the policy on labeled questions.

**Caption:** Select needed chunks, trim low-value text, then order the survivors.

**Visual key:** `policy-card`

- Source: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)

**Protect evidence during trimming** — A policy should say what happens when important chunks do not fit. Shorten or remove lower-value context first; if needed evidence still cannot fit, avoid making an unsupported claim. Preserve the link between each retained claim and its source passage.

**Caption:** Trim low-value text before needed evidence; decline claims without support.

**Visual key:** `policy-drop`

- Source: [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)
- Source: [Enabling Large Language Models to Generate Text with Citations](https://arxiv.org/abs/2305.14627)

### Scenarios and questions

### context-eng.d5.s1 — scenario

**Prompt:** Teams use different selection and ordering rules, and some remove needed evidence when over budget. What policy should be written?

**Situation:** Three services assemble context differently: one adds unrelated chunks, one shuffles every request, and one can omit the exception when trimming. Users see inconsistent answers.

**Input artifact:** Observed behavior: Unrelated additions, random ordering, and needed evidence removed during trimming.

1. Define selection, tested ordering, and a trim priority
   - **Best answer.** One policy keeps answer evidence available and removes lower-value context first.
   - Evidence: Selection: Chunks that answer the query.
   - Evidence: Order: Positions supported by evaluation.
   - Evidence: Trim: Duplicates and unrelated text first.
   - Outcome: Services produce consistent, supported answers with less input.
2. Let each service owner keep a local context rule
   - Wrong answer. Separate rules preserve the inconsistent omissions and random order already observed.
   - Misconception: `context-order-does-not-matter`
   - Evidence: Rule: Different in each service.
   - Evidence: Exception: Still omitted by one service.
   - Outcome: The services keep their current differences, including unsupported answers when one omits the exception.
3. Fill every available context window before applying selection
   - Wrong answer. Filling unused capacity adds text without ensuring relevant chunks reach generation.
   - Misconception: `more-context-better`
   - Evidence: Prompt: Unrelated chunks fill the remaining window.
   - Evidence: Policy: No selection or trim priority.
   - Outcome: Filling the window can still hide the needed exception and prompt unsupported claims.

**Explanation:** A context policy defines selection, tested ordering, and what to trim first. Apply one rule across services.

### context-eng.d5.s2 — scenario

**Prompt:** A demo request asks the team to ignore its tested context policy. How should the team respond?

**Situation:** The written policy keeps the refund exception near a tested edge and trims unrelated chunks. The launch demo asks to include every retrieved chunk, which previously produced an unsupported answer and higher input cost.

**Input artifact:** Policy and request: Policy: preserve the exception and trim unrelated chunks. Demo: include all results.

1. Apply the policy and show the exception in context
   - **Best answer.** The demo uses the same evidence selection and order that produced supported answers.
   - Evidence: Prompt: Exception retained at a tested position.
   - Evidence: Trim: Unrelated chunks removed.
   - Outcome: The answer follows the current policy with lower input use.
2. Override the policy and include all retrieved chunks
   - Wrong answer. The longer prompt repeats the condition that caused an unsupported answer.
   - Misconception: `more-context-better`
   - Evidence: Prompt: Every retrieved chunk included.
   - Evidence: Exception: Buried among unrelated text.
   - Outcome: The model again misses the exception while wait and cost rise.
3. Add an unverified summary to make the demo look complete
   - Wrong answer. An unverified summary can add claims that no retrieved source supports.
   - Misconception: `plausibility-is-support`
   - Evidence: Prompt: A generated summary without a source identifier.
   - Evidence: Evidence: The summary adds an unverified refund term.
   - Outcome: The model may repeat a plausible but unsupported condition.

**Explanation:** A demo still exercises the production rule. Apply the policy and show the tested prompt behavior.

### context-eng.d5.s3 — scenario

**Prompt:** The policy does not say which source identifiers must survive trimming. The text remains, but identifiers are removed. What should be amended?

**Situation:** Relevant chunks remain in the prompt and generated claims are supported, but the response loses its source identifiers when the prompt is trimmed. Readers cannot trace which source supports each claim.

**Input artifact:** Trim result: Source chunks remain; their identifiers are missing from the answer.

1. Preserve source identifiers for retained chunks during trimming
   - **Best answer.** Readers can trace supported claims while the same source chunks remain.
   - Evidence: Preserve: Source identifiers for retained chunks.
   - Evidence: Trim first: Duplicates and unrelated context.
   - Outcome: Claims stay supported and remain traceable to their sources.
2. Remove source identifiers whenever the prompt space is tight
   - Wrong answer. The claims may remain supported, but readers lose source traceability.
   - Misconception: `citation-proves-support`
   - Evidence: Identifiers: Removed from the answer.
   - Evidence: Source chunks: Still present in context.
   - Outcome: Faithfulness is unchanged, but readers can no longer trace sources.
3. Keep unrelated context by dropping the query and source identifiers
   - Wrong answer. Without the query and identifiers, generation cannot target or trace the answer.
   - Misconception: `more-context-better`
   - Evidence: Prompt: More unrelated context; the query is missing.
   - Evidence: Source IDs: Unavailable to the answer.
   - Outcome: The response cannot reliably answer or trace its claims.

**Explanation:** Source identifiers support traceability even when Faithfulness stays unchanged. Preserve them during trimming.

### context-eng.d5.q1 — mcq

**Prompt:** A context policy is…

1. A written rule for selection, ordering, and trimming
   - The policy specifies how context is assembled for each request.
2. A separate context rule invented by each service
   - Local habits preserve inconsistent results across services.
   - Misconception: `context-order-does-not-matter`
3. A nightly score that does not affect the prompt
   - A score after generation does not control prompt assembly.
   - Misconception: `tool-use-replaces-eval`

**Answer:** 1: A written rule for selection, ordering, and trimming

**Explanation:** Write a reusable context rule and apply it consistently to requests.

### context-eng.d5.q2 — mcq

**Prompt:** When the input exceeds its token budget, a good policy trims first…

1. Duplicate and unrelated chunks before needed evidence
   - Remove lower-value text before chunks needed for the answer.
2. The only chunk that supports the query at all
   - Dropping the only support can leave generation without evidence.
   - Misconception: `topk-is-the-context-budget`
3. The source chunk itself; its identifier proves the claim
   - An identifier alone does not prove a source supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Duplicate and unrelated chunks before needed evidence

**Explanation:** Preserve answer evidence and source traceability while trimming low-value text.

### context-eng.d5.q3 — mcq

**Prompt:** A launch demo should follow the context policy because…

1. The demo should show production behavior
   - A demo exercises the same assembly path users depend on.
2. Long prompts make a system look more complete
   - Length does not show evidence quality or answer support.
   - Misconception: `more-context-better`
3. A demo can shuffle chunks because position does not matter
   - The same position effect can affect demo and production answers.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: The demo should show production behavior

**Explanation:** Apply the written policy in demos and production requests.

### context-eng.d5.q4 — mcq

**Prompt:** Adding an unverified summary to use remaining tokens can fail because…

1. It can introduce claims without supporting source chunks
   - Plausible generated text is not evidence from the source.
2. A generated summary can replace the source chunks it paraphrases
   - The summary can omit a needed detail or add an unsupported claim; keep the source evidence available.
   - Misconception: `more-context-better`
3. Extra context raises Recall@k by definition
   - Recall@k measures retrieval, not prompt length.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: It can introduce claims without supporting source chunks

**Explanation:** Use retrieved support, and leave unused context capacity empty when appropriate.

### context-eng.d5.q5 — multi

**Prompt:** Pick TWO rules a context policy should define.

1. Which chunks answer each query type and must remain
   - Selection criteria protect relevant evidence for known queries.
2. Which tested prompt positions support reliable evidence use
   - Measured position rules make prompt behavior repeatable.
3. A minimum number of tokens each prompt must fill
   - Filling capacity is not a quality requirement.
   - Misconception: `more-context-better`
4. A random order applied to every request
   - Random order makes useful evidence placement unpredictable.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: Which chunks answer each query type and must remain; 2: Which tested prompt positions support reliable evidence use

**Explanation:** Define which evidence to keep and how evaluation guides its order.

### context-eng.d5.q6 — ordering

**Prompt:** Order the policy steps when the token budget is exceeded.

1. Decline unsupported claims if required evidence cannot fit
2. Keep chunks that answer the query
3. Trim duplicates and unrelated text before arranging survivors
4. Apply the tested ordering rule

**Answer:** Keep chunks that answer the query → Trim duplicates and unrelated text before arranging survivors → Apply the tested ordering rule → Decline unsupported claims if required evidence cannot fit

**Explanation:** Keep chunks needed for the query, trim low-value text, order the survivors, then decline claims whose evidence cannot fit.

### context-eng.d5.q7 — matching

**Prompt:** Match each context failure to the policy clause that prevents it.

1. Add unrelated context for a demo ↔ Select only query-relevant chunks
2. Shuffle evidence every request ↔ Apply the tested order consistently
3. Remove source identifiers when trimming ↔ Preserve source traceability

**Answer:** Add unrelated context for a demo ↔ Select only query-relevant chunks; Shuffle evidence every request ↔ Apply the tested order consistently; Remove source identifiers when trimming ↔ Preserve source traceability

**Explanation:** A trim priority keeps the short tested context; a position rule avoids random ordering; a preservation rule retains source traceability.

### context-eng.d5.q8 — mcq

**Prompt:** Apply a context policy before generation because…

1. It controls context before each model call
   - The policy controls evidence available to the model for each request.
2. A larger context window makes a per-request policy unnecessary
   - More capacity does not select relevant evidence for each request.
   - Misconception: `more-context-better`
3. Evidence order is irrelevant once every chunk is present
   - The model can use evidence differently at different prompt positions.
   - Misconception: `context-order-does-not-matter`

**Answer:** 1: It controls context before each model call

**Explanation:** Apply selection, ordering, and trim rules before each model call.

### context-eng.d5.q9 — mcq

**Prompt:** The 55% and 60% bars are the bot’s current…

1. Recall@k and Faithfulness scores, not the player’s grade
   - They show retrieval coverage and answer support before your choice.
2. One combined score for finding and supporting evidence
   - Recall@k and Faithfulness measure different stages.
   - Misconception: `recall-faithfulness-confused`
3. Percentage of answer words copied from the prompt
   - Faithfulness measures support, not word overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Recall@k and Faithfulness scores, not the player’s grade

**Explanation:** These are the bot’s starting scores; higher Recall@k and Faithfulness are better.

### context-eng.d5.q10 — mcq

**Prompt:** A useful context policy specifies…

1. What to select, how to order it, and what to trim
   - These rules make evidence selection and budget behavior repeatable.
2. How to fill every context window for each request
   - A full window can add irrelevant text without improving support.
   - Misconception: `more-context-better`
3. How to replace retrieved sources with model memory
   - Model memory does not replace current retrieved evidence.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: What to select, how to order it, and what to trim

**Explanation:** Apply written selection, ordering, and trim rules to each request.

## Blind-solver result

Fresh blind review: **68/68 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
