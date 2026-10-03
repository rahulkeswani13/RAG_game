import type { LabDefinition } from '../../content/labs/types'
import type { CorpusBundle } from '../../game/data/corpusStore'
import type { LabEvaluation } from '../../game/engine/labs/types'
import { reviewRecordedRelease } from '../../game/engine/labs/release-review'

/** Diagrams describe exact visible operations, never inferred model attention. */
export function LabCausality({ lab, evaluation, corpus }: {
  lab: LabDefinition
  evaluation: LabEvaluation
  corpus: CorpusBundle
}) {
  const firstHit = evaluation.hits[0]
  const firstRef = firstHit ? corpus.chunkRefs.get(firstHit.id) : undefined
  const nextRef = firstRef ? [...corpus.chunkRefs.values()].find((ref) => ref.docId === firstRef.docId && ref.ordinal === firstRef.ordinal + 1) : undefined
  const nextChunk = nextRef ? corpus.data.documents.find((chunk) => chunk.id === nextRef.id) : undefined
  const isChunkLesson = lab.worldId === 'chunking'
  const isRerankLesson = lab.worldId === 'reranking'
  const hasContextBudget = lab.controls.some((control) => control.id === 'contextBudget')
  const hasContextOrder = lab.resultViews.includes('contextOrder')
  const hasFilter = lab.controls.some((control) => control.id === 'docType' || control.id === 'aclRole' || control.id === 'filterTiming')
  const release = lab.id === 'production.d1.lab' ? reviewRecordedRelease(corpus, `grounded_good:${evaluation.queryId}:baseline`, evaluation.answer?.recordId ?? '') : undefined
  const indexedSearch = lab.resultViews.includes('ivfSearch') ? evaluation.ivfSearch : undefined
  const isFlatScan = lab.id === 'vector-search.d2.lab'
  if (!isChunkLesson && !isRerankLesson && !hasContextBudget && !hasContextOrder && !hasFilter && !release && !indexedSearch && !isFlatScan) return null
  return (
    <section aria-label="What changed in the pipeline" className="grid min-w-0 gap-5 border-y border-line py-4">
      {isFlatScan && <div>
        <h3 className="font-display text-lg font-bold text-hi">Compared vectors and kept results</h3>
        <p className="mt-1 font-ui text-sm leading-relaxed text-mid">This exact flat scan compares every eligible vector before keeping the closest results. Keeping fewer results does not reduce those comparisons.</p>
        <dl className="mt-3 grid grid-cols-2 divide-x divide-line border border-line">
          <div className="min-w-0 p-3"><dt className="font-ui text-xs text-mid">Vectors compared</dt><dd className="mt-1 font-code text-xl text-hi">{evaluation.activeMetrics.eligibleCount ?? 'Unavailable'}</dd></div>
          <div className="min-w-0 p-3"><dt className="font-ui text-xs text-mid">Results kept</dt><dd className="mt-1 font-code text-xl text-hi">{evaluation.hits.length}</dd></div>
        </dl>
      </div>}
      {indexedSearch && <div>
        <h3 className="font-display text-lg font-bold text-hi">Groups searched and neighbors missed</h3>
        <p className="mt-1 font-ui text-sm leading-relaxed text-mid">Selected groups contribute the candidate vectors scored. The count excludes centroid routing and the separate exact scan used as a reference; it is not elapsed time.</p>
        <ol aria-label="Actual index groups" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {indexedSearch.groups.map((group) => <li key={group.id} className={`border p-2 font-code text-xs ${group.selected ? 'border-retrieval text-hi' : 'border-line text-mid'}`}>
            <span className="block">Group {group.id + 1}: {group.candidateCount} vectors</span>
            <span className="mt-1 block font-ui">{group.selected ? 'Scored' : 'Skipped'}</span>
          </li>)}
        </ol>
        <h4 className="mt-4 font-ui text-sm font-semibold text-hi">Exact top-five reference</h4>
        <ol className="mt-2 divide-y divide-line">
          {indexedSearch.exactNeighborIds.map((id, index) => {
            const ref = corpus.chunkRefs.get(id)
            const doc = ref ? corpus.documents.get(ref.docId) : undefined
            const found = evaluation.hits.some((hit) => hit.id === id)
            return <li key={id} className="grid grid-cols-[1.5rem_1fr] gap-2 py-2 font-ui text-sm">
              <span className="font-code text-mid">{index + 1}</span>
              <span className="min-w-0 break-words text-hi">{doc?.title ?? id}<span className={`mt-1 block text-xs ${found ? 'text-evalmint' : 'text-danger'}`}>{found ? 'Found by indexed search' : 'Missed by indexed search'}</span></span>
            </li>
          })}
        </ol>
      </div>}
      {release?.ready && (
        <div>
          <h3 className="font-display text-lg font-bold text-hi">Recorded release sample</h3>
          <p className="mt-1 font-ui text-sm leading-relaxed text-mid">{release.provenance}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[['Current path', release.current], ['Proposed path', release.candidate]].map(([label, sample]) => {
              if (typeof sample !== 'object' || !sample) return null
              return <article key={String(label)} className="min-w-0 border border-line p-3">
                <h4 className="font-ui text-sm font-semibold text-hi">{String(label)}</h4>
                <p className="mt-2 font-code text-sm text-hi">{sample.failedClaims} of {sample.claimCount} reviewed claims lack support</p>
                <p className="mt-2 whitespace-pre-wrap break-words font-ui text-xs leading-relaxed text-mid">{sample.answer}</p>
              </article>
            })}
          </div>
        </div>
      )}
      {hasFilter && (
        <div>
          <h3 className="font-display text-lg font-bold text-hi">Eligible and returned passages</h3>
          <p className="mt-1 font-ui text-sm leading-relaxed text-mid">Eligibility counts passages matching the selected source type and access role before top-k. Returned results also depend on retrieval and where filtering occurs.</p>
          <dl className="mt-3 grid grid-cols-2 divide-x divide-line border border-line">
            <div className="p-3"><dt className="font-ui text-xs text-mid">Eligible in index</dt><dd className="mt-1 font-code text-xl text-hi">{evaluation.activeMetrics.eligibleCount ?? 'Unavailable'}</dd></div>
            <div className="p-3"><dt className="font-ui text-xs text-mid">Returned</dt><dd className="mt-1 font-code text-xl text-hi">{evaluation.hits.length}</dd></div>
          </dl>
        </div>
      )}
      {isChunkLesson && firstHit && (
        <div>
          <h3 className="font-display text-lg font-bold text-hi">Where the text is cut</h3>
          <p className="mt-1 font-ui text-sm leading-relaxed text-mid">These are actual neighboring chunks from {firstHit.title}. Inspect which conditions and labels stay together.</p>
          <div className="mt-3 border border-line">
            <p className="whitespace-pre-wrap break-words p-3 font-ui text-sm leading-relaxed text-hi">{firstHit.text}</p>
            {nextChunk ? <>
              <p className="border-y border-generation/50 bg-generation/5 px-3 py-2 font-ui text-xs font-semibold text-hi">Chunk boundary</p>
              <p className="whitespace-pre-wrap break-words p-3 font-ui text-sm leading-relaxed text-mid">{nextChunk.text}</p>
            </> : <p className="border-t border-line px-3 py-2 font-ui text-xs text-mid">This is the last chunk of this source.</p>}
          </div>
        </div>
      )}
      {isRerankLesson && evaluation.hits.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-bold text-hi">Rank movement</h3>
          <p className="mt-1 font-ui text-sm leading-relaxed text-mid">Compare the initial retrieval position with the returned position. The second pass applies precomputed pair scores; no model runs in your browser.</p>
          <ol className="mt-3 divide-y divide-line">
            {evaluation.hits.slice(0, 5).map((hit, index) => (
              <li key={hit.id} className="grid grid-cols-[4rem_1fr] gap-3 py-2">
                <span className="font-code text-sm tabular-nums text-hi">{hit.retrievalRank} to {index + 1}</span>
                <span className="font-ui text-sm text-mid">{hit.title}<span className="mt-1 block text-xs">{hit.rerankScore === undefined ? 'Not scored again' : 'Recorded pair score applied'}</span></span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {(hasContextBudget || hasContextOrder) && evaluation.hits.length > 0 && (
        <div>
          <h3 className="font-display text-lg font-bold text-hi">Search context placement</h3>
          <p className="mt-1 font-ui text-sm leading-relaxed text-mid">Positions and retained text describe this search preview. They do not measure model attention or change a prerecorded answer.</p>
          <ol className="mt-3 flex flex-wrap gap-1" aria-label="Passage positions in search context">
            {evaluation.hits.map((hit, index) => (
              <li key={hit.id} className={`min-w-11 flex-1 border px-2 py-2 text-center font-code text-xs ${hit.includedText ? 'border-retrieval/50 text-hi' : 'border-line text-mid'}`}>
                <span className="block">{index + 1}</span>
                <span className="mt-1 block font-ui text-xs">{hit.includedText ? 'Retained' : 'Omitted'}</span>
              </li>
            ))}
          </ol>
          {hasContextBudget && evaluation.hits.slice(0, 3).map((hit) => {
            const isPrefix = hit.text.startsWith(hit.includedText)
            const removed = isPrefix ? hit.text.slice(hit.includedText.length) : undefined
            return (
              <details key={hit.id} className="mt-2 border-t border-line py-2">
                <summary className="min-h-11 cursor-pointer py-2 font-ui text-sm font-semibold text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">{hit.title}: inspect budget cut</summary>
                <p className="whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-hi">{hit.includedText || 'No text retained from this passage.'}</p>
                {removed && <>
                  <p className="my-2 border-y border-generation/50 py-2 font-ui text-xs font-semibold text-hi">Budget cut: text below is excluded</p>
                  <p className="whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-mid">{removed}</p>
                </>}
                {!isPrefix && <p className="mt-2 whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-mid">Original passage: {hit.text}</p>}
              </details>
            )
          })}
        </div>
      )}
    </section>
  )
}
