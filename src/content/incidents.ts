import type { IncidentGraph } from '../game/engine/incident'
import type { Metrics } from './schema'

const BASE: Metrics = { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 }

const staleIndex: IncidentGraph = {
  id: 'stale-index',
  title: 'Saturday pricing document',
  blurb: 'The index still serves a retired document. Diagnose freshness, re-ingest, verify.',
  classLabel: 'Stale index',
  hint1: 'Ask whether the index still matches the live docs.',
  hint2: 'A Friday redesign plus old prices usually means ingest never ran.',
  reveal: 'Diff answers against current documents, re-ingest the stale subtree, then eval.',
  startId: 'page',
  startMetrics: BASE,
  nodes: {
    page: {
      text: '09:12 Saturday. PagerDuty: support-bot quotes old prices. On-call doc says the bot is plain RAG over the docs site. First move?',
      choices: [
        { label: 'Read three sample answers and diff them against current docs', delta: {}, note: 'Three failing transcripts quote a 2025 pricing document that no longer exists.', next: 'found-stale' },
        { label: 'Restart everything, it is probably transient', delta: {}, note: 'Full restart. Nothing changes. You burned 20 minutes and the queue grew.', next: 'found-stale' },
        { label: 'Blame the model and roll back last week’s prompt change', delta: { faithfulness: -0.05 }, note: 'Prompt rollback shipped blind. Complaints continue — the prompt was never the problem.', next: 'found-stale' },
      ],
    },
    'found-stale': {
      text: 'Confirmed: the index still serves the retired 2025 pricing document, and the replacement was never ingested. Docs shipped a redesign Friday at 6pm. What now?',
      choices: [
        { label: 'Re-ingest just the /pricing subtree right away', delta: { recallAtK: 0.2 }, note: 'Targeted re-crawl of /pricing finishes in minutes. Updated documents are in the index.', next: 'partial-fix' },
        { label: 'Kick off a full re-crawl of the whole docs site', delta: { recallAtK: 0.15, latencyMs: 400 }, note: 'Full crawl queued — 40 minutes ETA. Index churn spikes latency meanwhile.', next: 'full-recrawl' },
        { label: 'Delete the stale URLs from the index manually', delta: { recallAtK: -0.05 }, note: 'Stale documents are gone — but the new content is missing too, so answers get worse.', next: 'worse' },
      ],
    },
    'partial-fix': {
      text: 'Pricing queries improve, but other product areas still answer oddly. Keep digging or declare victory?',
      choices: [
        { label: 'Sample answers across all product areas for the same failure', delta: {}, note: 'You find two more subtrees skipped by the same redesign migration.', next: 'scope-full' },
        { label: 'Close the ticket as fixed and go back to bed', delta: { faithfulness: -0.1 }, note: 'The other areas keep hallucinating from gaps. Monday you are paged twice as hard.', next: 'burned-monday' },
      ],
    },
    'full-recrawl': {
      text: 'The full crawl is 30 minutes from done. Support asks for an ETA you can actually promise.',
      choices: [
        { label: 'Give a conservative ETA and post it in the incident channel', delta: { faithfulness: 0.05 }, note: 'Clear comms calm everyone down. Trust survives the outage.', next: 'crawl-done' },
        { label: 'Say “any minute now” and hope', delta: { faithfulness: -0.1 }, note: 'Three false ETAs later, stakeholders stop believing status updates.', next: 'crawl-done' },
      ],
    },
    'scope-full': {
      text: 'Two more broken subtrees confirmed. Same fix will work — run it?',
      choices: [
        { label: 'Re-ingest each broken subtree, then verify with spot checks', delta: { recallAtK: 0.15, faithfulness: 0.15 }, note: 'All gaps closed. Spot-check pass shows grounded answers everywhere.', next: 'verify' },
        { label: 'Bulk re-ingest everything to be safe', delta: { recallAtK: 0.18, costUsdPer1k: 3, latencyMs: 600 }, note: 'Works, but the bill triples for content nobody asked about.', next: 'verify' },
      ],
    },
    worse: {
      text: 'Answers are now confidently wrong from an even smaller index. Leadership wants an update.',
      choices: [
        { label: 'Admit the delete made it worse and restore from snapshot while re-ingesting', delta: { recallAtK: 0.25, faithfulness: 0.1 }, note: 'Honest rollback. Snapshot restores coverage; targeted ingest brings freshness back.', next: 'verify' },
        { label: 'Quietly wait for the nightly crawl to fix it', delta: { faithfulness: -0.15, latencyMs: 200 }, note: 'Six more hours of bad answers. The postmortem writes itself, badly.', next: 'burned-monday' },
      ],
    },
    'burned-monday': {
      text: 'Monday standup is a bloodbath. The gap you left open caused customer-visible wrong answers all weekend.',
      verdict: { title: 'Incident prolonged', grade: 'C', takeaway: 'Half-fixed incidents fail twice. Close the loop or escalate before sleeping.' },
    },
    'crawl-done': {
      text: 'Crawl completes. Coverage restored, but you never verified whether answers actually improved.',
      choices: [
        { label: 'Run a golden-question eval against the fresh index', delta: { faithfulness: 0.1 }, note: 'Eval suite passes: 94% grounded. You close the incident with evidence.', next: 'verified-close' },
        { label: 'Trust the green crawl logs and close', delta: {}, note: 'Logs were green last time too. You get paged Thursday for the same class of bug.', next: 'thursday-boogaloo' },
      ],
    },
    verify: {
      text: 'Fixes are in. Before closing: how do you make this not happen again?',
      choices: [
        { label: 'Add a freshness check: alert when indexed docs diverge from source sitemaps', delta: { faithfulness: 0.1 }, note: 'New detector would have caught tonight in minutes instead of hours.', next: 'verified-close' },
        { label: 'Write the runbook and move on', delta: {}, note: 'Solid runbook — but the detector stays missing until the next redesign.', next: 'verified-close' },
      ],
    },
    'thursday-boogaloo': {
      text: 'Thursday, 2am: same pager tone. The un-verified fix had silently rotted.',
      verdict: { title: 'Fixed, then unfixed', grade: 'B', takeaway: 'A fix without verification is just a hypothesis with good PR.' },
    },
    'verified-close': {
      text: 'Incident closed with eval evidence and a prevention step. Postmortem scheduled.',
      verdict: { title: 'Clean resolution', grade: 'A', takeaway: 'Verify with evals, communicate honestly, prevent recurrence. That is the whole job.' },
    },
  },
}

