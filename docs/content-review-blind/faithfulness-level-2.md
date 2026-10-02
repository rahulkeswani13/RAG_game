# Faithfulness — blind review

World: `faithfulness` · 70 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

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
