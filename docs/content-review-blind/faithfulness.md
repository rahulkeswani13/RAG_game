# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Check every factual claim** — A faithful answer makes factual claims supported by source text supplied to generation. If that text says refunds are available within 30 days, the answer can state that limit. It cannot add an unsupported courtesy credit just because the claim sounds plausible.

**Caption:** The text supplied to generation must support each factual claim.

**Support and relevance are different** — A claim can be supported by a source yet fail to answer the user’s question. For a refund-window question, warehouse hours may be true in the same document but irrelevant. Check both source support and whether the answer addresses the request.

**Caption:** A supported answer must also address the question.

### Scenarios and questions

### faithfulness.d1.s1 — scenario

**Prompt:** The answer adds a 14-day courtesy credit absent from the retrieved policy.

**Answer format:** One displayed option number.

**Situation:** The user asks about the return window and a possible credit. Retrieval supplied the policy: returns are allowed within 30 days. The answer adds a 14-day courtesy credit that the policy does not mention.

**Input artifact:** Answer and context: Supplied policy: 30-day return window, no stated credit. Answer: 30 days plus a 14-day credit.

1. Keep the credit because a plausible offer may help the customer even when the policy is silent.
2. State the policy’s 30-day window and omit the credit.
3. Include the credit while another search looks for support.

### faithfulness.d1.s2 — scenario

**Prompt:** The supplied context has a US return rule but no Canadian rule.

**Answer format:** One displayed option number.

**Situation:** The user asks about a return from Canada. Search returned a US policy only, yet the answer states a confident Canadian window.

**Input artifact:** Context: The retrieved policy covers US returns; it contains no Canadian rule.

1. Apply the US window because both policies cover one product.
2. Report that context has no Canadian rule, then stop.
3. Use the most likely Canadian rule from model training.

### faithfulness.d1.s3 — scenario

**Prompt:** A supported answer repeats warehouse hours but misses the return-window question.

**Answer format:** One displayed option number.

**Situation:** The user asks how long they have to return an item. Context states a 30-day window and lists warehouse hours. The answer repeats the hours instead.

**Input artifact:** Query and context: The query asks for the return window; context states 30 days and warehouse hours.

1. Repeat the warehouse hours because the policy supports them.
2. Use the supported 30-day limit because it answers the query.
3. State a five-day window because the user needs a direct answer.

### faithfulness.d1.q1 — mcq

**Prompt:** Which details may a grounded answer include?

**Answer format:** One displayed option number.

1. A policy detail inferred because it sounds consistent with the source
2. A likely fact from model training when context is silent
3. A factual claim stated or supported by supplied context

### faithfulness.d1.q2 — mcq

**Prompt:** The supplied context has no rule for the user’s question. What should the answer do?

**Answer format:** One displayed option number.

1. Use the model’s training data to supply the likely rule
2. Report the evidence gap and withhold the policy rule
3. Apply the US policy because both regions share one product

### faithfulness.d1.q3 — mcq

**Prompt:** Which supported answer still fails to address the user’s question?

**Answer format:** One displayed option number.

1. It restates the supported return window and answers the question directly
2. It uses the source’s defined term and keeps the return-window answer clear
3. It gives a supported detail unrelated to the requested return window

### faithfulness.d1.q4 — mcq

**Prompt:** Why withhold a plausible policy detail missing from context?

**Answer format:** One displayed option number.

1. Relevance does not make an unstated detail source-supported
2. A detail is safe when it completes the user’s request
3. Common policy practice is enough to support a likely rule

### faithfulness.d1.q5 — multi

**Prompt:** Select TWO checks for a factual answer.

**Answer format:** All correct displayed option numbers, comma separated.

1. Supplied context supports every factual claim
2. Confident wording makes a missing detail reliable
3. The claim matches what a common policy would say
4. The response addresses the user’s question

### faithfulness.d1.q6 — ordering

**Prompt:** This answer has one supported fact and one evidence gap. Put the response checks in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Identify the unsupported part that must be withheld
2. Read the evidence supplied to the model
3. Identify the fact supported by that evidence
4. Answer with the supported fact and state the remaining gap

