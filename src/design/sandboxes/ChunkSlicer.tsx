import { useMemo, useState } from 'react'
import { approxTokens, chunkText, chunkStats } from '../../game/engine/chunking'

const SAMPLE = `Retrieval-Augmented Generation puts your own documents in front of the model. First we parse PDFs and split them into chunks. Then we embed each chunk into a vector and store it in a vector database. At query time we embed the question, fetch the top passages with hybrid search, rerank them with a cross-encoder, and generate a cited answer. Chunking sets the ceiling: bad splits make the right answer unreachable no matter how good retrieval is. Boring 512 tokens with 50 overlap beats fancy semantic splinters in the 69% benchmark.`

export default function ChunkSlicer() {
  const [text, setText] = useState(SAMPLE)
  const [size, setSize] = useState(512)
  const [overlap, setOverlap] = useState(50)

  const chunks = useMemo(() => chunkText(text, size, overlap), [text, size, overlap])
  const stats = useMemo(() => chunkStats(chunks), [chunks])
  const total = approxTokens(text)

  return (
    <div className="rounded-sm border border-line bg-raised">
      {/* header - lab ruler */}
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">chunk slicer · lab bench</p>
        <span className="rounded-full border border-line px-2 py-0.5 font-code text-[10px] text-mid">
          {stats.count} chunks · avg {stats.avgTokens}t · total {total}t
        </span>
      </div>

      <div className="grid gap-3 p-3 sm:grid-cols-[1.15fr_0.85fr]">
        <label className="grid gap-1.5">
          <span className="font-code text-[11px] uppercase tracking-widest text-mid">source text</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            className="min-h-[140px] resize-y rounded-sm border border-line bg-base px-3 py-2 font-ui text-sm leading-relaxed text-hi outline-none focus:border-retrieval"
            aria-label="source text to chunk"
          />
          <span className="font-code text-[10px] text-mid">{total} tokens approx</span>
        </label>

        <div className="grid content-start gap-4">
          <div>
            <p className="font-code text-[11px] uppercase tracking-widest text-mid">chunk target</p>
            <div className="mt-1.5 flex gap-1.5">
              {[256, 512, 1024].map((v) => (
                <button
                  key={v}
                  onClick={() => setSize(v)}
                  className={`press min-h-9 flex-1 rounded-sm border px-2 font-code text-xs font-semibold ${size === v ? 'border-retrieval bg-retrieval text-[#0b0e14]' : 'border-line bg-base text-mid hover:border-mid hover:text-hi'}`}
                >
                  {v}t
                </button>
              ))}
            </div>
            <div className="mt-2">
              <input type="range" min={128} max={1024} step={64} value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-1 w-full accent-[var(--rq-retrieval)]" aria-label="chunk size tokens" />
              <div className="flex justify-between font-code text-[10px] text-mid">
                <span>128t</span>
                <span className="text-hi">{size}t</span>
                <span>1024t</span>
              </div>
            </div>
          </div>

          <div>
            <p className="font-code text-[11px] uppercase tracking-widest text-mid">overlap</p>
            <div className="mt-1.5 flex gap-1.5">
              {[0, 50, 100].map((v) => (
                <button
                  key={v}
                  onClick={() => setOverlap(v)}
                  className={`press min-h-9 flex-1 rounded-sm border px-2 font-code text-xs font-semibold ${overlap === v ? 'border-evalmint bg-evalmint text-[#0b0e14]' : 'border-line bg-base text-mid hover:border-mid hover:text-hi'}`}
                >
                  {v}t
                </button>
              ))}
            </div>
            <p className="mt-1 font-code text-[10px] text-mid">~10% (50 on 512) is the sweet spot. 0 loses boundaries, 100 wastes.</p>
          </div>

          <div className="rounded-sm border border-line bg-base p-2.5">
            <p className="font-code text-[10px] uppercase tracking-widest text-mid">histogram · tokens per chunk</p>
            <div className="mt-2 flex items-end gap-1">
              {chunks.map((c, i) => {
                const t = approxTokens(c)
                const h = Math.max(8, Math.round((t / size) * 44))
                const isOverlap = overlap > 0 && i > 0
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className={`w-full rounded-sm ${isOverlap ? 'bg-evalmint/70' : 'bg-retrieval'}`} style={{ height: h }} title={`${t}t`} />
                    <span className="font-code text-[9px] text-mid">{t}</span>
                  </div>
                )
              })}
            </div>
            <p className="mt-1.5 font-code text-[10px] text-mid">min {stats.min} · max {stats.max} · step {Math.max(1, size - overlap)}</p>
          </div>
        </div>
      </div>

      {/* chunks as torn slips - lab notebook */}
      <div className="border-t border-line bg-base/40 p-3">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">slices · {chunks.length} slips</p>
        <ol className="mt-2 grid gap-2">
          {chunks.map((c, i) => (
            <li
              key={i}
              className="relative overflow-hidden rounded-sm border border-line bg-raised px-3 py-2.5 font-code text-xs leading-relaxed text-mid"
              style={{
                // torn top edge via clip-path randomization per index
                clipPath: i % 2 === 0 ? 'polygon(0 3%, 100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 2%, 100% 100%, 0 100%)',
              }}
            >
              <span className="absolute left-0 top-0 h-full w-0.5 bg-retrieval/40" aria-hidden />
              <span className="font-mono text-[10px] uppercase tracking-widest text-mid">#{String(i + 1).padStart(2, '0')} · {approxTokens(c)}t</span>
              <p className="mt-1 font-ui text-sm leading-snug text-hi line-clamp-3">{c}</p>
            </li>
          ))}
        </ol>
        <p className="mt-2 font-code text-[10px] text-mid">Tip: drag the sliders. Notice 1024t drowns, 256t fragments. 512/50 keeps idea-shaped slips.</p>
      </div>
    </div>
  )
}
