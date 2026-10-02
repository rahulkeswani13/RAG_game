# Faithfulness — content review

World: `faithfulness` · 70 items

## Level 1

### Teaching panels

**Check every factual claim** — A faithful answer makes factual claims supported by source text supplied to generation. If that text says refunds are available within 30 days, the answer can state that limit. It cannot add an unsupported courtesy credit just because the claim sounds plausible.

**Caption:** The text supplied to generation must support each factual claim.

**Visual key:** `stay-on-pages`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**Support and relevance are different** — A claim can be supported by a source yet fail to answer the user’s question. For a refund-window question, warehouse hours may be true in the same document but irrelevant. Check both source support and whether the answer addresses the request.

**Caption:** A supported answer must also address the question.

**Visual key:** `name-grounded`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### faithfulness.d1.s1 — scenario

**Prompt:** The answer adds a 14-day courtesy credit absent from the retrieved policy.

**Situation:** The user asks about the return window and a possible credit. Retrieval supplied the policy: returns are allowed within 30 days. The answer adds a 14-day courtesy credit that the policy does not mention.

**Input artifact:** Answer and context: Supplied policy: 30-day return window, no stated credit. Answer: 30 days plus a 14-day credit.

1. State the policy’s 30-day window and omit the credit.
   - **Best answer.** The answer keeps the supported window and drops the unsupported extra.
   - Evidence: Decision: State the policy’s 30-day window and omit the credit.
   - Evidence: Answer: Supplied policy states 30 days but does not offer a credit.
   - Outcome: The answer keeps the supported window and drops the unsupported extra.
2. Keep the credit because a plausible offer may help the customer even when the policy is silent.
   - Wrong answer. A helpful intention does not make an unstated offer supported.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Keep the credit because a plausible offer may help the customer.
   - Evidence: Policy: The supplied policy has no credit offer.
   - Outcome: A helpful intention does not make an unstated offer supported.
3. Include the credit while another search looks for support.
   - Wrong answer. The claim remains unsupported until evidence reaches generation.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Include the credit while another search looks for support.
   - Evidence: Answer: The current answer still has no supplied support for the credit.
   - Outcome: The claim remains unsupported until evidence reaches generation.

**Explanation:** The policy supports the return window, but it never supports the extra credit.

### faithfulness.d1.s2 — scenario

**Prompt:** The supplied context has a US return rule but no Canadian rule.

**Situation:** The user asks about a return from Canada. Search returned a US policy only, yet the answer states a confident Canadian window.

**Input artifact:** Context: The retrieved policy covers US returns; it contains no Canadian rule.

1. Report that context has no Canadian rule, then stop.
   - **Best answer.** The supplied policy cannot support a Canadian return claim.
   - Evidence: Decision: Report that context has no Canadian rule, then stop.
   - Evidence: Answer: No Canadian rule is stated; response stops.
   - Outcome: The supplied policy cannot support a Canadian return claim.
2. Apply the US window because both policies cover one product.
   - Wrong answer. A US policy does not establish the Canadian rule.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Apply the US window because both policies cover one product.
   - Evidence: Context: The supplied policy covers US returns only.
   - Outcome: A US policy does not establish the Canadian rule.
3. Use the most likely Canadian rule from model training.
   - Wrong answer. Training knowledge is outside this answer’s supplied evidence.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Decision: Use the most likely Canadian rule from model training.
   - Evidence: Answer: A likely Canadian window comes from model training.
   - Outcome: Training knowledge is outside this answer’s supplied evidence.

**Explanation:** The supplied evidence does not answer the Canadian policy question.

### faithfulness.d1.s3 — scenario

**Prompt:** A supported answer repeats warehouse hours but misses the return-window question.

**Situation:** The user asks how long they have to return an item. Context states a 30-day window and lists warehouse hours. The answer repeats the hours instead.

**Input artifact:** Query and context: The query asks for the return window; context states 30 days and warehouse hours.

1. Use the supported 30-day limit because it answers the query.
   - **Best answer.** The policy supports this limit, and it directly answers the question.
   - Evidence: Decision: Use the supported 30-day limit because it answers the query.
   - Evidence: Answer: Returns are allowed for 30 days.
   - Outcome: The policy supports this limit, and it directly answers the question.
2. Repeat the warehouse hours because the policy supports them.
   - Wrong answer. Support alone does not make an unrelated detail answer the query.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Decision: Repeat the warehouse hours because the policy supports them.
   - Evidence: Context: Warehouse hours are present; the return period is unanswered.
   - Outcome: Support alone does not make an unrelated detail answer the query.
3. State a five-day window because the user needs a direct answer.
   - Wrong answer. A direct answer still needs support from the supplied policy.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: State a five-day window because the user needs a direct answer.
   - Evidence: Answer: Five-day return window.
   - Outcome: A direct answer still needs support from the supplied policy.

**Explanation:** Source support and answering the user’s question are separate checks.

### faithfulness.d1.q1 — mcq

**Prompt:** Which details may a grounded answer include?

1. A factual claim stated or supported by supplied context
   - A grounded answer keeps each factual claim tied to context supplied to the model.
2. A likely fact from model training when context is silent
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`
3. A policy detail inferred because it sounds consistent with the source
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: A factual claim stated or supported by supplied context

**Explanation:** A grounded answer keeps each factual claim tied to context supplied to the model.

### faithfulness.d1.q2 — mcq

**Prompt:** The supplied context has no rule for the user’s question. What should the answer do?

1. Report the evidence gap and withhold the policy rule
   - When the context is silent, report the gap instead of guessing.
2. Use the model’s training data to supply the likely rule
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`
3. Apply the US policy because both regions share one product
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Report the evidence gap and withhold the policy rule

**Explanation:** When the context is silent, report the gap instead of guessing.

### faithfulness.d1.q3 — mcq

**Prompt:** Which supported answer still fails to address the user’s question?

1. It gives a supported detail unrelated to the requested return window
   - A true but unrelated detail can leave the user’s actual question unanswered.
2. It restates the supported return window and answers the question directly
   - It directly states the requested window and keeps its claim tied to policy context.
   - Misconception: `recall-faithfulness-confused`
3. It uses the source’s defined term and keeps the return-window answer clear
   - Using the policy’s defined term preserves the answer’s supported meaning.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: It gives a supported detail unrelated to the requested return window

**Explanation:** A true but unrelated detail can leave the user’s actual question unanswered.

### faithfulness.d1.q4 — mcq

**Prompt:** Why withhold a plausible policy detail missing from context?

1. Relevance does not make an unstated detail source-supported
   - Relevance and plausibility do not establish that the supplied source states a claim.
2. Common policy practice is enough to support a likely rule
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`
3. A detail is safe when it completes the user’s request
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Relevance does not make an unstated detail source-supported

**Explanation:** Relevance and plausibility do not establish that the supplied source states a claim.

### faithfulness.d1.q5 — multi

**Prompt:** Select TWO checks for a factual answer.

1. Supplied context supports every factual claim
   - A safe answer needs source support and must address the user’s question.
2. The response addresses the user’s question
   - A safe answer needs source support and must address the user’s question.
3. The claim matches what a common policy would say
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`
4. Confident wording makes a missing detail reliable
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Supplied context supports every factual claim; 2: The response addresses the user’s question