### faithfulness.d1.q7 — matching

**Prompt:** Match each answer symptom with its problem.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Policy credit absent from context
2. Canada question, US policy only
3. Supported warehouse hours, return-window question

**Right terms:**
1. Unsupported extra
2. Supported detail misses the question
3. State the evidence gap

### faithfulness.d1.q8 — mcq

**Prompt:** What does retrieving more context establish about a claim already written?

**Answer format:** One displayed option number.

1. A larger result set makes an unsourced claim safe to keep
2. Any matching result supports every existing claim in the answer
3. Nothing by itself; supplied text must support the written claim

### faithfulness.d1.q9 — mcq

**Prompt:** What is the rule for factual claims in a grounded answer?

**Answer format:** One displayed option number.

1. Use training knowledge when no source addresses the question
2. Infer details when policy sounds consistent with the request
3. Use supported claims or report that evidence is missing

### faithfulness.d1.q10 — mcq

**Prompt:** What must be true before sending a factual answer?

**Answer format:** One displayed option number.

1. Extra policy detail makes the answer more complete and useful
2. The model can rely on likely facts absent from supplied context
3. Supplied context supports every factual claim in the answer

## Level 2

### Teaching panels

**A citation must support its claim** — A citation points to the source for a claim. Check that its document identifier resolves and that the cited passage actually states the claim. A real link to the wrong passage is still weak support; a plausible-looking invented link is no citation at all.

**Caption:** Open the citation and compare the claim with its passage.

**Match each claim to evidence** — For “returns within 30 days,” cite the passage that gives the 30-day limit. A citation on the paragraph is insufficient if another factual claim in that paragraph has no support. Remove or qualify unsupported claims rather than adding decorative footnotes.

**Caption:** The cited passage must support the specific statement beside it.

### Scenarios and questions

### faithfulness.d2.s1 — scenario

**Prompt:** The answer cites a policy that says 30 days for a 14-day claim.

**Answer format:** One displayed option number.

**Situation:** The answer says returns are allowed for 14 days and links to the retrieved policy. That passage states a 30-day window, so the citation does not support the number.

**Input artifact:** Claim and citation: Claim: 14 days. Cited policy passage: 30 days.

1. Add the policy title and leave the 14-day number unchanged.
2. Change the claim to 30 days or remove it.
3. Keep 14 days because the citation names the right policy.

### faithfulness.d2.s2 — scenario

**Prompt:** One citation supports the return window but not two fee claims.

**Answer format:** One displayed option number.

**Situation:** The answer cites one policy passage for three claims. It states a 30-day return window but says nothing about either restocking fee.

**Input artifact:** Claims and citation: One passage states a 30-day window; neither restocking fee appears there.

1. Keep all three claims if this is the closest policy passage.
2. Cite the whole handbook because its sections share one publisher.
3. Keep the window; remove or source the two fee claims.

### faithfulness.d2.s3 — scenario

**Prompt:** The answer contains a generated URL that does not resolve.

**Answer format:** One displayed option number.

**Situation:** The model supplied a help-center URL that returns 404. The system has stored passage identifiers and source URLs for the retrieved policy.

**Input artifact:** Citation: The generated help-center URL returns 404; stored passage identifiers are available.

1. Remove the citation while keeping its unsupported claim.
2. Keep the generated URL because the official host looks right even if the path may be wrong.
3. Replace it with the stored identifier for a supporting passage.

### faithfulness.d2.q1 — mcq

**Prompt:** What does a useful citation provide?

**Answer format:** One displayed option number.

1. A resolvable pointer to text supporting this specific claim
2. A link to any document in the same policy collection
3. A footnote marker whose target can be filled in later

### faithfulness.d2.q2 — mcq

**Prompt:** A claim cites a passage that says something different. What does the citation show?

**Answer format:** One displayed option number.

1. It does not support the claim because the passage says 30
2. It proves the claim because the passage is in the refund policy
3. It can pass when the source collection is authoritative

### faithfulness.d2.q3 — mcq

