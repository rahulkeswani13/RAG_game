# Evidence-backed context operations

`src/game/engine/labs/context-operations.ts` provides two pure, finite evidence operations for the history-rewrite lesson and the context-dedup lesson. Both use the selected corpus artifacts and the existing retrieval pipeline. They make no model or embedding requests and do not create answer records.

## Follow-up history rewrite (q-027)

`buildHistoryRewriteCase(bundle)` starts from this explicitly constructed conversation:

1. User: “What day does Brackenpost send creator payout transfers?”
2. User: “When does it arrive?”

The three authored search inputs are finite: `preserve-payout` searches “When does the Brackenpost creator payout transfer arrive?”, `wrong-password-reset` searches “When does the password-reset link arrive?”, and `unresolved` searches “When does it arrive?”. Each input runs through keyword BM25 over the real chunk texts with top five results and the query’s public access role. Every returned row includes the exact search input, its history basis, hit rank, chunk and source IDs, source title, text, score, and any exact q-027 verified gold anchor contained in that hit.

In `tokens-512-o0`, the payout-preserving candidate retrieves `creator-payout-schedule-v3` with this q-027 anchor: “Brackenpost sends approved balances on the 15th of each month; if the 15th is a bank holiday or weekend, transfer starts on the next business day.” The password-reset substitution and unresolved follow-up return no q-027 gold anchor in their top-five keyword hits. These are actual search results for the authored inputs. The conversation and rewrites are constructed exercise cases, not model-generated rewrites or existing recorded rewrites reattributed to history.

## Exact context deduplication (q-025)

`buildContextDedupCase(bundle)` first runs q-025 through the actual hybrid retriever at top five, alpha 0.5, RRF k 60, reranking disabled, using the query’s public access role. It then constructs two passage orders from those five exact chunk texts. One non-gold passage is duplicated by its exact chunk ID; the selected needed passage contains a q-025 verified gold anchor. The operation preserves each full source string, records source and chunk IDs, retrieval rank, duplicate copy index/count, and reports each passage’s exact included text under the fixed whitespace-token budget.

For `tokens-512-o0`, the retrieved passages are:

| Rank | Chunk | Source | Tokens | q-025 anchor |
| ---: | --- | --- | ---: | --- |
| 1 | `c_8593abffce42` | `creator-eligible-revenue` | 320 | “Only paid subscriptions attributed to an eligible post enter the monthly revenue-share calculation.” |
| 2 | `c_e1d6f75286de` | `creator-subscription-attribution` | 338 | “A subscription is attributed to a creator when a reader subscribes within seven days of opening that creator’s eligible post.” |
| 3 | `c_e24105543265` | `creator-creator-analytics` | 130 | none |
| 4 | `c_d0b06f2ba162` | `creator-shared-posts` | 327 | none |
| 5 | `c_bcec6c7c8184` | `creator-creator-content-eligibility` | 327 | none |

The constructed contrast uses `c_d0b06f2ba162` twice and puts `c_8593abffce42` after it with a 350-token budget. Retaining both copies leaves no tokens for the needed source. Collapsing the second identical chunk ID leaves 23 tokens for the needed source, enough to include the complete 13-token verified anchor, which begins at token offset 10 in that chunk. The counterexample places the same needed passage first: its anchor survives with either policy, so deduplication does not change the result in that order.

The experiment measures exact duplicate-ID collapse and context truncation on a constructed assembly. It does not claim that a generated answer changes, that all repeats are harmful, or that the operation is maximal marginal relevance (MMR). The result is bounded to these actual retrieved passages, this fixed ordering, and this token budget.
