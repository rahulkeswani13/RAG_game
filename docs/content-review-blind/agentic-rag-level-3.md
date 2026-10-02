# Agentic RAG — blind review

World: `agentic-rag` · 66 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 3

### Teaching panels

**Some queries need dependent searches** — A multi-hop question requires one retrieved fact to form a later query. To find who owns a studio, first retrieve the studio’s name from the supplied project, then search for that studio’s owner. The second query depends on the first result.

**Caption:** The first result supplies the entity for the second search.

**Check both hops and the answer** — For multi-hop retrieval, check whether each needed source arrived, then whether the final claim follows from those sources. Recall@k measures evidence coverage, while Faithfulness checks support for the generated answer. Two individually true facts can still be joined into a false conclusion.

**Caption:** Both evidence steps must be present and the final claim must follow.

### Scenarios and questions

### agentic-rag.d3.s1 — scenario

**Prompt:** The answer needs a studio name, then the owner of that studio.

**Answer format:** One displayed option number.

**Situation:** Retrieval finds the console’s product document, but it does not name the studio or its owner. The owner search depends on first finding the studio name.

**Input artifact:** Dependent search: Find studio name first; owner query needs that name.

1. Search for the console maker and treat it as the studio owner
2. Find the studio name, then search for its owner
3. Use one search to retrieve both unknown entities

### agentic-rag.d3.s2 — scenario

**Prompt:** Hop one finds the studio, but hop two repeats the original query.

**Answer format:** One displayed option number.

**Situation:** The first result names Northline Studio. The owner source is indexed under that name, but the second search still asks only about the console.

**Input artifact:** First search result: Northline Studio is named as the console developer.

1. Infer the owner from the studio’s product description
2. Repeat the console query and expect the owner result
3. Search for the owner of Northline Studio

### agentic-rag.d3.s3 — scenario

**Prompt:** Two retrieved facts are true, but the answer joins them incorrectly.

**Answer format:** One displayed option number.

**Situation:** One source says Pro includes support. Another says Enterprise includes a custom domain. The answer claims Pro includes a custom domain, merging facts about different plans.

**Input artifact:** Two retrieved facts: Pro includes support; Enterprise includes a custom domain.

1. Keep each claim tied to its own plan source
2. Drop the Enterprise source to prevent any combined answer
3. Lower Recall@k because the answer merged two claims

### agentic-rag.d3.q1 — mcq

**Prompt:** A multi-hop question requires…

**Answer format:** One displayed option number.

1. Any retrieval loop with an evidence check
2. The user asks two unrelated questions at once
3. A later query needs a fact from an earlier result

### agentic-rag.d3.q2 — mcq

**Prompt:** After retrieving the studio name, repeating the original console query will…

**Answer format:** One displayed option number.

1. Miss the studio name needed to find its owner
2. Find the owner because the first result is retained automatically
3. Guarantee a different result on its next retrieval

### agentic-rag.d3.q3 — mcq

**Prompt:** Overall Recall@k can fall while the first search succeeds when…

**Answer format:** One displayed option number.

1. The two sources use different product names
2. The required owner source never arrived
3. The final answer cites only one source after both sources arrived

### agentic-rag.d3.q4 — mcq

**Prompt:** Both sources arrive, but the answer assigns Enterprise’s domain feature to Pro. What failed?

**Answer format:** One displayed option number.

1. Faithfulness: the answer assigned a feature to the wrong plan
2. Recall@k, because one source was not retrieved
3. Search quality, because two sources arrived

### agentic-rag.d3.q5 — multi

**Prompt:** Choose TWO signs of a dependent multi-hop retrieval chain.

**Answer format:** All correct displayed option numbers, comma separated.

1. The second query uses an entity found by the first
2. Both searches repeat the original query
3. The later search waits for the earlier result
4. A single search takes longer than two searches

### agentic-rag.d3.q6 — ordering

**Prompt:** Order retrieval for a question about a console’s studio and owner.

**Answer format:** Displayed option numbers in the correct sequence.

1. Answer from both retrieved sources
2. Read the question about the console
3. Retrieve the studio named by the console source
4. Search for the owner of that studio

### agentic-rag.d3.q7 — matching

**Prompt:** Match each multi-hop failure to the affected evidence check.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Second query omitted the studio name
2. Two sources arrived; answer merged plans
3. Owner source never retrieved

**Right terms:**
1. Dependent search missed
2. Recall@k falls
3. Faithfulness falls

### agentic-rag.d3.q8 — mcq

**Prompt:** Why can a single retrieval miss a multi-hop owner question?

**Answer format:** One displayed option number.

1. The first query does not yet contain the studio name
2. A multi-hop question does not require retrieval
3. One search returns every related entity in the corpus

### agentic-rag.d3.q9 — mcq

**Prompt:** Hop one returns Northline Studio. What should the owner search use?

**Answer format:** One displayed option number.

1. The original console query without its new entity
2. A guessed owner from model memory
3. The retrieved name Northline Studio

### agentic-rag.d3.q10 — mcq

**Prompt:** In multi-hop retrieval, a later search…

**Answer format:** One displayed option number.

1. Checks any draft without needing an earlier retrieval
2. Can use evidence retrieved earlier to form its query
3. Repeats the same query to increase the result count
