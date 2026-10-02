# Production RAG — blind review

World: `production` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Apply access rules during retrieval** — An ACL (access control list) records who may read a document. Authenticate the caller, then apply an ACL filter to candidate retrieval so unauthorized chunks never reach generation. A prompt asking the model to ignore forbidden text cannot undo access it already received.

**Caption:** Use the authenticated caller’s access rules before returning chunks.

**Measure search inside the allowed set** — For an authorized user, Recall@k checks whether relevant allowed chunks are found. Faithfulness still checks claim support, but an answer grounded in a forbidden chunk is an access failure. Filtering only after a global shortlist can leave too few allowed results. Refresh permission metadata when grants change and test cross-user isolation.

**Caption:** Find useful authorized evidence and keep forbidden text out.

### Scenarios and questions

### production.d3.s1 — scenario

**Prompt:** Retrieval returns a finance document that the authenticated caller cannot read.

**Answer format:** One displayed option number.

**Situation:** The generator receives restricted content before any prompt instruction asks it to avoid citing that material.

**Input artifact:** Caller access: The authenticated caller cannot read the finance document returned by retrieval.

1. Remove restricted sentences only after generation finishes
2. Ask the generator to ignore restricted text after retrieval
3. Filter retrieval to documents this caller may read

### production.d3.s2 — scenario

**Prompt:** Retrieval selects many documents the caller cannot access, leaving few useful results.

**Answer format:** One displayed option number.

**Situation:** The service fetches a broad candidate list and removes unauthorized documents only after selection.

**Input artifact:** Candidate results: Unauthorized documents fill the selected list before access filtering.

1. Filter by caller access before selecting results
2. Keep the small remaining list because some results arrived
3. Fetch a much larger global list, then discard restricted results

### production.d3.s3 — scenario

**Prompt:** An authenticated caller receives a restricted document from another caller’s collection.

**Answer format:** One displayed option number.

**Situation:** Both callers use one search service. The authenticated caller’s access scope is not applied before retrieval.

**Input artifact:** Caller boundary: The caller is authenticated, but retrieval returns another caller’s restricted document.

1. Tell the generator to ignore the other caller’s content
2. Retrieve both collections, then remove content after generation
3. Authenticate the caller and filter to allowed documents

### production.d3.q1 — mcq

**Prompt:** An ACL filter applies…

**Answer format:** One displayed option number.

1. A prompt telling the generator not to cite restricted text
2. A later audit that leaves retrieval unfiltered
3. A caller-specific access rule during retrieval

### production.d3.q2 — mcq

**Prompt:** A prompt saying “do not cite restricted documents” fails because…

**Answer format:** One displayed option number.

1. Rely on the prompt to block claims after retrieval
2. The generator already saw documents outside the caller’s access
3. Filter after selection and assume coverage stays intact

### production.d3.q3 — mcq

**Prompt:** Filtering after candidate selection can reduce authorized coverage because…

**Answer format:** One displayed option number.

1. Restricted results may crowd out eligible documents
2. Access filtering increases the number of relevant documents
3. A global result count proves caller-level coverage

### production.d3.q4 — mcq

**Prompt:** A supported answer based on a restricted document is…

**Answer format:** One displayed option number.

1. Safe if a prompt tells generation to ignore the source
2. An access failure even if the source supports it
3. Safe if restricted output is stripped after generation

### production.d3.q5 — multi

**Prompt:** Pick TWO reasons to filter retrieval using caller access.

**Answer format:** All correct displayed option numbers, comma separated.

1. The generator never receives a restricted document
2. Filter after selection without reducing allowed coverage
3. Coverage is measured on the caller’s authorized set
4. Prompt rules can remove restricted content after generation

### production.d3.q6 — ordering

**Prompt:** Order access control for an authenticated request.

**Answer format:** Displayed option numbers in the correct sequence.

1. Apply the caller’s ACL filter before retrieval
2. Authenticate the caller
3. Generate from authorized context
4. Retrieve relevant authorized documents

### production.d3.q7 — matching

**Prompt:** Match each access-control mistake to its likely result.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. ACL appears only in the prompt
2. Caller scope is missing
3. Filter runs after selection

**Right terms:**
1. Restricted content reaches generation
2. Authorized results can be starved
3. Another caller’s restricted document may return

### production.d3.q8 — mcq

**Prompt:** Global Recall@k is misleading when…

**Answer format:** One displayed option number.

1. Filter after selection and assume coverage stays intact
2. Ask generation to remove restricted sources after reading
3. Many counted documents are outside the caller’s access

### production.d3.q9 — mcq

**Prompt:** A caller is authenticated, but another caller’s document returns. What failed?

**Answer format:** One displayed option number.

1. Filter after selection without reducing eligible coverage
2. Use prompt rules to hide the other caller’s document
3. The caller’s access filter did not scope retrieval

### production.d3.q10 — mcq

**Prompt:** An ACL filter should run…

**Answer format:** One displayed option number.

1. Only in a periodic audit after requests finish
2. During retrieval, before restricted content reaches generation
3. After the answer is generated but before display

### production.d3.q11 — numeric

**Prompt:** A caller may read 3 of 8 candidate documents. How many can pass the ACL filter?

**Answer format:** A JSON number; use the displayed unit to interpret the prompt, but omit the unit from the response.

1. Enter a number (docs).