const badChunk: IncidentGraph = {
  id: 'bad-chunk',
  title: 'Split refund table',
  blurb: 'A policy table is sliced across chunks with zero overlap. Rechunk, do not prompt harder.',
  classLabel: 'Bad chunk / overlap',
  hint1: 'If a table row is missing, the slice probably split it.',
  hint2: 'Zero overlap with an exception in the next chunk is chunking, not prompting.',
  reveal: 'Rechunk ~400 with overlap and prove it with boundary questions.',
  startId: 'page',
  startMetrics: { recallAtK: 0.62, faithfulness: 0.48, latencyMs: 700, costUsdPer1k: 1.2 },
  nodes: {
    page: {
      text: 'Refund bot cites “over $50 needs a manager” and drops the enterprise exception in the next paragraph. Tickets spike after a chunking “optimization.” First look?',
      choices: [
        { label: 'Inspect chunk boundaries around the refund table', note: 'Chunks are 800 tokens with 0 overlap. The exception lives in the following chunk.', next: 'split' },
        { label: 'Raise top-k so more neighbor chunks come back', delta: { recallAtK: 0.08, faithfulness: -0.08, costUsdPer1k: 1.5 }, note: 'k=20 pulls the exception sometimes and also pulls three other products.', next: 'k-bandaid' },
        { label: 'Add “read the full policy” to the system prompt', delta: { faithfulness: -0.05 }, note: 'The model cannot read a clause that never entered context.', next: 'prompt-fail' },
      ],
    },
    split: {
      text: 'Confirmed split: header in chunk A, exception in chunk B, overlap 0. What do you ship?',
      choices: [
        { label: 'Rechunk ~400 tokens with ~80 overlap and re-index', delta: { recallAtK: 0.12, faithfulness: 0.18 }, note: 'Table rows now co-occur. Golden refund questions start passing.', next: 'eval' },
        { label: 'Hand-merge those two chunks in the index and move on', delta: { faithfulness: 0.1 }, note: 'This table is fixed. The next policy document splits the same way tomorrow.', next: 'fragile' },
        { label: 'Jump to 2k chunks so the whole document fits, still no overlap', delta: { recallAtK: -0.08, latencyMs: 400 }, note: 'The table fits, but retrieval now returns giant blobs and ranking gets mushy.', next: 'too-big' },
      ],
    },
    'k-bandaid': {
      text: 'Some answers now include the exception, many do not, and faithfulness is worse. Still think k is the lever?',
      choices: [
        { label: 'Stop. Inspect chunking and add overlap', delta: { faithfulness: 0.15 }, note: 'You abandon the k hack and fix the split.', next: 'eval' },
        { label: 'Push k to 40 and hope the right row appears', delta: { faithfulness: -0.12, costUsdPer1k: 3, latencyMs: 500 }, note: 'Context is a junk drawer. The model cites three refund policies at once.', next: 'prompt-fail' },
      ],
    },
    'too-big': {
      text: 'Giant chunks “contain” the table and also a changelog, an FAQ, and a banner. Ranking is lost.',
      choices: [
        { label: 'Back out. Smaller chunks plus overlap, then eval', delta: { recallAtK: 0.15, faithfulness: 0.16, latencyMs: -300 }, note: 'You take the real fix instead of hiding the split in a bigger bag.', next: 'eval' },
        { label: 'Ship the 2k chunks because the table is technically intact', note: 'Next week every answer is a soup of unrelated sections.', next: 'prompt-fail' },
      ],
    },
    eval: {
      text: 'New index is up. How do you prove the table is whole before closing?',
      choices: [
        { label: 'Run a labeled set of table-row questions plus a split-boundary probe', delta: { faithfulness: 0.1 }, note: 'Probes pass. You add a chunk-overlap check to ingest.', next: 'win' },
        { label: 'Spot-check one refund chat and close', note: 'One chat passed. The next SKU table is still split.', next: 'fragile' },
      ],
    },
    fragile: {
      text: 'You fixed a symptom by hand. The ingest path still emits zero-overlap splits.',
      verdict: { title: 'One table, next fire', grade: 'B', takeaway: 'Hand-merged chunks rot. Overlap belongs in the ingest job, not in a hotfix.' },
    },
    'prompt-fail': {
      text: 'The model is still missing clauses that never landed in the window. Leadership hears “we prompted it harder.”',
      verdict: { title: 'Prompted the gap', grade: 'C', takeaway: 'If a fact is split across chunks with no overlap, no prompt recovers it. Fix chunking.' },
    },
    win: {
      text: 'Boundary probes pass and ingest now refuses zero-overlap splits.',
      verdict: { title: 'Table held together', grade: 'A', takeaway: 'Chunk size and overlap are a retrieval contract. Prove it with boundary questions.' },
    },
  },
}

