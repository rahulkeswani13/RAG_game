export function PipelineDiagram({ active }: { active?: number }) {
  const steps = [
    { k: 'ingest', label: 'INGEST', sub: 'parse + clean' },
    { k: 'chunk', label: 'CHUNK', sub: 'split the file' },
    { k: 'embed', label: 'EMBED', sub: 'same model' },
    { k: 'retrieve', label: 'RETRIEVE', sub: 'hybrid + RRF' },
    { k: 'rerank', label: 'RERANK', sub: 'cross-encoder' },
    { k: 'generate', label: 'GENERATE', sub: 'cite + fallback' },
  ]
  return (
    <div className="overflow-x-auto rounded-sm border border-line bg-base p-2.5">
      <div className="flex min-w-[520px] items-stretch gap-1.5">
        {steps.map((s, i) => {
          const on = active == null || i <= active
          return (
            <div key={s.k} className="flex flex-1 items-stretch gap-1.5">
              <div className={`flex flex-1 flex-col items-center justify-center rounded-sm border px-2 py-2 text-center ${on ? 'border-retrieval bg-retrieval/10' : 'border-line bg-raised opacity-50'}`}>
                <span className="font-code text-[10px] font-bold tracking-widest text-hi">{s.label}</span>
                <span className="font-code text-[9px] text-mid">{s.sub}</span>
                <span className="mt-1 h-0.5 w-8 rounded bg-retrieval opacity-60" aria-hidden />
              </div>
              {i < steps.length - 1 && <span className="self-center font-code text-mid" aria-hidden>→</span>}
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-center font-code text-[10px] text-mid">Offline indexing (ingest→store) meets per-request query (retrieve→generate) at the vector store.</p>
    </div>
  )
}

export function RerankBars({ k = 20, keep = 5 }: { k?: number; keep?: number }) {
  const candidates = Array.from({ length: k }, (_, i) => ({
    r: i + 1,
    rel: i < 2 || (i > 5 && i < 8) ? 1 : 0,
    score: Math.max(0.1, 1 - i * 0.04 + (i % 3 ? -0.07 : 0.08)),
  }))
  // reranked order: relevant first
  const reranked = [...candidates].sort((a, b) => b.rel - a.rel || b.score - a.score).slice(0, keep)
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="font-code text-[10px] uppercase tracking-widest text-mid">before rerank · top {k} by bi-encoder</p>
          <div className="mt-2 flex gap-px">
            {candidates.slice(0, 12).map((c) => (
              <div key={c.r} className={`h-10 flex-1 rounded-sm ${c.rel ? 'bg-evalmint' : 'bg-line'}`} title={`#${c.r} ${c.rel ? 'relevant' : 'noise'}`} />
            ))}
          </div>
          <p className="mt-1 font-code text-[10px] text-mid">relevant buried at #6-7, lost in middle</p>
        </div>
        <span className="self-center font-code text-mid">→</span>
        <div className="flex-1">
          <p className="font-code text-[10px] uppercase tracking-widest text-mid">after rerank · keep {keep}</p>
          <div className="mt-2 flex gap-px">
            {reranked.map((c) => (
              <div key={c.r} className={`h-10 flex-1 rounded-sm ${c.rel ? 'bg-retrieval' : 'bg-line'}`} />
            ))}
          </div>
          <p className="mt-1 font-code text-[10px] text-mid">relevant now on top — small model can focus</p>
        </div>
      </div>
    </div>
  )
}

export function ChunksVisual({ size = 512 }: { size?: number }) {
  const big = size >= 900
  const small = size <= 300
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <svg viewBox="0 0 300 70" className="block w-full" role="img" aria-label="chunk visualization">
        <rect x={10} y={10} width={280} height={12} rx={2} fill={big ? 'var(--rq-danger)' : small ? 'var(--rq-line)' : 'var(--rq-retrieval)'} opacity={0.9} />
        <text x={150} y={19} textAnchor="middle" fontSize={7} fill="var(--rq-on-accent)" fontWeight={700}>{size}t CHUNK</text>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={10 + i * 95} y={30} width={88} height={28} rx={2} fill={small ? 'var(--rq-danger)' : 'var(--rq-evalmint)'} opacity={0.85} />
        ))}
        <text x={150} y={48} textAnchor="middle" fontSize={6} fill="var(--rq-on-accent)">{small ? 'ONE-LINE SHARDS — too small' : big ? 'BIG — drowns signal' : 'A short section can stand alone'}</text>
      </svg>
      <p className="mt-1 text-center font-code text-[10px] text-mid">Big drowns. Tiny loses the plot. A complete thought can answer.</p>
    </div>
  )
}

export function MetricsRadar({ recall = 0.7, faith = 0.8, latency = 0.6, cost = 0.5 }: { recall?: number; faith?: number; latency?: number; cost?: number }) {
  // simple 2x2 radar as bars
  return (
    <div className="rounded-sm border border-line bg-base p-3">
      <p className="font-code text-[10px] uppercase tracking-widest text-mid">four dials (RAGAS style)</p>
      <div className="mt-2 grid grid-cols-2 gap-2 font-code text-[11px]">
        {[
          { k: 'context recall', v: recall, c: 'bg-retrieval' },
          { k: 'faithfulness', v: faith, c: 'bg-evalmint' },
          { k: 'latency', v: latency, c: 'bg-generation' },
          { k: 'cost', v: cost, c: 'bg-medal' },
        ].map((m) => (
          <div key={m.k} className="rounded-sm border border-line bg-raised px-2 py-2">
            <div className="flex justify-between text-mid">
              <span>{m.k}</span>
              <span className="text-hi">{(m.v * 100).toFixed(0)}%</span>
            </div>
            <div className="mt-1 h-1.5 rounded bg-line">
              <div className={`h-full rounded ${m.c}`} style={{ width: `${m.v * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 font-code text-[10px] text-mid"> Retrieval = recall+precision. Generation = faithfulness. Track separately; blended scores hide both.</p>
    </div>
  )
}
