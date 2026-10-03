import type { LabEvaluation } from '../../game/engine/labs/types'

/** Only exact authored inputs, retrieved passages, and retained text are shown. */
export function LabContextOperations({ evaluation }: { evaluation: LabEvaluation }) {
  const history = evaluation.historyRewrite
  const dedup = evaluation.contextDedup
  if (!history && !dedup) return null
  return <section aria-label="Search and context changes" className="grid min-w-0 gap-5 border-y border-line py-4">
    {history && <div>
      <h3 className="font-display text-lg font-bold text-hi">Conversation and search input</h3>
      <p className="mt-1 font-ui text-sm leading-relaxed text-mid">{history.case.provenance.note}</p>
      <ol className="mt-3 divide-y divide-line border border-line">
        {history.case.history.map((turn, index) => <li key={index} className="p-3 font-ui text-sm leading-relaxed text-hi">{turn.text}</li>)}
      </ol>
      <p className="mt-3 font-ui text-sm font-semibold text-hi">Search input sent to retrieval</p>
      <p className="mt-1 break-words font-ui text-sm leading-relaxed text-hi">{history.candidate.searchInput}</p>
      <p className="mt-2 font-ui text-xs leading-relaxed text-mid">The results below come from this input. Compare their source text before answering the follow-up.</p>
    </div>}
    {dedup && <div>
      <h3 className="font-display text-lg font-bold text-hi">Context assembly under one budget</h3>
      <p className="mt-1 font-ui text-sm leading-relaxed text-mid">{dedup.case.provenance.note}</p>
      <p className="mt-2 font-ui text-sm text-hi">Fixed budget: {dedup.run.budgetTokens} whitespace-separated tokens. Removed copies: {dedup.run.duplicateCopiesRemoved}.</p>
      <ol aria-label="Retained context passages" className="mt-3 divide-y divide-line border border-line">
        {dedup.run.includedPassages.map((passage, index) => <li key={`${passage.chunkId}:${passage.copyIndex}`} className="min-w-0 p-3">
          <p className="font-ui text-sm font-semibold text-hi">{index + 1}. {passage.title}{passage.repeatCount > 1 ? ` · Copy ${passage.copyIndex}` : ''}</p>
          <p className="mt-1 font-code text-xs text-mid">{passage.includedTokens} of {passage.tokenCount} tokens retained</p>
          <details className="mt-1">
            <summary className="min-h-11 cursor-pointer py-3 font-ui text-sm text-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-retrieval">Inspect included text and budget cut</summary>
            <p className="whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-hi">{passage.includedText || 'No text retained from this passage.'}</p>
            {passage.includedTokens < passage.tokenCount && <>
              <p className="my-2 border-y border-generation/50 py-2 font-ui text-xs font-semibold text-hi">Budget cut: text below is excluded</p>
              <p className="whitespace-pre-wrap break-words font-ui text-sm leading-relaxed text-mid">{passage.text.slice(passage.includedText.length)}</p>
            </>}
          </details>
        </li>)}
      </ol>
    </div>}
  </section>
}
