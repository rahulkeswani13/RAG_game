import type { Lesson } from './schema'

export const lessons: Lesson[] = [
  {
    worldId: 'rag-basics',
    depth: 1,
    panels: [
      {
        title: 'RAG joins lookup and generation',
        body: 'Retrieval-augmented generation (RAG) pairs retrieval—finding relevant source documents—with generation, where a language model writes an answer using those results. Without retrieved evidence, a fluent answer can still be wrong.',
        visual: 'look-first',
        caption: 'Question → retrieve source text → generate from it',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
        ],
      },
      {
        title: 'Retrieve before generation',
        body: 'Retrieval finds source documents relevant to the query. Generation is the language model’s answer step, which receives those documents as evidence. Retrieval supplies material to use; it does not prove the final answer is correct.',
        visual: 'closed-open',
        caption: 'Without retrieval, the model uses learned knowledge; with it, the model also sees source text.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 2,
      panels: [
      {
        title: 'Select relevant sources',
        body: 'A document collection can contain much more than one query needs. Retrieval finds sources likely to answer that query; generation should receive the relevant passages, not the entire collection.',
        visual: 'few-pages',
        caption: 'Select the evidence for this query; leave unrelated documents out.',
        sources: [{ title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' }],
      },
      {
        title: 'More source text can add noise',
        body: 'Sending every document adds unrelated text without guaranteeing better evidence. A focused selection makes it easier for the language model to use the relevant facts. Judge selection by whether the needed information reaches the model.',
        visual: 'few-pages',
        caption: 'Relevant passages keep the evidence focused.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on using long context', url: 'https://arxiv.org/abs/2307.03172' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 3,
      panels: [
      {
        title: 'Two independent failures',
        body: 'A retrieval miss occurs when a relevant source is absent from the search results. A hallucination is a generated claim unsupported by the source text supplied to the model. These failures need different fixes: search quality or answer grounding.',
        visual: 'two-jobs',
        caption: 'Missing evidence and unsupported claims are different failures.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
      {
        title: 'Measure retrieval and support separately',
        body: 'Recall@k (the fraction of relevant sources found among the first k results) measures retrieval coverage. Faithfulness (the share of answer claims supported by source text supplied to the model) measures answer support. Higher is better for both scores.',
        visual: 'two-scores',
        caption: 'Recall@k measures evidence found; faithfulness measures claims supported.',
        sources: [
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 4,
      panels: [
      {
        title: 'Trim the evidence and cite claims',
        body: 'Context is the retrieved text supplied to the language model. A context budget is the amount of that text the model can read for this request. Lab counts split text at spaces or newlines; a model can split differently. Keep passages that answer the query, and add a citation—a pointer to the source passage—for each factual claim. A citation lets readers check support; it does not guarantee support.',
        visual: 'trim-cite',
        caption: 'Keep relevant context and point each factual claim to its source.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
      {
        title: 'Track wait and cost',
        body: 'Latency is elapsed time from request to response. Measure time to first token, the first unit of generated text. On token-priced APIs, input tokens add to the bill. Longer prompts can increase processing time, though the effect depends on the model and request. Remove unnecessary passages, then measure; aim for lower wait and cost while retaining needed evidence.',
        visual: 'speed-cost',
        caption: 'Measure time to first token and input cost; lower is better for both.',
        sources: [
          { title: 'Latency optimization | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/latency-optimization' },
          { title: 'Pricing | OpenAI API', url: 'https://developers.openai.com/api/docs/pricing' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'rag-basics',
    depth: 5,
      panels: [
      {
        title: 'Cite supported claims or abstain',
        body: 'A citation lets a reader trace a claim to its supporting source. Check that the cited text actually supports the claim; a citation by itself proves nothing. Abstention means declining to answer when the available evidence cannot support a claim. If sources do not answer the query, state the gap or ask for the missing source.',
        visual: 'cite-or-stop',
        caption: 'Support each factual claim or state that the source is missing.',
        sources: [
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
      {
        title: 'Choose index, model tuning, or long context',
        body: 'An index is a searchable structure built from documents so retrieval can find relevant passages; refresh it when facts change. Fine-tuning changes model behavior through examples; it does not keep source facts current. A long context window—the text a model can consider in one request—fits a one-off document. Repeated queries across a large collection suit retrieval.',
        visual: 'three-levers',
        caption: 'Index changing facts, tune behavior, and use long context for one-off reads.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on using long context', url: 'https://arxiv.org/abs/2307.03172' },
          { title: 'Model optimization | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/model-optimization' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 1,
    panels: [
      {
        title: 'Split sources for retrieval',
        body: 'Document chunking (splitting a source into smaller text units) lets retrieval return the passage that matches a question instead of one long file. This keeps unrelated sections out of the generation input without discarding the source.',
        visual: 'none',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
          { title: 'Retrieval | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/retrieval' },
        ],
      },
      {
        title: 'A chunk must stand alone',
        body: 'A chunk is one stored text unit, such as a paragraph or short section, that retrieval can return. Keep enough surrounding text for a rule to identify its subject; the chunk should make sense without relying on a neighboring fragment.',
        visual: 'none',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 2,
    panels: [
      {
        title: 'Cut on complete thoughts',
        body: 'When splitting prose, prefer sentence or paragraph boundaries over a cut mid-sentence. A partial rule may lose its subject or result; a clean unit should preserve one complete thought before retrieval stores it.',
        visual: 'none',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
      {
        title: 'Check each chunk in isolation',
        body: 'Read the chunk without surrounding sections. Resolve words such as “this” or “as noted above” from the chunk itself; keep a rule with the exception it depends on. If the passage needs its neighbors to make sense, move the cut.',
        visual: 'cold-read',
        caption: 'Keep related conditions in a passage that can be read alone.',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 3,
    panels: [
      {
        title: 'Chunk size trades focus for context',
        body: 'A large chunk can mix policies, while a very small one can separate a rule from the conditions needed to use it. Chunk size balances focused retrieval with enough local context; no size works best for every document and query.',
        visual: 'too-big-small',
        caption: 'Keep enough context to interpret a rule without adding unrelated sections.',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
      {
        title: 'Tune size on known questions',
        body: 'Compare sizes against the same questions with known relevant passages. Recall@k measures the fraction of relevant chunks retrieved in the top k; Faithfulness measures the share of answer claims supported by text supplied to the model. Change size when tests show missed or noisy evidence.',
        visual: 'none',
        caption: 'Use retrieval and answer-support scores to guide changes.',
        sources: [
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
          { title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' },
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 4,
    panels: [
      {
        title: 'Overlap can retain a boundary fact',
        body: 'Overlap is a short span repeated at the end of one chunk and the start of the next. If the rule and exception fit in that span, either chunk can carry the complete fact. Use overlap for observed boundary misses, not poor cuts.',
        visual: 'overlap-border',
        caption: 'A small shared span can keep related text together across a cut.',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
      {
        title: 'Measure overlap in tokens',
        body: 'Character-based splitting can work, but character counts are not token counts and vary by text and tokenizer. If model input is the constraint, count chunks with that model’s tokenizer and reserve tokens for instructions, the query, and output. About 10% is one overlap trial, not a standard; compare boundary questions, duplicate text, wait, and storage.',
        visual: 'none',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
          { title: 'Retrieval | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/retrieval' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'chunking',
    depth: 5,
    panels: [
      {
        title: 'Keep headings and table labels',
        body: 'For structured documents, store the heading path (the section titles above a passage) with its text. Keep each table row with the column labels needed to interpret its values. This preserves the subject and meaning when retrieval returns a small part of the source.',
        visual: 'none',
        sources: [
          { title: 'Chunk and vectorize by document layout | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/search-how-to-semantic-chunking' },
          { title: 'Process documents with Gemini layout parser | Google Cloud Documentation', url: 'https://docs.cloud.google.com/document-ai/docs/layout-parse-chunk' },
        ],
      },
      {
        title: 'Start with a measured baseline',
        body: 'For prose without clear structure, about 512 tokens is one starting point, not a universal default. Prefer paragraph or sentence boundaries within that limit; if a passage still exceeds it, make a hard cut for the overflow. For uniform short notes with little internal structure, fixed-size cuts can be a measured baseline. Compare results on your own questions before changing size or overlap.',
        visual: 'start-default',
        caption: 'Use a baseline, then check it against representative questions.',
        sources: [
          { title: 'Chunk large documents for RAG and vector search | Microsoft Learn', url: 'https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 1,
    panels: [
      {
        title: 'Meaning can match different wording',
        body: 'An embedding is a numerical representation of text that lets retrieval compare meaning, not just identical words. It can help a query for “pause billing” find a passage about “suspend charges,” but a close match is only a candidate; check whether it contains the requested rule.',
        visual: 'none',
        sources: [
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' },
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
          { title: 'Semantic textual similarity | Sentence Transformers', url: 'https://sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html' },
        ],
      },
      {
        title: 'Paraphrases can share meaning',
        body: 'A paraphrase (the same request expressed in different words) can describe the same intent. An embedding model—the model that produces text representations—can place related requests near one another, helping retrieval bridge wording gaps. Similarity alone does not prove relevance.',
        visual: 'none',
        sources: [
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' },
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 2,
    panels: [
      {
        title: 'Use one embedding model',
        body: 'Use one embedding model (software that turns text into numerical representations) for chunks and queries. They share an embedding space, the coordinate system learned by that model. An index stores chunk embeddings for search. Equal output length does not imply compatible spaces. The lab constructs a mismatch by shifting only query coordinates; it does not compare trained models.',
        visual: 'same-embedder',
        caption: 'Use one model for indexed passages and new queries.',
        sources: [
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
      {
        title: 'Rebuild after a model change',
        body: 'When the model changes, encode every stored chunk again before sending live queries to the new model. A constant offset (adding the same value to each output) is not a reliable alignment method: a model change can alter directions and neighbors, not just shift values. A complete rebuild keeps the corpus and query model on one version.',
        visual: 'mixed-spaces',
        caption: 'Re-encode stored text before routing queries to the new model.',
        sources: [
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 3,
    panels: [
      {
        title: 'Separate vector direction and magnitude',
        body: 'A vector is an ordered list of numbers representing text. It has a direction and a magnitude (its overall length). Euclidean distance (straight-line distance between vectors) reflects both, so length differences can dominate comparisons.',
        visual: 'angle-not-length',
        caption: 'A vector has direction and length; distance can reflect both.',
        sources: [
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' },
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
      {
        title: 'Cosine compares vector directions',
        body: 'Cosine similarity compares the angle between vector directions: 1 means the same direction, 0 a right angle, and −1 opposite directions. L2 normalization (rescaling a nonzero vector to length 1) preserves direction. Raw dot product (sum of coordinate products) grows with magnitude; for unit vectors it equals cosine. Scores do not prove relevance.',
        visual: 'name-cosine',
        caption: 'Cosine measures direction; check the retrieved source for relevance.',
        sources: [
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' },
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
          { title: 'Semantic textual similarity | Sentence Transformers', url: 'https://sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 4,
    panels: [
      {
        title: 'Dimensions add storage and compute',
        body: 'A dimension is one position in an embedding vector. Larger vectors store more values and need more comparison work. The lab counts signed-int8 index coordinates: one byte each; scale metadata and query vectors are excluded. Lower bytes mean less coordinate storage. More dimensions alone do not guarantee better retrieval.',
        visual: 'dims-cost',
        caption: 'Measure retrieval quality alongside query wait and storage/comparison cost.',
        sources: [
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
      {
        title: 'Choose dimensions with evidence',
        body: 'On labeled queries (questions with known relevant chunks), Recall@k is the fraction of those chunks found in the top k results. A projection maps vectors to fewer coordinates. The lab applies the same fixed map to queries and index, then normalizes their lengths. These controlled transforms are not trained smaller models. Keep needed evidence within the coordinate budget.',
        visual: 'none',
        sources: [
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
          { title: 'Matryoshka Representation Learning', url: 'https://arxiv.org/abs/2205.13147' },
          { title: 'TREC 2023 overview', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'embeddings',
    depth: 5,
    panels: [
      {
        title: 'Keep query and index versions aligned',
        body: 'Changing the embedding model changes how text is represented. Re-encode every stored chunk with the selected version before routing new queries to it, then freeze that version until a planned rebuild. Matching output length alone does not make model versions compatible.',
        visual: 'none',
        sources: [
          { title: 'Vector embeddings | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/embeddings' },
        ],
      },
      {
        title: 'Evaluate candidates on your workload',
        body: 'A public benchmark (a fixed test suite) can shortlist models; verify on labeled queries held out from training. Domain adaptation (tuning for your corpus) and pairwise training (bringing relevant query–passage pairs closer) may help specialist terms. This lab tests one fixed embedding model against keyword search on exact codes; it does not compare trained models or prove a universal winner.',
        visual: 'none',
        sources: [
          { title: 'MTEB: Massive Text Embedding Benchmark', url: 'https://arxiv.org/abs/2210.07316' },
          { title: 'Domain adaptation | Sentence Transformers', url: 'https://www.sbert.net/examples/sentence_transformer/domain_adaptation/README.html' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 1,
    panels: [
      {
        title: 'Find nearby chunks',
        body: 'An embedding model (software that turns text into vectors) creates vectors for a query and each document chunk. Their vector space is the shared coordinate system used to compare them. Vector search ranks chunks by how close their vectors are. Nearby vectors can represent related meaning even when their words differ.',
        visual: 'look-nearby',
        caption: 'The query vector is closest to chunks about the same question.',
        sources: [{ title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' }],
      },
      {
        title: 'Name the nearest neighbors',
        body: 'The closest chunk vectors are the query’s nearest neighbors. Top-k means the first k ranked results; if k is three, search returns the three closest chunks by the chosen distance measure. Closeness alone does not prove an answer is supported.',
        visual: 'name-neighbors',
        caption: 'k = 3 returns three nearby chunk vectors.',
        sources: [{ title: 'Faiss indexes', url: 'https://github.com/facebookresearch/faiss/wiki/Faiss-indexes' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 2,
    panels: [
      {
        title: 'A full scan checks every vector',
        body: 'An exact flat scan compares the query vector with every stored chunk vector, then returns the closest k. As the collection grows, that work grows too. An index organizes vectors so a search can examine fewer candidates.',
        visual: 'full-scan',
        caption: 'Flat scan compares every vector; an index narrows the search.',
        sources: [{ title: 'Faiss index selection guidelines', url: 'https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index' }],
      },
      {
        title: 'Organize the candidate search',
        body: 'One index connects nearby vectors in a graph and follows those links toward the query. Another groups vectors by cluster and searches promising groups. Both aim to avoid checking every vector; their shortcuts can miss a neighbor.',
        visual: 'two-indexes',
        caption: 'A graph follows links; clustered groups narrow the search.',
        sources: [{ title: 'Faiss indexes', url: 'https://github.com/facebookresearch/faiss/wiki/Faiss-indexes' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 3,
    panels: [
      {
        title: 'Shortcuts can miss neighbors',
        body: 'An index that skips candidates may miss one of the true nearest chunk vectors. Compare its results with an exact scan on the same queries to measure that loss. Wider search usually checks more candidates and takes longer.',
        visual: 'skip-can-miss',
        caption: 'Compare indexed results with exact results on the same queries.',
        sources: [{ title: 'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs', url: 'https://arxiv.org/abs/1603.09320' }],
      },
      {
        title: 'Measure approximate search',
        body: 'Approximate nearest neighbor search (ANN) skips candidates and can miss exact neighbors. Neighbor recall at k measures the exact top-k neighbors recovered. Count candidate vectors scored to inspect work, not elapsed time; exclude the reference scan. RAG Recall@k measures needed passages found; Faithfulness measures answer claims supported by supplied text.',
        visual: 'name-ann',
        caption: 'Compare neighbor recovery with candidate scoring work.',
        sources: [
          { title: 'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs', url: 'https://arxiv.org/abs/1603.09320' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 4,
    panels: [
      {
        title: 'Filter by document metadata',
        body: 'A metadata filter limits which chunks are eligible for a query. Document type is one such label: a policy question can search policy documents. Apply the filter during candidate search, then rank eligible chunks by vector distance.',
        visual: 'filter-first',
        caption: 'Filter to the relevant language before ranking nearby vectors.',
        sources: [{ title: 'Filtering in Weaviate', url: 'https://docs.weaviate.io/weaviate/concepts/filtering' }],
      },
      {
        title: 'Filtering after top k can starve results',
        body: 'Filtering after top k means discarding ineligible results only after choosing the global shortlist. If the top ten has two policy chunks, this returns two even when more policies sit outside the shortlist. Filter during search, then measure result coverage and response time.',
        visual: 'postfilter-starve',
        caption: 'A global top ten may leave too few eligible chunks after filtering.',
        sources: [{ title: 'Filtering in Weaviate', url: 'https://docs.weaviate.io/weaviate/concepts/filtering' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'vector-search',
    depth: 5,
    panels: [
      {
        title: 'Name two index families',
        body: 'Hierarchical navigable small world (HNSW) is a graph index that spends extra memory on links. Inverted file (IVF) groups vectors by cluster and searches selected groups. Increase HNSW search breadth or the number of IVF groups examined to improve neighbor recall, usually with more work.',
        visual: 'hnsw-vs-ivf',
        caption: 'HNSW follows links; IVF visits clusters. Tune recall against wait.',
        sources: [
          { title: 'Faiss index selection guidelines', url: 'https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index' },
          { title: 'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs', url: 'https://arxiv.org/abs/1603.09320' },
        ],
      },
      {
        title: 'Choose from measured constraints',
        body: 'For a few hundred eligible vectors, an exact scan may be simpler. At larger scale, test HNSW and IVF with your query set, size, memory budget, and filters. Compare neighbor recall against exact results. Candidate vectors scored counts search work; measure time separately. Do not assume one index wins everywhere.',
        visual: 'scale-choice',
        caption: 'Select an index with measured recall, time, and memory.',
        sources: [{ title: 'Faiss index selection guidelines', url: 'https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 1,
    panels: [
      {
        title: 'Two searches find different evidence',
        body: 'Keyword retrieval matches terms in the query, which helps with exact codes. Vector retrieval compares embeddings, which can find paraphrases. Either method can miss useful chunks. Run both to collect candidates for the same query.',
        visual: 'two-lists',
        caption: 'Keyword retrieval catches exact codes; vector retrieval can catch reworded questions.',
        sources: [
          { title: 'Hybrid search in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview' },
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://aclanthology.org/D19-1410/' },
        ],
      },
      {
        title: 'Combine the two result lists',
        body: 'Hybrid search combines keyword and vector retrieval into one ranked list. A chunk can appear in either list or both. Combining them can recover a useful chunk missed by one method, but the final ranking still needs to be checked.',
        visual: 'name-hybrid',
        caption: 'Two retrieval methods contribute candidates to one list.',
        sources: [{ title: 'Hybrid search in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 2,
    panels: [
      {
        title: 'Raw scores have different scales',
        body: 'A keyword score and a vector similarity score may use different ranges. Each index (a searchable structure of stored chunks) can use its own scale. Adding raw values can let one scale dominate. Rank fusion uses each chunk’s position in each list instead; positions can be combined without treating the raw scores as equivalent.',
        visual: 'rank-not-score',
        caption: 'Compare each chunk’s rank, not uncalibrated raw scores.',
        sources: [{ title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', url: 'https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf' }],
      },
      {
        title: 'Use reciprocal rank fusion',
        body: 'Reciprocal rank fusion (RRF) gives a listed chunk 1 / (k + rank) from each result list, then adds its contributions. Here k is the RRF rank constant, not the result count; the original paper commonly uses k = 60. A chunk absent from a list gets no contribution.',
        visual: 'name-rrf',
        caption: 'RRF adds 1 / (60 + rank) for each list containing the chunk.',
        sources: [{ title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', url: 'https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 3,
    panels: [
      {
        title: 'Weight lists for your queries',
        body: 'Alpha weighting sets the vector share in weighted RRF: alpha 0 uses keyword ranks; alpha 1 uses vector ranks. More keyword weight can help exact identifiers; more vector weight can help paraphrases. Tune the weights on labeled queries rather than assuming one mix works everywhere.',
        visual: 'weight-knobs',
        caption: 'Use labeled queries to tune keyword and vector contributions.',
        sources: [{ title: 'Hybrid search in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview' }],
      },
      {
        title: 'Name the keyword ranker',
        body: 'BM25 is a keyword ranking method that weighs matching terms, including their frequency and how common they are across documents. Check Recall@k to see whether relevant evidence reaches the top k. Faithfulness separately checks whether answer claims are supported.',
        visual: 'named-scores-hybrid',
        caption: 'BM25 ranks keyword matches; retrieval and answer support remain separate checks.',
        sources: [
          { title: 'The Probabilistic Relevance Framework: BM25 and Beyond', url: 'https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 4,
    panels: [
      {
        title: 'Diagnose a faulty fusion',
        body: 'If a list is missing a chunk, it contributes zero to that chunk’s RRF score. A passage present in both lists can still fall below the fused top-k cut when its positions differ. Inspect component ranks and the fused rank before deciding whether the failure is absence or ordering. Changing k changes how strongly leading positions count.',
        visual: 'fuse-fail',
        caption: 'Absent chunks add zero; the rank constant changes how strongly top positions count.',
        sources: [{ title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', url: 'https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf' }],
      },
      {
        title: 'Measure the extra search work',
        body: 'Hybrid search runs two retrieval methods. If they run in parallel, the slower search constrains retrieval time before fusion and generation. First-word wait runs from the request until the first generated word, so both searches count. Measure that latency and the per-request cost on your system.',
        visual: 'dual-retrieve',
        caption: 'Check response time and cost after adding the second retrieval path.',
        sources: [
          { title: 'Hybrid search in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview' },
          { title: 'Latency optimization | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/latency-optimization' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'hybrid-rrf',
    depth: 5,
    panels: [
      {
        title: 'Compare retrieval methods on your data',
        body: 'Build a labeled query set with exact identifiers and paraphrases from your domain. Compare keyword-only, vector-only, and fused rankings at the same k. Check where each method finds relevant chunks, and measure latency before choosing weights.',
        visual: 'measure-mix',
        caption: 'Compare the three rankings on the same labeled questions.',
        sources: [
          { title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', url: 'https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf' },
          { title: 'Hybrid search in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/hybrid-search-overview' },
        ],
      },
      {
        title: 'Tune for observed failures',
        body: 'If exact part numbers are missed, test stronger keyword contribution. If paraphrases are missed, test stronger vector contribution. Keep a held-out set of labeled queries so a weight change that fixes one example does not quietly degrade the rest.',
        visual: 'lean-mix',
        caption: 'Choose weights from measured failures, then confirm them on held-out queries.',
        sources: [{ title: 'Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods', url: 'https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 1,
    panels: [
      {
        title: 'Reorder the retrieved shortlist',
        body: 'First-stage retrieval collects candidate chunks quickly. A relevant chunk can be in that shortlist but sit below less useful ones. Reranking scores the candidates again for the current query and changes their order before the final few are used.',
        visual: 'second-pass',
        caption: 'Retrieve candidates, then rank those candidates more carefully.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
      {
        title: 'Reranking cannot recover an absent chunk',
        body: 'A reranker only sees the candidates supplied by first-stage retrieval. It can move a useful chunk from position twelve to the top, but it cannot add a chunk that retrieval missed. Check candidate coverage before blaming the second ranking.',
        visual: 'name-rerank',
        caption: 'A missed chunk outside the shortlist stays missed.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 2,
    panels: [
      {
        title: 'Separate vectors can miss a distinction',
        body: 'A fast retriever can encode the query and chunk separately, then compare their vectors. That comparison may rank a near match highly despite a crucial word such as “not.” A second scorer can examine the query and candidate together.',
        visual: 'pair-score',
        caption: 'A pairwise reading can inspect wording that separate vectors missed.',
        sources: [{ title: 'Cross-Encoders | Sentence Transformers', url: 'https://www.sbert.net/examples/cross_encoder/applications/README.html' }],
      },
      {
        title: 'Bi-encoder and cross-encoder',
        body: 'A bi-encoder makes reusable vectors for the query and chunks separately. A cross-encoder reads a query–chunk pair together and produces a relevance score for that pair. It can inspect interactions between their words, but it must score each new pair at query time.',
        visual: 'name-cross',
        caption: 'Bi-encoder: separate vectors. Cross-encoder: one query–chunk score.',
        sources: [
          { title: 'Cross-Encoders | Sentence Transformers', url: 'https://www.sbert.net/examples/cross_encoder/applications/README.html' },
          { title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks', url: 'https://arxiv.org/abs/1908.10084' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 3,
    panels: [
      {
        title: 'Every candidate needs a score',
        body: 'Rerank depth is the number of retrieved candidates sent to the cross-encoder for a second score. Increasing that depth from 40 to 200 means scoring five times as many query–chunk pairs. Measure the quality gain against added response time; more candidates do not guarantee a better final answer.',
        visual: 'pair-wait',
        caption: 'More candidates mean more pair scores and potentially more wait.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
      {
        title: 'Keep retrieval and generation checks separate',
        body: 'Recall@k asks whether relevant chunks reached the candidate set; reranking cannot recover an absent one. Reranking may improve which retrieved chunks reach the generator, but Faithfulness still needs a separate check of claims against source text.',
        visual: 'name-rerank-scores',
        caption: 'Check candidate coverage and claim support independently.',
        sources: [
          { title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 4,
    panels: [
      {
        title: 'Use the second pass where it helps',
        body: 'One rerank setting applies to every query in a set. The needed source may already rank first for one query but lower for another. Compare each final rank with its original before judging the added work.',
        visual: 'when-skip',
        caption: 'Inspect rank changes for each query before choosing a shared setting.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
      {
        title: 'Count pairs; estimate serving impact',
        body: 'Cross-encoder scoring counts a stored score for every selected query–chunk pair. This lab measures those pairs; its latency and cost numbers are generic planning estimates, not provider measurements or bills.',
        visual: 'pair-wait',
        caption: 'Pair counts are measured; wait and cost are estimates.',
        sources: [{ title: 'Cross-Encoders | Sentence Transformers', url: 'https://www.sbert.net/examples/cross_encoder/applications/README.html' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'reranking',
    depth: 5,
    panels: [
      {
        title: 'Apply rerank depth across queries',
        body: 'Rerank depth across a query set applies separately to each query; sum the pair counts to measure total work.',
        visual: 'pair-wait',
        caption: 'Pair work adds across queries.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
      {
        title: 'Check quality against the work limit',
        body: 'Check each query’s first relevant rank against the shared pair limit. A shallow cut can leave evidence below first; a wider cut can improve rank but exceed the allowed work.',
        visual: 'when-skip',
        caption: 'Keep the narrowest cut that meets the rank and pair-work goals.',
        sources: [{ title: 'Retrieve & Re-Rank | Sentence Transformers', url: 'https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 1,
    panels: [
      {
        title: 'Restate the query for retrieval',
        body: 'A query rewrite restates the user’s request as a search query while preserving its intent. “Plan A return fee?” can become “Plan A return fee policy.” Keep exact identifiers and constraints the user supplied; do not invent a different plan.',
        visual: 'restated-ask',
        caption: 'Preserve Plan A and the return-fee question in the search query.',
        sources: [{ title: 'Query Rewriting for Retrieval-Augmented Large Language Models', url: 'https://arxiv.org/abs/2305.14283' }],
      },
      {
        title: 'A rewrite retrieves; it does not answer',
        body: 'Send the rewritten query to the retrieval index (the searchable collection of stored documents). The generator (the model that writes the answer) reads returned chunks in its prompt (instructions and evidence). A prompt cannot make the index search for terms the application did not send. Check retrieved results for dropped codes or invented restrictions.',
        visual: 'name-rewrite',
        caption: 'The rewrite is a search input; evidence still comes from retrieved chunks.',
        sources: [{ title: 'Query Rewriting for Retrieval-Augmented Large Language Models', url: 'https://arxiv.org/abs/2305.14283' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 2,
    panels: [
      {
        title: 'Search with a hypothetical document',
        body: 'Hypothetical document embeddings (HyDE) generates a short imagined answer passage. An embedding model, a text-to-vector encoder, turns that passage into a search vector for retrieving real documents. The imagined passage is a search probe, not evidence; it may include incorrect details.',
        visual: 'fake-passage',
        caption: 'Embed a hypothetical passage to find real source chunks.',
        sources: [{ title: 'Precise Zero-Shot Dense Retrieval without Relevance Labels', url: 'https://arxiv.org/abs/2212.10496' }],
      },
      {
        title: 'Keep generated probes out of citations',
        body: 'HyDE can bridge a wording gap between a short query and a source document. Its generated passage can also be wrong. Use only retrieved real chunks as answer evidence and citations; test whether this extra step helps your queries before using it widely.',
        visual: 'name-hyde',
        caption: 'The probe guides search; retrieved documents support the answer.',
        sources: [{ title: 'Precise Zero-Shot Dense Retrieval without Relevance Labels', url: 'https://arxiv.org/abs/2212.10496' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 3,
    panels: [
      {
        title: 'Try multiple query views',
        body: 'Multi-query rewriting sends several distinct search queries for one information need, then merges their results. For “school laptop,” price and weight may be separate useful views. Extra queries can add evidence but can also return duplicates or irrelevant chunks.',
        visual: 'several-asks',
        caption: 'Search distinct useful views and merge their retrieved chunks.',
        sources: [{ title: 'A Surprisingly Simple yet Effective Multi-Query Rewriting Method for Conversational Passage Retrieval', url: 'https://arxiv.org/abs/2406.18960' }],
      },
      {
        title: 'Measure coverage and support',
        body: 'Use Recall@k (the share of known relevant chunks found in the merged top k results) to measure coverage; higher is better. Check Faithfulness separately: generated claims still need support in the chunks supplied to generation. If more query variants only repeat the same results, their extra latency may not help.',
        visual: 'name-multi-scores',
        caption: 'More query variants help only if measured retrieval improves.',
        sources: [
          { title: 'A Surprisingly Simple yet Effective Multi-Query Rewriting Method for Conversational Passage Retrieval', url: 'https://arxiv.org/abs/2406.18960' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 4,
    panels: [
      {
        title: 'Resolve a follow-up from supplied history',
        body: 'A follow-up such as “When does it arrive?” needs its earlier subject. If the prior turn named a creator payout, carry that entity into the search query. Compare the returned sources with an unresolved follow-up and a wrong-entity rewrite. The lab uses an authored conversation and runs each search on real passages; it does not replay a model rewrite.',
        visual: 'dangling-that',
        caption: 'Use the earlier turn to make the follow-up query self-contained.',
        sources: [{ title: 'CONQRR: Conversational Query Rewriting for Retrieval with Reinforcement Learning', url: 'https://aclanthology.org/2022.emnlp-main.679/' }],
      },
      {
        title: 'Budget the extra work',
        body: 'A rewrite adds model time and cost before retrieval. Speed is the wait to the first generated token, including rewrite and retrieval. Cost counts rewrite, retrieval, and generation work for the whole request. Treat any displayed wait or cost as an estimate unless it comes from a recorded run. Lower is better when quality holds. Skip rewriting acknowledgments and already specific queries.',
        visual: 'followup-budget',
        caption: 'Use a rewrite when it improves retrieval enough to justify time and cost.',
        sources: [{ title: 'Query Rewriting for Retrieval-Augmented Large Language Models', url: 'https://arxiv.org/abs/2305.14283' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'query-rewrite',
    depth: 5,
    panels: [
      {
        title: 'Evaluate retrieval, not prose style',
        body: 'Compare original queries with rewrites on the same labeled questions. Track relevant chunks found at k, plus response time and cost. A public benchmark (a shared test set) cannot replace this target comparison. A fluent rewrite that loses an exact identifier fails the retrieval task even if it reads well.',
        visual: 'rewrite-vs-raw',
        caption: 'Compare retrieval results for original and rewritten queries.',
        sources: [{ title: 'Query Rewriting for Retrieval-Augmented Large Language Models', url: 'https://arxiv.org/abs/2305.14283' }],
      },
      {
        title: 'Keep identifiers and check a held-out set',
        body: 'For ERR-2041, keep the code intact or bypass rewriting. A shadow test runs the candidate on live requests without changing the answer users see. First configure the identifier bypass, compare that candidate path with raw queries on held-out cases, then shadow the winner before promotion. Compare retrieval and answer support with the same labeled queries.',
        visual: 'keep-ids',
        caption: 'Preserve exact codes and validate changes on unseen questions.',
        sources: [{ title: 'Query Rewriting for Retrieval-Augmented Large Language Models', url: 'https://arxiv.org/abs/2305.14283' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 1,
    panels: [
      {
        title: 'Check retrieval and answer support',
        body: 'Evaluation compares what a RAG system did with an expected result. For one question, check whether retrieval returned the needed source chunk and whether the answer’s claims are supported by the chunks supplied. A recorded answer is a saved output from a real run; compare its claim labels separately from retrieval.',
        visual: 'two-jobs-score',
        caption: 'Check evidence found and claims supported as separate results.',
        sources: [
          { title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
      {
        title: 'A single score hides the failure',
        body: 'An overall quality number can conceal a retrieval miss or an unsupported answer. Keep the two checks visible for each question so you know whether to improve search or generation. Use source text and expected answers, not memory of how the bot felt.',
        visual: 'name-score-answers',
        caption: 'A retrieval miss and an unsupported claim need different fixes.',
        sources: [{ title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 2,
    panels: [
      {
        title: 'Label questions and expected evidence',
        body: 'For each representative question, record which source chunks are relevant and what claims the answer must support. Include exact identifiers, paraphrases, and known failures. In this lab, compare keyword search (matching query terms), vector search (comparing text embeddings), and hybrid search (combining both) against those labels.',
        visual: 'gold-card',
        caption: 'Each row pairs a real question with expected evidence and answer checks.',
        sources: [{ title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' }],
      },
      {
        title: 'Keep a reviewed gold set',
        body: 'A gold set is a fixed collection of labeled questions and expected results. Human reviewers should check the source and labels, including generated questions, before treating them as truth. A set containing only easy cases gives a misleading result.',
        visual: 'name-gold-set',
        caption: 'A reviewed gold set makes comparisons repeatable.',
        sources: [{ title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 3,
    panels: [
      {
        title: 'Count relevant results',
        body: 'Offline evaluation runs a system on a fixed gold set before release. Recall@k is the share of labeled relevant chunks found in the first k results. Precision@k is the share of those first k results that are relevant. Count both on the same ranked list: one measures evidence found, the other measures shortlist noise.',
        visual: 'offline-run',
        caption: 'Count relevant hits against the gold set at a fixed cutoff.',
        sources: [{ title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' }],
      },
      {
        title: 'Account for rank position',
        body: 'Mean reciprocal rank (MRR) averages 1 divided by the first relevant rank across queries; for one query, calculate that reciprocal rank. nDCG@k (normalized discounted cumulative gain) discounts relevant hits lower in the list, then divides by the best possible gain. Faithfulness is the share of generated claims supported by supplied context, separate from retrieval scores.',
        visual: 'name-offline-scores',
        caption: 'Count hits, find the first useful rank, then discount later hits.',
        sources: [
          { title: 'Overview of TREC 2023', url: 'https://trec.nist.gov/pubs/trec32/papers/overview_32.pdf' },
          { title: 'Cumulated gain-based evaluation of IR techniques', url: 'https://doi.org/10.1145/582415.582418' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 4,
    panels: [
      {
        title: 'Watch unfamiliar live requests',
        body: 'Online signals come from real use after release. Track retries, reports of wrong answers, and abandoned requests alongside sampled answer reviews. They can reveal query types missing from the gold set, but a signal alone does not identify the cause.',
        visual: 'live-signals',
        caption: 'Live signals reveal possible failures to inspect and label.',
        sources: [{ title: 'Monitoring Distributed Systems | Google SRE', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' }],
      },
      {
        title: 'Track time and cost in production',
        body: 'Measure response latency and per-request cost for the running system, including slow and failed requests. An estimate from model size or token count is not an observed request time or bill. Lower is better when answer quality holds. Review reported failures and add verified cases to the gold set.',
        visual: 'online-budget',
        caption: 'Measure real response time and cost while expanding the labeled cases.',
        sources: [{ title: 'Monitoring Distributed Systems | Google SRE', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'eval-metrics',
    depth: 5,
    panels: [
      {
        title: 'Set separate release gates',
        body: 'A release gate is a measured condition a proposed change must meet. Require retrieval coverage and answer support to stay above chosen thresholds on the gold set. Calculate each score from the same labeled queries before and after a change. If either falls, investigate before release even if their average stays flat.',
        visual: 'gate-bar',
        caption: 'Check each quality threshold before releasing the change.',
        sources: [{ title: 'Google SRE release safety guide', url: 'https://sre.google/workbook/canarying-releases/' }],
      },
      {
        title: 'Canary and keep a rollback',
        body: 'A canary release sends a small share of traffic to the new version first. Compare live errors, response time, and reviewed answer failures with the current version. Roll back if the new path degrades; a passing offline set does not cover every live query.',
        visual: 'ship-or-stop',
        caption: 'Start with a small traffic slice, monitor it, and be ready to roll back.',
        sources: [{ title: 'Canarying Releases | Google SRE', url: 'https://sre.google/workbook/canarying-releases/' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 1,
    panels: [
      {
        title: 'Check every factual claim',
        body: 'A faithful answer makes factual claims supported by source text supplied to generation. If that text says refunds are available within 30 days, the answer can state that limit. It cannot add an unsupported courtesy credit just because the claim sounds plausible.',
        visual: 'stay-on-pages',
        caption: 'The text supplied to generation must support each factual claim.',
        sources: [{ title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
      {
        title: 'Support and relevance are different',
        body: 'A claim can be supported by a source yet fail to answer the user’s question. For a refund-window question, warehouse hours may be true in the same document but irrelevant. Check both source support and whether the answer addresses the request.',
        visual: 'name-grounded',
        caption: 'A supported answer must also address the question.',
        sources: [{ title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 2,
    panels: [
      {
        title: 'A citation must support its claim',
        body: 'A citation points to the source for a claim. Check that its document identifier resolves and that the cited passage actually states the claim. A real link to the wrong passage is still weak support; a plausible-looking invented link is no citation at all.',
        visual: 'cite-span',
        caption: 'Open the citation and compare the claim with its passage.',
        sources: [{ title: 'Enabling Large Language Models to Generate Text with Citations', url: 'https://arxiv.org/abs/2305.14627' }],
      },
      {
        title: 'Match each claim to evidence',
        body: 'For “returns within 30 days,” cite the passage that gives the 30-day limit. Citation coverage is the share of supported claims with an explicit citation to a context passage containing their support. Remove or qualify unsupported claims rather than adding decorative footnotes.',
        visual: 'name-cite-claim',
        caption: 'The cited passage must support the specific statement beside it.',
        sources: [{ title: 'Enabling Large Language Models to Generate Text with Citations', url: 'https://arxiv.org/abs/2305.14627' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 3,
    panels: [
      {
        title: 'Two forms of unsupported output',
        body: 'A hallucination here is a factual claim without support in the text actually supplied to the model. It may contradict that text or add a detail the text never states. A true fact from elsewhere is still unsupported in this response. A claim can also be supported by a source that is stale or wrong; support does not prove real-world correctness.',
        visual: 'two-hallucinations',
        caption: 'Contradicted and absent claims both fail source support.',
        sources: [{ title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
      {
        title: 'Separate retrieval from claim support',
        body: 'Recall@k measures whether relevant evidence was retrieved. Faithfulness asks whether each generated claim is supported by the text supplied to generation. If the needed source was not retrieved, diagnose retrieval; if retrieved but left out of the prompt, diagnose source selection. A faithful answer can still be wrong when its source is stale or fail to answer the question.',
        visual: 'name-faith-scores',
        caption: 'Evidence coverage, claim support, and answering the question are distinct checks.',
        sources: [{ title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 4,
    panels: [
      {
        title: 'Use a judge with the source text',
      body: 'A judge model is a second model that checks each answer claim against the text supplied to generation. Give it the claim and source passage, then compare a sample of verdicts with human review of the same evidence. Position bias means answer order changes its verdict; fluency bias means polished unsupported prose gets credit. A confident score is not proof of support.',
        visual: 'judge-rubric',
        caption: 'Claim plus source text go to the judge; humans check a sample.',
        sources: [{ title: 'Research on automated RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' }],
      },
      {
        title: 'Budget and check the judge',
        body: 'RAGAS (Retrieval Augmented Generation Assessment) is a published framework with separate measures for retrieved context and faithful generation. A model-based support check adds latency and cost. Sample its judgments, review errors, and measure the extra work before relying on its score.',
        visual: 'judge-budget',
        caption: 'Use claim-level checks and validate the judge against reviewed examples.',
        sources: [
          { title: 'Ragas: Automated Evaluation of Retrieval Augmented Generation', url: 'https://arxiv.org/abs/2309.15217' },
          { title: 'Large Language Models are not Fair Evaluators', url: 'https://arxiv.org/abs/2305.17926' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'faithfulness',
    depth: 5,
    panels: [
      {
        title: 'Stop when evidence is missing',
        body: 'A cite-or-stop guard refuses a factual answer when retrieval provides no supporting passage. When passages are present, require citations that resolve and support their claims. A high judge score cannot substitute for a missing or unrelated source.',
        visual: 'cite-or-stop-guard',
        caption: 'Missing evidence means decline the unsupported claim.',
        sources: [{ title: 'Enabling Large Language Models to Generate Text with Citations', url: 'https://arxiv.org/abs/2305.14627' }],
      },
      {
        title: 'Layer checks at answer time',
        body: 'Check citation identifiers and cited passages for every answer, then sample model-based support judgments on selected cases. Block or revise answers when a check finds an unsupported claim. Track false positives and false negatives so the guard remains useful.',
        visual: 'guard-stack',
        caption: 'Check citations on every answer and sample deeper support reviews.',
        sources: [
          { title: 'Enabling Large Language Models to Generate Text with Citations', url: 'https://arxiv.org/abs/2305.14627' },
          { title: 'Ragas: Automated Evaluation of Retrieval Augmented Generation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 1,
    panels: [
      {
        title: 'Select context for the answer',
        body: 'Context is the retrieved text placed in the language model’s prompt. Select chunks that answer the current query and keep their source identifiers. Adding many unrelated chunks can distract the model and crowd the prompt.',
        visual: 'pack-few',
        caption: 'Give the model relevant source chunks, not every retrieved result.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on using long context', url: 'https://arxiv.org/abs/2307.03172' },
        ],
      },
      {
        title: 'Choose what enters the prompt',
        body: 'Context assembly selects which retrieved chunks the generator can read. Duplicates and unrelated chunks can crowd out evidence, so inspect the final prompt. Answer support asks whether each factual claim follows from the supplied passages; a full prompt alone does not prove support.',
        visual: 'name-pack',
        caption: 'The final prompt determines which evidence is available to generation.',
        sources: [{ title: 'Research on using long context', url: 'https://arxiv.org/abs/2307.03172' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 2,
    panels: [
      {
        title: 'Position can change what gets used',
        body: 'Long-context studies found that models can use relevant information less reliably when it appears in the middle of a long input than near its beginning or end. This is a tendency, not a rule for every model or prompt. Test whether moving key evidence helps your cases.',
        visual: 'lost-middle',
        caption: 'Evidence in the middle of a long prompt may be overlooked.',
        sources: [{ title: 'Research on long-context position effects', url: 'https://arxiv.org/abs/2307.03172' }],
      },
      {
        title: 'Name lost in the middle',
        body: 'Lost in the middle describes that measured drop in use of relevant information at middle positions. Avoid padding an already sufficient short prompt. When order matters on your tests, place crucial chunks where the model uses them more reliably.',
        visual: 'name-u-shape',
        caption: 'Measure position effects before changing prompt order.',
        sources: [{ title: 'Lost in the Middle: How Language Models Use Long Contexts', url: 'https://arxiv.org/abs/2307.03172' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 3,
    panels: [
      {
        title: 'Fit evidence in the token budget',
        body: 'A token budget is the input allowance within a model’s context window, which limits how many tokens it can receive. Reserve space for instructions, the query, and selected chunks. Trimming can remove needed evidence. This local lab counts retained whitespace-separated tokens; a provider tokenizer can count differently.',
        visual: 'token-budget',
        caption: 'Inspect the final tokenized input so needed evidence fits.',
        sources: [
          { title: 'Conversation state and context windows | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/conversation-state' },
          { title: 'Lost in the Middle: How Language Models Use Long Contexts', url: 'https://arxiv.org/abs/2307.03172' },
        ],
      },
      {
        title: 'Measure the two failure points',
        body: 'Recall@k checks whether relevant chunks arrived in retrieval. Then inspect whether context assembly kept them in the final prompt. Faithfulness checks whether generated claims are supported by the text the model received. Losing a chunk during assembly is a separate failure to diagnose.',
        visual: 'name-budget-scores',
        caption: 'Retrieved, included, and cited are separate checks.',
        sources: [
          { title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', url: 'https://arxiv.org/abs/2005.11401' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 4,
    panels: [
      {
        title: 'Order evidence deliberately',
        body: 'If tests show a position effect, put the most useful chunks in positions the model reads reliably, while preserving their source identifiers. Do not assume document order is best. Compare answer support when the same chunks are presented in different orders.',
        visual: 'order-edges',
        caption: 'Test prompt order using the same evidence and questions.',
        sources: [{ title: 'Lost in the Middle: How Language Models Use Long Contexts', url: 'https://arxiv.org/abs/2307.03172' }],
      },
      {
        title: 'Measure time and token cost',
        body: 'More input tokens can increase API cost and may change latency depending on the model and service. Record time to first output and the input-token bill while comparing prompt layouts. Removing unrelated chunks can save tokens without discarding needed evidence.',
        visual: 'order-budget',
        caption: 'Keep useful context while measuring wait and input cost.',
        sources: [
          { title: 'Latency optimization | OpenAI API', url: 'https://developers.openai.com/api/docs/guides/latency-optimization' },
          { title: 'Pricing | OpenAI API', url: 'https://developers.openai.com/api/docs/pricing' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'context-eng',
    depth: 5,
    panels: [
      {
        title: 'Write a context assembly policy',
        body: 'A context policy specifies how to select, order, and trim retrieved chunks before generation. Exact deduplication keeps one copy per chunk ID. Repeats may consume the budget before needed evidence. The lab compares constructed orders of real passages under one whitespace-token budget; it does not measure generated answers or attention.',
        visual: 'policy-card',
        caption: 'Select needed chunks, trim low-value text, then order the survivors.',
        sources: [
          { title: 'Lost in the Middle: How Language Models Use Long Contexts', url: 'https://arxiv.org/abs/2307.03172' },
          { title: 'The use of MMR for diversity-based reranking', url: 'https://doi.org/10.1145/290941.291025' },
        ],
      },
      {
        title: 'Protect evidence during trimming',
        body: 'Maximal marginal relevance (MMR) balances query relevance with novelty against chunks already selected. Unlike exact deduplication, it compares different passages. Shorten lower-value context first; if needed evidence still cannot fit, avoid unsupported claims. Preserve each retained passage’s source identifier.',
        visual: 'policy-drop',
        caption: 'Trim low-value text before needed evidence; decline claims without support.',
        sources: [
          { title: 'Lost in the Middle: How Language Models Use Long Contexts', url: 'https://arxiv.org/abs/2307.03172' },
          { title: 'Enabling Large Language Models to Generate Text with Citations', url: 'https://arxiv.org/abs/2305.14627' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 1,
    panels: [
      {
        title: 'Retrieve, check, and retrieve again',
        body: 'An agentic RAG loop lets a system inspect retrieved evidence, identify a missing fact, and call retrieval again before answering. A second search should address a real gap. If the evidence already supports the answer, another call adds work without a clear benefit.',
        visual: 'look-then-check',
        caption: 'Search, check the evidence, and search again only for a missing fact.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
      {
        title: 'Each retrieval call has a purpose',
        body: 'The tool loop is a sequence of search calls informed by their results. After the first call, check which claim lacks evidence, then decide whether another search can find it. Drafting a claim from memory and adding a citation later does not ground it. Check retrieval coverage and claim support separately on the resulting evidence.',
        visual: 'name-tool-loop',
        caption: 'An observed evidence gap justifies the next retrieval call.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 2,
    panels: [
      {
        title: 'Specify the next search action',
        body: 'Before another tool call, state what evidence is missing and write a query aimed at finding it. If the first search missed a return exception, the next query can target that exception. Repeating the same vague query gives no reason to expect a different result.',
        visual: 'next-look-first',
        caption: 'Name the missing evidence and the next query before searching.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
      {
        title: 'Plan, then act on the plan',
        body: 'Plan-then-act connects a stated evidence need to a concrete retrieval call. The plan can change after new results arrive, but the system should run the relevant call and inspect its output. A plan with no action or an unrelated search does not close the evidence gap. A targeted cycle retrieves, generates a draft, checks support, retrieves for any remaining gap, then generates the final answer.',
        visual: 'name-plan-act',
        caption: 'The next query follows the identified evidence gap.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 3,
    panels: [
      {
        title: 'Some queries need dependent searches',
        body: 'A multi-hop question requires one retrieved fact to form a later query. For a verified bank-detail change, first find which payout cycle can use it. Then use that cycle in a second search for the transfer day. The second query depends on the first result.',
        visual: 'chain-of-looks',
        caption: 'The first result supplies the entity for the second search.',
        sources: [{ title: 'Research on multihop question answering', url: 'https://arxiv.org/abs/1809.09600' }],
      },
      {
        title: 'Check both hops and the answer',
        body: 'For multi-hop retrieval, check whether each needed source arrived, then whether the final claim follows from those sources. Recall@k measures evidence coverage, while Faithfulness checks support for the generated answer. Two individually true facts can still be joined into a false conclusion.',
        visual: 'name-multi-hop',
        caption: 'Both evidence steps must be present and the final claim must follow.',
        sources: [
          { title: 'Research on multihop question answering', url: 'https://arxiv.org/abs/1809.09600' },
          { title: 'Research on RAG evaluation', url: 'https://arxiv.org/abs/2309.15217' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 4,
    panels: [
      {
        title: 'Define when the loop stops',
        body: 'A stop rule ends retrieval when the needed evidence is sufficient, the call limit is reached, or further search has no useful lead. At the limit, report uncertainty instead of inventing a missing result. A satisfied evidence check should not trigger another search.',
        visual: 'pass-cap-refuse',
        caption: 'Stop on enough evidence, a call cap, or an unresolved gap.',
        sources: [{ title: 'Research on adaptive retrieval and reflection', url: 'https://arxiv.org/abs/2310.11511' }],
      },
      {
        title: 'Count the cost of each call',
        body: 'Every extra retrieval or model call can add response time and serving cost. Track end-to-end latency, cost, and whether the extra call found useful evidence. Keep the call limit explicit and test how often the loop stops with a supported answer.',
        visual: 'stop-budget',
        caption: 'Extra calls need measured evidence gain, time, and cost.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'agentic-rag',
    depth: 5,
    panels: [
      {
        title: 'Evaluate the path as well as the answer',
        body: 'Agent evaluation reviews the tool trace: which queries ran, what evidence each returned, and why the loop stopped. A supported final answer can still follow unnecessary calls. Score evidence coverage, claim support, and wasted work separately.',
        visual: 'path-not-last-line',
        caption: 'Inspect the retrieval trace and final answer together.',
        sources: [{ title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' }],
      },
      {
        title: 'Compare traces on the same task',
        body: 'Two runs may produce the same correct answer with different search paths. Prefer the path that found required evidence with fewer irrelevant calls and an appropriate stop. Review failures where the final answer looked right but the trace contained unsupported leaps.',
        visual: 'name-agent-eval',
        caption: 'Compare needed evidence, unnecessary calls, and stopping behavior.',
        sources: [
          { title: 'Research on reasoning and tool actions', url: 'https://arxiv.org/abs/2210.03629' },
          { title: 'Research on adaptive retrieval and reflection', url: 'https://arxiv.org/abs/2310.11511' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 1,
    panels: [
      {
        title: 'Release with evidence and a rollback',
        body: 'Before releasing a RAG change, replay labeled questions and check retrieval coverage separately from Faithfulness (the share of answer claims supported by supplied source text). A passing sample is a starting point. Send the change to a small traffic slice, compare live results, and keep a rollback ready.',
        visual: 'ship-gate',
        caption: 'Replay labeled cases, trial a small traffic slice, and keep rollback ready.',
        sources: [{ title: 'Google SRE release safety guide', url: 'https://sre.google/workbook/canarying-releases/' }],
      },
      {
        title: 'Name the canary release',
        body: 'A canary release exposes a small share of live requests to a proposed version before wider rollout. Compare answer failures and response time with the current version; roll back on regression. The lab constructs one reviewed sample from recorded answers, practicing rollback or continued observation. It is not live traffic, and one passing sample cannot justify wider release.',
        visual: 'name-ship-safely',
        caption: 'A small live trial gives evidence before wider release.',
        sources: [{ title: 'Canarying Releases | Google SRE', url: 'https://sre.google/workbook/canarying-releases/' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 2,
    panels: [
      {
        title: 'Supported answers can be stale',
        body: 'An answer may accurately quote a price list that is already out of date. A source snapshot is the set of document versions available to search at one point. The lab searches real versioned payout policies in two constructed subsets: before and after the current policy is included. This shows the effect of a missing update, not a measured indexing delay.',
        visual: 'fresh-clock',
        caption: 'Check source age as well as claim support.',
        sources: [{ title: 'Update or rebuild an index in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/search-howto-reindex' }],
      },
      {
        title: 'Set a freshness target',
        body: 'A freshness SLA (service-level agreement) states the maximum promised delay between a source update and its searchable index version. Choose an update process and monitoring that can meet the promise. If the index is too old, withhold the affected claim or use a fresher source.',
        visual: 'name-fresh-sla',
        caption: 'Define the maximum indexing delay and check that updates meet it.',
        sources: [{ title: 'Update or rebuild an index in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/search-howto-reindex' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 3,
    panels: [
      {
        title: 'Apply access rules during retrieval',
        body: 'An ACL (access control list) records who may read a document. Authenticate the caller, then apply an ACL filter to candidate retrieval so unauthorized chunks never reach generation. A prompt asking the model to ignore forbidden text cannot undo access it already received.',
        visual: 'acl-at-retrieve',
        caption: 'Use the authenticated caller’s access rules before returning chunks.',
        sources: [{ title: 'Security filters for trimming results in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search' }],
      },
      {
        title: 'Measure search inside the allowed set',
        body: 'For an authorized user, Recall@k checks whether relevant allowed chunks are found. Faithfulness still checks claim support, but an answer grounded in a forbidden chunk is an access failure. Filtering only after a global shortlist can leave too few allowed results. Refresh permission metadata when grants change and test cross-user isolation.',
        visual: 'name-acl-scores',
        caption: 'Find useful authorized evidence and keep forbidden text out.',
        sources: [{ title: 'Security filters for trimming results in Azure AI Search', url: 'https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search' }],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 4,
    panels: [
      {
        title: 'Control cost without dropping safeguards',
        body: 'A cost budget sets an acceptable serving expense for a request or period. A context budget is the cap on source text sent with a request. Trim excess context or optional work first, then estimate the cost change; a planning estimate is not an invoice. Keep freshness, access filters, and release checks.',
        visual: 'cost-cap',
        caption: 'Reduce optional work while preserving quality and access checks.',
        sources: [{ title: 'Monitoring Distributed Systems | Google SRE', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' }],
      },
      {
        title: 'Cache only a valid match',
        body: 'A cache stores a previous result for reuse. Reuse can save time and cost, but the key must distinguish the query, source version, and caller access where those change the answer. Cache hit rate is the share of requests served from that cache. The lab measures it on a fixed local replay, not live traffic.',
        visual: 'cost-budget-meters',
        caption: 'A reused answer must match the request, source version, and caller scope.',
        sources: [
          { title: 'Caching overview | Google Cloud', url: 'https://docs.cloud.google.com/cdn/docs/caching' },
          { title: 'HTTP 401 and authorization-aware cache keys | Amazon CloudFront', url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/http-401-unauthorized.html' },
        ],
      },
    ],
    sandbox: 'none',
  },
  {
    worldId: 'production',
    depth: 5,
    panels: [
      {
        title: 'Treat retrieved instructions as data',
        body: 'A prompt injection is untrusted text in a retrieved source that tries to redirect the assistant. One restricted ticket quotes a customer request to paste a roadmap. The saved Gemini answer quotes that sentence as ticket evidence with a citation; it does not follow the request. Check this exact outcome without assuming every attack will fail.',
        visual: 'ops-card',
        caption: 'A quoted instruction in a document remains source data.',
        sources: [{ title: 'Prompt injection guidance | OWASP', url: 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/' }],
      },
      {
        title: 'Keep safeguards in the incident playbook',
        body: 'An operations playbook names who investigates, who can roll back, and how users are informed when freshness, access, quality, cost, or injected text causes trouble. Caller access filtering, source freshness checks, and rollback remain active when budgets tighten. If a safe answer is unavailable, report the limitation.',
        visual: 'ops-never-cut',
        caption: 'Record detection, owner, rollback, and user communication.',
        sources: [{ title: 'Managing Incidents | Google SRE', url: 'https://sre.google/sre-book/managing-incidents/' }],
      },
    ],
    sandbox: 'none',
  },

]

export function getLesson(worldId: string, depth: number): Lesson | undefined {
  return lessons.find((l) => l.worldId === worldId && l.depth === depth)
}

export function hasLesson(worldId: string, depth: number): boolean {
  return lessons.some((l) => l.worldId === worldId && l.depth === depth)
}