**Prompt:** One passage can support three claims only when…

**Answer format:** One displayed option number.

1. Its text provides evidence for each of the three claims
2. The claims appear next to one another in the answer
3. One claim has a citation to that policy passage

### faithfulness.d2.q4 — mcq

**Prompt:** Why is a generated citation URL unsafe to ship?

**Answer format:** One displayed option number.

1. A company domain proves the generated path contains policy
2. It may not resolve to a stored source readers can inspect
3. A plausible URL provides enough evidence for the claim

### faithfulness.d2.q5 — multi

**Prompt:** Select TWO properties of a useful citation.

**Answer format:** All correct displayed option numbers, comma separated.

1. Its text supports the attached claim
2. Its domain looks like the official help center
3. A marker appears after every sentence
4. It resolves to a stored passage

### faithfulness.d2.q6 — ordering

**Prompt:** A draft claim conflicts with a retrieved passage. Order the repair checks.

**Answer format:** Displayed option numbers in the correct sequence.

1. Identify the factual claim in the draft answer
2. Compare the passage text with that claim
3. Remove or qualify the unsupported claim
4. Locate the stored passage cited for the claim

### faithfulness.d2.q7 — matching

**Prompt:** Match each citation symptom with its failure.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. One marker covers unrelated sentences
2. 14-day claim, passage states 30
3. Generated help URL returns 404

**Right terms:**
1. Claim-level support is missing
2. Reference does not resolve
3. Passage does not support claim

### faithfulness.d2.q8 — mcq

**Prompt:** What should a reader be able to do with a citation?

**Answer format:** One displayed option number.

1. Assume the claim is verified once a footnote appears
2. Skip the source because retrieval selected the passage
3. Open the cited passage and compare it with the claim

### faithfulness.d2.q9 — mcq

**Prompt:** Why cite claims after checking their source text?

**Answer format:** One displayed option number.

1. The pointer means no one needs to inspect its text
2. A citation makes the source factually correct and current
3. Readers can see which passage supports each claim

### faithfulness.d2.q10 — mcq

**Prompt:** A citation points to a passage that does not support the claim. What should you do?

**Answer format:** One displayed option number.

1. Keep it and add a second unrelated passage
2. Revise or remove the claim, then cite supporting text
3. Retain it because the original link opens successfully

### faithfulness.d2.q11 — buckets

**Prompt:** Sort each citation case by whether the cited text supports the claim.

**Answer format:** For each chip in displayed order, its bucket number.

**Buckets:** 1. Supported by cited text / 2. Citation does not support claim

1. Claim says 14 days; passage says 30
2. Stored identifier opens text supporting the fee
3. Passage states the same 30-day return window
4. Citation opens a passage that omits the fee

## Level 3

### Teaching panels

**Two forms of unsupported output** — A hallucination here is a factual claim without support in the text actually supplied to the model. It may contradict that text or add a detail the text never states. A true fact from elsewhere is still unsupported in this response. A claim can also be supported by a source that is stale or wrong; support does not prove real-world correctness.

**Caption:** Contradicted and absent claims both fail source support.

**Separate retrieval from claim support** — Recall@k measures whether relevant evidence was retrieved. Faithfulness asks whether each generated claim is supported by the text supplied to generation. If the needed source was not retrieved, diagnose retrieval; if retrieved but left out of the prompt, diagnose source selection. A faithful answer can still be wrong when its source is stale or fail to answer the question.

**Caption:** Evidence coverage, claim support, and answering the question are distinct checks.

### Scenarios and questions

### faithfulness.d3.s1 — scenario

**Prompt:** The supplied policy says 30 days; the answer says 14.

**Answer format:** One displayed option number.

**Situation:** Search returned the relevant policy passage. It states a 30-day window, but the answer says 14 days and cites that same passage.

**Input artifact:** Answer and context: Supplied policy: 30-day return window. Answer: 14 days.

1. Classify it as a support failure; the relevant passage arrived.
2. Classify it as missing evidence and retrieve the policy again.
3. Treat high Recall@k as enough to pass the answer despite the conflicting claim.

