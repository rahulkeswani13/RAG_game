# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 1

### Teaching panels

**Split sources for retrieval** — Document chunking (splitting a source into smaller text units) lets retrieval return the passage that matches a question instead of one long file. This keeps unrelated sections out of the generation input without discarding the source.

**A chunk must stand alone** — A chunk is one stored text unit, such as a paragraph or short section, that retrieval can return. Keep enough surrounding text for a rule to identify its subject; the chunk should make sense without relying on a neighboring fragment.

### Scenarios and questions

### chunking.d1.s1 — scenario

**Prompt:** Retrieval returns a whole policy, and the answer mixes in an unrelated travel rule.

**Answer format:** One displayed option number.

**Situation:** The source says refunds are available for 30 days on unopened items. A whole policy chunk also contains travel rules, and the answer includes a travel condition in its refund reply.

**Input artifact:** Source before the change: The refund rule and travel rules share one chunk.

1. Split by policy section so retrieval returns the refund rule
2. Send the full policy again so the generator has more context
3. Use one sentence per chunk across every policy document

### chunking.d1.s2 — scenario

**Prompt:** A leave answer includes travel rules from the full handbook.

**Answer format:** One displayed option number.

**Situation:** The handbook says employees may take fourteen days of parental leave. A handbook-wide chunk also contains unrelated travel policies, and the answer mixes the two.

**Input artifact:** Source before the change: The leave rule and unrelated travel policy arrive in one handbook-wide chunk.

1. Add handbook material so the answer has full coverage
2. Create section chunks so retrieval can return the leave rule
3. Prompt the generator to infer which policy section applies

### chunking.d1.s3 — scenario

**Prompt:** One-word chunks contain “days” and “except,” but no complete refund rule.

**Answer format:** One displayed option number.

**Situation:** The source rule reads “Refunds are allowed for 14 days, except opened items.” One-word chunks return “days” and “except,” but neither states the rule.

**Input artifact:** Stored chunks: “14” and “except” arrive separately; neither chunk states the refund window or what the exception covers.

1. Keep the whole manual in one chunk for every query
2. Keep the refund rule and exception together in one chunk
3. Keep reducing every policy into smaller chunks

### chunking.d1.q1 — mcq

**Prompt:** Why split a long policy into chunks before retrieval?

**Answer format:** One displayed option number.

1. Let retrieval return the section that answers the query
2. Use one sentence per chunk across every document type
3. Keep the entire policy in one chunk so retrieval includes every section

### chunking.d1.q2 — mcq

**Prompt:** What risk comes from storing a whole handbook as one chunk?

**Answer format:** One displayed option number.

1. Unrelated policies compete with the requested rule
2. Ask generation to infer the right policy from the query alone
3. Keep the whole handbook together so each query receives full context

### chunking.d1.q3 — mcq

**Prompt:** What does chunking let retrieval do at answer time?

**Answer format:** One displayed option number.

1. Send every chunk so no source detail can be missed
2. Select a focused section instead of the entire source
3. Ask the generator to state likely policy terms from general knowledge

### chunking.d1.q4 — mcq

**Prompt:** A reply mixes refund and travel policies. Which change addresses the chunking cause?

**Answer format:** One displayed option number.

1. Include more of the handbook because context improves every answer
2. Apply one fixed chunk length to every document type
3. Split by coherent sections so retrieval can isolate each rule

### chunking.d1.q5 — mcq

**Prompt:** Which description defines a chunk in this course?

**Answer format:** One displayed option number.

1. A fragment that needs neighboring text to finish its rule
2. A stored text segment that makes sense on its own
3. A full source document included with every query

### chunking.d1.q6 — mcq

**Prompt:** Why are one-word chunks difficult to use for policy questions?

**Answer format:** One displayed option number.

1. Assume the model can restore omitted policy relationships from training
2. Fragments lose the context that identifies rules and exceptions
3. Assume retrieval reunites adjacent one-word fragments automatically

### chunking.d1.q7 — mcq

