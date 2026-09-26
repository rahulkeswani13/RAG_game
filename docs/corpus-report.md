# Corpus retrieval report

Generated from the shipped Phase 4 corpus and precomputed vectors. Scores use the gold passages recorded in `corpus/queries.json`. Runtime reranking combines normalized retrieval and cross-encoder scores equally. The aggregate covers every answerable query with an anchor-containing chunk; the seven difficult cases are also reported separately, including individual regressions.

| Check | Result |
| --- | ---: |
| Exact codes: keyword recall@5 (7 queries) | 100.0% |
| Exact codes: dense recall@5 | 28.6% |
| Paraphrases: keyword recall@5 (25 queries) | 62.7% |
| Paraphrases: dense recall@5 | 94.7% |
| Chunk boundary: recovered with 20% overlap (1 query) | 1 |
| Chunk boundary: no overlap recall@5 | 0.0% |
| Chunk boundary: 20% overlap recall@5 | 100.0% |
| Rerank: retrieved nDCG@5 (104 answerable queries) | 84.5% |
| Rerank: reranked nDCG@5 | 89.5% |
| Difficult rerank cases: retrieved nDCG@5 (7 queries) | 84.1% |
| Difficult rerank cases: reranked nDCG@5 | 87.9% |
| Restricted chunks returned to public role (15 queries) | 0 |

## Difficult rerank queries

| Query | Retrieved nDCG@5 | Reranked nDCG@5 |
| --- | ---: | ---: |
| q-025 | 63.7% | 58.6% |
| q-031 | 100.0% | 100.0% |
| q-036 | 100.0% | 94.7% |
| q-027 | 61.3% | 100.0% |
| q-028 | 67.1% | 67.1% |
| q-046 | 96.7% | 94.7% |
| q-048 | 100.0% | 100.0% |

All required corpus truths passed.