### faithfulness.d3.s2 — scenario

**Prompt:** The answer adds a quotation absent from all supplied context.

**Answer format:** One displayed option number.

**Situation:** The answer includes a regulator quotation that may be accurate elsewhere, but no retrieved passage or supplied context contains it.

**Input artifact:** Answer and context: The quotation appears in the answer and in none of the supplied passages.

1. Remove it until a supporting source reaches the supplied context.
2. Keep it if a public search confirms the wording later.
3. Raise retrieval depth and assume the existing answer is supported.

### faithfulness.d3.s3 — scenario

**Prompt:** The answer matches an archived policy that the review marks outdated.

**Answer format:** One displayed option number.

**Situation:** The model received an archived policy stating a 30-day return window. The review packet shows the current policy is 14 days, but that update was not supplied. The answer repeats 30 days.

**Input artifact:** Source status: Supplied archived policy: 30 days. Current approved policy: 14 days.

1. Ship 30 days because a real passage supports that number.
2. Treat the claim as context-supported but stale; retrieve current policy.
3. Mark Faithfulness low only because the supplied source is outdated.

### faithfulness.d3.q1 — mcq

**Prompt:** A contradiction hallucination is…

**Answer format:** One displayed option number.

1. A supported claim that does not address the user’s question
2. A relevant source that search did not return
3. A generated claim that conflicts with supplied source text

### faithfulness.d3.q2 — mcq

**Prompt:** An unsupported hallucination is…

**Answer format:** One displayed option number.

1. A relevant source omitted before it reached the model
2. A generated factual claim absent from supplied context
3. A claim that restates evidence the model received

### faithfulness.d3.q3 — mcq

**Prompt:** Relevant evidence is missing from the context sent to generation. What should you inspect?

**Answer format:** One displayed option number.

1. Check whether search missed it or assembly left it out
2. Check whether the generator paraphrased the source too closely
3. Use the retrieval score as Faithfulness’s threshold

### faithfulness.d3.q4 — mcq

**Prompt:** A factually correct sentence still fails Faithfulness when…

**Answer format:** One displayed option number.

1. A reviewer recognizes the fact from another source
2. The answer includes a citation marker after the sentence
3. The supplied context does not support the sentence

### faithfulness.d3.q5 — multi

**Prompt:** Select TWO unsupported-output patterns named at this level.

**Answer format:** All correct displayed option numbers, comma separated.

1. The answer contradicts a passage it received
2. The answer paraphrases a supplied claim without changing its meaning
3. The answer adds a claim no supplied passage states
4. The answer is supported but misses the user’s question

### faithfulness.d3.q6 — ordering

**Prompt:** Trace an incorrect claim through the evidence path in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Compare the claim with the source supplied to generation
2. Check whether search returned the required source
3. Assign the failure stage from the observations
4. Check whether assembly put that source in the final context

### faithfulness.d3.q7 — matching

**Prompt:** Match Recall@k, Faithfulness, and source currency to the question each answers.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Recall@k
2. Faithfulness
3. Outdated source

**Right terms:**
1. Do claims follow supplied context?
2. Did search return relevant evidence?
3. Can support a claim that is factually wrong

### faithfulness.d3.q8 — mcq

**Prompt:** Calling every poor answer a hallucination hides…

**Answer format:** One displayed option number.

1. Whether the answer reused the source’s exact wording
2. Whether any footnote appeared beside the sentence
3. Whether retrieval, assembly, support, or relevance failed

### faithfulness.d3.q9 — mcq

**Prompt:** Faithfulness does not measure…

**Answer format:** One displayed option number.

1. Whether claims follow from supplied context
2. Whether a generated claim contradicts its evidence
3. Whether the answer addresses the user’s question

### faithfulness.d3.q10 — mcq

**Prompt:** Hallucination in this world means…

**Answer format:** One displayed option number.

1. A supported answer that the user finds incomplete or irrelevant
2. A needed source that search did not return
3. A generated claim that contradicts or exceeds supplied evidence

### faithfulness.d3.q12 — hunt

