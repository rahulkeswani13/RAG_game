import { useProgress } from '../game/state/progress'

const STAGES: { id: string; label: string; sub: string; worldIds: string[] }[] = [
  { id: 'ingest', label: 'INGEST', sub: 'W2 chunking', worldIds: ['chunking'] },
  { id: 'embed', label: 'EMBED', sub: 'W3 embeddings', worldIds: ['embeddings'] },
  { id: 'retrieve', label: 'RETRIEVE', sub: 'W4-5 search', worldIds: ['vector-search', 'hybrid-rrf'] },
  { id: 'rerank', label: 'RERANK', sub: 'W6 rerank', worldIds: ['reranking'] },
  { id: 'generate', label: 'GENERATE', sub: 'W1 + W10', worldIds: ['rag-basics', 'context-eng'] },
  { id: 'eval', label: 'EVAL', sub: 'W8-9 faith', worldIds: ['eval-metrics', 'faithfulness'] },
]

function clearedLen(node: unknown): number {
  const arr = (node as { depthsCleared?: unknown })?.depthsCleared
  return Array.isArray(arr) ? arr.filter((n): n is number => typeof n === 'number').length : 0
}

export function PipelineStrip() {
  const nodes = (useProgress((s) => s.nodes) ?? {}) as Record<string, unknown>
  const stageState = STAGES.map((st) => {
    const cleared = st.worldIds.some((id) => clearedLen((nodes as Record<string, unknown>)[`${id}-core`]) > 0)
    const depthSum = st.worldIds.reduce((acc, id) => acc + clearedLen((nodes as Record<string, unknown>)[`${id}-core`]), 0)
    const isActive = cleared
    const isDone = depthSum >= st.worldIds.length * 3 // 3+ depths average
    return { ...st, isActive, isDone, depthSum }
  })
  const doneCount = stageState.filter((s) => s.isActive).length

  return (
    <div className="border-b border-line bg-base">
      <div className="mx-auto max-w-6xl px-3 py-2 sm:px-4">
        {/* lab ruler header */}
        <div className="flex items-center gap-2 font-code text-[10px] uppercase tracking-widest text-mid">
          <span className="hidden sm:inline">pipeline · index meets query at the store</span>
          <span className="sm:hidden">pipeline</span>
          <span className="ml-auto tabular-nums">
            {doneCount}/{STAGES.length} stages touched
          </span>
        </div>
        <div className="mt-1.5 flex items-stretch gap-1 overflow-x-auto pb-1">
          {stageState.map((st, i) => (
            <div key={st.id} className="flex min-w-0 flex-1 items-stretch gap-1">
              <div
                className={`flex flex-1 flex-col items-center justify-center rounded-sm border px-1.5 py-1.5 text-center sm:px-2 ${st.isDone ? 'border-evalmint bg-evalmint/15' : st.isActive ? 'border-retrieval bg-retrieval/10' : 'border-line bg-raised opacity-60'}`}
              >
                <span className={`font-code text-[10px] font-bold tracking-widest sm:text-xs ${st.isDone ? 'text-evalmint' : st.isActive ? 'text-hi' : 'text-mid'}`}>{st.label}</span>
                <span className="hidden font-code text-[9px] text-mid sm:block">{st.sub}</span>
                <span className={`mt-1 h-0.5 w-6 rounded sm:w-8 ${st.isDone ? 'bg-evalmint' : st.isActive ? 'bg-retrieval' : 'bg-line'}`} aria-hidden />
              </div>
              {i < STAGES.length - 1 && <span className="hidden self-center font-code text-[11px] text-mid sm:inline" aria-hidden>→</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// compact variant for lesson header
export function PipelineMini({ highlight }: { highlight?: string }) {
  const nodes = (useProgress((s) => s.nodes) ?? {}) as Record<string, unknown>
  const validIds = new Set(STAGES.map((s) => s.id))
  const safeHighlight = highlight && validIds.has(highlight) ? highlight : undefined
  const activeId = (() => {
    if (safeHighlight) return safeHighlight
    // pick first incomplete
    for (const st of STAGES) {
      const len = clearedLen((nodes as Record<string, unknown>)[`${st.worldIds[0]}-core`])
      if (len === 0) return st.id
    }
    return STAGES[STAGES.length - 1].id
  })()
  return (
    <div className="flex gap-1 overflow-x-auto">
      {STAGES.map((st) => (
        <span key={st.id} className={`rounded-sm border px-1.5 py-0.5 font-code text-[10px] font-semibold tracking-widest ${st.id === activeId ? 'border-retrieval bg-retrieval text-[#0b0e14]' : 'border-line bg-raised text-mid'}`}>
          {st.label}
        </span>
      ))}
    </div>
  )
}
