# RAG Quest content rubric

Use this rubric for every world and every review file in Phase 2. The learner is a working software engineer building or debugging RAG. Preserve item ids and saved progress compatibility.

## Teaching sequence

Each world teaches one topic at five altitudes: Level 1 introduces the concept; Level 2 shows why it matters or a tradeoff; Level 3 names a mechanism or metric; Level 4 uses realistic production numbers and costs; Level 5 asks for diagnosis or design. Every new term appears first in a teach panel as the real term plus a plain gloss. Later copy uses the real term. A quiz, scenario, visual, hint, or reveal cannot introduce a concept that its panels have not taught.

Panels precede the challenge. An early level shows only the ideas and meters already taught. A later level may be more precise, but it should continue the same topic rather than start a new chapter. Every panel cites a canonical source whose HTTPS URL resolves. Cite the exact claim supported; a generic link to a paper is not proof of an unrelated detail.

## Questions and outcomes

- Every wrong option represents a realistic engineering mistake, has a controlled misconception tag, and has a rationale explaining why it fails under the stated conditions. The correct option's rationale explains why it works. Scenario options use `why` for the same purpose; wrong scenario options have a misconception tag.
- Options use the same kind of sentence and comparable lengths. The correct choice must not stand out by being more detailed, more cautious, or the only one with technical terms.
- No jokes, absurd alternatives, `all of the above`, or stock commands to delete or print everything. Avoid absolute words such as “always” and “never” unless the claim really is absolute.
- The changed artifact must be visible before the consequence. Every scenario outcome follows from its option under the same input. The artifact, consequence, explanation, and meter direction must agree.
- Scatter questions use an empty grid with no fixed semantic axes. Grade the relative clusters of related items, not absolute cells; the blind reviewer may place a correct layout anywhere on the grid.
- Explanations and reveals are complete sentences of at least six words ending in a period. Prompts stay at or below 280 characters; explanations at or below 200. Use active voice and an adult register.
- Preserve all item ids. Do not alter the answer merely to make distractors fit; rewrite the options or the prompt if necessary.

## Vocabulary

Do not use these invented stand-ins in learner-facing prose. Use the real term, with a plain gloss at first use in that world:

| Avoid | Use |
| --- | --- |
| first grab | first-stage retrieval or candidate set |
| writer | generator or LLM |
| meaning point | embedding vector |
| pair-score; joint reader | cross-encoder |
| smoother | RRF constant k |
| seats | positions in the context window |
| pack; tray | context |
| the ask | query |
| page, once World 2 has taught chunks | document or chunk |

Check world JSON, `lessons.ts`, `glossary.json`, `spellbook.json`, `incidents.ts`, and `src/data/*.ts`. This rule concerns learner-facing prose; identifiers such as `context-pack` remain stable.

## Acceptance checks per world

1. Content validator and relevant unit tests pass. Every MCQ and multi-select choice has a rationale; every wrong choice has a controlled misconception tag; every scenario option has `why`; every wrong scenario option has a tag.
2. The correct choice is strictly longest in no more than 40% of that world's MCQ and scenario items. Correct-choice length is within 0.6–1.5 times the mean wrong-choice length for every item by the end of Phase 2. The banned distractor list has zero hits.
3. Export `docs/content-review/<world>.md` with every item, answer, rationales, and tags. A fresh reviewer who has not seen the answer key answers every item. Record accuracy, ambiguity, guessability, and factual errors. Require at least 90% blind-solver accuracy, no more than 5% flagged as guessable from absurd alternatives, and zero factual errors. Fix findings and repeat the blind pass.
4. Source links resolve. A factual reviewer checks the teaching progression and whether the source supports each linked claim.

The blind reviewer receives each level's teaching panels, then its prompts, situations, input evidence, and displayed options. Do not give them answers, answer indices, option outcomes, rationales, misconception tags, explanations, later levels' panels before the earlier level is answered, or the keyed review file.

## Verified primary source links

These publisher, author, or paper archive pages resolved during Phase 2 setup. Choose the source that supports the panel's actual claim.

- [Lewis et al., Retrieval-Augmented Generation (2020)](https://arxiv.org/abs/2005.11401)
- [Cormack et al., Reciprocal Rank Fusion (2009)](https://research.google/pubs/reciprocal-rank-fusion-outperforms-condorcet-and-individual-rank-learning-methods/)
- [Gao et al., HyDE (2022)](https://arxiv.org/abs/2212.10496)
- [Liu et al., Lost in the Middle (2023)](https://arxiv.org/abs/2307.03172)
- [Es et al., Ragas (2023)](https://arxiv.org/abs/2309.15217)
- [Malkov and Yashunin, HNSW (2016)](https://arxiv.org/abs/1603.09320)
- [Reimers and Gurevych, Sentence-BERT (2019)](https://arxiv.org/abs/1908.10084)
- [Khattab and Zaharia, ColBERT (2020)](https://arxiv.org/abs/2004.12832)
- [Robertson and Zaragoza, BM25 and Beyond (2009)](https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf)
- [Asai et al., Self-RAG (2023)](https://arxiv.org/abs/2310.11511)
- [Järvelin and Kekäläinen, Cumulated Gain (2002)](https://researchportal.tuni.fi/en/publications/cumulated-gain-based-evaluation-of-ir-techniques/)