**Prompt:** Answers mix sections from one giant chunk. What is a sound first fix?

**Answer format:** One displayed option number.

1. Split at coherent sections so retrieval can select one policy
2. Use one-sentence chunks for every document and query
3. Add a longer prompt telling generation to ignore unrelated handbook sections

### chunking.d1.q8 — multi

**Prompt:** Choose TWO properties that make chunks useful for retrieval.

**Answer format:** All correct displayed option numbers, comma separated.

1. Ask generation to fill relationships missing from retrieved text
2. Retrieval can return a section without the entire source
3. Each chunk preserves enough text for a complete policy point
4. One global chunk size fits every document type

### chunking.d1.q9 — ordering

**Prompt:** Order source preparation and answer generation, from the original file to the reply.

**Answer format:** Displayed option numbers in the correct sequence.

1. Hear the question
2. Write from the returned chunk
3. Split the source into stand-alone chunks
4. Look up a matching chunk

### chunking.d1.q10 — matching

**Prompt:** Match each stored chunk to what happens next.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. chunks are single words
2. One chunk holds the whole file
3. A stand-alone section

**Right terms:**
1. No chunk can answer the question
2. Lookup can fetch a usable answer
3. The helpful line hides inside

## Level 2

### Teaching panels

**Cut on complete thoughts** — When splitting prose, prefer sentence or paragraph boundaries over a cut mid-sentence. A partial rule may lose its subject or result; a clean unit should preserve one complete thought before retrieval stores it.

**Check each chunk in isolation** — Read the chunk without surrounding sections. Resolve words such as “this” or “as noted above” from the chunk itself; keep a rule with the exception it depends on. If the passage needs its neighbors to make sense, move the cut.

**Caption:** Keep related conditions in a passage that can be read alone.

### Scenarios and questions

### chunking.d2.s1 — scenario

**Prompt:** The chunk ends mid-sentence before the refund window is stated.

**Answer format:** One displayed option number.

**Situation:** The source says “The refund window is 30 days for unopened items.” A cut leaves “The refund window is” in the returned chunk and the number in its neighbor.

**Input artifact:** Stored fragments: Chunk A: “The refund window is” \| Chunk B: “30 days for unopened items.”

1. Keep the fragment and prompt generation to infer the number
2. Rely on the neighboring fragment to accompany the returned chunk
3. Move the cut so the number stays with the refund rule

### chunking.d2.s2 — scenario

**Prompt:** Retrieval returns the warranty rule but not its exception.

**Answer format:** One displayed option number.

**Situation:** The source says “Coverage lasts 90 days” and “Opened software is excluded.” The cut separates these statements, and retrieval returns only the duration.

**Input artifact:** Returned evidence: Returned: “Coverage lasts 90 days.” Separate chunk: “Opened software is excluded.”

1. Keep the warranty rule and its exception in one complete chunk
2. Ask generation to infer the exception from the policy style
3. Leave the rule and exception split, relying on both arriving together

### chunking.d2.s3 — scenario

**Prompt:** The chunk says “as noted above” without including the referenced rule.

**Answer format:** One displayed option number.

**Situation:** The source says refunds last 14 days, then excludes opened items. A cut leaves “as noted above, opened items are excluded” without naming the policy or restating its rule.

**Input artifact:** Returned evidence: “As noted above, opened items are excluded.” The 14-day refund rule is in another chunk.

1. Rewrite or recut the chunk so the rule is complete alone
2. Append the next paragraph but leave the dangling reference unchanged
3. Keep the reference and rely on a neighboring chunk

### chunking.d2.q1 — mcq

**Prompt:** A chunk ends before the refund number. What is the main risk?

**Answer format:** One displayed option number.

1. The answer may supply a number absent from its context
2. Store the fragment as it is and rely on the next chunk being retrieved
3. Increase the model input allowance but leave the number unretrieved

### chunking.d2.q2 — mcq

**Prompt:** Which cut is a stronger default for ordinary prose?

**Answer format:** One displayed option number.