const embeddingMismatch: IncidentGraph = {
  id: 'embedding-mismatch',
  title: 'Upgrade that forgot the index',
  blurb: 'Query embedder and index embedder drifted. Re-embed; do not tune ANN on the wrong space.',
  classLabel: 'Embedding mismatch',
  hint1: 'A recall cliff after an embedder upgrade is often two models, not ANN.',
  hint2: 'Compare query model id and dimension to the index before tuning HNSW.',
  reveal: 'Re-embed the corpus with the same model the query uses.',
  startId: 'page',
  startMetrics: { recallAtK: 0.22, faithfulness: 0.58, latencyMs: 650, costUsdPer1k: 1.4 },
  nodes: {
    page: {
      text: 'Overnight recall collapsed after an “embedder upgrade.” ANN is green. Queries still look fine in the playground. First check?',
      choices: [
        { label: 'Compare query embedding model id and dimension to the index', note: 'Queries are 1024-d from model B. The index is 384-d from model A. Cosine is noise.', next: 'caught' },
        { label: 'Raise HNSW efSearch and rebuild the graph', delta: { latencyMs: 300 }, note: 'You spent an hour tuning ANN in the wrong vector space. Recall does not move.', next: 'ann-waste' },
        { label: 'Add HyDE so queries are “richer”', delta: { costUsdPer1k: 2, latencyMs: 400 }, note: 'HyDE writes a paragraph, then embeds it with the new model into the old index. Still noise.', next: 'hyde' },
      ],
    },
    caught: {
      text: 'Mismatch confirmed. Query model ≠ indexed model. What ships tonight?',
      choices: [
        { label: 'Re-embed the corpus with the query model, swap the collection, run goldens', delta: { recallAtK: 0.45, costUsdPer1k: 2 }, note: 'One collection, one model. Goldens recover to last week’s recall.', next: 'eval' },
        { label: 'Keep both collections and embed each query twice “just in case”', delta: { costUsdPer1k: 4, latencyMs: 500 }, note: 'You now have two spaces and no owner. On-call cannot tell which hit is real.', next: 'split-brain' },
        { label: 'Project 1024-d queries down to 384 with a random matrix to reuse the index', delta: { recallAtK: -0.05 }, note: 'The projection is not the old model. Neighbors are still wrong.', next: 'ann-waste' },
      ],
    },
    'ann-waste': {
      text: 'ANN knobs cannot fix a space that does not match. You still have a choice.',
      choices: [
        { label: 'Stop tuning. Re-embed with the live query model', delta: { recallAtK: 0.4 }, note: 'You waste a night of knobs, then do the real work.', next: 'eval' },
        { label: 'Declare ANN “broken” and switch the app to keyword-only', delta: { recallAtK: 0.1, faithfulness: -0.1 }, note: 'Keyword saves a few SKUs and loses every paraphrased question.', next: 'keyword' },
      ],
    },
    hyde: {
      text: 'HyDE made the traces prettier and the neighbors worse.',
      choices: [
        { label: 'Drop HyDE. Align models and re-embed', delta: { recallAtK: 0.4, costUsdPer1k: -1 }, note: 'The extra generation was hiding a one-line config bug.', next: 'eval' },
        { label: 'Ship HyDE because the demo paragraph looks smart', note: 'Cost doubles. Recall stays on the floor.', next: 'keyword' },
      ],
    },
    eval: {
      text: 'New collection is live. How do you stop this class of bug?',
      choices: [
        { label: 'Store model id + dim on the collection and fail queries on mismatch', delta: { faithfulness: 0.08 }, note: 'Startup now refuses to search the wrong space. You close with a detector.', next: 'win' },
        { label: 'Write a wiki document titled “remember to re-embed”', note: 'The next intern upgrades the client library and triggers another alert.', next: 'split-brain' },
      ],
    },
    'split-brain': {
      text: 'Two spaces, one product, no single source of truth.',
      verdict: { title: 'Two indexes, no owner', grade: 'B', takeaway: 'One query model, one collection, one stored model id. Dual-embed is not a rollback plan.' },
    },
    keyword: {
      text: 'You hid an embedding bug behind a lexical fallback and called it resilience.',
      verdict: { title: 'Wrong space, wrong story', grade: 'C', takeaway: 'If query vectors and index vectors are different models, ANN recall is a coin flip. Re-embed.' },
    },
    win: {
      text: 'Goldens match last week. Mismatch is now a hard error, not a vibe.',
      verdict: { title: 'Same model both sides', grade: 'A', takeaway: 'Embedder upgrades are index migrations. Check dim and model id before you tune ANN.' },
    },
  },
}