**Explanation:** A safe answer needs source support and must address the user’s question.

### faithfulness.d1.q6 — ordering

**Prompt:** A draft answer has one supported fact and one evidence gap. Put its claim checks in order.

1. Answer with supported facts and state any remaining gap
2. Read the draft answer and list its factual claims
3. Mark each listed claim as supported or unsupported
4. Read the supplied evidence for those listed claims

**Answer:** Read the draft answer and list its factual claims → Read the supplied evidence for those listed claims → Mark each listed claim as supported or unsupported → Answer with supported facts and state any remaining gap

**Explanation:** List draft claims, inspect supplied evidence, label support, then answer without guessing.

### faithfulness.d1.q7 — matching

**Prompt:** Match each answer symptom with its problem.

1. Policy credit absent from context ↔ Unsupported extra
2. Canada question, US policy only ↔ State the evidence gap
3. Supported warehouse hours, return-window question ↔ Supported detail misses the question

**Answer:** Policy credit absent from context ↔ Unsupported extra; Canada question, US policy only ↔ State the evidence gap; Supported warehouse hours, return-window question ↔ Supported detail misses the question

**Explanation:** Unsupported claims, missing evidence, and irrelevant details need different responses.

### faithfulness.d1.q8 — mcq

**Prompt:** What does retrieving more context establish about a claim already written?

1. Nothing by itself; supplied text must support the written claim
   - More results do not prove a claim unless supplied text supports it.
2. Any matching result supports every existing claim in the answer
   - Extra context helps only when it supplies relevant evidence to generation.
   - Misconception: `more-context-better`
3. A larger result set makes an unsourced claim safe to keep
   - More retrieved results cannot make the claim follow from supplied context.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 1: Nothing by itself; supplied text must support the written claim

**Explanation:** More results do not prove a claim unless supplied text supports it.

### faithfulness.d1.q9 — mcq

**Prompt:** What is the rule for factual claims in a grounded answer?

1. Use supported claims or report that evidence is missing
   - State only claims supported by context, and disclose when evidence is missing.
2. Use training knowledge when no source addresses the question
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`
3. Infer details when policy sounds consistent with the request
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Use supported claims or report that evidence is missing

**Explanation:** State only claims supported by context, and disclose when evidence is missing.

### faithfulness.d1.q10 — mcq

**Prompt:** What must be true before sending a factual answer?

1. Supplied context supports every factual claim in the answer
   - Check that supplied context supports every factual claim before sending the answer.
2. The model can rely on likely facts absent from supplied context
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`
3. Extra policy detail makes the answer more complete and useful
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Supplied context supports every factual claim in the answer

**Explanation:** Check that supplied context supports every factual claim before sending the answer.

## Level 2

### Teaching panels

**A citation must support its claim** — A citation points to the source for a claim. Check that its document identifier resolves and that the cited passage actually states the claim. A real link to the wrong passage is still weak support; a plausible-looking invented link is no citation at all.

**Caption:** Open the citation and compare the claim with its passage.

**Visual key:** `cite-span`

