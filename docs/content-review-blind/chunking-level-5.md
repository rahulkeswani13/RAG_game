# Chunking — blind review

World: `chunking` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Keep headings and table labels** — For structured documents, store the heading path (the section titles above a passage) with its text. Keep each table row with the column labels needed to interpret its values. This preserves the subject and meaning when retrieval returns a small part of the source.

**Start with a measured baseline** — For prose without clear structure, about 512 tokens is one starting point, not a universal default. Prefer paragraph or sentence boundaries within that limit; if a passage still exceeds it, make a hard cut for the overflow. For uniform short notes with little internal structure, fixed-size cuts can be a measured baseline. Compare results on your own questions before changing size or overlap.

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
