# Controlled embedding-space and dimension experiments

This report measures two constructed experiments over the existing corpus bundle. It does not claim to compare two real embedding models or reproduce a trained model with fewer dimensions.

The source is Xenova/all-MiniLM-L6-v2 at 384 dimensions, using the shipped **tokens-512-o0** index and all 120 authored queries. The index has 168 chunks. All retrieval runs use the live dense-ranking function, role-based ACL filtering, top 5, and the corpus's fixed gold-chunk labels. The source fingerprint is `sha256:62cf62f752a873612eb70f4352c787c89e7dc6e9367cb3188c0acf6717b3b504`.

## Measured coverage

“Answerable” means that the shipped query has at least one gold chunk for this exact chunk configuration. Mean Recall@5 is macro-averaged over those answerable queries. Micro gold coverage pools retrieved gold chunks over all gold chunk labels. The per-query results for all 120 queries are in [embedding-experiments.json](../public/data/embedding-experiments.json).

| Condition | Answerable / all queries | Mean answerable Recall@5 | Micro gold coverage@5 | Indexed chunk int8 coordinates (bytes) | Query int8 coordinates (bytes) | Combined int8 coordinates (bytes) | Fewer coordinate bytes than 384-D |
|---|---:|---:|---:|---:|---:|---:|---:|
| aligned-384 | 104/120 | 91.5% | 89.9% | 64,512 | 46,080 | 110,592 | 0.0% |
| query-permuted-384 | 104/120 | 6.3% | 7.8% | 64,512 | 46,080 | 110,592 | 0.0% |
| projected-128 | 104/120 | 86.5% | 83.7% | 21,504 | 15,360 | 36,864 | 66.7% |
| projected-64 | 104/120 | 78.6% | 75.2% | 10,752 | 7,680 | 18,432 | 83.3% |

| Query type | Queries | 384-D aligned Recall@5 | 128-D projected Recall@5 | 64-D projected Recall@5 |
|---|---:|---:|---:|---:|
| acl | 15 | 83.3% | 50.0% | 66.7% |
| keyword | 55 | 90.9% | 89.1% | 83.6% |
| multi-hop | 15 | 90.0% | 80.0% | 70.0% |
| semantic | 28 | 95.2% | 92.6% | 75.9% |
| unanswerable | 7 | 0.0% | 0.0% | 0.0% |

These are exact signed-int8 coordinate payload counts for this configuration. The indexed-chunk column counts only the 168 indexed vectors; the query column separately counts all 120 query vectors. The runtime keeps one scale per vector separately; scale metadata and JavaScript object overhead are excluded. The browser transform caches use the same quantized-vector representation. No model timing estimate is made.

## Controlled conditions

- **Coordinate compatibility:** compare `aligned-384` with `query-permuted-384`. Both conditions use the same shipped index vectors. The second condition dequantizes and normalizes each query, then cyclically shifts its coordinate positions by 73, leaving the index basis unchanged. This is an intentionally constructed coordinate-space mismatch, not a second trained embedding model.
- **Dimension:** compare the original 384-D coordinates with deterministic 128-D and 64-D shared projections. Each projection uses a single seeded dense Rademacher matrix across queries and indexed chunks, then L2-normalizes and quantizes the outputs. This tests dimensionality reduction of the existing model vectors; it does not simulate a model trained to emit 128 or 64 dimensions.

Decode each shipped coordinate as int8 / 127 × its recorded per-vector scale before normalization or transformation. The source embeddings were generated with mean pooling and normalize:true. The aligned-384 baseline preserves the shipped quantized vectors; transformed conditions dequantize and L2-normalize source vectors before applying the transform, then quantize outputs. The exact transforms, seed, source file hashes, all per-query Recall@5 values, and top-five chunk IDs are recorded in the generated JSON.

## Automatically selected contrasts

Cases are chosen from all answerable queries by the minimum Recall@5 change for each condition relative to aligned 384-D. The counterexample prefers a query with positive aligned Recall@5 that retains that coverage, then chooses the largest change; if none exists, it uses the maximum among all answerable queries. Every query remains in the JSON so the selected examples do not stand in for aggregate behavior.

| Query | Comparison | Recall@5 change | Selection rule | Top-five chunks in selected condition |
|---|---|---:|---|---|
| q-002 | query-permuted-384 minus aligned-384 | -100.0% | Minimum Recall@5 change across all answerable queries. | c_a37eed6d9512, c_084d675866ae, c_b79a09f6349f, c_f07e7652cb2f, c_a34679d43a6d |
| q-022 | query-permuted-384 minus aligned-384 | +0.0% | Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries. | c_a8ee7fa95c38, c_a34679d43a6d, c_721bb45af9ce, c_c4d73edc101c, c_5bd2a28a0b0d |
| q-068 | projected-128 minus aligned-384 | -100.0% | Minimum Recall@5 change across all answerable queries. | c_e1d6f75286de, c_8593abffce42, c_d0b06f2ba162, c_c52a92a7f1d8, c_fa0b23e425ec |
| q-002 | projected-128 minus aligned-384 | +0.0% | Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries. | c_88339d6f5404, c_8fd100ac9ccb, c_b4b7389de923, c_efc76d3ecfa0, c_642c40a9173c |
| q-012 | projected-64 minus aligned-384 | -100.0% | Minimum Recall@5 change across all answerable queries. | c_13bd29b4165d, c_88339d6f5404, c_8fd100ac9ccb, c_f82bf8873d91, c_de0854f440a1 |
| q-002 | projected-64 minus aligned-384 | +0.0% | Among queries with positive aligned Recall@5 and no loss, choose the largest change; otherwise choose the maximum over all answerable queries. | c_88339d6f5404, c_46d18f8de5a2, c_8a8d039fc006, c_e7104f3443ad, c_7ea16184ccc6 |

## Reproduce

Run `node --import tsx scripts/data/embedding-experiments.ts --write` from the repository root. It reads the existing local corpus artifacts, performs no model calls, and writes the matching manifest to `corpus/embedding-experiments.json`, `public/data/embedding-experiments.json`, and this report.