const kSize: IncidentGraph = {
  id: 'k-size',
  title: 'k=50 for safety',
  blurb: 'k too large dumps junk; k too small misses. Measure recall vs faithfulness, then rerank.',
  classLabel: 'k too small / large',
  hint1: 'k that is too small misses; k that is huge drowns the window.',
  hint2: 'Watch faithfulness and cost together, not recall alone.',
  reveal: 'Retrieve wide enough, rerank down to a tight k, then re-eval.',
  startId: 'page',
  startMetrics: { recallAtK: 0.78, faithfulness: 0.41, latencyMs: 1400, costUsdPer1k: 4.5 },
  nodes: {
    page: {
      text: 'Faithfulness cratered after on-call set k=50 “to be safe.” Answers now mix four products. Recall looks great on the dashboard. First move?',
      choices: [
        { label: 'Plot recall@k against faithfulness on a labeled set', note: 'Recall saturates at k=8. Faithfulness dies after k=12 as junk fills the window.', next: 'curve' },
        { label: 'Push k to 80 so we “cannot miss”', delta: { recallAtK: 0.04, faithfulness: -0.12, costUsdPer1k: 3, latencyMs: 600 }, note: 'The window is a collage. The model cites two SKUs in one sentence.', next: 'too-big' },
        { label: 'Drop to k=1 to restore purity', delta: { recallAtK: -0.25, faithfulness: 0.12 }, note: 'Answers that hit are clean. Half the questions miss the only relevant chunk.', next: 'too-small' },
      ],
    },
    curve: {
      text: 'The curve is the diagnosis. What config do you ship?',
      choices: [
        { label: 'Retrieve k=30, rerank to 8, eval both metrics', delta: { recallAtK: 0.05, faithfulness: 0.22, costUsdPer1k: 1, latencyMs: 200 }, note: 'Rerank keeps the tail for recall and the window small for faithfulness.', next: 'eval' },
        { label: 'Hard-cap k=8 with no rerank', delta: { faithfulness: 0.15, recallAtK: -0.08 }, note: 'Faithfulness recovers. Two long-tail docs never enter the race.', next: 'cap-only' },
        { label: 'Leave k=50 and add “ignore irrelevant context” to the prompt', delta: { faithfulness: -0.05 }, note: 'The model still quotes the loudest junk chunk.', next: 'too-big' },
      ],
    },
    'too-small': {
      text: 'k=1 is a single bet. Support already found questions it loses.',
      choices: [
        { label: 'Widen retrieve, rerank down, measure both axes', delta: { recallAtK: 0.2, faithfulness: 0.08 }, note: 'You treat k as two numbers: candidates vs context.', next: 'eval' },
        { label: 'Ship k=1 because the demos look clean', note: 'Demo set was the head. Tail queries fail in production.', next: 'lose' },
      ],
    },
    'too-big': {
      text: 'The window is a junk drawer. Stakeholders still like the recall chart.',
      choices: [
        { label: 'Show the faithfulness plot and cut context with a rerank', delta: { faithfulness: 0.2, costUsdPer1k: -2 }, note: 'You trade a pretty recall number for answers that stay on one product.', next: 'eval' },
        { label: 'Ship k=80 because recall is the KPI on the wall', note: 'Customers get mashups. The KPI was the wrong one.', next: 'lose' },
      ],
    },
    'cap-only': {
      text: 'Hard cap helped. Long-tail misses remain. Close or finish the job?',
      choices: [
        { label: 'Add a rerank over a wider retrieve and re-run goldens', delta: { recallAtK: 0.1 }, note: 'Head and tail both hold. You close on two metrics, not one.', next: 'win' },
        { label: 'Close on the cap. Long-tail can wait', note: 'You fixed the dump and left the misses.', next: 'mid' },
      ],
    },
    eval: {
      text: 'New k plus rerank is in staging. Last gate?',
      choices: [
        { label: 'Publish recall and faithfulness on the same eval, then cut over', delta: { faithfulness: 0.08 }, note: 'Both numbers are in the incident channel. You close on evidence.', next: 'win' },
        { label: 'Cut over because latency looks fine', note: 'You never re-checked faithfulness on the new pair.', next: 'mid' },
      ],
    },
    mid: {
      text: 'Better than k=50, but you optimized one axis and shrugged at the other.',
      verdict: { title: 'One metric closed', grade: 'B', takeaway: 'k is a trade. Report recall and faithfulness together or you will overfit the dashboard.' },
    },
    lose: {
      text: 'You picked a k by vibe. Production picked the failure mode you ignored.',
      verdict: { title: 'k by folklore', grade: 'C', takeaway: 'k too small misses; k too large poisons. Plot both curves, then rerank.' },
    },
    win: {
      text: 'Retrieve wide, context tight, both metrics in the close notes.',
      verdict: { title: 'k with a rerank', grade: 'A', takeaway: 'Candidates and context are different k. Measure both, then cut over.' },
    },
  },
}