**Prompt:** Three claims are compared with supplied context. Select the unsupported one.

**Answer format:** One displayed option number.

**Context:** The product launched in 2013. / The Pro plan includes priority support. / Refunds process in 5 business days after warehouse arrival.

1. Pro includes a dedicated success manager.
2. Pro includes priority support.
3. The product launched in 2013.

### faithfulness.d3.q13 — judge

**Prompt:** Compare two answers with the same supplied policy context. Which is supported?

**Answer format:** A or B.

**Context:** The return policy states refunds process within 5 business days after the return arrives at the warehouse.

1. B: Refunds process within 5 business days and include a courtesy store credit.
2. A: Refunds process within 5 business days after the return reaches the warehouse.

## Level 4

### Teaching panels

**Use a judge with the source text** — A judge model is a second model that checks each answer claim against the text supplied to generation. Give it the claim and source passage, then compare a sample of verdicts with human review of the same evidence. Position bias means answer order changes its verdict; fluency bias means polished unsupported prose gets credit. A confident score is not proof of support.

**Caption:** Claim plus source text go to the judge; humans check a sample.

**Budget and check the judge** — RAGAS (Retrieval Augmented Generation Assessment) is a published framework with separate measures for retrieved context and faithful generation. A model-based support check adds latency and cost. Sample its judgments, review errors, and measure the extra work before relying on its score.

**Caption:** Use claim-level checks and validate the judge against reviewed examples.

### Scenarios and questions

### faithfulness.d4.s1 — scenario

**Prompt:** A model evaluator approves fluent answers with unsupported policy details.

**Answer format:** One displayed option number.

**Situation:** The evaluator gives high scores to polished answers, including an invented credit. Its prompt contains neither the retrieved policy nor a claim-support rubric.

**Input artifact:** Evaluator input: High scores; no source text or claim-support instructions were supplied.

1. Provide the retrieved policy and ask for support per claim.
2. Trust its score because a larger model reviewed the answer.
3. Score every live answer for helpful tone and use that result.

### faithfulness.d4.s2 — scenario

**Prompt:** The evaluator changes its preferred answer when option order flips.

**Answer format:** One displayed option number.

**Situation:** Two answers use the same policy evidence. Swapping their A/B positions reverses the evaluator’s verdict, so list position may be driving the result.

**Input artifact:** Pairwise evaluation: The preferred answer changes when A and B positions are swapped.

1. Evaluate both answer orders and flag verdicts that flip.
2. Remove the source passages so order has less influence.
3. Keep one fixed order and accept the evaluator’s winner because both candidates use the same evidence.

### faithfulness.d4.s3 — scenario

**Prompt:** Judging every request doubled response time and serving cost.

**Answer format:** One displayed option number.

**Situation:** The judge adds a model call to every request, while reviewed samples show no quality gain for routine cases. The current bot takes 0.9 seconds and costs $1.00 per 1,000 requests.

**Input artifact:** Serving measurements: Current bot: 0.9 seconds and $1.00 per 1,000 requests; judging all requests doubles both.

1. Turn off citation checks and rely on sampled judgments alone.
2. Keep judging every request because its score looks consistent.
3. Check citation IDs on every answer and sample the judge.

### faithfulness.d4.q1 — mcq

**Prompt:** A model-based judge for Faithfulness is…

**Answer format:** One displayed option number.

1. A second model comparing answer claims with supplied context
2. A dashboard reporting a score without claim-level evidence
3. The answer model rating its draft without seeing context

### faithfulness.d4.q2 — mcq

**Prompt:** A useful judge prompt must include…

**Answer format:** One displayed option number.

1. A request for one overall helpfulness score
2. Supplied context and a rubric asking for claim support
3. Only the user question so judging uses fewer tokens

### faithfulness.d4.q3 — mcq

**Prompt:** Position bias means the judge…

**Answer format:** One displayed option number.

1. Favors whichever answer appears first despite identical evidence
2. Measures retrieval coverage instead of claim support
3. Treats fluent unsupported claims as source-supported