1. Put exactly one paragraph in every chunk regardless of length
2. Use one fixed character count even through complete clauses
3. Cut at paragraph or heading boundaries, then inspect the chunks

### chunking.d2.q3 — mcq

**Prompt:** How does a cold-read check test chunk quality?

**Answer format:** One displayed option number.

1. Read one chunk alone and check whether its rule stays clear
2. Read the full source so neighboring context fills any gaps
3. Ask generation to infer unclear references from prior knowledge

### chunking.d2.q4 — mcq

**Prompt:** A chunk contains a rule but not its exception. What can happen?

**Answer format:** One displayed option number.

1. Request more chunks and assume the exception will arrive with the rule
2. The answer may omit a qualification that changes the rule
3. Treat the rule as complete even when its exception is separate

### chunking.d2.q5 — mcq

**Prompt:** Which check catches a dangling reference inside a chunk?

**Answer format:** One displayed option number.

1. Read the chunk alone and verify its references resolve locally
2. Assume the referenced section will arrive with this chunk
3. Prompt generation to infer what the missing reference means

### chunking.d2.q6 — mcq

**Prompt:** A rule and its exception only make sense together. How should they be cut?

**Answer format:** One displayed option number.

1. Leave the statements in separate chunks and rely on generation to connect them
2. Keep the rule and exception in the same readable chunk
3. Ask generation to infer the exception from policy wording

### chunking.d2.q7 — mcq

**Prompt:** Where should a prose split usually fall?

**Answer format:** One displayed option number.

1. At a sentence or paragraph boundary that keeps one complete thought
2. Inside each sentence to make chunks similar in character length
3. Between a rule and the exception needed to apply it

### chunking.d2.q8 — multi

**Prompt:** Choose TWO signs that a cut separated related meaning.

**Answer format:** All correct displayed option numbers, comma separated.

1. One sentence per chunk is treated as a universal policy
2. A full handbook is kept together to preserve every detail
3. A clause ends before the number that completes its rule
4. An exception arrives in a different chunk from its rule

### chunking.d2.q9 — ordering

**Prompt:** Order the loop for clean cuts.

**Answer format:** Displayed option numbers in the correct sequence.

1. Read the source
2. Find paragraph and heading breaks
3. Read each chunk with no neighbors
4. Recut any chunk that fails

### chunking.d2.q10 — matching

**Prompt:** Match each cut to the result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Cut at paragraph end
2. Mid-sentence tear
3. Rule split from exception

**Right terms:**
1. Answers omit the caveat
2. The generator invents the missing number
3. The claim stays whole

### chunking.d2.q11 — cloze

**Prompt:** Complete the cold-read rule.

**Answer format:** For each blank in order, the displayed word-bank number.

**Template:** If you cannot read a chunk ___, do not ___ it that way.

1. faster
2. cold
3. store

## Level 3

### Teaching panels

**Chunk size trades focus for context** — A large chunk can mix policies, while a very small one can separate a rule from the conditions needed to use it. Chunk size balances focused retrieval with enough local context; no size works best for every document and query.

**Caption:** Keep enough context to interpret a rule without adding unrelated sections.

**Tune size on known questions** — Compare sizes against the same questions with known relevant passages. Recall@k measures the fraction of relevant chunks retrieved in the top k; Faithfulness measures the share of answer claims supported by text supplied to the model. Change size when tests show missed or noisy evidence.

**Caption:** Use retrieval and answer-support scores to guide changes.

### Scenarios and questions

### chunking.d3.s1 — scenario

**Prompt:** A large handbook remains stored as one chunk.

**Answer format:** One displayed option number.

**Situation:** Expense reports are due by the fifth business day after quarter-end; if that day is a holiday, the deadline moves one day. The handbook-wide chunk also contains travel and dress policies.

**Input artifact:** Retrieved source: The expense deadline shares a handbook chunk with unrelated travel and dress policies.

1. Add other manuals so the large chunk has more context
2. Split the handbook into chunks around coherent policy sections
3. Use one sentence per chunk for every document type