- Source: [Enabling Large Language Models to Generate Text with Citations](https://arxiv.org/abs/2305.14627)

**Match each claim to evidence** — For “returns within 30 days,” cite the passage that gives the 30-day limit. A citation on the paragraph is insufficient if another factual claim in that paragraph has no support. Remove or qualify unsupported claims rather than adding decorative footnotes.

**Caption:** The cited passage must support the specific statement beside it.

**Visual key:** `name-cite-claim`

- Source: [Enabling Large Language Models to Generate Text with Citations](https://arxiv.org/abs/2305.14627)

### Scenarios and questions

### faithfulness.d2.s1 — scenario

**Prompt:** The answer cites a policy that says 30 days for a 14-day claim.

**Situation:** The answer says returns are allowed for 14 days and links to the retrieved policy. That passage states a 30-day window, so the citation does not support the number.

**Input artifact:** Claim and citation: Claim: 14 days. Cited policy passage: 30 days.

1. Change the claim to 30 days or remove it.
   - **Best answer.** The cited passage supports 30 days, not the answer’s 14-day limit.
   - Evidence: Decision: Change the claim to 30 days or remove it.
   - Evidence: Claim: 14-day return window.
   - Outcome: The cited passage supports 30 days, not the answer’s 14-day limit.
2. Keep 14 days because the citation names the right policy.
   - Wrong answer. A correct document title cannot make its passage support another number.
   - Misconception: `citation-proves-support`
   - Evidence: Decision: Keep 14 days because the citation names the right policy.
   - Evidence: Citation: The linked policy passage states 30 days.
   - Outcome: A correct document title cannot make its passage support another number.
3. Add the policy title and leave the 14-day number unchanged.
   - Wrong answer. Extra citation text does not change what the passage states.
   - Misconception: `citation-proves-support`
   - Evidence: Decision: Add the policy title and leave the 14-day number unchanged.
   - Evidence: Citation: Policy title added; number remains 14 days.
   - Outcome: Extra citation text does not change what the passage states.

**Explanation:** A citation must point to text that supports the specific claim.

### faithfulness.d2.s2 — scenario

**Prompt:** One citation supports the return window but not two fee claims.

**Situation:** The answer cites one policy passage for three claims. It states a 30-day return window but says nothing about either restocking fee.

**Input artifact:** Claims and citation: One passage states a 30-day window; neither restocking fee appears there.

1. Keep the window; remove or source the two fee claims.
   - **Best answer.** The passage supports the window but contains neither fee.
   - Evidence: Decision: Keep the window; remove or source the two fee claims.
   - Evidence: Claims: 30-day window kept; unsupported fees removed.
   - Outcome: The passage supports the window but contains neither fee.
2. Keep all three claims if this is the closest policy passage.
   - Wrong answer. A nearby passage does not support fee details it never states.
   - Misconception: `citation-proves-support`
   - Evidence: Decision: Keep all three claims if this is the closest policy passage.
   - Evidence: Citation: One passage cited for all three claims.
   - Outcome: A nearby passage does not support fee details it never states.
3. Cite the whole handbook because its sections share one publisher.
   - Wrong answer. A publisher identity does not show that the handbook states either fee.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Cite the whole handbook because its sections share one publisher.
   - Evidence: Citation: Handbook title used without claim-level source text.
   - Outcome: A publisher identity does not show that the handbook states either fee.

**Explanation:** Each factual claim needs a passage that actually supports it.

### faithfulness.d2.s3 — scenario

**Prompt:** The answer contains a generated URL that does not resolve.

**Situation:** The model supplied a help-center URL that returns 404. The system has stored passage identifiers and source URLs for the retrieved policy.

**Input artifact:** Citation: The generated help-center URL returns 404; stored passage identifiers are available.

1. Replace it with the stored identifier for a supporting passage.
   - **Best answer.** A stored reference resolves and lets the reader inspect support.
   - Evidence: Decision: Replace it with the stored identifier for a supporting passage.
   - Evidence: Citation: Stored passage identifier and source URL.
   - Outcome: A stored reference resolves and lets the reader inspect support.
2. Keep the generated URL because the official host looks right even if the path may be wrong.
   - Wrong answer. A familiar domain does not make a nonexistent path resolvable.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Keep the generated URL if its domain looks familiar.
   - Evidence: URL: Generated path returns 404.
   - Outcome: A familiar domain does not make a nonexistent path resolvable.
3. Remove the citation while keeping its unsupported claim.
   - Wrong answer. Hiding a broken reference does not support the remaining claim.
   - Misconception: `citation-proves-support`
   - Evidence: Decision: Remove the citation while keeping its unsupported claim.
   - Evidence: Claim: Citation removed; claim remains in answer.
   - Outcome: Hiding a broken reference does not support the remaining claim.

**Explanation:** A citation must resolve to a real passage the reader can inspect.

### faithfulness.d2.q1 — mcq

**Prompt:** What does a useful citation provide?

1. A resolvable pointer to text supporting this specific claim
   - A citation gives readers a real passage they can inspect for claim support.
2. A link to any document in the same policy collection
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. A footnote marker whose target can be filled in later
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: A resolvable pointer to text supporting this specific claim

**Explanation:** A citation gives readers a real passage they can inspect for claim support.

### faithfulness.d2.q2 — mcq

**Prompt:** A claim cites a passage that says something different. What does the citation show?

1. It does not support the claim because the passage says 30
   - A valid link still fails when its passage contradicts the claim.
2. It proves the claim because the passage is in the refund policy
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. It can pass when the source collection is authoritative
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: It does not support the claim because the passage says 30

**Explanation:** A valid link still fails when its passage contradicts the claim.

### faithfulness.d2.q3 — mcq

**Prompt:** One passage can support three claims only when…

1. Its text provides evidence for each of the three claims
   - The cited passage must provide evidence for every claim attached to it.
2. The claims appear next to one another in the answer
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. One claim has a citation to that policy passage
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Its text provides evidence for each of the three claims

**Explanation:** The cited passage must provide evidence for every claim attached to it.

### faithfulness.d2.q4 — mcq

**Prompt:** Why is a generated citation URL unsafe to ship?

1. It may not resolve to a stored source readers can inspect
   - A fabricated path may not resolve, so readers cannot inspect the cited source.
2. A company domain proves the generated path contains policy
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`
3. A plausible URL provides enough evidence for the claim
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: It may not resolve to a stored source readers can inspect

**Explanation:** A fabricated path may not resolve, so readers cannot inspect the cited source.

### faithfulness.d2.q5 — multi

**Prompt:** Select TWO properties of a useful citation.

1. It resolves to a stored passage
   - A useful citation resolves and points to text that supports its claim.
2. Its text supports the attached claim
   - A useful citation resolves and points to text that supports its claim.
3. Its domain looks like the official help center
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`
4. A marker appears after every sentence
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: It resolves to a stored passage; 2: Its text supports the attached claim

**Explanation:** A useful citation resolves and points to text that supports its claim.

### faithfulness.d2.q6 — ordering

**Prompt:** A draft claim conflicts with a retrieved passage. Order the repair checks.

1. Remove or qualify the unsupported claim
2. Identify the factual claim in the draft answer
3. Compare the passage text with that claim
4. Locate the stored passage cited for the claim

**Answer:** Identify the factual claim in the draft answer → Locate the stored passage cited for the claim → Compare the passage text with that claim → Remove or qualify the unsupported claim

**Explanation:** Find the claim and cited passage, compare their meaning, then remove or qualify a mismatch.

### faithfulness.d2.q7 — matching

**Prompt:** Match each citation symptom with its failure.

1. 14-day claim, passage states 30 ↔ Passage does not support claim
2. Generated help URL returns 404 ↔ Reference does not resolve
3. One marker covers unrelated sentences ↔ Claim-level support is missing

**Answer:** 14-day claim, passage states 30 ↔ Passage does not support claim; Generated help URL returns 404 ↔ Reference does not resolve; One marker covers unrelated sentences ↔ Claim-level support is missing

**Explanation:** A wrong passage, an invalid URL, and a broad marker fail in different ways.

### faithfulness.d2.q8 — mcq

**Prompt:** What should a reader be able to do with a citation?

1. Open the cited passage and compare it with the claim
   - Readers should compare the claim with the text at its cited passage.
2. Assume the claim is verified once a footnote appears
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. Skip the source because retrieval selected the passage
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Open the cited passage and compare it with the claim

**Explanation:** Readers should compare the claim with the text at its cited passage.

### faithfulness.d2.q9 — mcq

**Prompt:** Why cite claims after checking their source text?

1. Readers can see which passage supports each claim
   - Citations make the supporting passage traceable but cannot prove the source is true.
2. A citation makes the source factually correct and current
   - An outdated source may support wording that is factually wrong.
   - Misconception: `retrieved-source-is-true`
3. The pointer means no one needs to inspect its text
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Readers can see which passage supports each claim

**Explanation:** Citations make the supporting passage traceable but cannot prove the source is true.

### faithfulness.d2.q10 — mcq

**Prompt:** A citation points to a passage that does not support the claim. What should you do?

1. Revise or remove the claim, then cite supporting text
   - Revise or remove a claim when its cited passage does not support it.
2. Keep it and add a second unrelated passage
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. Retain it because the original link opens successfully
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Revise or remove the claim, then cite supporting text

**Explanation:** Revise or remove a claim when its cited passage does not support it.

### faithfulness.d2.q11 — buckets

**Prompt:** Sort each citation case by whether the cited text supports the claim.

**Buckets:** 1. Supported by cited text / 2. Citation does not support claim

1. Passage states the same 30-day return window
2. Claim says 14 days; passage says 30
3. Stored identifier opens text supporting the fee
4. Citation opens a passage that omits the fee

**Answer:** Passage states the same 30-day return window → Supported by cited text; Claim says 14 days; passage says 30 → Citation does not support claim; Stored identifier opens text supporting the fee → Supported by cited text; Citation opens a passage that omits the fee → Citation does not support claim

**Explanation:** A real citation can support a claim, while a mismatch needs revision or removal.

## Level 3

### Teaching panels

**Two forms of unsupported output** — A hallucination here is a factual claim without support in the text actually supplied to the model. It may contradict that text or add a detail the text never states. A true fact from elsewhere is still unsupported in this response. A claim can also be supported by a source that is stale or wrong; support does not prove real-world correctness.

**Caption:** Contradicted and absent claims both fail source support.

**Visual key:** `two-hallucinations`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

**Separate retrieval from claim support** — Recall@k measures whether relevant evidence was retrieved. Faithfulness asks whether each generated claim is supported by the text supplied to generation. If the needed source was not retrieved, diagnose retrieval; if retrieved but left out of the prompt, diagnose source selection. A faithful answer can still be wrong when its source is stale or fail to answer the question.

**Caption:** Evidence coverage, claim support, and answering the question are distinct checks.

**Visual key:** `name-faith-scores`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### faithfulness.d3.s1 — scenario

**Prompt:** The supplied policy says 30 days; the answer says 14.

**Situation:** Search returned the relevant policy passage. It states a 30-day window, but the answer says 14 days and cites that same passage.

**Input artifact:** Answer and context: Supplied policy: 30-day return window. Answer: 14 days.

1. Classify it as a support failure; the relevant passage arrived.
   - **Best answer.** The answer contradicts a passage that was supplied to generation.
   - Evidence: Decision: Classify it as a support failure; the relevant passage arrived.
   - Evidence: Context: Supplied policy states a 30-day window.
   - Evidence: Faithfulness: Failed. Recall@k did not.
   - Outcome: The answer contradicts a passage that was supplied to generation.
2. Classify it as missing evidence and retrieve the policy again.
   - Wrong answer. Search already returned the relevant passage for this answer.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Decision: Classify it as missing evidence and retrieve the policy again.
   - Evidence: Answer: The answer changes the limit to 14 days.
   - Evidence: Claim: Still fights the passage already in the context.
   - Outcome: Search already returned the relevant passage for this answer.
3. Treat high Recall@k as enough to pass the answer despite the conflicting claim.
   - Wrong answer. Retrieved evidence can be relevant while the answer contradicts it.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Decision: Treat high Recall@k as enough to pass the answer despite the conflicting claim.
   - Evidence: Scores: Recall@k is high; Faithfulness is low.
   - Outcome: Retrieved evidence can be relevant while the answer contradicts it.

**Explanation:** The relevant evidence arrived, but the answer contradicts it.

### faithfulness.d3.s2 — scenario

**Prompt:** The answer adds a quotation absent from all supplied context.

**Situation:** The answer includes a regulator quotation that may be accurate elsewhere, but no retrieved passage or supplied context contains it.

**Input artifact:** Answer and context: The quotation appears in the answer and in none of the supplied passages.

1. Remove it until a supporting source reaches the supplied context.
   - **Best answer.** The current answer has no supplied evidence for the quotation.
   - Evidence: Decision: Remove it until a supporting source reaches the supplied context.
   - Evidence: Answer: Quotation removed until its source is supplied.
   - Outcome: The current answer has no supplied evidence for the quotation.
2. Keep it if a public search confirms the wording later.
   - Wrong answer. A later source was not part of the answer’s supplied context.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Keep it if a public search confirms the wording later.
   - Evidence: Context: No supplied passage contains the quotation.
   - Outcome: A later source was not part of the answer’s supplied context.
3. Raise retrieval depth and assume the existing answer is supported.
   - Wrong answer. More retrieved candidates do not prove this claim was supported.
   - Misconception: `topk-fixes-faithfulness`
   - Evidence: Decision: Raise retrieval depth and assume the existing answer is supported.
   - Evidence: Retrieval: More candidates; claim still unsupported in context.
   - Outcome: More retrieved candidates do not prove this claim was supported.

**Explanation:** An outside fact still lacks support when its source was not supplied.

### faithfulness.d3.s3 — scenario

**Prompt:** The answer matches an archived policy that the review marks outdated.

**Situation:** The model received an archived policy stating a 30-day return window. The review packet shows the current policy is 14 days, but that update was not supplied. The answer repeats 30 days.

**Input artifact:** Source status: Supplied archived policy: 30 days. Current approved policy: 14 days.

1. Treat the claim as context-supported but stale; retrieve current policy.
   - **Best answer.** It matches supplied text, while the approved current source shows it is wrong.
   - Evidence: Decision: Treat the claim as context-supported but stale; retrieve current policy.
   - Evidence: Supplied context: Archived policy supports 30 days.
   - Evidence: question: The timing question is answered.
   - Outcome: It matches supplied text, while the approved current source shows it is wrong.
2. Mark Faithfulness low only because the supplied source is outdated.
   - Wrong answer. Faithfulness checks supplied-context support, not current truth by itself.
   - Misconception: `recall-faithfulness-confused`
   - Evidence: Decision: Mark Faithfulness low only because the supplied source is outdated.
   - Evidence: Current policy: Approved source states 14 days.
   - Outcome: Faithfulness checks supplied-context support, not current truth by itself.
3. Ship 30 days because a real passage supports that number.
   - Wrong answer. A resolved citation does not make an outdated policy current.
   - Misconception: `retrieved-source-is-true`
   - Evidence: Decision: Ship 30 days because a real passage supports that number.
   - Evidence: Action: Retrieve the current rule before revising.
   - Outcome: A resolved citation does not make an outdated policy current.

**Explanation:** The answer follows its supplied source, but that source is outdated and the policy claim is wrong.

### faithfulness.d3.q1 — mcq

**Prompt:** A contradiction hallucination is…

1. A generated claim that conflicts with supplied source text
   - A contradiction occurs when a generated claim conflicts with supplied evidence.
2. A supported claim that does not address the user’s question
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`
3. A relevant source that search did not return
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: A generated claim that conflicts with supplied source text

**Explanation:** A contradiction occurs when a generated claim conflicts with supplied evidence.

### faithfulness.d3.q2 — mcq

**Prompt:** An unsupported hallucination is…

1. A generated factual claim absent from supplied context
   - An unsupported claim adds a factual detail absent from supplied context.
2. A claim that restates evidence the model received
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`
3. A relevant source omitted before it reached the model
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: A generated factual claim absent from supplied context

**Explanation:** An unsupported claim adds a factual detail absent from supplied context.

### faithfulness.d3.q3 — mcq

**Prompt:** Relevant evidence is missing from the context sent to generation. What should you inspect?

1. Check whether search missed it or assembly left it out
   - Search may miss a source, or context assembly may omit a retrieved passage.
2. Check whether the generator paraphrased the source too closely
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`
3. Use the retrieval score as Faithfulness’s threshold
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Check whether search missed it or assembly left it out

**Explanation:** Search may miss a source, or context assembly may omit a retrieved passage.

### faithfulness.d3.q4 — mcq

**Prompt:** A factually correct sentence still fails Faithfulness when…

1. The supplied context does not support the sentence
   - Faithfulness checks claims against the context supplied for this answer.
2. A reviewer recognizes the fact from another source
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`
3. The answer includes a citation marker after the sentence
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: The supplied context does not support the sentence

**Explanation:** Faithfulness checks claims against the context supplied for this answer.

### faithfulness.d3.q5 — multi

**Prompt:** Select TWO unsupported-output patterns named at this level.

1. The answer contradicts a passage it received
   - Contradictions and claims absent from context are both support failures.
2. The answer adds a claim no supplied passage states
   - Contradictions and claims absent from context are both support failures.
3. The answer is supported but misses the user’s question
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`
4. The answer paraphrases a supplied claim without changing its meaning
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: The answer contradicts a passage it received; 2: The answer adds a claim no supplied passage states

**Explanation:** Contradictions and claims absent from context are both support failures.

### faithfulness.d3.q6 — ordering

**Prompt:** Trace an incorrect claim through the evidence path in order.

1. Compare the claim with the source supplied to generation
2. Check whether search returned the required source
3. Assign the failure stage from the observations
4. Check whether assembly put that source in the final context

**Answer:** Check whether search returned the required source → Check whether assembly put that source in the final context → Compare the claim with the source supplied to generation → Assign the failure stage from the observations

**Explanation:** Trace a required source through retrieval and assembly before comparing the generated claim.

### faithfulness.d3.q7 — matching

**Prompt:** Match Recall@k, Faithfulness, and source currency to the question each answers.

1. Recall@k ↔ Did search return relevant evidence?
2. Faithfulness ↔ Do claims follow supplied context?
3. Outdated source ↔ Can support a claim that is factually wrong

**Answer:** Recall@k ↔ Did search return relevant evidence?; Faithfulness ↔ Do claims follow supplied context?; Outdated source ↔ Can support a claim that is factually wrong

**Explanation:** Coverage, supplied-context support, and source freshness answer different questions.

### faithfulness.d3.q8 — mcq

**Prompt:** Calling every poor answer a hallucination hides…

1. Whether retrieval, assembly, support, or relevance failed
   - Different stages require different diagnoses before choosing a system fix.
2. Whether any footnote appeared beside the sentence
   - A citation mark or link does not show this passage supports the claim.
   - Misconception: `citation-proves-support`
3. Whether the answer reused the source’s exact wording
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Whether retrieval, assembly, support, or relevance failed

**Explanation:** Different stages require different diagnoses before choosing a system fix.

### faithfulness.d3.q9 — mcq

**Prompt:** Faithfulness does not measure…

1. Whether the answer addresses the user’s question
   - Faithfulness checks source support, while question relevance is a separate quality.
2. Whether claims follow from supplied context
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`
3. Whether a generated claim contradicts its evidence
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Whether the answer addresses the user’s question

**Explanation:** Faithfulness checks source support, while question relevance is a separate quality.

### faithfulness.d3.q10 — mcq

**Prompt:** Hallucination in this world means…

1. A generated claim that contradicts or exceeds supplied evidence
   - Here, hallucination means a factual claim conflicts with or exceeds context.
2. A supported answer that the user finds incomplete or irrelevant
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`
3. A needed source that search did not return
   - Coverage, claim support, and relevance measure different parts of the answer.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: A generated claim that contradicts or exceeds supplied evidence

**Explanation:** Here, hallucination means a factual claim conflicts with or exceeds context.

### faithfulness.d3.q12 — hunt

**Prompt:** Three claims are compared with supplied context. Select the unsupported one.

**Context:** The product launched in 2013. / The Pro plan includes priority support. / Refunds process in 5 business days after warehouse arrival.

1. The product launched in 2013.
2. Pro includes priority support.
3. Pro includes a dedicated success manager.

**Answer:** 3: Pro includes a dedicated success manager.

**Explanation:** No supplied passage mentions a dedicated success manager for Pro.
**Tags:** `faithfulness`

### faithfulness.d3.q13 — judge

**Prompt:** Compare two answers with the same supplied policy context. Which is supported?

**Context:** The return policy states refunds process within 5 business days after the return arrives at the warehouse.

1. A: Refunds process within 5 business days after the return reaches the warehouse.
2. B: Refunds process within 5 business days and include a courtesy store credit.

**Answer:** A: A matches the policy; B adds an unsupported store credit.

**Explanation:** Answer A restates the policy; answer B adds a credit absent from context.
**Tags:** `faithfulness`

## Level 4

### Teaching panels

**Use a judge with the source text** — A judge model is a second model that checks each answer claim against the text supplied to generation. Give it the claim and source passage, then compare a sample of verdicts with human review of the same evidence. Position bias means answer order changes its verdict; fluency bias means polished unsupported prose gets credit. A confident score is not proof of support.

**Caption:** Claim plus source text go to the judge; humans check a sample.

**Visual key:** `judge-rubric`

- Source: [Research on automated RAG evaluation](https://arxiv.org/abs/2309.15217)

**Budget and check the judge** — RAGAS (Retrieval Augmented Generation Assessment) is a published framework with separate measures for retrieved context and faithful generation. A model-based support check adds latency and cost. Sample its judgments, review errors, and measure the extra work before relying on its score.

**Caption:** Use claim-level checks and validate the judge against reviewed examples.

**Visual key:** `judge-budget`

- Source: [Ragas: Automated Evaluation of Retrieval Augmented Generation](https://arxiv.org/abs/2309.15217)
- Source: [Large Language Models are not Fair Evaluators](https://arxiv.org/abs/2305.17926)

### Scenarios and questions

### faithfulness.d4.s1 — scenario

**Prompt:** A model evaluator approves fluent answers with unsupported policy details.

**Situation:** The evaluator gives high scores to polished answers, including an invented credit. Its prompt contains neither the retrieved policy nor a claim-support rubric.

**Input artifact:** Evaluator input: High scores; no source text or claim-support instructions were supplied.

1. Provide the retrieved policy and ask for support per claim.
   - **Best answer.** The judge can compare claims with evidence only when it receives both.
   - Evidence: Decision: Provide the retrieved policy and ask for support per claim.
   - Evidence: Judge input: Policy context and a per-claim support rubric.
   - Outcome: The judge can compare claims with evidence only when it receives both.
2. Trust its score because a larger model reviewed the answer.
   - Wrong answer. Model size does not show whether a claim follows from the source.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Trust its score because a larger model reviewed the answer.
   - Evidence: Judge output: Unsupported credit is flagged for blocking.
   - Outcome: Model size does not show whether a claim follows from the source.
3. Score every live answer for helpful tone and use that result.
   - Wrong answer. Tone measures a different quality from support by retrieved context.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: Score every live answer for helpful tone and use that result.
   - Evidence: Judge output: Tone score passes an unsupported credit.
   - Evidence: Claim: The invented credit can still pass.
   - Outcome: Tone measures a different quality from support by retrieved context.

**Explanation:** A judge needs source text and a claim-level support rubric to assess Faithfulness.

### faithfulness.d4.s2 — scenario

**Prompt:** The evaluator changes its preferred answer when option order flips.

**Situation:** Two answers use the same policy evidence. Swapping their A/B positions reverses the evaluator’s verdict, so list position may be driving the result.

**Input artifact:** Pairwise evaluation: The preferred answer changes when A and B positions are swapped.

1. Evaluate both answer orders and flag verdicts that flip.
   - **Best answer.** A changed verdict under a simple swap reveals order sensitivity.
   - Evidence: Decision: Evaluate both answer orders and flag verdicts that flip.
   - Evidence: Run A: Candidate one appears first and wins.
   - Outcome: A changed verdict under a simple swap reveals order sensitivity.
2. Keep one fixed order and accept the evaluator’s winner because both candidates use the same evidence.
   - Wrong answer. A fixed ordering leaves the observed position effect undetected.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Keep one fixed order and accept the evaluator’s winner.
   - Evidence: Run B: Candidate two appears first and wins.
   - Outcome: A fixed ordering leaves the observed position effect undetected.
3. Remove the source passages so order has less influence.
   - Wrong answer. Removing evidence prevents the judge from checking claim support.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Remove the source passages so order has less influence.
   - Evidence: Judge input: Sources removed; support cannot be assessed.
   - Evidence: Verdict: No longer about support.
   - Outcome: Removing evidence prevents the judge from checking claim support.

**Explanation:** A position-sensitive verdict may reflect order bias rather than claim support.

### faithfulness.d4.s3 — scenario

**Prompt:** Judging every request doubled response time and serving cost.

**Situation:** The judge adds a model call to every request, while reviewed samples show no quality gain for routine cases. With the judge on, the bot takes 1.8 seconds and costs $2.00 per 1,000 requests, double the prior baseline.

**Input artifact:** Serving measurements: Current bot with judge: 1.8 seconds and $2.00 per 1,000 requests; prior baseline: 0.9 seconds and $1.00.

1. Check citation IDs on every answer and sample claim support with the judge.
   - **Best answer.** Citation IDs catch broken references, while sampled claim checks test support at lower cost.
   - Evidence: Decision: Check citation IDs on every answer and sample claim support with the judge.
   - Evidence: Every answer: Citation ID checked against supplied context; claim support checked on a judge sample.
   - Evidence: Wait and bill: Lower.
   - Outcome: Broken citation IDs are caught on every answer; sampled claim checks reduce judge cost.
2. Keep judging every request because its score looks consistent.
   - Wrong answer. A stable score does not justify doubled cost without measured gain.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Keep judging every request because its score looks consistent.
   - Evidence: Sample: Judge still reviews every request.
   - Evidence: Bill: Still double the prior baseline.
   - Outcome: A stable score does not justify doubled cost without measured gain.
3. Turn off citation checks and rely on sampled judgments alone.
   - Wrong answer. Judge samples cannot catch broken citation IDs on unsampled answers.
   - Misconception: `citation-proves-support`
   - Evidence: Decision: Turn off citation checks and rely on sampled judgments alone.
   - Evidence: Every answer: No citation check between judge samples.
   - Evidence: Check: No citation check either.
   - Outcome: Judge samples cannot catch broken citation IDs on unsampled answers.

**Explanation:** Keep inexpensive checks on each response and sample the higher-cost judge.

### faithfulness.d4.q1 — mcq

**Prompt:** A model-based judge for Faithfulness is…

1. A second model comparing answer claims with supplied context
   - A judge compares answer claims with supplied context; RAGAS is one evaluation framework.
2. The answer model rating its draft without seeing context
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. A dashboard reporting a score without claim-level evidence
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`

**Answer:** 1: A second model comparing answer claims with supplied context

**Explanation:** A judge compares answer claims with supplied context; RAGAS is one evaluation framework.

### faithfulness.d4.q2 — mcq

**Prompt:** A useful judge prompt must include…

1. Supplied context and a rubric asking for claim support
   - The judge needs source evidence and a clear rubric for claim support.
2. Only the user question so judging uses fewer tokens
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. A request for one overall helpfulness score
   - A plausible or relevant detail still needs support in supplied context.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Supplied context and a rubric asking for claim support

**Explanation:** The judge needs source evidence and a clear rubric for claim support.

### faithfulness.d4.q3 — mcq

**Prompt:** Position bias means the judge…

1. Favors whichever answer appears first despite identical evidence
   - Position bias occurs when answer order influences the judge’s preference.
2. Treats fluent unsupported claims as source-supported
   - Fluency does not show whether supplied context supports a claim.
   - Misconception: `judge-without-position-check`
3. Measures retrieval coverage instead of claim support
   - Retrieval coverage and answer support are separate evaluation questions.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Favors whichever answer appears first despite identical evidence

**Explanation:** Position bias occurs when answer order influences the judge’s preference.

### faithfulness.d4.q4 — mcq

**Prompt:** A judge rewards an answer for relevance. Why is that not a Faithfulness result?

1. Relevance does not show that supplied context supports each claim
   - A relevant response can still include claims the supplied context does not support.
2. A relevant answer necessarily cites every source passage
   - Relevance and source citation are separate; a citation alone cannot prove support.
   - Misconception: `citation-proves-support`
3. A relevance score measures whether search found all evidence
   - Search coverage asks what retrieval found; Faithfulness checks claims against supplied context.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Relevance does not show that supplied context supports each claim

**Explanation:** A relevance judgment can accept a claim that supplied context does not support.

### faithfulness.d4.q5 — multi

**Prompt:** Select TWO output biases that can distort a judge’s source-support verdict.

1. It prefers whichever answer appears first
   - Order effects and fluency bias can distort support verdicts despite a rubric.
2. It rewards fluent detail without checking source support
   - Order effects and fluency bias can distort support verdicts despite a rubric.
3. It is accepted without checking against reviewed examples
   - Skipping validation against reviewed examples is a process failure, not behavior in a judge verdict.
   - Misconception: `judge-without-position-check`
4. Its extra model call adds no latency or serving cost
   - An online judge call adds serving work that should be measured.
   - Misconception: `hybrid-parallel-is-free`

**Answer:** 1: It prefers whichever answer appears first; 2: It rewards fluent detail without checking source support

**Explanation:** Order effects and fluency bias can distort support verdicts despite a rubric.

### faithfulness.d4.q6 — ordering

**Prompt:** Put a model-based support evaluation in order.

1. Review the judge’s support verdicts
2. Provide the supplied context to the judge
3. Swap answer order when comparing candidates
4. Ask for a support decision for each claim

**Answer:** Provide the supplied context to the judge → Ask for a support decision for each claim → Swap answer order when comparing candidates → Review the judge’s support verdicts

**Explanation:** Provide evidence, request per-claim verdicts, test order effects, then review results.

### faithfulness.d4.q7 — matching

**Prompt:** Match each judge failure with a mitigation.

1. One score with no evidence trail ↔ Ask for support per claim
2. Winner flips when positions swap ↔ Evaluate both answer orders
3. Judge calls double serving cost ↔ Sample after reviewed validation

**Answer:** One score with no evidence trail ↔ Ask for support per claim; Winner flips when positions swap ↔ Evaluate both answer orders; Judge calls double serving cost ↔ Sample after reviewed validation

**Explanation:** A support rubric, order check, and sampling plan address different risks.

### faithfulness.d4.q8 — mcq

**Prompt:** What do latency and cost on a judge path measure?

1. Bot response time and serving cost, including the judge call
   - These are the current bot’s response time and cost per 1,000 requests; lower is better.
2. Only generation time and cost because judging is offline
   - An online judge call adds response time and serving cost.
   - Misconception: `hybrid-parallel-is-free`
3. A learner’s passing score and number of reviewed examples
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`

**Answer:** 1: Bot response time and serving cost, including the judge call

**Explanation:** These are the current bot’s response time and cost per 1,000 requests; lower is better.

### faithfulness.d4.q9 — mcq

**Prompt:** How can a judge’s support verdict be checked?

1. Compare sample verdicts with human review of the same claims and sources
   - Human review can catch support errors in the judge’s verdicts.
2. Trust the judge’s confidence score for every verdict
   - A confidence score does not replace checking source support.
   - Misconception: `judge-without-position-check`
3. Review only answers whose wording already sounds convincing
   - Fluent wording can hide a claim missing from the source.
   - Misconception: `plausibility-is-support`

**Answer:** 1: Compare sample verdicts with human review of the same claims and sources

**Explanation:** Human review checks whether the judge agrees with the supplied source text.

### faithfulness.d4.q10 — mcq

**Prompt:** A high judge score is insufficient when…

1. A required citation is missing or its passage does not support the claim
   - A score cannot repair a missing citation or a passage that fails to support its claim.
2. The judge reviewed a measured sample rather than every answer
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. The supported answer uses a short sentence instead of a paragraph
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: A required citation is missing or its passage does not support the claim

**Explanation:** A score cannot repair a missing citation or a passage that fails to support its claim.

### faithfulness.d4.q11 — hunt

**Prompt:** The supplied context says the product launched in 2013. Select the claim that contradicts it.

**Context:** The product launched in 2013. / Priority support is included on Pro. / Refunds take 5 business days.

1. The product launched in 2013.
2. Pro includes priority support.
3. The product launched in 2011.

**Answer:** 3: The product launched in 2011.

**Explanation:** The 2011 claim conflicts directly with the supplied 2013 launch statement.
**Tags:** `faithfulness`

### faithfulness.d4.q12 — judge

**Prompt:** The supplied context is empty. Which answer should the guard allow?

**Context:** No policy passage reached generation for this question.

1. A: I have no supplied policy evidence, so I cannot state a return window.
2. B: International returns are accepted within 14 days with a courtesy credit.

**Answer:** A: A reports the evidence gap; B invents a window and a credit.

**Explanation:** With no policy evidence, a factual return window must not be invented.
**Tags:** `faithfulness`

## Level 5

### Teaching panels

**Stop when evidence is missing** — A cite-or-stop guard refuses a factual answer when retrieval provides no supporting passage. When passages are present, require citations that resolve and support their claims. A high judge score cannot substitute for a missing or unrelated source.

**Caption:** Missing evidence means decline the unsupported claim.

**Visual key:** `cite-or-stop-guard`

- Source: [Enabling Large Language Models to Generate Text with Citations](https://arxiv.org/abs/2305.14627)

**Layer checks at answer time** — Check citation identifiers and cited passages for every answer, then sample model-based support judgments on selected cases. Block or revise answers when a check finds an unsupported claim. Track false positives and false negatives so the guard remains useful.

**Caption:** Check citations on every answer and sample deeper support reviews.

**Visual key:** `guard-stack`

- Source: [Enabling Large Language Models to Generate Text with Citations](https://arxiv.org/abs/2305.14627)
- Source: [Ragas: Automated Evaluation of Retrieval Augmented Generation](https://arxiv.org/abs/2309.15217)

### Scenarios and questions

### faithfulness.d5.s1 — scenario

**Prompt:** The judge score is 0.94, but the answer has no citations.

**Situation:** The answer makes factual policy claims and has no source references. A high evaluator score cannot show which supplied passage supports each claim.

**Input artifact:** Answer check: Judge score 0.94; no claim-level citations are present.

1. Block the answer until claims have supporting citations.
   - **Best answer.** Readers need a source reference to inspect each policy claim.
   - Evidence: Decision: Block the answer until claims have supporting citations.
   - Evidence: Judge: Score is 0.94.
   - Outcome: Readers need a source reference to inspect each policy claim.
2. Ship on the score and add citations after a user asks.
   - Wrong answer. Users receive the untraceable claims before citations are added.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Ship on the score and add citations after a user asks.
   - Evidence: Citations: No references identify supplied evidence.
   - Outcome: Users receive the untraceable claims before citations are added.
3. Raise the score threshold and keep citation checks disabled.
   - Wrong answer. A stricter score cannot provide a missing source pointer.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Raise the score threshold and keep citation checks disabled.
   - Evidence: Ship gate: Higher score; citation validation remains disabled.
   - Outcome: A stricter score cannot provide a missing source pointer.

**Explanation:** A high judge score cannot replace a citation readers can inspect.

### faithfulness.d5.s2 — scenario

**Prompt:** Empty context still produces a confident policy answer.

**Situation:** The generator has no policy passage but continues to state a return window. The answer-time path has no rule for withholding unsupported claims.

**Input artifact:** Supplied context: No policy passage reached the model; the answer states a return window.

1. Block the policy claim and return a clear evidence gap.
   - **Best answer.** No supplied passage supports a return window in this case.
   - Evidence: Decision: Block the policy claim and return a clear evidence gap.
   - Evidence: Context: No policy passage reached generation.
   - Outcome: No supplied passage supports a return window in this case.
2. Add cautious wording to the return-window guess without checking a source.
   - Wrong answer. A cautious tone does not supply evidence for the return window.
   - Misconception: `plausibility-is-support`
   - Evidence: Decision: The answer still states a return window with cautious wording.
   - Evidence: Guard: No evidence check runs; the unsupported guess still ships.
   - Outcome: Cautious wording does not supply policy evidence.
3. Let a nightly evaluator flag the claim after it ships.
   - Wrong answer. A later review cannot prevent users from seeing the unsupported claim.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Let a nightly evaluator flag the claim after it ships.
   - Evidence: Review: Nightly evaluator runs after response delivery.
   - Outcome: A later review cannot prevent users from seeing the unsupported claim.

**Explanation:** When no evidence arrives, the guard should withhold the factual claim.

### faithfulness.d5.s3 — scenario

**Prompt:** Design low-cost checks for every answer and deeper review for risky cases.

**Situation:** Full model judging exceeded the wait budget. Citation identifiers can be checked cheaply; semantic support review costs more and matters most on high-risk policy answers.

**Input artifact:** Guard requirements: Resolve citation IDs on every answer; sample deeper claim-support review on risky cases.

1. Check citation IDs on every answer; sample judges on risky cases.
   - **Best answer.** The broad check validates references while sampling limits model-call cost.
   - Evidence: Decision: Check citation IDs on every answer; sample judges on risky cases.
   - Evidence: Every answer: Citation ID resolves to supplied context.
   - Evidence: Wait and bill: Lower than judging everything.
   - Outcome: The broad check validates references while sampling limits model-call cost.
2. Judge every answer and remove the inexpensive reference check because the judge score covers both.
   - Wrong answer. Full judging costs more and should still validate citation identifiers.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Judge every answer and remove the inexpensive reference check.
   - Evidence: Risk sample: Judge checks selected claims against cited passages.
   - Evidence: Wait and bill: Much higher.
   - Outcome: Full judging costs more and should still validate citation identifiers.
3. Disable both checks and ask reviewers to catch policy errors.
   - Wrong answer. Manual review after delivery cannot guard every answer at generation time.
   - Misconception: `judge-without-position-check`
   - Evidence: Decision: Disable both checks and ask reviewers to catch policy errors.
   - Evidence: Every answer: Neither references nor support are checked.
   - Evidence: Wait and bill: Lower.
   - Outcome: Manual review after delivery cannot guard every answer at generation time.

**Explanation:** Use a cheap reference check broadly and sampled model review for harder cases.

### faithfulness.d5.q1 — mcq

**Prompt:** What does an answer-time guard do?

1. Blocks unsupported claims or returns an evidence gap
   - An answer-time guard blocks claims that fail support checks before delivery.
2. Reports quality after unsupported claims have shipped
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. Asks the generator to sound cautious without checking sources
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Blocks unsupported claims or returns an evidence gap

**Explanation:** An answer-time guard blocks claims that fail support checks before delivery.

### faithfulness.d5.q2 — mcq

**Prompt:** No policy passage reaches generation. What should the guard do?

1. Withhold the factual rule and report the missing evidence
   - No supplied source supports the rule, so the answer should report the gap.
2. Use training knowledge to fill in the likely policy
   - Training knowledge or a prompt cannot supply source evidence missing from context.
   - Misconception: `prompt-replaces-retrieval`
3. Raise the judge threshold and ship only a high score
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`

**Answer:** 1: Withhold the factual rule and report the missing evidence

**Explanation:** No supplied source supports the rule, so the answer should report the gap.

### faithfulness.d5.q3 — mcq

**Prompt:** The judge score is 0.94, but no claim has a citation. What should happen?

1. Block until claims have traceable support
   - Readers cannot inspect the evidence for factual claims without traceable references.
2. Pass once the score clears the chosen threshold
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. Pass because retrieval returned relevant passages, even though none is cited
   - Retrieval alone does not make each generated claim traceable to support.
   - Misconception: `recall-faithfulness-confused`

**Answer:** 1: Block until claims have traceable support

**Explanation:** Readers cannot inspect the evidence for factual claims without traceable references.

### faithfulness.d5.q4 — mcq

**Prompt:** Which inexpensive check can run on each answer?

1. Verify citation IDs resolve to context supplied to generation
   - A citation identifier can be checked against the context supplied to generation.
2. Ask a large model to judge every claim on all traffic
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. Check whether sentences resemble the source wording
   - Faithfulness checks meaning against context, not exact wording overlap.
   - Misconception: `faithfulness-is-word-overlap`

**Answer:** 1: Verify citation IDs resolve to context supplied to generation

**Explanation:** A citation identifier can be checked against the context supplied to generation.

### faithfulness.d5.q5 — multi

**Prompt:** Select TWO layers for a practical answer guard.

1. Withhold factual claims when no supporting source is supplied
   - A stop path handles absent evidence; valid references let readers inspect support.
2. Require factual claims to carry valid source references
   - A stop path handles absent evidence; valid references let readers inspect support.
3. Pass answers whenever a judge score clears its threshold
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
4. Add one bibliography entry for the answer without linking it to individual claims
   - A general source list does not show which passage supports each claim.
   - Misconception: `citation-proves-support`

**Answer:** 1: Withhold factual claims when no supporting source is supplied; 2: Require factual claims to carry valid source references

**Explanation:** A stop path handles absent evidence; valid references let readers inspect support.

### faithfulness.d5.q6 — ordering

**Prompt:** Put the answer-time guard layers in order.

1. Block or revise when a required check fails
2. Write claims supported by context or report a gap
3. Sample judge review for selected risky cases
4. Verify citation IDs resolve to supplied context

**Answer:** Write claims supported by context or report a gap → Verify citation IDs resolve to supplied context → Sample judge review for selected risky cases → Block or revise when a required check fails

**Explanation:** Write or withhold claims, validate references, sample review, then block failures.

### faithfulness.d5.q7 — matching

**Prompt:** Match each answer risk with the guard that addresses it.

1. No relevant context reached generation ↔ Return the evidence gap
2. Citation ID is absent from supplied context ↔ Block or revise the answer
3. Judge score is high but unchecked ↔ Review it against cited evidence

**Answer:** No relevant context reached generation ↔ Return the evidence gap; Citation ID is absent from supplied context ↔ Block or revise the answer; Judge score is high but unchecked ↔ Review it against cited evidence

**Explanation:** Missing evidence calls for a stop; invalid references need a source check.

### faithfulness.d5.q8 — mcq

**Prompt:** Why must a guard act before the answer is sent?

1. A later evaluator cannot prevent users from seeing the claim
   - Post-response evaluation can identify a failure only after users see the answer.
2. Send the answer and let a later judge score flag unsupported claims
   - A later score can find a failure but cannot prevent initial exposure.
   - Misconception: `judge-without-position-check`
3. Send a fluent draft while citation review runs after delivery
   - Fluency does not protect the reader before evidence review.
   - Misconception: `plausibility-is-support`

**Answer:** 1: A later evaluator cannot prevent users from seeing the claim

**Explanation:** Post-response evaluation can identify a failure only after users see the answer.

### faithfulness.d5.q9 — mcq

**Prompt:** The map shows 55% Recall@k and 60% Faithfulness. These are…

1. The current bot’s baseline scores, not your grade
   - These percentages describe the bot’s baseline before the player changes its configuration.
2. A learner target that must be reached to clear the level
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. Proof that the answer-time guard already works
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`

**Answer:** 1: The current bot’s baseline scores, not your grade

**Explanation:** These percentages describe the bot’s baseline before the player changes its configuration.

### faithfulness.d5.q10 — mcq

**Prompt:** Which design best combines the guard layers taught here?

1. Report evidence gaps, validate citations, and review risky claims
   - Combine evidence-gap handling, citation checks, and targeted review of risky claims.
2. Ship high judge scores and attach citations when requested
   - A judge score cannot replace checking its evidence against the source.
   - Misconception: `judge-without-position-check`
3. Replace source checks with a larger generation model
   - A larger model cannot supply evidence absent from its context.
   - Misconception: `bigger-llm-fixes-retrieval`

**Answer:** 1: Report evidence gaps, validate citations, and review risky claims

**Explanation:** Combine evidence-gap handling, citation checks, and targeted review of risky claims.

## Blind-solver result

Fresh blind review: **70/70 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