const hybridRrf: IncidentGraph = {
  id: 'hybrid-rrf',
  title: 'Nimbus-4 never retrieves',
  blurb: 'Hybrid RRF drowned a new SKU in weather docs. Trace BM25 vs dense vs fused.',
  classLabel: 'Hybrid / RRF wreck',
  hint1: 'Codes and rare tokens are BM25’s job; paraphrase is vectors.',
  hint2: 'If you fused raw scores, you compared incomparable units.',
  reveal: 'Run dense and sparse, fuse with RRF, then check the rare-term queries.',
  startId: 'page',
  startMetrics: { recallAtK: 0.44, faithfulness: 0.52, latencyMs: 1100, costUsdPer1k: 2.2 },
  nodes: {
    page: {
      text: 'Hybrid launched at noon. New SKU “Nimbus-4” never appears in answers. “Nimbus” weather FAQs do. First look?',
      choices: [
        { label: 'Pull one trace: BM25 hits, dense hits, RRF fused list', note: 'BM25 ranks weather docs 1–8. Dense has the SKU at 3. Equal-weight RRF buries it at 22.', next: 'trace' },
        { label: 'Turn hybrid off and go dense-only', delta: { recallAtK: 0.08 }, note: 'Nimbus-4 returns. Exact error codes from the runbook now miss.', next: 'dense-only' },
        { label: 'Boost BM25 k because lexical should own product names', delta: { recallAtK: -0.1 }, note: 'More weather. The SKU still loses the fusion.', next: 'more-bm25' },
      ],
    },
    trace: {
      text: 'The wreck is fusion, not “hybrid is bad.” What do you change?',
      choices: [
        { label: 'Lower BM25 weight on this query class and add a SKU analyzer', delta: { recallAtK: 0.22, faithfulness: 0.12 }, note: 'Hyphenated SKUs match. Weather drops out of the top 8.', next: 'eval' },
        { label: 'Set RRF k=60 so the dense hit can climb', delta: { recallAtK: 0.05, faithfulness: -0.08, latencyMs: 300 }, note: 'The SKU enters. So do 40 weakly related paragraphs.', next: 'wide-rrf' },
        { label: 'Delete the weather docs from the corpus', delta: { recallAtK: 0.1 }, note: 'SKU is safe. You also deleted the actual weather product line.', next: 'deleted' },
      ],
    },
    'dense-only': {
      text: 'Dense saved the SKU and dropped the error-code runbook. Still the plan?',
      choices: [
        { label: 'Restore hybrid. Fix weights from traces, then eval both query types', delta: { recallAtK: 0.15 }, note: 'You keep lexical for codes and dense for new names.', next: 'eval' },
        { label: 'Ship dense-only and tell lexical to wait for v2', note: 'Support’s error-code queries fail until v2, which is not tonight.', next: 'lose' },
      ],
    },
    'more-bm25': {
      text: 'More BM25 made the weather problem louder.',
      choices: [
        { label: 'Go back to traces and retune fusion, not volume', delta: { recallAtK: 0.18 }, note: 'You stop adding fuel and change the mix.', next: 'eval' },
        { label: 'Keep boosting BM25 until the SKU appears', note: 'It never does. Weather owns the token.', next: 'lose' },
      ],
    },
    'wide-rrf': {
      text: 'Huge RRF k is a blunt instrument. Finish or ship the dump?',
      choices: [
        { label: 'Tighten k, retune weights, add the SKU analyzer', delta: { faithfulness: 0.12, latencyMs: -200 }, note: 'Fusion is a recipe again, not a firehose.', next: 'eval' },
        { label: 'Ship RRF k=60 because the SKU is “in there somewhere”', note: 'It is in there with a lot of weather.', next: 'deleted' },
      ],
    },
    eval: {
      text: 'New fusion is in staging. What evidence closes this?',
      choices: [
        { label: 'Eval SKU names, error codes, and paraphrases as three slices', delta: { faithfulness: 0.08 }, note: 'All three slices pass. You add a fusion trace to the runbook.', next: 'win' },
        { label: 'Eval only Nimbus-4 and close', note: 'The SKU passes. Error codes regress on Monday.', next: 'deleted' },
      ],
    },
    deleted: {
      text: 'You won the demo query and wounded another class.',
      verdict: { title: 'Fusion by deletion', grade: 'B', takeaway: 'Do not delete a corpus to hide a bad RRF mix. Trace each retriever, then weight.' },
    },
    lose: {
      text: 'You treated hybrid as an on/off switch instead of a mix.',
      verdict: { title: 'Killed a retriever', grade: 'C', takeaway: 'When RRF wrecks a class, read BM25 vs dense vs fused. Do not disable a side blind.' },
    },
    win: {
      text: 'SKU names and error codes both retrieve. Traces live in the runbook.',
      verdict: { title: 'RRF with a recipe', grade: 'A', takeaway: 'Hybrid fails in the fusion. Debug each list, then the mix, then eval both query types.' },
    },
  },
}