### chunking.d3.s2 — scenario

**Prompt:** Separate refund-line chunks leave the answer without its exception.

**Answer format:** One displayed option number.

**Situation:** The refund policy has three lines: “Refunds are allowed”; “for 14 days”; and “except opened items.” A one-line splitter stores them separately and retrieval returns only the first. The same handbook also has travel and dress sections.

**Input artifact:** Returned evidence: Returned: “Refunds are allowed.” Separate chunks hold “for 14 days” and “except opened items.”

1. Split each policy line into even smaller fragments
2. Keep the full policy in each chunk to preserve every detail
3. Group the refund window and exception into a short section chunk

### chunking.d3.s3 — scenario

**Prompt:** Large chunks fill the input budget, while one-line chunks lack context.

**Answer format:** One displayed option number.

**Situation:** The policy has two sentences: “Reports are due by the fifth business day after quarter-end.” “A holiday moves the deadline to the next business day.” One-sentence chunks split them; only the first returns. Large chunks include unrelated travel rules.

**Input artifact:** Chunking failure: One-sentence split returns the deadline sentence but omits the separate holiday condition.

1. Use one sentence per chunk across every source type
2. Use a coherent short section and exclude unrelated material
3. Keep huge chunks so retrieval makes fewer requests

### chunking.d3.q1 — mcq

**Prompt:** What tradeoff does chunk size create?

**Answer format:** One displayed option number.

1. Balance enough context to answer against unrelated text
2. Keep each whole document so retrieval cannot miss any detail
3. Use one target size for every corpus to avoid tuning

### chunking.d3.q2 — mcq

**Prompt:** A large chunk mixes several policies. Which change addresses that failure?

**Answer format:** One displayed option number.

1. Increase the prompt budget so the whole section stays visible
2. Split at coherent sections so the needed rule is easier to isolate
3. Raise top-k so more of the same broad context arrives

### chunking.d3.q3 — mcq

**Prompt:** Why can a one-sentence chunk fail?

**Answer format:** One displayed option number.

1. It can omit conditions needed to apply the sentence correctly
2. One sentence is the ideal chunk size for every document
3. The sentence can stand alone; nearby conditions do not change its meaning

### chunking.d3.q4 — mcq

**Prompt:** What is a defensible starting unit for ordinary prose?

**Answer format:** One displayed option number.

1. The full source document to preserve all possible background
2. One fixed token count for every document, chosen by convention
3. A paragraph or short section that carries a complete thought

### chunking.d3.q5 — mcq

**Prompt:** Why can a broad chunk make an answer ramble?

**Answer format:** One displayed option number.

1. Retrieve more passages and assume they ground every generated claim
2. Off-topic sections compete with the detail the query needs
3. One broad size suits every source, so no split is needed

### chunking.d3.q6 — mcq

**Prompt:** Which evidence should drive a chunk-size change?

**Answer format:** One displayed option number.

1. Representative queries show that retrieved chunks are missing or noisy
2. A vendor guide recommends one size for every document class
3. The prompt can accept more tokens, so the chunks need no review

### chunking.d3.q7 — mcq

**Prompt:** An answer misses a nearby exception. What size issue should you inspect?

**Answer format:** One displayed option number.

1. Check whether chunks are too small or split the related lines
2. Ask generation to reconstruct the exception from policy conventions
3. Keep each whole source in one chunk to preserve every condition

### chunking.d3.q8 — multi

**Prompt:** Choose TWO signs that chunks are too large.

**Answer format:** All correct displayed option numbers, comma separated.

1. Every document uses one sentence per chunk
2. The needed fact is buried among several unrelated sections
3. A rule arrives without its exception in a separate chunk
4. Answers ramble through unrelated policy text

### chunking.d3.q9 — ordering

**Prompt:** Order one controlled chunk-size evaluation, from test setup to the next decision.

**Answer format:** Displayed option numbers in the correct sequence.

