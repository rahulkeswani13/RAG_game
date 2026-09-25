# Chunking — content review

World: `chunking` · 66 items

## Level 1

### Teaching panels

**Split sources for retrieval** — Document chunking (splitting a source into smaller text units) lets retrieval return the passage that matches a question instead of one long file. This keeps unrelated sections out of the generation input without discarding the source.

**Visual key:** `none`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)
- Source: [Retrieval | OpenAI API](https://developers.openai.com/api/docs/guides/retrieval)

**A chunk must stand alone** — A chunk is one stored text unit, such as a paragraph or short section, that retrieval can return. Keep enough surrounding text for a rule to identify its subject; the chunk should make sense without relying on a neighboring fragment.

**Visual key:** `none`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

### Scenarios and questions

### chunking.d1.s1 — scenario

**Prompt:** Retrieval returns a whole policy, and the answer mixes in an unrelated travel rule.

**Situation:** The source says refunds are available for 30 days on unopened items. A whole policy chunk also contains travel rules, and the answer includes a travel condition in its refund reply.

**Input artifact:** Source before the change: The refund rule and travel rules share one chunk.

1. Send the full policy again so the generator has more context
   - Wrong answer. Sending the full policy repeats travel rules instead of isolating the refund window.
   - Misconception: `more-context-better`
   - Evidence: Returned chunk: Refunds: 30 days for unopened items. Travel: fares need manager approval. Other policy text follows.
   - Outcome: The returned text still mixes unrelated policies.
2. Split by policy section so retrieval returns the refund rule
   - **Best answer.** Section cuts let the refund window rank without unrelated travel policies.
   - Evidence: Refund chunk: Refunds: 30 days for unopened items.
   - Outcome: The focused chunk makes the refund rule easier to retrieve; generated claims still need a support check.
3. Use one sentence per chunk across every policy document
   - Wrong answer. One-sentence cuts could separate the refund window from its eligibility condition.
   - Misconception: `chunk-size-universal`
   - Evidence: Chunk A: Refunds are available for 30 days.
   - Evidence: Chunk B: Only unopened items qualify.
   - Outcome: A result containing only Chunk A omits the eligibility condition.

**Explanation:** Focused chunks help retrieval select the refund rule; generation must still check its claims.

### chunking.d1.s2 — scenario

**Prompt:** A leave answer includes travel rules from the full handbook.

**Situation:** The handbook says employees may take fourteen days of parental leave. A handbook-wide chunk also contains unrelated travel policies, and the answer mixes the two.

**Input artifact:** Source before the change: The leave rule and unrelated travel policy arrive in one handbook-wide chunk.

1. Add handbook material so the answer has full coverage
   - Wrong answer. The full handbook still puts travel rules beside the leave eligibility rule.
   - Misconception: `more-context-better`
   - Evidence: Returned chunk: Parental leave: fourteen days. Travel: receipts are due within thirty days. Other handbook sections follow.
   - Outcome: The result still places travel policy beside the leave rule.
2. Prompt the generator to infer which policy section applies
   - Wrong answer. A prompt cannot identify a rule that retrieval did not isolate.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Prompt instruction: Answer only about parental leave using the retrieved text.
   - Evidence: Returned chunk: Parental leave: fourteen days. Travel: receipts are due within thirty days.
   - Outcome: The broader chunk still supplies unrelated travel details.
3. Create section chunks so retrieval can return the leave rule
   - **Best answer.** A focused leave section keeps the fourteen-day rule separate from travel policies.
   - Evidence: Leave chunk: Parental leave: employees may take fourteen days.
   - Evidence: Travel chunk: Travel receipts are due within thirty days.
   - Outcome: Retrieval can return the leave rule without the travel section.

**Explanation:** Retrieving a focused section keeps unrelated handbook rules out.

### chunking.d1.s3 — scenario

**Prompt:** One-word chunks contain “days” and “except,” but no complete refund rule.

**Situation:** The source rule reads “Refunds are allowed for 14 days, except opened items.” One-word chunks return “days” and “except,” but neither states the rule.

**Input artifact:** Stored chunks: “14” and “except” arrive separately; neither chunk states the refund window or what the exception covers.

1. Keep reducing every policy into smaller chunks
   - Wrong answer. Smaller cuts would split the refund period and exception into even shorter fragments.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Stored fragments: “Refunds” \| “14” \| “days” \| “except” \| “opened” \| “items”
   - Outcome: None of the returned fragments states a complete refund rule.
2. Keep the refund rule and exception together in one chunk
   - **Best answer.** Keeping the period and exception together gives retrieval a usable statement.
   - Evidence: Refund chunk: Refunds are allowed for 14 days, except opened items.
   - Outcome: The chunk states the window and its qualification together.
3. Keep the whole manual in one chunk for every query
   - Wrong answer. A full manual hides the short refund rule among unrelated sections.
   - Misconception: `more-context-better`
   - Evidence: Whole-manual chunk: Refunds are allowed for 14 days, except opened items. Travel claims require receipts. Dress rules follow.
   - Outcome: The rule is present, but unrelated manual sections remain in the result.

**Explanation:** A useful chunk keeps enough text to state a complete thought.

### chunking.d1.q1 — mcq

**Prompt:** Why split a long policy into chunks before retrieval?

1. Keep the entire policy in one chunk so retrieval includes every section
   - A whole-policy result also includes travel rules unrelated to the refund query.
   - Misconception: `more-context-better`
2. Let retrieval return the section that answers the query
   - Section-level chunks let retrieval return the answer without unrelated policy material.
3. Use one sentence per chunk across every document type
   - Sentence cuts can detach the refund limit from the condition that qualifies it.
   - Misconception: `chunk-size-universal`

**Answer:** 2: Let retrieval return the section that answers the query

**Explanation:** Focused chunks let retrieval return the relevant section without unrelated policies.

### chunking.d1.q2 — mcq

**Prompt:** What risk comes from storing a whole handbook as one chunk?

1. Keep the whole handbook together so each query receives full context
   - A handbook-wide chunk keeps unrelated travel and leave policies in the same result.
   - Misconception: `more-context-better`
2. Ask generation to infer the right policy from the query alone
   - A prompt does not separate travel details from the refund rule in one chunk.
   - Misconception: `prompt-replaces-retrieval`
3. Unrelated policies compete with the requested rule
   - Neighboring policies compete with the requested rule inside one retrieved chunk.

**Answer:** 3: Unrelated policies compete with the requested rule

**Explanation:** A full handbook chunk surrounds the requested rule with unrelated context.

### chunking.d1.q3 — mcq

**Prompt:** What does chunking let retrieval do at answer time?

1. Select a focused section instead of the entire source
   - Focused chunks let retrieval return the relevant section without the entire source.
2. Ask the generator to state likely policy terms from general knowledge
   - Likely terms cannot establish what this source actually says.
   - Misconception: `prompt-replaces-retrieval`
3. Send every chunk so no source detail can be missed
   - Sending every chunk restores the same noise chunking was meant to reduce.
   - Misconception: `more-context-better`

**Answer:** 1: Select a focused section instead of the entire source

**Explanation:** Retrieval can select a useful section instead of the whole document.

### chunking.d1.q4 — mcq

**Prompt:** A reply mixes refund and travel policies. Which change addresses the chunking cause?

1. Apply one fixed chunk length to every document type
   - One length can split a short condition or retain too much from a long section.
   - Misconception: `chunk-size-universal`
2. Split by coherent sections so retrieval can isolate each rule
   - Coherent section cuts keep refund and travel rules in separate results.
3. Include more of the handbook because context improves every answer
   - More handbook text adds competing policies instead of correcting the split.
   - Misconception: `more-context-better`

**Answer:** 2: Split by coherent sections so retrieval can isolate each rule

**Explanation:** Section-based chunks keep unrelated policies from sharing one result.

### chunking.d1.q5 — mcq

**Prompt:** Which description defines a chunk in this course?

1. A fragment that needs neighboring text to finish its rule
   - A fragment that needs unseen neighbors may not state a usable rule by itself.
   - Misconception: `chunk-boundary-loses-context`
2. A full source document included with every query
   - A whole document is usually broader than the focused segment retrieval needs.
   - Misconception: `more-context-better`
3. A stored text segment that makes sense on its own
   - A chunk is a stored segment with enough context to understand its point.

**Answer:** 3: A stored text segment that makes sense on its own

**Explanation:** A chunk is a stored text segment that remains understandable by itself.

### chunking.d1.q6 — mcq

**Prompt:** Why are one-word chunks difficult to use for policy questions?

1. Fragments lose the context that identifies rules and exceptions
   - Policy words without a subject or condition cannot establish how the rule applies.
2. Assume retrieval reunites adjacent one-word fragments automatically
   - Adjacent one-word fragments are separate retrieval units and may not arrive together.
   - Misconception: `chunk-boundary-loses-context`
3. Assume the model can restore omitted policy relationships from training
   - Pretraining cannot replace the missing policy relationship from the source.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Fragments lose the context that identifies rules and exceptions

**Explanation:** Single words rarely retain the context needed to apply a policy.

### chunking.d1.q7 — mcq

**Prompt:** Answers mix sections from one giant chunk. What is a sound first fix?

1. Add a longer prompt telling generation to ignore unrelated handbook sections
   - Instructions do not remove unrelated text from the retrieved chunk.
   - Misconception: `prompt-replaces-retrieval`
2. Split at coherent sections so retrieval can select one policy
   - Section cuts make one policy retrievable without its handbook neighbors.
3. Use one-sentence chunks for every document and query
   - A one-sentence rule can omit the condition stated in the next sentence.
   - Misconception: `chunk-size-universal`

**Answer:** 2: Split at coherent sections so retrieval can select one policy

**Explanation:** Splitting on coherent sections makes each retrieved chunk more focused.

### chunking.d1.q8 — multi

**Prompt:** Choose TWO properties that make chunks useful for retrieval.

1. Retrieval can return a section without the entire source
   - Focused retrieval avoids returning an entire source for every question.
2. One global chunk size fits every document type
   - Document structure and query needs do not share one ideal chunk size.
   - Misconception: `chunk-size-universal`
3. Each chunk preserves enough text for a complete policy point
   - A chunk needs the related context required to state a complete policy point.
4. Ask generation to fill relationships missing from retrieved text
   - An instruction cannot supply a policy relationship absent from source text.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Retrieval can return a section without the entire source; 3: Each chunk preserves enough text for a complete policy point

**Explanation:** Useful chunks are focused enough to retrieve and complete enough to understand.

### chunking.d1.q9 — ordering

**Prompt:** Order source preparation and answer generation, from the original file to the reply.

1. Split the source into stand-alone chunks
2. Hear the question
3. Look up a matching chunk
4. Write from the returned chunk

**Answer:** Split the source into stand-alone chunks → Hear the question → Look up a matching chunk → Write from the returned chunk

**Explanation:** Source preparation precedes retrieval, and generation follows retrieved evidence.

### chunking.d1.q10 — matching

**Prompt:** Match each stored chunk to what happens next.

1. One chunk holds the whole file ↔ The helpful line hides inside
2. chunks are single words ↔ No chunk can answer the question
3. A stand-alone section ↔ Lookup can fetch a usable answer

**Answer:** One chunk holds the whole file ↔ The helpful line hides inside; chunks are single words ↔ No chunk can answer the question; A stand-alone section ↔ Lookup can fetch a usable answer

**Explanation:** Focused chunks help retrieval return enough text without the entire source.

## Level 2

### Teaching panels

**Cut on complete thoughts** — When splitting prose, prefer sentence or paragraph boundaries over a cut mid-sentence. A partial rule may lose its subject or result; a clean unit should preserve one complete thought before retrieval stores it.

**Visual key:** `none`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

**Check each chunk in isolation** — Read the chunk without surrounding sections. Resolve words such as “this” or “as noted above” from the chunk itself; keep a rule with the exception it depends on. If the passage needs its neighbors to make sense, move the cut.

**Caption:** Keep related conditions in a passage that can be read alone.

**Visual key:** `cold-read`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

### Scenarios and questions

### chunking.d2.s1 — scenario

**Prompt:** The chunk ends mid-sentence before the refund window is stated.

**Situation:** The source says “The refund window is 30 days for unopened items.” A cut leaves “The refund window is” in the returned chunk and the number in its neighbor.

**Input artifact:** Stored fragments: Chunk A: “The refund window is” \| Chunk B: “30 days for unopened items.”

1. Keep the fragment and prompt generation to infer the number
   - Wrong answer. The missing number is absent from this fragment, so a prompt cannot recover evidence.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Returned chunk: The refund window is
   - Evidence: Instruction added: Infer the missing number from context.
   - Outcome: The fragment still has no source value for the answer to cite.
2. Rely on the neighboring fragment to accompany the returned chunk
   - Wrong answer. The adjoining number helps only if retrieval places it in the same model input.
   - Misconception: `more-context-better`
   - Evidence: Returned chunk: The refund window is
   - Evidence: Neighbor not returned: 30 days for unopened items.
   - Outcome: The current answer context still has no number to support.
3. Move the cut so the number stays with the refund rule
   - **Best answer.** Moving the cut keeps the deadline with the rule that uses it.
   - Evidence: Re-cut chunk: The refund window is 30 days for unopened items.
   - Outcome: The returned chunk now includes the deadline and eligibility condition.

**Explanation:** A mid-sentence cut removes the number needed to answer accurately.

### chunking.d2.s2 — scenario

**Prompt:** Retrieval returns the warranty rule but not its exception.

**Situation:** The source says “Coverage lasts 90 days” and “Opened software is excluded.” The cut separates these statements, and retrieval returns only the duration.

**Input artifact:** Returned evidence: Returned: “Coverage lasts 90 days.” Separate chunk: “Opened software is excluded.”

1. Keep the warranty rule and its exception in one complete chunk
   - **Best answer.** Keeping the complete warranty statement preserves how the exception qualifies its duration.
   - Evidence: Warranty chunk: Coverage lasts 90 days, except opened software is excluded.
   - Outcome: The returned chunk preserves the duration and its exception.
2. Leave the rule and exception split, relying on both arriving together
   - Wrong answer. Separate results are not guaranteed to appear together or fit the answer input.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Returned chunk: Coverage lasts 90 days.
   - Evidence: Separate chunk: Opened software is excluded.
   - Outcome: An answer receiving only the first fragment can omit the exception.
3. Ask generation to infer the exception from the policy style
   - Wrong answer. Policy style cannot establish an exception that retrieval left out.
   - Misconception: `prompt-replaces-retrieval`
   - Evidence: Returned chunk: Coverage lasts 90 days.
   - Evidence: Prompt added: Infer common warranty exceptions from policy style.
   - Outcome: The prompt adds no source evidence for the opened-software limit.

**Explanation:** A rule and its exception need to remain together when they qualify each other.

### chunking.d2.s3 — scenario

**Prompt:** The chunk says “as noted above” without including the referenced rule.

**Situation:** The source says refunds last 14 days, then excludes opened items. A cut leaves “as noted above, opened items are excluded” without naming the policy or restating its rule.

**Input artifact:** Returned evidence: “As noted above, opened items are excluded.” The 14-day refund rule is in another chunk.

1. Keep the reference and rely on a neighboring chunk
   - Wrong answer. A nearby chunk is not guaranteed to enter the retrieved shortlist.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Returned chunk: As noted above, opened items are excluded.
   - Evidence: Neighbor absent: Refunds last 14 days.
   - Outcome: The reference still points outside the retrieved chunk.
2. Rewrite or recut the chunk so the rule is complete alone
   - **Best answer.** Rewriting the cut to include the referenced condition makes the chunk stand alone.
   - Evidence: Re-cut chunk: Refunds last 14 days; opened items are excluded.
   - Outcome: The exception now reads with the rule it qualifies.
3. Append the next paragraph but leave the dangling reference unchanged
   - Wrong answer. The next paragraph does not supply the refund window that “above” refers to.
   - Misconception: `more-context-better`
   - Evidence: Expanded chunk: As noted above, opened items are excluded. Claims require a receipt.
   - Outcome: The receipt requirement does not identify the referenced refund rule.

**Explanation:** A chunk should resolve its references without relying on missing neighbors.

### chunking.d2.q1 — mcq

**Prompt:** A chunk ends before the refund number. What is the main risk?

1. Store the fragment as it is and rely on the next chunk being retrieved
   - Adjacent chunks are not guaranteed to reach the answer together.
   - Misconception: `chunk-boundary-loses-context`
2. The answer may supply a number absent from its context
   - Without the number, the answer can invent an unsupported deadline.
3. Increase the model input allowance but leave the number unretrieved
   - More input capacity does not add a source value missing from the chunk.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: The answer may supply a number absent from its context

**Explanation:** Without the number, generation may produce an unsupported value.

### chunking.d2.q2 — mcq

**Prompt:** Which cut is a stronger default for ordinary prose?

1. Cut at paragraph or heading boundaries, then inspect the chunks
   - Natural boundaries often keep clauses together, but the resulting chunks still need review.
2. Use one fixed character count even through complete clauses
   - Character targets can cut through clauses and do not equal token limits.
   - Misconception: `chunk-boundary-loses-context`
3. Put exactly one paragraph in every chunk regardless of length
   - Paragraph lengths vary, so one paragraph is not a reliable size for every chunk.
   - Misconception: `chunk-size-universal`

**Answer:** 1: Cut at paragraph or heading boundaries, then inspect the chunks

**Explanation:** Natural boundaries usually keep related sentences together for review.

### chunking.d2.q3 — mcq

**Prompt:** How does a cold-read check test chunk quality?

1. Read the full source so neighboring context fills any gaps
   - Reading the source can hide a chunk’s dependence on text that may not be retrieved.
   - Misconception: `more-context-better`
2. Ask generation to infer unclear references from prior knowledge
   - Prior model knowledge cannot verify what the source reference actually means.
   - Misconception: `prompt-replaces-retrieval`
3. Read one chunk alone and check whether its rule stays clear
   - A cold read exposes missing subjects, antecedents, and qualifications.

**Answer:** 3: Read one chunk alone and check whether its rule stays clear

**Explanation:** Reading a chunk alone exposes references that rely on missing text.

### chunking.d2.q4 — mcq

**Prompt:** A chunk contains a rule but not its exception. What can happen?

1. Treat the rule as complete even when its exception is separate
   - A separated exception can change the warranty even when the base rule is present.
   - Misconception: `chunk-boundary-loses-context`
2. The answer may omit a qualification that changes the rule
   - The answer may state the duration while omitting the opened-software limit.
3. Request more chunks and assume the exception will arrive with the rule
   - More results may omit the exception or exceed the answer input budget.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 2: The answer may omit a qualification that changes the rule

**Explanation:** A missing exception can change how the retrieved rule applies.

### chunking.d2.q5 — mcq

**Prompt:** Which check catches a dangling reference inside a chunk?

1. Assume the referenced section will arrive with this chunk
   - A reference outside the chunk may not be included in retrieval.
   - Misconception: `chunk-boundary-loses-context`
2. Read the chunk alone and verify its references resolve locally
   - Reading alone reveals whether the reference resolves without neighboring text.
3. Prompt generation to infer what the missing reference means
   - Prompt instructions cannot replace the source section a dangling reference needs.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 2: Read the chunk alone and verify its references resolve locally

**Explanation:** A cold read reveals references that depend on unavailable neighbors.

### chunking.d2.q6 — mcq

**Prompt:** A rule and its exception only make sense together. How should they be cut?

1. Keep the rule and exception in the same readable chunk
   - Keeping related statements together preserves the complete rule in one retrieval unit.
2. Leave the statements in separate chunks and rely on generation to connect them
   - Separate fragments may not both arrive; keep the relation in one chunk.
   - Misconception: `chunk-boundary-loses-context`
3. Ask generation to infer the exception from policy wording
   - Policy style cannot establish the exception when the source detail is absent.
   - Misconception: `prompt-replaces-retrieval`

**Answer:** 1: Keep the rule and exception in the same readable chunk

**Explanation:** Keeping connected statements together preserves the full rule.

### chunking.d2.q7 — mcq

**Prompt:** Where should a prose split usually fall?

1. At a sentence or paragraph boundary that keeps one complete thought
   - Natural boundaries help each returned chunk preserve a complete thought.
2. Inside each sentence to make chunks similar in character length
   - A fixed character target can split a rule from its condition.
   - Misconception: `chunk-size-universal`
3. Between a rule and the exception needed to apply it
   - Separating a rule from its exception can change how it applies.
   - Misconception: `chunk-boundary-loses-context`

**Answer:** 1: At a sentence or paragraph boundary that keeps one complete thought

**Explanation:** Sentence and paragraph boundaries often preserve a complete thought.

### chunking.d2.q8 — multi

**Prompt:** Choose TWO signs that a cut separated related meaning.

1. A clause ends before the number that completes its rule
   - A clause missing its completing number cannot state the rule accurately.
2. One sentence per chunk is treated as a universal policy
   - A universal one-sentence cut can detach a condition from its statement.
   - Misconception: `chunk-size-universal`
3. An exception arrives in a different chunk from its rule
   - An exception in another chunk may be absent from the answer context.
4. A full handbook is kept together to preserve every detail
   - A handbook-wide chunk buries the useful clause among unrelated sections.
   - Misconception: `more-context-better`

**Answer:** 1: A clause ends before the number that completes its rule; 3: An exception arrives in a different chunk from its rule

**Explanation:** Incomplete clauses and separated exceptions show a boundary problem.

### chunking.d2.q9 — ordering

**Prompt:** Order the loop for clean cuts.

1. Recut any chunk that fails
2. Find paragraph and heading breaks
3. Read each chunk with no neighbors
4. Read the source

**Answer:** Read the source → Find paragraph and heading breaks → Read each chunk with no neighbors → Recut any chunk that fails

**Explanation:** Natural boundaries preserve complete statements and reduce missing references.

### chunking.d2.q10 — matching

**Prompt:** Match each cut to the result.

1. Mid-sentence tear ↔ The generator invents the missing number
2. Rule split from exception ↔ Answers omit the caveat
3. Cut at paragraph end ↔ The claim stays whole

**Answer:** Mid-sentence tear ↔ The generator invents the missing number; Rule split from exception ↔ Answers omit the caveat; Cut at paragraph end ↔ The claim stays whole

**Explanation:** Natural boundaries preserve complete statements and reduce missing references.

### chunking.d2.q11 — cloze

**Prompt:** Complete the cold-read rule.

**Template:** If you cannot read a chunk ___, do not ___ it that way.

1. cold
2. store
3. faster

**Answer:** cold; store

**Explanation:** If you cannot read a chunk cold, do not store it that way.
**Tags:** `chunk`

## Level 3

### Teaching panels

**Chunk size trades focus for context** — A large chunk can mix policies, while a very small one can separate a rule from the conditions needed to use it. Chunk size balances focused retrieval with enough local context; no size works best for every document and query.

**Caption:** Keep enough context to interpret a rule without adding unrelated sections.

**Visual key:** `too-big-small`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

**Tune size on known questions** — Compare sizes against the same questions with known relevant passages. Recall@k measures the fraction of relevant chunks retrieved in the top k; Faithfulness measures the share of answer claims supported by text supplied to the model. Change size when tests show missed or noisy evidence.

**Caption:** Use retrieval and answer-support scores to guide changes.

**Visual key:** `none`

- Source: [Research on RAG evaluation](https://arxiv.org/abs/2309.15217)
- Source: [Overview of TREC 2023](https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf)
- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

### Scenarios and questions

### chunking.d3.s1 — scenario

**Prompt:** A large handbook remains stored as one chunk.

**Situation:** Expense reports are due by the fifth business day after quarter-end; if that day is a holiday, the deadline moves one day. The handbook-wide chunk also contains travel and dress policies.

**Input artifact:** Retrieved source: The expense deadline shares a handbook chunk with unrelated travel and dress policies.

1. Split the handbook into chunks around coherent policy sections
   - **Best answer.** Section cuts isolate the expense due date from travel and dress rules.
   - Evidence: Expense chunk: Reports are due by the fifth business day after quarter-end; holidays extend the deadline one day.
   - Outcome: A focused result preserves the deadline and its holiday condition.
2. Add other manuals so the large chunk has more context
   - Wrong answer. Adding other manuals makes the oversized result less focused.
   - Misconception: `more-context-better`
   - Evidence: Returned chunk: Expense reports are due by the fifth business day. Travel and dress policies follow.
   - Evidence: Added text: Another manual adds more travel policy.
   - Outcome: The due date remains surrounded by unrelated material.
3. Use one sentence per chunk for every document type
   - Wrong answer. A universal sentence cut can detach dates from the expense rule they qualify.
   - Misconception: `chunk-size-universal`
   - Evidence: Chunk A: Reports are due by the fifth business day after quarter-end.
   - Evidence: Chunk B: If that day is a holiday, the deadline moves one day.
   - Outcome: Retrieval of Chunk A alone can omit the exception.

**Explanation:** Section-sized chunks surface useful details without unrelated handbook material.

### chunking.d3.s2 — scenario

**Prompt:** Separate refund-line chunks leave the answer without its exception.

**Situation:** The refund policy has three lines: “Refunds are allowed”; “for 14 days”; and “except opened items.” A one-line splitter stores them separately and retrieval returns only the first. The same handbook also has travel and dress sections.

**Input artifact:** Returned evidence: Returned: “Refunds are allowed.” Separate chunks hold “for 14 days” and “except opened items.”

1. Split each policy line into even smaller fragments
   - Wrong answer. Smaller line fragments would separate the refund period from the exception further.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Stored fragments: “Refunds” \| “14 days” \| “opened items excluded”
   - Outcome: Smaller fragments still fail to state the full refund rule.
2. Group the refund window and exception into a short section chunk
   - **Best answer.** The short section keeps the fourteen-day window and opened-item exception together.
   - Evidence: Refund chunk: Refunds are allowed for 14 days, except opened items.
   - Outcome: The short chunk retains the window and exception together.
3. Keep the full policy in each chunk to preserve every detail
   - Wrong answer. Repeating the full policy for every chunk buries the rule in unrelated material.
   - Misconception: `more-context-better`
   - Evidence: Repeated chunk: Refunds are allowed for 14 days, except opened items. Travel and dress sections also appear.
   - Outcome: Repeated handbook material still adds unrelated context to the answer.

**Explanation:** Related lines need enough shared context to form one usable rule.

### chunking.d3.s3 — scenario

**Prompt:** Large chunks fill the input budget, while one-line chunks lack context.

**Situation:** The policy has two sentences: “Reports are due by the fifth business day after quarter-end.” “A holiday moves the deadline to the next business day.” One-sentence chunks split them; only the first returns. Large chunks include unrelated travel rules.

**Input artifact:** Chunking failure: One-sentence split returns the deadline sentence but omits the separate holiday condition.

1. Keep huge chunks so retrieval makes fewer requests
   - Wrong answer. Huge chunks spend the input budget on material unrelated to the queried rule.
   - Misconception: `more-context-better`
   - Evidence: Returned chunk: Expense deadline and holiday rule appear beside travel, dress, and other handbook sections.
   - Outcome: The answer context remains noisy despite the broad chunk.
2. Use a coherent short section and exclude unrelated material
   - **Best answer.** A coherent section retains the facts needed to apply the rule without filler.
   - Evidence: Expense chunk: Reports are due by the fifth business day after quarter-end; on a holiday, the next business day.
   - Outcome: A coherent section retains the needed facts without unrelated policy text.
3. Use one sentence per chunk across every source type
   - Wrong answer. One sentence per chunk can detach a condition needed to interpret the rule.
   - Misconception: `chunk-size-universal`
   - Evidence: Chunk A: Reports are due by the fifth business day after quarter-end.
   - Evidence: Chunk B: A holiday moves the deadline to the next business day.
   - Outcome: A result containing only Chunk A omits the deadline condition.

**Explanation:** A useful size balances enough context against unrelated text.

### chunking.d3.q1 — mcq

**Prompt:** What tradeoff does chunk size create?

1. Use one target size for every corpus to avoid tuning
   - One size cannot balance context and focus across different source structures.
   - Misconception: `chunk-size-universal`
2. Balance enough context to answer against unrelated text
   - Chunking trades enough context for interpretation against unrelated material.
3. Keep each whole document so retrieval cannot miss any detail
   - Keeping each source intact returns irrelevant sections with the requested detail.
   - Misconception: `more-context-better`

**Answer:** 2: Balance enough context to answer against unrelated text

**Explanation:** Chunk size balances useful context against unrelated material.

### chunking.d3.q2 — mcq

**Prompt:** A large chunk mixes several policies. Which change addresses that failure?

1. Raise top-k so more of the same broad context arrives
   - Raising top-k returns more of the same broad chunks, not a focused section.
   - Misconception: `more-context-better`
2. Increase the prompt budget so the whole section stays visible
   - A larger prompt can still be filled with unrelated policies from one chunk.
   - Misconception: `more-context-better`
3. Split at coherent sections so the needed rule is easier to isolate
   - Coherent cuts let retrieval isolate the rule without the rest of the handbook.

**Answer:** 3: Split at coherent sections so the needed rule is easier to isolate

**Explanation:** Section cuts separate the relevant rule from unrelated policies.

### chunking.d3.q3 — mcq

**Prompt:** Why can a one-sentence chunk fail?

1. It can omit conditions needed to apply the sentence correctly
   - A sentence can omit the condition or subject that changes its meaning.
2. The sentence can stand alone; nearby conditions do not change its meaning
   - Nearby conditions may limit the sentence, so they cannot be assumed irrelevant.
   - Misconception: `chunk-boundary-loses-context`
3. One sentence is the ideal chunk size for every document
   - One sentence per chunk can fail on lists, exceptions, and multi-sentence rules.
   - Misconception: `chunk-size-universal`

**Answer:** 1: It can omit conditions needed to apply the sentence correctly

**Explanation:** A sentence may need nearby context to express a complete rule.

### chunking.d3.q4 — mcq

**Prompt:** What is a defensible starting unit for ordinary prose?

1. One fixed token count for every document, chosen by convention
   - A token count chosen by convention may split useful structure in a given corpus.
   - Misconception: `chunk-size-universal`
2. The full source document to preserve all possible background
   - A full source carries unrelated sections into each answer context.
   - Misconception: `more-context-better`
3. A paragraph or short section that carries a complete thought
   - A paragraph or short section often preserves one complete idea for retrieval.

**Answer:** 3: A paragraph or short section that carries a complete thought

**Explanation:** A short coherent section often carries enough context without a whole chapter.

### chunking.d3.q5 — mcq

**Prompt:** Why can a broad chunk make an answer ramble?

1. One broad size suits every source, so no split is needed
   - A universal large size can mix unrelated sections in the same retrieved result.
   - Misconception: `chunk-size-universal`
2. Off-topic sections compete with the detail the query needs
   - Off-topic sections compete for attention with the due date the query needs.
3. Retrieve more passages and assume they ground every generated claim
   - More retrieved text does not ensure every answer claim has support.
   - Misconception: `topk-fixes-faithfulness`

**Answer:** 2: Off-topic sections compete with the detail the query needs

**Explanation:** Unrelated text can distract from the clause that answers the query.

### chunking.d3.q6 — mcq

**Prompt:** Which evidence should drive a chunk-size change?

1. Representative queries show that retrieved chunks are missing or noisy
   - Representative results reveal whether current chunks are too broad or too fragmented.
2. A vendor guide recommends one size for every document class
   - A vendor default cannot account for this corpus’s document structure.
   - Misconception: `chunk-size-universal`
3. The prompt can accept more tokens, so the chunks need no review
   - A larger prompt budget does not remove noise from poorly sized chunks.
   - Misconception: `more-context-better`

**Answer:** 1: Representative queries show that retrieved chunks are missing or noisy

**Explanation:** Inspect actual query results before changing a chunking default.

### chunking.d3.q7 — mcq

**Prompt:** An answer misses a nearby exception. What size issue should you inspect?

1. Keep each whole source in one chunk to preserve every condition
   - A whole source retains conditions but also returns unrelated material for each query.
   - Misconception: `more-context-better`
2. Ask generation to reconstruct the exception from policy conventions
   - Policy conventions cannot establish an exception absent from the returned text.
   - Misconception: `prompt-replaces-retrieval`
3. Check whether chunks are too small or split the related lines
   - Inspecting retrieved boundaries can show whether size or cut placement split the exception.

**Answer:** 3: Check whether chunks are too small or split the related lines

**Explanation:** Small or poorly placed chunks can separate a rule from its exception.

### chunking.d3.q8 — multi

**Prompt:** Choose TWO signs that chunks are too large.

1. Answers ramble through unrelated policy text
   - Rambly answers suggest broad chunks include material outside the query topic.
2. A rule arrives without its exception in a separate chunk
   - A separated exception indicates a boundary problem, not oversized chunks.
   - Misconception: `chunk-boundary-loses-context`
3. The needed fact is buried among several unrelated sections
   - A buried fact is evidence that the chunk may contain too many sections.
4. Every document uses one sentence per chunk
   - One-sentence cuts can be too small rather than evidence chunks are oversized.
   - Misconception: `chunk-size-universal`

**Answer:** 1: Answers ramble through unrelated policy text; 3: The needed fact is buried among several unrelated sections

**Explanation:** Ramble and buried details point to chunks that carry too much unrelated text.

### chunking.d3.q9 — ordering

**Prompt:** Order one controlled chunk-size evaluation, from test setup to the next decision.

1. Choose one candidate chunk size
2. Run the same representative questions and inspect retrieved chunks
3. Compare missed evidence, extra text, and answer support
4. Change size only if results show a problem; then repeat

**Answer:** Choose one candidate chunk size → Run the same representative questions and inspect retrieved chunks → Compare missed evidence, extra text, and answer support → Change size only if results show a problem; then repeat

**Explanation:** Inspect representative results before adjusting a candidate chunk size.

### chunking.d3.q10 — matching

**Prompt:** Match each symptom to its likely size problem.

1. Answer ignores a detail buried in noise ↔ Chunks too big
2. Answer lacks background around the fact ↔ Chunks too small
3. A short section answers cleanly ↔ Size matches the thought

**Answer:** Answer ignores a detail buried in noise ↔ Chunks too big; Answer lacks background around the fact ↔ Chunks too small; A short section answers cleanly ↔ Size matches the thought

**Explanation:** Inspect answer quality to see whether chunks are too large or too small.

## Level 4

### Teaching panels

**Overlap can retain a boundary fact** — Overlap is a short span repeated at the end of one chunk and the start of the next. If the rule and exception fit in that span, either chunk can carry the complete fact. Use overlap for observed boundary misses, not poor cuts.

**Caption:** A small shared span can keep related text together across a cut.

**Visual key:** `overlap-border`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

**Measure overlap in tokens** — Character-based splitting can work, but character counts are not token counts and vary by text and tokenizer. If model input is the constraint, count chunks with that model’s tokenizer and reserve tokens for instructions, the query, and output. About 10% is one overlap trial, not a standard; compare boundary questions, duplicate text, wait, and storage.

**Visual key:** `none`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)
- Source: [Retrieval | OpenAI API](https://developers.openai.com/api/docs/guides/retrieval)

### Scenarios and questions

### chunking.d4.s1 — scenario

**Prompt:** A paragraph cut separates a warranty rule from its exception.

**Situation:** The source says “Warranty lasts 90 days” and “Opened electronics are excluded” in adjacent paragraphs. Retrieval currently returns only the first paragraph.

**Input artifact:** Source boundary: The warranty rule and its exception fall on opposite sides of a clean cut.

1. Share a small amount of boundary text between neighboring chunks
   - **Best answer.** A small shared boundary repeats the exception where the warranty rule may be retrieved.
   - Evidence: Chunk A: Warranty coverage lasts 90 days, except opened electronics are excluded.
   - Evidence: Chunk B: Warranty coverage lasts 90 days, except opened electronics are excluded. File a claim online.
   - Outcome: Either adjacent chunk contains the duration and exception when returned alone.
2. Merge the full manual into one chunk so no boundary remains
   - Wrong answer. One manual-sized chunk would still surround the warranty with unrelated rules.
   - Misconception: `more-context-better`
   - Evidence: Manual chunk: Warranty lasts 90 days. Opened electronics are excluded. Travel and dress rules follow.
   - Outcome: The exception is present, but the result still contains unrelated manual text.
3. Request more results and rely on the neighboring chunk
   - Wrong answer. A nearby result may still be absent or fail to fit with the rule.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Returned chunk: Warranty lasts 90 days.
   - Evidence: Neighbor not returned: Opened electronics are excluded.
   - Outcome: The answer can still receive the rule without its qualification.

**Explanation:** A little overlap preserves facts that cross a chunk boundary.

### chunking.d4.s2 — scenario

**Prompt:** Choose the next controlled overlap trial for this source.

**Situation:** Each 500-token chunk overlaps its neighbor by 400 tokens, so the stride is 100 and stored text is about five times the source. Boundary misses remain. A labeled set of those misses is available to compare overlap settings before rollout.

**Input artifact:** Current configuration: Chunk size: 500 tokens. Overlap: 400 tokens. Stride: 100 tokens, about 5× stored text.

1. Trial 50-token overlap and compare boundary misses before rollout
   - **Best answer.** A smaller overlap reduces duplicate text only if measured boundary coverage remains acceptable.
   - Evidence: Before: 500-token chunks; 400 overlap; 100-token stride; about 5× stored text.
   - Evidence: After: 500-token chunks; 50 overlap; 450-token stride; about 1.11× stored text.
   - Outcome: Stored duplication drops in the trial; the labeled boundary set checks whether coverage holds.
2. Keep 80% overlap without checking duplicate retrieval
   - Wrong answer. A 400-token shared span creates near-duplicate chunks and raises stored text volume.
   - Misconception: `overlap-always-helps`
   - Evidence: Current setup: 500-token chunks; 400 overlap; 100-token stride; about 5× stored text.
   - Outcome: Stored chunks keep near-duplicate text, and returned neighbors can repeat prompt input.
3. Remove overlap even where a cut separates a rule and exception
   - Wrong answer. Removing overlap makes this warranty rule and its exception easier to split.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Chunk A: Warranty lasts 90 days.
   - Evidence: Chunk B: Opened electronics are excluded.
   - Outcome: With no shared text, either returned chunk may omit the other half of the rule.

**Explanation:** Trial a smaller overlap on labeled boundary cases before trading away coverage for lower duplication.

### chunking.d4.s3 — scenario

**Prompt:** A 2,000-character chunk exceeds this model route’s remaining input allowance. What should the team change?

**Situation:** The deployed support model has a 4,096-token context. Instructions and the query use 2,304 tokens; 768 are reserved for the answer, leaving 1,024 for retrieved text. Its tokenizer counts a dense 2,000-character Markdown block as 1,280 tokens, truncating its final exception.

**Input artifact:** Model and input budget: 4,096 total; 2,304 instructions/query; 768 answer reserve; 1,024 retrieved-text allowance. The 2,000-character block measures 1,280 tokens.

1. Cap chunks at 900 model tokens and split on section boundaries
   - **Best answer.** A tokenizer-based cap fits the 1,024-token evidence allowance with room for metadata.
   - Evidence: Chunker config: 900-token cap; cut on section boundaries; 124 tokens remain in the 1,024-token evidence allowance.
   - Evidence: Returned chunk: Refunds last 30 days, except opened software.
   - Outcome: The complete exception fits within the reserved input budget.
2. Reuse the 2,000-character limit without tokenizer checks
   - Wrong answer. The same character count can produce different token counts across text and tokenizers.
   - Misconception: `chunk-size-universal`
   - Evidence: Chunker config: 2,000-character cap; tokenizer count remains 1,280 tokens against a 1,024-token allowance.
   - Outcome: The oversized block can still lose its final clause.
3. Give retrieved chunks the full context and ignore the answer reserve
   - Wrong answer. Using the full input window for evidence leaves no reserved space for the reply.
   - Misconception: `more-context-better`
   - Evidence: Input allocation: Retrieved text may consume all 4,096 tokens; answer reserve: 0 tokens.
   - Outcome: The request leaves no reserved context for a generated answer.

**Explanation:** Chunk targets should use the same token unit as model limits.

### chunking.d4.q1 — mcq

**Prompt:** Why share a little text between neighboring chunks?

1. A shared border can keep a fact at the cut with either chunk
   - A modest shared border can preserve a sentence that spans a cut.
2. Repeat full chunks to retain more surrounding text
   - Repeating full chunks duplicates text and can add storage and prompt cost.
   - Misconception: `overlap-always-helps`
3. Remove all cuts so each query receives the full source document
   - Keeping one source-wide chunk can return substantial unrelated text.
   - Misconception: `more-context-better`

**Answer:** 1: A shared border can keep a fact at the cut with either chunk

**Explanation:** A modest shared border can preserve facts that cross a cut.

### chunking.d4.q2 — mcq

**Prompt:** What is a common starting point for overlap?

1. About ten percent of the chunk size
   - Ten percent is a starting point to evaluate, not a universal optimum.
2. The full chunk length, so no boundary text is lost
   - Full-size overlap duplicates nearly every token across adjacent chunks.
   - Misconception: `overlap-always-helps`
3. One fixed 50-token overlap for every chunk size
   - A fixed token count can be too small for large chunks or excessive for small ones.
   - Misconception: `chunk-size-universal`

**Answer:** 1: About ten percent of the chunk size

**Explanation:** About ten percent is a starting point that should be measured.

### chunking.d4.q3 — mcq

**Prompt:** How should a character-based chunk be checked against a model input budget?

1. Treat one character count as a fixed token count
   - Character-to-token counts vary with text and the tokenizer.
   - Misconception: `chunk-size-universal`
2. Count with the deployed model tokenizer and reserve other input
   - The tokenizer measures the same unit enforced by that input limit.
3. Skip token counting when the chunk ends at a sentence boundary
   - A complete sentence can still exceed the remaining input allowance.
   - Misconception: `chunk-size-universal`

**Answer:** 2: Count with the deployed model tokenizer and reserve other input

**Explanation:** Measure character-based cuts with the model tokenizer and reserve input.

### chunking.d4.q4 — mcq

**Prompt:** For a 500-token chunk with 400 tokens of overlap, what follows?

1. Each new chunk adds about 400 fresh tokens to storage
   - A 400-token overlap leaves only 100 new tokens per chunk.
   - Misconception: `overlap-always-helps`
2. Each chunk advances 100 tokens; stored text approaches five times source length
   - A 100-token stride requires about five token copies per source token.
3. Each repeated 400-token span adds no storage or input work
   - Stored copies use storage, and returned near-duplicates can add input tokens.
   - Misconception: `overlap-always-helps`

**Answer:** 2: Each chunk advances 100 tokens; stored text approaches five times source length

**Explanation:** An 80% overlap gives each 500-token chunk a 100-token stride.

### chunking.d4.q5 — mcq

**Prompt:** When is zero overlap most likely to split a useful fact?

1. A rule ends at the cut and its caveat starts in the next chunk
   - A zero-overlap cut can place the rule and its caveat in different results.
2. A prompt can infer any caveat missing from the retrieved chunk
   - A prompt cannot supply a caveat missing from retrieved source text.
   - Misconception: `prompt-replaces-retrieval`
3. Raise top-k and place every retrieved chunk in the prompt
   - More results do not guarantee neighboring chunks arrive within the context budget.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: A rule ends at the cut and its caveat starts in the next chunk

**Explanation:** A boundary can separate a rule from the caveat that limits it.

### chunking.d4.q6 — mcq

**Prompt:** What tends to increase when overlap becomes excessive?

1. Repeated input raises wait time and processing cost
   - Repeated tokens add retrieval and generation work, increasing wait and cost.
2. Increase overlap after a miss without checking whether coverage changes
   - Repeated text can increase storage and input without adding relevant evidence.
   - Misconception: `overlap-always-helps`
3. Near-duplicate chunks raise recall enough to justify their cost
   - Near-duplicate chunks increase storage and do not guarantee new relevant coverage.
   - Misconception: `more-context-better`

**Answer:** 1: Repeated input raises wait time and processing cost

**Explanation:** Excess overlap repeats tokens and increases processing costs.

### chunking.d4.q7 — mcq

**Prompt:** Clean paragraph cuts still lose facts that cross boundaries. What next?

1. Replace every section with the full source document
   - A full source chunk restores the unrelated material the section cut removed.
   - Misconception: `more-context-better`
2. Add modest overlap so the border sentence appears in both chunks
   - Modest overlap carries a boundary sentence into an adjacent chunk.
3. Raise top-k and include every retrieved neighbor in the prompt
   - Including every result can crowd out useful evidence without repairing a bad cut.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 2: Add modest overlap so the border sentence appears in both chunks

**Explanation:** A little overlap covers a boundary that clean cuts cannot avoid.

### chunking.d4.q8 — multi

**Prompt:** Choose TWO accurate statements about overlap.

1. Assume shared text makes missing section names unnecessary
   - Overlap does not reliably supply a section name missing from the chunk.
   - Misconception: `chunk-boundary-loses-context`
2. About ten percent is one starting point to measure
   - Ten percent is a tunable starting point, not a quality guarantee.
3. Use zero overlap where a cut splits a rule and exception
   - With no shared span, either returned chunk may omit half of the rule.
   - Misconception: `chunk-boundary-loses-context`
4. At 80% overlap, 500-token chunks advance 100 tokens and store about five times the source text
   - A 100-token stride on 500-token windows stores roughly five times the source text.

**Answer:** 2: About ten percent is one starting point to measure; 4: At 80% overlap, 500-token chunks advance 100 tokens and store about five times the source text

**Explanation:** Measure overlap against boundary misses, storage, and duplicate context.

### chunking.d4.q9 — ordering

**Prompt:** Order one overlap experiment, from selecting a chunk size to measuring its results.

1. Select a chunk-size target for the test
2. Cut first at paragraph and heading breaks
3. Set overlap near 10% as one measured trial
4. Run boundary questions; record misses, duplicates, wait, and storage

**Answer:** Select a chunk-size target for the test → Cut first at paragraph and heading breaks → Set overlap near 10% as one measured trial → Run boundary questions; record misses, duplicates, wait, and storage

**Explanation:** Choose cuts and overlap first, then measure boundary results and cost.

### chunking.d4.q10 — matching

**Prompt:** Match each overlap setting to its approximate effect on a long document.

1. 10% overlap on 500-token chunks ↔ 50 overlap; 450-token stride; about 1.11× indexed text
2. 80% overlap on 500-token chunks ↔ 400 overlap; 100-token stride; about 5× indexed text
3. Zero overlap when a rule straddles the cut ↔ Either returned chunk can lack part of the rule

**Answer:** 10% overlap on 500-token chunks ↔ 50 overlap; 450-token stride; about 1.11× indexed text; 80% overlap on 500-token chunks ↔ 400 overlap; 100-token stride; about 5× indexed text; Zero overlap when a rule straddles the cut ↔ Either returned chunk can lack part of the rule

**Explanation:** Stride determines duplicated text, while zero overlap cannot bridge a split rule.

## Level 5

### Teaching panels

**Keep headings and table labels** — For structured documents, store the heading path (the section titles above a passage) with its text. Keep each table row with the column labels needed to interpret its values. This preserves the subject and meaning when retrieval returns a small part of the source.

**Visual key:** `none`

- Source: [Chunk and vectorize by document layout | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/search-how-to-semantic-chunking)
- Source: [Process documents with Gemini layout parser | Google Cloud Documentation](https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk)

**Start with a measured baseline** — For prose without clear structure, about 512 tokens is one starting point, not a universal default. Prefer paragraph or sentence boundaries within that limit; if a passage still exceeds it, make a hard cut for the overflow. For uniform short notes with little internal structure, fixed-size cuts can be a measured baseline. Compare results on your own questions before changing size or overlap.

**Caption:** Use a baseline, then check it against representative questions.

**Visual key:** `start-default`

- Source: [Chunk large documents for RAG and vector search | Microsoft Learn](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

### Scenarios and questions

### chunking.d5.s1 — scenario

**Prompt:** Retrieved chunks say “It covers 14 days” without naming the policy.

**Situation:** The source has the path “Leave → Parental leave” and says parental leave covers 14 unpaid days. Chunking strips the path, leaving “It covers 14 days, unpaid,” with no policy name.

**Input artifact:** Stored chunk: Text: “It covers 14 days, unpaid.” Source title and heading path were stripped during chunking.

1. Retrieve neighboring chunks and hope one restores the missing policy name
   - Wrong answer. A neighboring result may lack the section name or may not fit beside this chunk.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Returned chunk: It covers 14 days, unpaid.
   - Evidence: Neighbor result: Employee handbook: general leave procedures; no parental-leave title.
   - Outcome: The neighboring text still does not identify the specific policy section.
2. Store the document title and heading path with each chunk
   - **Best answer.** Title and heading metadata identify the leave rule after retrieval separates it.
   - Evidence: Metadata: employee-handbook.pdf · Leave → Parental leave
   - Evidence: Chunk: Parental leave covers 14 unpaid days.
   - Outcome: The returned chunk names the policy and section it describes.
3. Keep only the source filename and omit the section path
   - Wrong answer. The filename identifies the handbook but not the section that supplies this rule.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Metadata: Source file: employee-handbook.pdf. Section path: omitted.
   - Evidence: Chunk: It covers 14 days, unpaid.
   - Outcome: The filename does not tell the reader which handbook section applies.

**Explanation:** A heading path keeps the section name with its retrieved chunk.

### chunking.d5.s2 — scenario

**Prompt:** The splitter separates refund-table cells from their headers.

**Situation:** The table row is “Widget A \| Q3 revenue \| $4.1M.” Cell-level cuts return “Q3” and “4.1” without the product or column labels.

**Input artifact:** Split table evidence: Values “Q3” and “4.1” are separated from product names and revenue headers.

1. Keep each complete row together with its column headers
   - **Best answer.** Keeping row values with column headers preserves the product and quarter labels.
   - Evidence: Table row: Widget A \| Q3 revenue \| $4.1M
   - Outcome: The retrieved row keeps the product, quarter, and measure interpretable.
2. Store each value apart from its row and column labels
   - Wrong answer. A value retrieved alone does not identify its product or quarter.
   - Misconception: `chunk-boundary-loses-context`
   - Evidence: Cell chunk 1: Q3
   - Evidence: Cell chunk 2: $4.1M
   - Evidence: Labels elsewhere: Widget A \| Revenue
   - Outcome: A returned value lacks the labels needed to interpret it safely.
3. Request neighboring cells while leaving each value detached from its headers
   - Wrong answer. More candidates do not guarantee the right labels arrive and fit beside a value.
   - Misconception: `topk-is-the-context-budget`
   - Evidence: Returned cells: Q3 \| $4.1M
   - Evidence: Header chunk not returned: Widget A \| Revenue
   - Outcome: The answer may still pair a value with the wrong heading.

**Explanation:** Keep each table row with the headers needed to interpret its values.

### chunking.d5.s3 — scenario

**Prompt:** No local results compare the proposed chunk sizes. What is a defensible next step?

**Situation:** The corpus contains mixed prose, and support reports incomplete answers. No representative question set or outcome measurements exist. Production currently uses 256-token chunks with zero overlap.

**Input artifact:** Current evidence: Production: 256-token chunks, zero overlap. Representative-question results: none.

1. Copy one blog’s chunk size across this corpus and skip evaluation
   - Wrong answer. A size that worked elsewhere does not show how this mixed corpus will answer local questions.
   - Misconception: `chunk-size-universal`
   - Evidence: Production: 256-token chunks; zero overlap.
   - Evidence: Proposed setting: A blog’s default is copied; no local comparison is run.
   - Outcome: Answer quality and serving cost remain unknown without local measurements.
2. Choose 1,024 tokens because more context seems safer
   - Wrong answer. A larger size may add unrelated text, and no local results support the choice.
   - Misconception: `more-context-better`
   - Evidence: Production: 256-token chunks; zero overlap.
   - Evidence: Proposed setting: 1,024-token chunks selected by preference; no local result exists.
   - Outcome: The larger setting has no measured evidence of a quality change.
3. Use 512 tokens as a baseline and compare before changing production
   - **Best answer.** A controlled comparison can guide a later change without claiming unmeasured gains.
   - Evidence: Production: 256-token chunks; zero overlap; unchanged until results are reviewed.
   - Evidence: Experiment rows: Compare 256, 512, and 1,024 tokens at about 10% overlap; results pending.
   - Evidence: Measures: Use 60 representative questions; record Recall@k, Faithfulness, latency, and storage.
   - Outcome: The team has a comparison plan; production meters stay unchanged until results exist.

**Explanation:** Use a defensible starting size, then measure representative questions.

### chunking.d5.q1 — mcq

**Prompt:** What metadata should travel with a chunk from a structured document?

1. Keep the source filename and drop its section path
   - A filename identifies the document but not the section in this chunk.
   - Misconception: `chunk-boundary-loses-context`
2. Store the document title and heading path with the chunk
   - Title and heading path preserve context when retrieval returns the chunk alone.
3. Request neighboring chunks to supply the parent section name
   - A neighbor may be absent or fail to fit beside this chunk.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 2: Store the document title and heading path with the chunk

**Explanation:** The heading path identifies a section after retrieval separates it from its source.

### chunking.d5.q2 — mcq

**Prompt:** How should a table row be preserved in a chunk?

1. Keep the full row together with its column headers
   - Headers identify what the row’s values mean after retrieval separates it from the table.
2. Store each table value apart from its row and column labels
   - A standalone value loses the product and quarter that define it.
   - Misconception: `chunk-boundary-loses-context`
3. Request neighboring cells while leaving their labels in another chunk
   - Neighboring cells may not arrive with the value or fit in context.
   - Misconception: `topk-is-the-context-budget`

**Answer:** 1: Keep the full row together with its column headers

**Explanation:** A table value needs its row and column labels to remain meaningful.

### chunking.d5.q3 — mcq

**Prompt:** For mixed prose without obvious structure, what is a defensible start?

1. Use exactly 50 tokens for every document to maximize focus
   - Fifty tokens can fragment ordinary prose and is not a universal target.
   - Misconception: `chunk-size-universal`
2. Keep each full handbook intact so no detail is separated
   - A whole handbook is too broad for focused retrieval and may exceed limits.
   - Misconception: `more-context-better`
3. Start near 512 tokens with modest overlap and measure
   - About 512 tokens with modest overlap is only a starting point to measure.

**Answer:** 3: Start near 512 tokens with modest overlap and measure

**Explanation:** A default is a starting point that should be measured on real queries.

### chunking.d5.q4 — mcq

**Prompt:** Why try paragraph and sentence cuts before hard character cuts?

1. Make hard character cuts even when they divide a complete thought
   - A hard cut can separate a condition from the sentence it qualifies.
   - Misconception: `chunk-boundary-loses-context`
2. Meaningful boundaries come first; hard cuts handle remaining overflow
   - Natural cuts preserve meaning first; hard limits handle overflow afterward.
3. Keep an over-limit paragraph intact and rely on model truncation
   - The input limit can truncate the paragraph before its final clause.
   - Misconception: `more-context-better`

**Answer:** 2: Meaningful boundaries come first; hard cuts handle remaining overflow

**Explanation:** Natural boundaries preserve complete thoughts, with hard cuts as a fallback.

### chunking.d5.q5 — mcq

**Prompt:** When can splitting by topic shifts still produce weak chunks?

1. When it creates fragments too small to answer a query
   - Topic shifts can create fragments too small to express a useful answer.
2. When it keeps a whole source in each chunk for safety
   - A whole source keeps unrelated sections in every retrieved chunk.
   - Misconception: `more-context-better`
3. When it uses one chunk size for every document class
   - One size can over-split tables and under-split long prose.
   - Misconception: `chunk-size-universal`

**Answer:** 1: When it creates fragments too small to answer a query

**Explanation:** Topic shifts can create fragments that lack enough context to answer.

### chunking.d5.q6 — mcq

**Prompt:** When should you move away from the 512-token starting point?

1. When a post recommends another universal default
   - Anecdotal defaults do not show how this corpus answers representative questions.
   - Misconception: `chunk-size-universal`
2. A moderate chunk size is right for every corpus
   - A moderate size can still fail on tables, lists, or long policy clauses.
   - Misconception: `chunk-size-universal`
3. When representative queries show that another setting works better
   - Local query results provide evidence for changing a starting default.

**Answer:** 3: When representative queries show that another setting works better

**Explanation:** Change a starting default when your own measurements support it.

### chunking.d5.q7 — mcq

**Prompt:** When are fixed-size cuts still a defensible choice?

1. Apply fixed cuts even when they separate table values from labels
   - A table value needs its row and column labels to remain interpretable.
   - Misconception: `chunk-boundary-loses-context`
2. When content is uniform short notes with little structure
   - Uniform short notes have few structural boundaries for fixed cuts to damage.
3. When one size should serve manuals, tables, and code
   - Manuals, tables, and code have different structures and token patterns.
   - Misconception: `chunk-size-universal`

**Answer:** 2: When content is uniform short notes with little structure

**Explanation:** Fixed-size cuts can work when the source has little structure to preserve.

### chunking.d5.q8 — multi

**Prompt:** Choose TWO moves that preserve document structure.

1. Cut on headings and keep the heading path with each chunk
   - Headings preserve hierarchy; intact rows retain the labels that explain values.
2. Split each table cell so retrieval can rank values separately
   - Splitting cells can discard the row and column labels needed for interpretation.
   - Misconception: `chunk-boundary-loses-context`
3. Keep table rows together with their column headers
   - Keeping a heading path with each chunk identifies its section after retrieval.
4. Store chunks without their title or heading path
   - A chunk without its heading may not identify the section it describes.
   - Misconception: `chunk-boundary-loses-context`

**Answer:** 1: Cut on headings and keep the heading path with each chunk; 3: Keep table rows together with their column headers

**Explanation:** Heading paths and intact rows keep structural context available after retrieval.

### chunking.d5.q9 — ordering

**Prompt:** Order a starting chunk plan before rollout, then its evaluation.

1. Pick about 512 tokens as a prose baseline, not a rule
2. Cut at headings and paragraphs within that target
3. After choosing boundaries, attach heading paths and table headers to each chunk
4. Measure representative questions and revise from results

**Answer:** Pick about 512 tokens as a prose baseline, not a rule → Cut at headings and paragraphs within that target → After choosing boundaries, attach heading paths and table headers to each chunk → Measure representative questions and revise from results

**Explanation:** Choose a starting size, cut at structural boundaries, attach context to each chunk, then measure retrieval.

### chunking.d5.q10 — matching

**Prompt:** Match each move to the failure it fixes.

1. Heading path on the chunk ↔ “It covers 14 days” has no policy name
2. Keep table rows with headers ↔ Numbers lose their columns
3. Start near 512, then measure ↔ Size chosen by taste

**Answer:** Heading path on the chunk ↔ “It covers 14 days” has no policy name; Keep table rows with headers ↔ Numbers lose their columns; Start near 512, then measure ↔ Size chosen by taste

**Explanation:** Metadata and table structure preserve context needed to interpret chunks.

## Blind-solver result

Fresh blind review: **66/66 correct (100.0%)**.
Ambiguous: 0; guessable from absurd alternatives: 0 (0.0%); factual errors: 0; not taught: 0.
Gate: **passed**.

Wrong answers: none.
ambiguous flags: none.
absurd flags: none.
factual flags: none.
not-taught flags: none.