### faithfulness.d4.q4 — mcq

**Prompt:** A judge rewards an answer for relevance. Why is that not a Faithfulness result?

**Answer format:** One displayed option number.

1. Relevance does not show that supplied context supports each claim
2. A relevant answer necessarily cites every source passage
3. A relevance score measures whether search found all evidence

### faithfulness.d4.q5 — multi

**Prompt:** Select TWO output biases that can distort a judge’s source-support verdict.

**Answer format:** All correct displayed option numbers, comma separated.

1. It rewards fluent detail without checking source support
2. Its extra model call adds no latency or serving cost
3. It prefers whichever answer appears first
4. It is accepted without checking against reviewed examples

### faithfulness.d4.q6 — ordering

**Prompt:** Put a model-based support evaluation in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Review the judge’s support verdicts
2. Provide the supplied context to the judge
3. Swap answer order when comparing candidates
4. Ask for a support decision for each claim

### faithfulness.d4.q7 — matching

**Prompt:** Match each judge failure with a mitigation.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Judge calls double serving cost
2. Winner flips when positions swap
3. One score with no evidence trail

**Right terms:**
1. Sample after reviewed validation
2. Ask for support per claim
3. Evaluate both answer orders

### faithfulness.d4.q8 — mcq

**Prompt:** What do latency and cost on a judge path measure?

**Answer format:** One displayed option number.

1. Only generation time and cost because judging is offline
2. Bot response time and serving cost, including the judge call
3. A learner’s passing score and number of reviewed examples

### faithfulness.d4.q9 — mcq

**Prompt:** How can a judge’s support verdict be checked?

**Answer format:** One displayed option number.

1. Trust the judge’s confidence score for every verdict
2. Compare sample verdicts with human review of the same claims and sources
3. Review only answers whose wording already sounds convincing

### faithfulness.d4.q10 — mcq

**Prompt:** A high judge score is insufficient when…

**Answer format:** One displayed option number.

1. The supported answer uses a short sentence instead of a paragraph
2. The judge reviewed a measured sample rather than every answer
3. A required citation is missing or its passage does not support the claim

### faithfulness.d4.q11 — hunt

**Prompt:** The supplied context says the product launched in 2013. Select the claim that contradicts it.

**Answer format:** One displayed option number.

**Context:** The product launched in 2013. / Priority support is included on Pro. / Refunds take 5 business days.

1. The product launched in 2011.
2. Pro includes priority support.
3. The product launched in 2013.

### faithfulness.d4.q12 — judge

**Prompt:** The supplied context is empty. Which answer should the guard allow?

**Answer format:** A or B.

**Context:** No policy passage reached generation for this question.

1. A: I have no supplied policy evidence, so I cannot state a return window.
2. B: International returns are accepted within 14 days with a courtesy credit.

## Level 5

### Teaching panels

**Stop when evidence is missing** — A cite-or-stop guard refuses a factual answer when retrieval provides no supporting passage. When passages are present, require citations that resolve and support their claims. A high judge score cannot substitute for a missing or unrelated source.

**Caption:** Missing evidence means decline the unsupported claim.

**Layer checks at answer time** — Check citation identifiers and cited passages for every answer, then sample model-based support judgments on selected cases. Block or revise answers when a check finds an unsupported claim. Track false positives and false negatives so the guard remains useful.

**Caption:** Check citations on every answer and sample deeper support reviews.

### Scenarios and questions

### faithfulness.d5.s1 — scenario

**Prompt:** The judge score is 0.94, but the answer has no citations.

**Answer format:** One displayed option number.

**Situation:** The answer makes factual policy claims and has no source references. A high evaluator score cannot show which supplied passage supports each claim.

**Input artifact:** Answer check: Judge score 0.94; no claim-level citations are present.

1. Ship on the score and add citations after a user asks.
2. Block the answer until claims have supporting citations.
3. Raise the score threshold and keep citation checks disabled.

### faithfulness.d5.s2 — scenario

**Prompt:** Empty context still produces a confident policy answer.

**Answer format:** One displayed option number.