1. Compare missed evidence, extra text, and answer support
2. Run the same representative questions and inspect retrieved chunks
3. Choose one candidate chunk size
4. Change size only if results show a problem; then repeat

### chunking.d3.q10 — matching

**Prompt:** Match each symptom to its likely size problem.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. A short section answers cleanly
2. Answer lacks background around the fact
3. Answer ignores a detail buried in noise

**Right terms:**
1. Chunks too big
2. Chunks too small
3. Size matches the thought

## Level 4

### Teaching panels

**Overlap can retain a boundary fact** — Overlap is a short span repeated at the end of one chunk and the start of the next. If the rule and exception fit in that span, either chunk can carry the complete fact. Use overlap for observed boundary misses, not poor cuts.

**Caption:** A small shared span can keep related text together across a cut.

**Measure overlap in tokens** — Character-based splitting can work, but character counts are not token counts and vary by text and tokenizer. If model input is the constraint, count chunks with that model’s tokenizer and reserve tokens for instructions, the query, and output. About 10% is one overlap trial, not a standard; compare boundary questions, duplicate text, wait, and storage.

### Scenarios and questions

### chunking.d4.s1 — scenario

**Prompt:** A paragraph cut separates a warranty rule from its exception.

**Answer format:** One displayed option number.

**Situation:** The source says “Warranty lasts 90 days” and “Opened electronics are excluded” in adjacent paragraphs. Retrieval currently returns only the first paragraph.

**Input artifact:** Source boundary: The warranty rule and its exception fall on opposite sides of a clean cut.

1. Request more results and rely on the neighboring chunk
2. Merge the full manual into one chunk so no boundary remains
3. Share a small amount of boundary text between neighboring chunks

### chunking.d4.s2 — scenario

**Prompt:** Choose the next controlled overlap trial for this source.

**Answer format:** One displayed option number.

**Situation:** Each 500-token chunk overlaps its neighbor by 400 tokens, so the stride is 100 and stored text is about five times the source. Boundary misses remain. A labeled set of those misses is available to compare overlap settings before rollout.

**Input artifact:** Current configuration: Chunk size: 500 tokens. Overlap: 400 tokens. Stride: 100 tokens, about 5× stored text.

1. Remove overlap even where a cut separates a rule and exception
2. Keep 80% overlap without checking duplicate retrieval
3. Trial 50-token overlap and compare boundary misses before rollout

### chunking.d4.s3 — scenario

**Prompt:** A 2,000-character chunk exceeds this model route’s remaining input allowance. What should the team change?

**Answer format:** One displayed option number.

**Situation:** The deployed support model has a 4,096-token context. Instructions and the query use 2,304 tokens; 768 are reserved for the answer, leaving 1,024 for retrieved text. Its tokenizer counts a dense 2,000-character Markdown block as 1,280 tokens, truncating its final exception.

**Input artifact:** Model and input budget: 4,096 total; 2,304 instructions/query; 768 answer reserve; 1,024 retrieved-text allowance. The 2,000-character block measures 1,280 tokens.

1. Give retrieved chunks the full context and ignore the answer reserve
2. Cap chunks at 900 model tokens and split on section boundaries
3. Reuse the 2,000-character limit without tokenizer checks

### chunking.d4.q1 — mcq

**Prompt:** Why share a little text between neighboring chunks?

**Answer format:** One displayed option number.

1. A shared border can keep a fact at the cut with either chunk
2. Remove all cuts so each query receives the full source document
3. Repeat full chunks to retain more surrounding text

### chunking.d4.q2 — mcq

**Prompt:** What is a common starting point for overlap?

**Answer format:** One displayed option number.

1. About ten percent of the chunk size
2. One fixed 50-token overlap for every chunk size
3. The full chunk length, so no boundary text is lost

### chunking.d4.q3 — mcq

**Prompt:** How should a character-based chunk be checked against a model input budget?

**Answer format:** One displayed option number.

1. Treat one character count as a fixed token count
2. Count with the deployed model tokenizer and reserve other input
3. Skip token counting when the chunk ends at a sentence boundary