const aclLeak: IncidentGraph = {
  id: 'acl-leak',
  title: 'Customer B’s contract',
  blurb: 'Another tenant’s doc hit the context window. Filter at retrieve, not in the prompt.',
  classLabel: 'ACL leak at retrieve',
  hint1: 'Permissions belong in retrieval, not in a prompt that can be ignored.',
  hint2: 'If the chunk was retrieved, the model can leak it.',
  reveal: 'Filter by ACL at retrieve time so forbidden chunks never enter context.',
  startId: 'page',
  startMetrics: { recallAtK: 0.7, faithfulness: 0.66, latencyMs: 800, costUsdPer1k: 1.6 },
  nodes: {
    page: {
      text: 'Sev1. Customer A’s copilot quoted a clause from Customer B’s contract. The generate prompt says “do not mention other tenants.” First move?',
      choices: [
        { label: 'Check whether ACL filters run at retrieve or only in the prompt', note: 'Filter is a system-prompt line. Retrieval is a shared collection with optional tenant metadata.', next: 'found' },
        { label: 'Strengthen the prompt: never reveal other companies', delta: { faithfulness: -0.08 }, note: 'The chunk is still in context. The model cites it again, just without the company name.', next: 'prompt' },
        { label: 'Delete the chat transcript and hope they did not screenshot it', note: 'The leak path is still live. Two more tenants hit it while you scrub logs.', next: 'prompt' },
      ],
    },
    found: {
      text: 'Shared index, prompt-only ACL. What do you ship before anything else?',
      choices: [
        { label: 'Retrieve-time tenant filter plus deny if metadata is missing', delta: { recallAtK: -0.05, faithfulness: 0.1 }, note: 'Other-tenant chunks never enter the window. Missing ACL is a miss, not a leak.', next: 'audit' },
        { label: 'Generate, then redact other tenant names with a regex', delta: {}, note: 'Regex misses a table that never says the name. The clause is still unique.', next: 'prompt' },
        { label: 'Split to per-tenant indexes later; prompt-filter tonight', note: '“Later” is not a containment step. The next query still leaks.', next: 'prompt' },
      ],
    },
    audit: {
      text: 'Filter is in. Are you done?',
      choices: [
        { label: 'Audit recent queries for cross-tenant hits, rotate exposed docs, write the postmortem', delta: { faithfulness: 0.08 }, note: 'You treat this as a breach: scope, contain, notify. Detector stays on.', next: 'win' },
        { label: 'Close once your own test tenant looks clean', note: 'You contained the path and skipped blast radius.', next: 'mid' },
      ],
    },
    prompt: {
      text: 'The model still saw the chunk. Prompt walls are not ACL.',
      choices: [
        { label: 'Halt. Filter at retrieve, then audit', delta: { faithfulness: 0.12 }, note: 'You stop arguing with a model that already read the secret.', next: 'audit' },
        { label: 'Ship the stronger prompt and a redactor', note: 'Legal asks how a prompt is an access-control layer. It is not.', next: 'lose' },
      ],
    },
    mid: {
      text: 'The hole is closed for new queries. You never measured who already drank.',
      verdict: { title: 'Contained, not scoped', grade: 'B', takeaway: 'Retrieve-time ACL is the fix. A leak still needs an audit of who already saw the chunk.' },
    },
    lose: {
      text: 'You asked the model to keep a secret you handed it.',
      verdict: { title: 'Prompt as ACL', grade: 'C', takeaway: 'Authorization belongs at retrieve. If a forbidden chunk enters context, the leak already happened.' },
    },
    win: {
      text: 'Cross-tenant hits are zero on the audit. Missing ACL fails closed.',
      verdict: { title: 'Filter at retrieve', grade: 'A', takeaway: 'Tenant filters run before similarity, not after generation. Missing metadata is a deny.' },
    },
  },
}

