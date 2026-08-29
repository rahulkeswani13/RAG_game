import { useMemo, useState } from 'react'

// tiny deterministic 2D embed simulation - not real embeddings, but teaches cosine intuition
type Pt = { x: number; y: number; label: string; color: 'retrieval' | 'generation' | 'evalmint' }

const DOCS: Pt[] = [
  { x: 22, y: 28, label: 'refund policy', color: 'retrieval' },
  { x: 30, y: 35, label: 'refund policy intl', color: 'retrieval' },
  { x: 72, y: 68, label: 'login error 401', color: 'generation' },
  { x: 68, y: 74, label: 'auth token refresh', color: 'generation' },
  { x: 48, y: 52, label: 'pricing Q3', color: 'evalmint' },
  { x: 55, y: 48, label: 'pricing comparison', color: 'evalmint' },
  { x: 18, y: 72, label: 'kitchen recipe', color: 'generation' },
  { x: 80, y: 22, label: 'vacation photos', color: 'generation' },
]

function cosineLike(ax: number, ay: number, bx: number, by: number): number {
  // fake cosine via dot product of normalized 2D vectors from center 50,50
  const acx = ax - 50, acy = ay - 50
  const bcx = bx - 50, bcy = by - 50
  const dot = acx * bcx + acy * bcy
  const magA = Math.hypot(acx, acy) || 1
  const magB = Math.hypot(bcx, bcy) || 1
  return (dot / (magA * magB) + 1) / 2 // 0..1
}

export default function EmbedScatter() {
  const [qx, setQx] = useState(28)
  const [qy, setQy] = useState(32)
  const [modelMatch, setModelMatch] = useState(true)

  const ranked = useMemo(() => {
    const scored = DOCS.map((d, i) => ({
      ...d,
      // deterministic pseudo-noise when models mismatched (avoid Math.random purity issue)
      score: modelMatch ? cosineLike(qx, qy, d.x, d.y) : ((d.x * 9301 + d.y * 49297 + i * 233280) % 40) / 100 + 0.1,
    }))
    return scored.sort((a, b) => b.score - a.score)
  }, [qx, qy, modelMatch])

  const top = ranked[0]

  return (
    <div className="rounded-sm border border-line bg-raised">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">embed scatter · 2D projection</p>
        <button
          onClick={() => setModelMatch((v) => !v)}
          className={`press rounded-sm border px-2.5 py-1 font-code text-[11px] font-semibold ${modelMatch ? 'border-evalmint bg-evalmint text-on-accent' : 'border-danger bg-danger text-white'}`}
        >
          {modelMatch ? 'same model ✓' : 'mixed models ✗'}
        </button>
      </div>

      <div className="grid gap-3 p-3 sm:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-sm border border-line bg-base p-2">
          <svg viewBox="0 0 100 100" className="block aspect-square w-full" role="img" aria-label="2D embedding scatter">
            {/* grid */}
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v} opacity={0.15}>
                <line x1={v} y1={0} x2={v} y2={100} stroke="var(--rq-text-mid)" strokeWidth={0.3} />
                <line x1={0} y1={v} x2={100} y2={v} stroke="var(--rq-text-mid)" strokeWidth={0.3} />
              </g>
            ))}
            <line x1={50} y1={0} x2={50} y2={100} stroke="var(--rq-line)" strokeWidth={0.6} />
            <line x1={0} y1={50} x2={100} y2={50} stroke="var(--rq-line)" strokeWidth={0.6} />

            {/* docs */}
            {DOCS.map((d) => {
              const isTop = top.label === d.label && modelMatch
              return (
                <g key={d.label}>
                  <circle cx={d.x} cy={d.y} r={isTop ? 4.2 : 3} fill={isTop ? 'var(--rq-retrieval)' : 'var(--rq-text-mid)'} opacity={isTop ? 1 : 0.7} stroke="var(--rq-base)" strokeWidth={0.8} />
                  <text x={d.x} y={d.y - 6} textAnchor="middle" fontSize={3.2} fill="var(--rq-text-mid)" fontFamily="var(--font-code)">{d.label}</text>
                </g>
              )
            })}

            {/* query */}
            <g>
              <circle cx={qx} cy={qy} r={4} fill="var(--rq-medal)" stroke="var(--rq-on-accent)" strokeWidth={1} />
              <text x={qx} y={qy - 8} textAnchor="middle" fontSize={3.6} fontWeight={700} fill="var(--rq-text-hi)" fontFamily="var(--font-ui)">query</text>
              {modelMatch && top && <line x1={qx} y1={qy} x2={top.x} y2={top.y} stroke="var(--rq-retrieval)" strokeWidth={0.9} strokeDasharray="1.5 1.5" opacity={0.9} />}
            </g>

            {/* invisible drag hit area */}
            <rect x={0} y={0} width={100} height={100} fill="transparent" className="cursor-crosshair" onClick={(e) => {
              const rect = (e.target as SVGRectElement).ownerSVGElement?.getBoundingClientRect()
              if (!rect) return
              const nx = ((e.clientX - rect.left) / rect.width) * 100
              const ny = ((e.clientY - rect.top) / rect.height) * 100
              setQx(Math.max(6, Math.min(94, nx)))
              setQy(Math.max(6, Math.min(94, ny)))
            }} />
          </svg>
          <p className="mt-1.5 text-center font-code text-[10px] text-mid">click / tap to move query · drag intuition, not real dims</p>
          <div className="mt-2 flex gap-1.5">
            <button onClick={() => { setQx(28); setQy(32) }} className="press flex-1 rounded-sm border border-line bg-raised px-2 py-1.5 font-code text-[11px] text-mid hover:border-mid">near refund</button>
            <button onClick={() => { setQx(70); setQy(71) }} className="press flex-1 rounded-sm border border-line bg-raised px-2 py-1.5 font-code text-[11px] text-mid hover:border-mid">near auth</button>
          </div>
          <p className="mt-1.5 font-code text-[10px] text-mid">
            {!modelMatch ? '⚠ Mixed models: scores are noise. Embed docs and queries with the same model or comparison collapses.' : `Top hit: “${top.label}” ${(top.score * 100).toFixed(0)}% · Same meaning → nearby.`}
          </p>
        </div>

        <div className="grid content-start gap-2">
          <p className="font-code text-[11px] uppercase tracking-widest text-mid">nearest by cosine</p>
          <ol className="grid gap-1.5">
            {ranked.slice(0, 5).map((d, i) => (
              <li key={d.label} className={`flex items-center gap-2 rounded-sm border px-2.5 py-2 ${i === 0 && modelMatch ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base'}`}>
                <span className="grid h-6 w-6 place-items-center rounded-sm bg-line font-code text-[11px] font-bold text-mid">{i + 1}</span>
                <span className="flex-1 truncate font-code text-xs text-hi">{d.label}</span>
                <span className="font-code text-xs font-bold text-hi">{(d.score * 100).toFixed(0)}%</span>
              </li>
            ))}
          </ol>
          <div className="rounded-sm border border-line bg-base p-2.5">
            <p className="font-code text-[10px] uppercase tracking-widest text-mid">lab note</p>
            <p className="mt-1 font-code text-xs leading-relaxed text-mid">
              768 dims local vs 3072 API: smaller = faster. In a retrieve-then-rerank pipe, the cross-encoder cleans up what dims only approximate. Toggle “mixed models” to feel the failure.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