### chunking.d4.q4 — mcq

**Prompt:** For a 500-token chunk with 400 tokens of overlap, what follows?

**Answer format:** One displayed option number.

1. Each repeated 400-token span adds no storage or input work
2. Each new chunk adds about 400 fresh tokens to storage
3. Each chunk advances 100 tokens; stored text approaches five times source length

### chunking.d4.q5 — mcq

**Prompt:** When is zero overlap most likely to split a useful fact?

**Answer format:** One displayed option number.

1. A rule ends at the cut and its caveat starts in the next chunk
2. A prompt can infer any caveat missing from the retrieved chunk
3. Raise top-k and place every retrieved chunk in the prompt

### chunking.d4.q6 — mcq

**Prompt:** What tends to increase when overlap becomes excessive?

**Answer format:** One displayed option number.

1. Near-duplicate chunks raise recall enough to justify their cost
2. Repeated input raises wait time and processing cost
3. Increase overlap after a miss without checking whether coverage changes

### chunking.d4.q7 — mcq

**Prompt:** Clean paragraph cuts still lose facts that cross boundaries. What next?

**Answer format:** One displayed option number.

1. Raise top-k and include every retrieved neighbor in the prompt
2. Add modest overlap so the border sentence appears in both chunks
3. Replace every section with the full source document

### chunking.d4.q8 — multi

**Prompt:** Choose TWO accurate statements about overlap.

**Answer format:** All correct displayed option numbers, comma separated.

1. At 80% overlap, 500-token chunks advance 100 tokens and store about five times the source text
2. About ten percent is one starting point to measure
3. Use zero overlap where a cut splits a rule and exception
4. Assume shared text makes missing section names unnecessary

### chunking.d4.q9 — ordering

**Prompt:** Order one overlap experiment, from selecting a chunk size to measuring its results.

**Answer format:** Displayed option numbers in the correct sequence.

1. Cut first at paragraph and heading breaks
2. Set overlap near 10% as one measured trial
3. Run boundary questions; record misses, duplicates, wait, and storage
4. Select a chunk-size target for the test

### chunking.d4.q10 — matching

**Prompt:** Match each overlap setting to its approximate effect on a long document.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. 80% overlap on 500-token chunks
2. 10% overlap on 500-token chunks
3. Zero overlap when a rule straddles the cut

**Right terms:**
1. 50 overlap; 450-token stride; about 1.11× indexed text
2. 400 overlap; 100-token stride; about 5× indexed text
3. Either returned chunk can lack part of the rule

## Level 5

### Teaching panels

**Keep headings and table labels** — For structured documents, store the heading path (the section titles above a passage) with its text. Keep each table row with the column labels needed to interpret its values. This preserves the subject and meaning when retrieval returns a small part of the source.

**Start with a measured baseline** — For prose without clear structure, about 512 tokens is one starting point, not a universal default. Prefer paragraph or sentence boundaries within that limit. For uniform short notes with little internal structure, fixed-size cuts can be a measured baseline. Compare results on your own questions before changing size or overlap.

**Caption:** Use a baseline, then check it against representative questions.

### Scenarios and questions

### chunking.d5.s1 — scenario

**Prompt:** Retrieved chunks say “It covers 14 days” without naming the policy.

**Answer format:** One displayed option number.

**Situation:** The source has the path “Leave → Parental leave” and says parental leave covers 14 unpaid days. Chunking strips the path, leaving “It covers 14 days, unpaid,” with no policy name.

**Input artifact:** Stored chunk: Text: “It covers 14 days, unpaid.” Source title and heading path were stripped during chunking.

1. Keep only the source filename and omit the section path
2. Retrieve neighboring chunks and hope one restores the missing policy name
3. Store the document title and heading path with each chunk

### chunking.d5.s2 — scenario

**Prompt:** The splitter separates refund-table cells from their headers.

**Answer format:** One displayed option number.