**Situation:** The generator has no policy passage but continues to state a return window. The answer-time path has no rule for withholding unsupported claims.

**Input artifact:** Supplied context: No policy passage reached the model; the answer states a return window.

1. Let a nightly evaluator flag the claim after it ships.
2. Add cautious wording to the return-window guess without checking a source.
3. Block the policy claim and return a clear evidence gap.

### faithfulness.d5.s3 — scenario

**Prompt:** Design low-cost checks for every answer and deeper review for risky cases.

**Answer format:** One displayed option number.

**Situation:** Full model judging exceeded the wait budget. Citation identifiers can be checked cheaply; semantic support review costs more and matters most on high-risk policy answers.

**Input artifact:** Guard requirements: Resolve citation IDs on every answer; sample deeper claim-support review on risky cases.

1. Check citation IDs on every answer; sample judges on risky cases.
2. Disable both checks and ask reviewers to catch policy errors.
3. Judge every answer and remove the inexpensive reference check because the judge score covers both.

### faithfulness.d5.q1 — mcq

**Prompt:** What does an answer-time guard do?

**Answer format:** One displayed option number.

1. Blocks unsupported claims or returns an evidence gap
2. Reports quality after unsupported claims have shipped
3. Asks the generator to sound cautious without checking sources

### faithfulness.d5.q2 — mcq

**Prompt:** No policy passage reaches generation. What should the guard do?

**Answer format:** One displayed option number.

1. Use training knowledge to fill in the likely policy
2. Raise the judge threshold and ship only a high score
3. Withhold the factual rule and report the missing evidence

### faithfulness.d5.q3 — mcq

**Prompt:** The judge score is 0.94, but no claim has a citation. What should happen?

**Answer format:** One displayed option number.

1. Pass because retrieval returned relevant passages, even though none is cited
2. Pass once the score clears the chosen threshold
3. Block until claims have traceable support

### faithfulness.d5.q4 — mcq

**Prompt:** Which inexpensive check can run on each answer?

**Answer format:** One displayed option number.

1. Ask a large model to judge every claim on all traffic
2. Verify citation IDs resolve to context supplied to generation
3. Check whether sentences resemble the source wording

### faithfulness.d5.q5 — multi

**Prompt:** Select TWO layers for a practical answer guard.

**Answer format:** All correct displayed option numbers, comma separated.

1. Withhold factual claims when no supporting source is supplied
2. Pass answers whenever a judge score clears its threshold
3. Require factual claims to carry valid source references
4. Add one bibliography entry for the answer without linking it to individual claims

### faithfulness.d5.q6 — ordering

**Prompt:** Put the answer-time guard layers in order.

**Answer format:** Displayed option numbers in the correct sequence.

1. Block or revise when a required check fails
2. Verify citation IDs resolve to supplied context
3. Sample judge review for selected risky cases
4. Write claims supported by context or report a gap

### faithfulness.d5.q7 — matching

**Prompt:** Match each answer risk with the guard that addresses it.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Citation ID is absent from supplied context
2. No relevant context reached generation
3. Judge score is high but unchecked

**Right terms:**
1. Return the evidence gap
2. Block or revise the answer
3. Review it against cited evidence

### faithfulness.d5.q8 — mcq

**Prompt:** Why must a guard act before the answer is sent?

**Answer format:** One displayed option number.

1. A later evaluator cannot prevent users from seeing the claim
2. Send the answer and let a later judge score flag unsupported claims
3. Send a fluent draft while citation review runs after delivery

### faithfulness.d5.q9 — mcq

**Prompt:** The map shows 55% Recall@k and 60% Faithfulness. These are…

**Answer format:** One displayed option number.

1. Proof that the answer-time guard already works
2. A learner target that must be reached to clear the level
3. The current bot’s baseline scores, not your grade

### faithfulness.d5.q10 — mcq

**Prompt:** Which design best combines the guard layers taught here?

**Answer format:** One displayed option number.

1. Ship high judge scores and attach citations when requested
2. Replace source checks with a larger generation model
3. Report evidence gaps, validate citations, and review risky claims
