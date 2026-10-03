# Current lab reading and action load

Generated October 2, 2026 from all 60 current definitions, lessons, first scenario/quiz pair, exact browser corpus bundles and every finite control configuration.

Panel words count titles and bodies. Challenge words count the lab brief plus first scenario/quiz prompts, scenario setup and displayed choice labels. Post-submit explanations, captions, optional provenance, source passages and later rotated quizzes are excluded. These are authored copy counts, not required reading-time estimates. Evidence tasks are additional response choices: per-query minimum–maximum / greatest total across query tabs for one configuration. Zero can mean a failing/unready configuration; it does not waive the Ship requirements. Controls count authored options, not clicks needed. Every level also has two teach advances, a lab submission, one scenario submission and two quiz submissions.

| Level | Panel words | Challenge words | Family | Queries | Controls/options | Evidence tasks per query / max total | Max blank-inclusive response grid/query |
| --- | ---: | ---: | --- | ---: | --- | --- | ---: |
| rag-basics 1 | 72 | 165 | tune | 1 | queryMode[2] | 0–0 / 0 | 1 |
| rag-basics 2 | 73 | 162 | tune | 1 | topK[2] | 0–0 / 0 | 1 |
| rag-basics 3 | 85 | 135 | claimHunt | 1 | topK[2], queryMode[3] | 0–2 / 2 | 16 |
| rag-basics 4 | 136 | 151 | tune | 1 | contextBudget[4] | 0–0 / 0 | 1 |
| rag-basics 5 | 124 | 153 | claimHunt | 1 | queryMode[2] | 0–3 / 3 | 36 |
| chunking 1 | 85 | 143 | tune | 1 | chunkPreset[2] | 0–0 / 0 | 1 |
| chunking 2 | 82 | 144 | trace | 1 | chunkPreset[2] | 1–1 / 1 | 7 |
| chunking 3 | 96 | 137 | trace | 1 | chunkPreset[2] | 2–2 / 2 | 49 |
| chunking 4 | 108 | 133 | tune | 1 | chunkPreset[2], overlap[2] | 0–0 / 0 | 1 |
| chunking 5 | 117 | 140 | trace | 3 | chunkPreset[2] | 0–1 / 3 | 7 |
| embeddings 1 | 94 | 132 | tune | 1 | retriever[2] | 0–0 / 0 | 1 |
| embeddings 2 | 124 | 133 | tune | 3 | embeddingVariant[2] | 0–0 / 0 | 1 |
| embeddings 3 | 96 | 115 | trace | 1 | retriever[2] | 2–2 / 2 | 49 |
| embeddings 4 | 116 | 116 | tune | 1 | embeddingVariant[3] | 0–0 / 0 | 1 |
| embeddings 5 | 112 | 136 | trace | 7 | retriever[2] | 1–1 / 7 | 7 |
| vector-search 1 | 98 | 116 | tune | 1 | topK[2] | 0–0 / 0 | 1 |
| vector-search 2 | 84 | 125 | trace | 1 | topK[2] | 2–2 / 2 | 28 |
| vector-search 3 | 95 | 123 | tune | 1 | ivfProbes[3] | 0–0 / 0 | 1 |
| vector-search 4 | 91 | 130 | tune | 1 | docType[2], filterTiming[2], topK[2] | 0–0 / 0 | 1 |
| vector-search 5 | 103 | 116 | tune | 1 | ivfProbes[5] | 0–0 / 0 | 1 |
| hybrid-rrf 1 | 85 | 141 | tune | 2 | retriever[3] | 0–0 / 0 | 1 |
| hybrid-rrf 2 | 112 | 134 | tune | 1 | rrfK[3] | 0–0 / 0 | 1 |
| hybrid-rrf 3 | 93 | 148 | tune | 2 | alpha[3] | 0–0 / 0 | 1 |
| hybrid-rrf 4 | 112 | 156 | trace | 1 | rrfK[3] | 2–2 / 2 | 28 |
| hybrid-rrf 5 | 85 | 147 | trace | 3 | retriever[3], alpha[3] | 1–2 / 4 | 49 |
| reranking 1 | 88 | 129 | tune | 1 | rerank[2] | 0–0 / 0 | 1 |
| reranking 2 | 91 | 120 | tune | 1 | rerank[2] | 0–0 / 0 | 1 |
| reranking 3 | 95 | 138 | trace | 1 | rerank[2], rerankDepth[3] | 1–1 / 1 | 7 |
| reranking 4 | 78 | 151 | trace | 2 | rerank[2] | 2–2 / 4 | 35 |
| reranking 5 | 60 | 141 | tune | 2 | rerank[2], rerankDepth[4] | 0–0 / 0 | 1 |
| query-rewrite 1 | 106 | 130 | rewrite | 1 | queryMode[2] | 2–2 / 2 | 49 |
| query-rewrite 2 | 95 | 128 | rewrite | 1 | queryMode[2] | 2–2 / 2 | 49 |
| query-rewrite 3 | 97 | 122 | rewrite | 1 | queryMode[2] | 1–1 / 1 | 7 |
| query-rewrite 4 | 131 | 151 | rewrite | 1 | historyRewrite[3] | 2–2 / 2 | 49 |
| query-rewrite 5 | 117 | 145 | rewrite | 3 | queryMode[2] | 1–2 / 5 | 49 |
| eval-metrics 1 | 105 | 147 | claimHunt | 1 | queryMode[2] | 2–4 / 4 | 144 |
| eval-metrics 2 | 95 | 133 | trace | 1 | retriever[3] | 2–2 / 2 | 49 |
| eval-metrics 3 | 116 | 125 | compute | 1 | recallGuess[3], precisionGuess[3], mrrGuess[3], ndcgGuess[3] | 0–0 / 0 | 1 |
| eval-metrics 4 | 99 | 140 | trace | 1 | retriever[2] | 1–1 / 1 | 7 |
| eval-metrics 5 | 105 | 136 | claimHunt | 2 | retriever[2], queryMode[2] | 1–4 / 8 | 400 |
| faithfulness 1 | 92 | 142 | claimHunt | 1 | queryMode[2] | 1–4 / 4 | 400 |
| faithfulness 2 | 97 | 142 | claimHunt | 1 | queryMode[2] | 2–4 / 4 | 256 |
| faithfulness 3 | 130 | 127 | claimHunt | 1 | queryMode[2] | 2–4 / 4 | 144 |
| faithfulness 4 | 115 | 125 | claimHunt | 1 | queryMode[2] | 2–4 / 4 | 256 |
| faithfulness 5 | 86 | 133 | claimHunt | 1 | queryMode[2] | 0–5 / 5 | 768 |
| context-eng 1 | 88 | 126 | tune | 1 | queryMode[2] | 0–0 / 0 | 1 |
| context-eng 2 | 97 | 138 | order | 1 | contextOrder[2] | 1–1 / 1 | 121 |
| context-eng 3 | 101 | 137 | tune | 1 | contextBudget[3] | 0–0 / 0 | 1 |
| context-eng 4 | 89 | 140 | order | 1 | contextOrder[3], queryMode[2] | 1–1 / 1 | 4 |
| context-eng 5 | 98 | 142 | trace | 1 | contextAssembly[2], dedupPolicy[2] | 2–2 / 2 | 28 |
| agentic-rag 1 | 109 | 132 | trace | 1 | queryMode[2] | 2–2 / 2 | 49 |
| agentic-rag 2 | 121 | 122 | trace | 1 | queryMode[2] | 1–2 / 2 | 49 |
| agentic-rag 3 | 98 | 136 | trace | 1 | traceAction[2] | 0–1 / 1 | 7 |
| agentic-rag 4 | 95 | 128 | trace | 1 | traceAction[2] | 1–1 / 1 | 10 |
| agentic-rag 5 | 91 | 129 | trace | 3 | queryMode[2] | 1–4 / 12 | 784 |
| production 1 | 116 | 132 | trace | 1 | queryMode[2] | 1–1 / 1 | 4 |
| production 2 | 115 | 136 | tune | 1 | indexSnapshot[2] | 0–0 / 0 | 1 |
| production 3 | 105 | 131 | trace | 1 | aclRole[2] | 3–3 / 3 | 48 |
| production 4 | 117 | 121 | tune | 1 | contextBudget[3], cachePolicy[2] | 0–0 / 0 | 1 |
| production 5 | 114 | 136 | claimHunt | 1 | queryMode[2] | 0–2 / 2 | 12 |

Across 254 shared control configurations, the largest independent response grid is 784, the largest per-setting sum of query response grids is 2352, and the largest specialist task count is 12. Independent query maps are added, not multiplied. Calculation answers are represented by four system-control fields and are not included in the specialist task count. A comparison recording's tasks count inside its parent query. These measures complement the editorial review in lab-pacing-review.md; they do not prove comprehension or transfer.