**Situation:** The table row is “Widget A \| Q3 revenue \| $4.1M.” Cell-level cuts return “Q3” and “4.1” without the product or column labels.

**Input artifact:** Split table evidence: Values “Q3” and “4.1” are separated from product names and revenue headers.

1. Store each value apart from its row and column labels
2. Request neighboring cells while leaving each value detached from its headers
3. Keep each complete row together with its column headers

### chunking.d5.s3 — scenario

**Prompt:** No local results compare the proposed chunk sizes. What is a defensible next step?

**Answer format:** One displayed option number.

**Situation:** The corpus contains mixed prose, and support reports incomplete answers. No representative question set or outcome measurements exist. Production currently uses 256-token chunks with zero overlap.

**Input artifact:** Current evidence: Production: 256-token chunks, zero overlap. Representative-question results: none.

1. Copy one blog’s chunk size across this corpus and skip evaluation
2. Choose 1,024 tokens because more context seems safer
3. Use 512 tokens as a baseline and compare before changing production

### chunking.d5.q1 — mcq

**Prompt:** What metadata should travel with a chunk from a structured document?

**Answer format:** One displayed option number.

1. Request neighboring chunks to supply the parent section name
2. Keep the source filename and drop its section path
3. Store the document title and heading path with the chunk

### chunking.d5.q2 — mcq

**Prompt:** How should a table row be preserved in a chunk?

**Answer format:** One displayed option number.

1. Store each table value apart from its row and column labels
2. Request neighboring cells while leaving their labels in another chunk
3. Keep the full row together with its column headers

### chunking.d5.q3 — mcq

**Prompt:** For mixed prose without obvious structure, what is a defensible start?

**Answer format:** One displayed option number.

1. Start near 512 tokens with modest overlap and measure
2. Use exactly 50 tokens for every document to maximize focus
3. Keep each full handbook intact so no detail is separated

### chunking.d5.q4 — mcq

**Prompt:** Why try paragraph and sentence cuts before hard character cuts?

**Answer format:** One displayed option number.

1. Keep an over-limit paragraph intact and rely on model truncation
2. Make hard character cuts even when they divide a complete thought
3. Meaningful boundaries come first; hard cuts handle remaining overflow

### chunking.d5.q5 — mcq

**Prompt:** When can splitting by topic shifts still produce weak chunks?

**Answer format:** One displayed option number.

1. When it uses one chunk size for every document class
2. When it creates fragments too small to answer a query
3. When it keeps a whole source in each chunk for safety

### chunking.d5.q6 — mcq

**Prompt:** When should you move away from the 512-token starting point?

**Answer format:** One displayed option number.

1. When representative queries show that another setting works better
2. When a post recommends another universal default
3. A moderate chunk size is right for every corpus

### chunking.d5.q7 — mcq

**Prompt:** When are fixed-size cuts still a defensible choice?

**Answer format:** One displayed option number.

1. When one size should serve manuals, tables, and code
2. When content is uniform short notes with little structure
3. Apply fixed cuts even when they separate table values from labels

### chunking.d5.q8 — multi

**Prompt:** Choose TWO moves that preserve document structure.

**Answer format:** All correct displayed option numbers, comma separated.

1. Store chunks without their title or heading path
2. Keep table rows together with their column headers
3. Cut on headings and keep the heading path with each chunk
4. Split each table cell so retrieval can rank values separately

### chunking.d5.q9 — ordering

**Prompt:** Order a starting chunk plan before rollout, then its evaluation.

**Answer format:** Displayed option numbers in the correct sequence.

1. Cut at headings and paragraphs within that target
2. Pick about 512 tokens as a prose baseline, not a rule
3. After choosing boundaries, attach heading paths and table headers to each chunk
4. Measure representative questions and revise from results

### chunking.d5.q10 — matching

**Prompt:** Match each move to the failure it fixes.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Keep table rows with headers
2. Start near 512, then measure
3. Heading path on the chunk

**Right terms:**
1. Size chosen by taste
2. Numbers lose their columns
3. “It covers 14 days” has no policy name