const junkContext: IncidentGraph = {
  id: 'junk-context',
  title: 'Forum post vs 2026 docs',
  blurb: 'Recall is healthy; a stale forum post still wins the window. Filter junk before generate.',
  classLabel: 'Faithfulness / junk context',
  hint1: 'Faithfulness can look high while the answer is still wrong.',
  hint2: 'The model is faithful to junk if junk is what you retrieved.',
  reveal: 'Drop irrelevant chunks, or the generator will quote them confidently.',
  startId: 'page',
  startMetrics: { recallAtK: 0.82, faithfulness: 0.38, latencyMs: 950, costUsdPer1k: 2.0 },
  nodes: {
    page: {
      text: 'Recall looks healthy. Answers cite a 2023 forum post that contradicts the 2026 docs. Users call it a hallucination. First check?',
      choices: [
        { label: 'Inspect the retrieved set: source type, recency, contradiction', note: 'Top hit is a forum guess. The official doc is chunk 6. Both enter the window.', next: 'inspect' },
        { label: 'Lower temperature so the model “makes this up less”', delta: { faithfulness: -0.04 }, note: 'It now copies the forum post more faithfully. Still wrong.', next: 'temp' },
        { label: 'Add “only use provided context” and call it grounded', note: 'The forum post is provided context. The instruction blesses the junk.', next: 'temp' },
      ],
    },
    inspect: {
      text: 'Junk is winning retrieval, not the sampler. What do you change?',
      choices: [
        { label: 'Filter or rerank by authority and recency, require citations, eval faithfulness', delta: { faithfulness: 0.28, recallAtK: -0.06 }, note: 'Forum posts drop out. Answers cite the 2026 doc with a URL.', next: 'eval' },
        { label: 'Delete the forum space from the corpus tonight', delta: { recallAtK: -0.12, faithfulness: 0.15 }, note: 'This incident dies. So does the one product that only lives in that space.', next: 'delete' },
        { label: 'Stuff the official doc into every prompt as a prefix', delta: { costUsdPer1k: 4, latencyMs: 400 }, note: 'Cost explodes. The forum post still sneaks in below the prefix.', next: 'prefix' },
      ],
    },
    temp: {
      text: 'Sampler knobs do not un-retrieve a bad chunk.',
      choices: [
        { label: 'Leave temperature alone. Filter junk, cite, eval', delta: { faithfulness: 0.25 }, note: 'You treat this as a retrieval quality bug, which it is.', next: 'eval' },
        { label: 'Ship temperature 0 and the grounded prompt', note: 'Confident, cited, still the forum post.', next: 'lose' },
      ],
    },
    prefix: {
      text: 'The prefix is an expensive lucky charm.',
      choices: [
        { label: 'Drop the prefix. Authority filter + citations', delta: { costUsdPer1k: -3, faithfulness: 0.2 }, note: 'You stop paying to ignore junk and stop retrieving it instead.', next: 'eval' },
        { label: 'Keep the prefix forever', note: 'The bill is the new incident.', next: 'delete' },
      ],
    },
    eval: {
      text: 'Filter is in. How do you prove faithfulness, not just a nicer demo?',
      choices: [
        { label: 'Run a contradiction set: forum vs docs, require citation match', delta: { faithfulness: 0.1 }, note: 'Contradiction items pass. You add a junk-source rate to the eval board.', next: 'win' },
        { label: 'Trust the first cited answer you see', note: 'Demo passed. The next forum thread still ranks.', next: 'delete' },
      ],
    },
    delete: {
      text: 'You used a machete on a ranking problem.',
      verdict: { title: 'Deleted the neighborhood', grade: 'B', takeaway: 'Junk in the window is a ranking and citation problem. Deleting a source is a last resort.' },
    },
    lose: {
      text: 'The model was faithful to garbage.',
      verdict: { title: 'Grounded in junk', grade: 'C', takeaway: 'High recall with junk context is still a faithfulness incident. Filter before generate.' },
    },
    win: {
      text: 'Contradiction eval is green. Forum guesses no longer outrank docs.',
      verdict: { title: 'Cited the 2026 doc', grade: 'A', takeaway: 'Faithfulness starts at what you retrieve. Authority, recency, and citations beat temperature.' },
    },
  },
}

const costSlo: IncidentGraph = {
  id: 'cost-slo',
  title: 'Black Friday p95',
  blurb: 'k=40 plus full rerank and no cache blew the SLO. Budget the pipeline, do not buy GPUs first.',
  classLabel: 'Cost / latency SLO',
  hint1: 'Find which stage ate the budget before you cut quality blindly.',
  hint2: 'Cache repeats, shrink k, rerank less — then confirm goldens still pass.',
  reveal: 'Trace retrieve vs rerank vs generate, cut the expensive stage, re-eval.',
  startId: 'page',
  startMetrics: { recallAtK: 0.8, faithfulness: 0.72, latencyMs: 6200, costUsdPer1k: 18 },
  nodes: {
    page: {
      text: 'Black Friday. p95 is 6.2s against a 1.5s SLO. Cost is 12× last week. Pipeline: k=40, cross-encoder on all hits, no cache. First look?',
      choices: [
        { label: 'Break latency and cost into retrieve, rerank, generate', note: 'Rerank is 3.8s. Generate is 1.1s. Retrieve is fine. Repeat queries are 40% of traffic.', next: 'trace' },
        { label: 'Buy bigger GPU nodes so rerank “fits”', delta: { costUsdPer1k: 8, latencyMs: -800 }, note: 'p95 is 5.4s and the bill is worse. The graph did not change.', next: 'gpus' },
        { label: 'Skip retrieval and answer from the model to hit the SLO', delta: { latencyMs: -4000, recallAtK: -0.5, faithfulness: -0.35, costUsdPer1k: -4 }, note: 'Fast, cheap, ungrounded. Pricing answers go feral.', next: 'no-rag' },
      ],
    },
    trace: {
      text: 'You know the budget. What ships before midnight?',
      choices: [
        { label: 'Cache frequent queries, retrieve k=15, rerank top 15 to 5', delta: { latencyMs: -4200, costUsdPer1k: -12, recallAtK: -0.04 }, note: 'p95 is 1.2s. Goldens hold. Cache takes the repeat 40%.', next: 'eval' },
        { label: 'Drop rerank entirely and leave k=40', delta: { latencyMs: -3500, costUsdPer1k: -8, faithfulness: -0.18 }, note: 'SLO is green. Mashup answers come back.', next: 'no-rerank' },
        { label: 'Keep the graph, add a “please be faster” flag on the reranker', note: 'There is no such flag. You lost 20 minutes.', next: 'gpus' },
      ],
    },
    gpus: {
      text: 'Hardware did not rewrite the pipeline.',
      choices: [
        { label: 'Stop scaling. Cache + smaller k + tighter rerank', delta: { latencyMs: -4000, costUsdPer1k: -14 }, note: 'The SLO yields to a smaller graph, not a larger box.', next: 'eval' },
        { label: 'Keep buying nodes until p95 lucks under 1.5s', note: 'Finance escalates the spend before the SLO does.', next: 'no-rag' },
      ],
    },
    'no-rerank': {
      text: 'You bought latency with faithfulness. Still close?',
      choices: [
        { label: 'Restore a small rerank over a smaller retrieve, add cache', delta: { faithfulness: 0.16, latencyMs: 400 }, note: 'You keep the SLO and the ranking.', next: 'eval' },
        { label: 'Ship no-rerank because the SLO dashboard is green', note: 'The SLO dashboard is not the product.', next: 'lose' },
      ],
    },
    eval: {
      text: 'p95 and cost look good in staging. Last check?',
      choices: [
        { label: 'Re-run goldens plus a cache-hit/miss latency split, then cut over', delta: { faithfulness: 0.05 }, note: 'Miss path still under SLO. Hit path is cheap. You close with both.', next: 'win' },
        { label: 'Cut over on the happy-path number only', note: 'Cache misses still blow the SLO for new queries.', next: 'mid' },
      ],
    },
    'no-rag': {
      text: 'You made the system fast by taking away retrieval.',
      verdict: { title: 'SLO without RAG', grade: 'C', takeaway: 'Do not delete retrieve to hit a latency SLO. Budget the stages; cache and shrink k.' },
    },
    mid: {
      text: 'Average looks fine. The miss path still triggers on-call alerts.',
      verdict: { title: 'Cached the demo', grade: 'B', takeaway: 'Quote p95 on cache hit and miss. A cache that only warms the demo is not an SLO fix.' },
    },
    lose: {
      text: 'Latency won, answers lost.',
      verdict: { title: 'Fast mashups', grade: 'C', takeaway: 'Cost/latency work is still RAG work. Keep a small rerank and a cache, not a hope.' },
    },
    win: {
      text: 'p95 is under SLO on hit and miss. Goldens still pass. The bill is back.',
      verdict: { title: 'Budgeted the pipeline', grade: 'A', takeaway: 'Trace retrieve vs rerank vs generate. Cache repeats, shrink k, rerank less. Then re-eval.' },
    },
  },
}

export const INCIDENT_CATALOG: IncidentGraph[] = [
  staleIndex,
  badChunk,
  embeddingMismatch,
  kSize,
  hybridRrf,
  aclLeak,
  junkContext,
  costSlo,
]

export function getIncident(id: string | undefined): IncidentGraph | undefined {
  if (!id) return undefined
  return INCIDENT_CATALOG.find((g) => g.id === id)
}
