import { useEffect, useMemo, useRef, useState } from 'react'
import { CANONICAL_PIPELINE_STAGES, pipelineOrder } from '../../content/schema'
import { choiceOrder, toOriginalIndex } from '../../game/engine/shuffle'
import { dayKey } from '../../game/progression/streaks'
import { parseNumericInput } from '../../game/engine/play-input'
import { queryLabTermHit } from '../../game/engine/scoring'

/**
 * Shared interactive editors for ordering + matching items.
 * Extracted from LearnRunner so every runner shares one implementation;
 * tokens only, ≥44px targets, fully keyboard-operable.
 */

export const PIPELINE_STAGES = CANONICAL_PIPELINE_STAGES

/** Sort chips into 2-3 named buckets. Value: Record<chipIndex, bucketIndex>. */
export function BucketsEditor({ item, locked, value, onChange }: { item: { id?: string; buckets: { label: string }[]; chips: { label: string; to: number }[] }; locked: boolean; value: Record<number, number> | null; onChange: (v: Record<number, number>) => void }) {
  const current = value ?? {}
  const chipsLen = item?.chips?.length ?? 0
  const displayOrder = choiceOrder(item.id ?? 'buckets', chipsLen, dayKey(new Date()))
  if (chipsLen === 0 || !item.buckets?.length) return <p className="font-code text-xs text-mid">Nothing to sort.</p>
  const assign = (displayIndex: number, bucket: number) => {
    if (locked) return
    const originalIndex = toOriginalIndex(displayOrder, displayIndex)
    onChange({ ...current, [originalIndex]: bucket })
  }
  return (
    <div className="grid gap-3">
      <div className="grid gap-2" role="group" aria-label="cards to sort">
        {displayOrder.map((originalIndex, displayIndex) => {
          const c = item.chips[originalIndex]
          if (c === undefined) return null
          const placedAt = current[originalIndex]
          const placed = placedAt != null ? item.buckets[placedAt]?.label : null
          const needsHome = placed == null
          const inRightBucket = placedAt === c.to
          return (
            <div key={originalIndex} data-testid="bucket-chip" data-chip-index={originalIndex} className={`rounded-sm border p-2.5 font-ui text-sm leading-snug ${needsHome && !locked ? 'border-generation/60 bg-generation/5' : inRightBucket ? 'border-evalmint/60 bg-evalmint/5' : 'border-danger/50 bg-danger/5'}`}>
              <span>{c.label}</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {needsHome ? (
                  <span className="font-code text-[11px] text-mid">sort into:</span>
                ) : (
                  <span className={`rounded-sm px-2 py-0.5 font-code text-[11px] font-bold ${inRightBucket ? 'bg-evalmint/15 text-evalmint' : 'bg-danger/15 text-danger'}`}>
                    {inRightBucket ? '✓' : '✗'} {placed}
                  </span>
                )}
                {!locked && item.buckets.map((b, bi) => (
                  <button
                    key={bi}
                    disabled={!needsHome}
                    aria-label={`sort "${c.label}" into ${b.label}`}
                    onClick={() => assign(displayIndex, bi)}
                    className="press min-h-11 rounded-sm border border-line bg-raised px-2.5 py-1 font-code text-[11px] font-semibold text-hi hover:border-mid disabled:hidden"
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Cloze: fill blanks from a word bank. Value: (bankIndex | undefined)[] per blank. */
export function ClozeEditor({ item, locked, value, onChange }: { item: { id?: string; template: string; options: string[]; answers?: number[] }; locked: boolean; value: (number | undefined)[] | null; onChange: (v: (number | undefined)[]) => void }) {
  const blanks = (item.template.match(/___/g) ?? []).length
  const current = value ?? Array.from({ length: blanks }, () => undefined)
  if (blanks === 0) return <p className="font-code text-xs text-mid">No blanks in template.</p>

  // render template with inline blanks
  const parts = item.template.split('___')
  const setBlank = (bi: number, bankIdx: number | undefined) => {
    if (locked) return
    const next = [...current]
    next[bi] = bankIdx
    onChange(next)
  }
  return (
    <div className="grid gap-4">
      <p className="font-ui text-base leading-loose text-hi">
        {parts.map((seg, i) => (
          <span key={i}>
            {seg}
            {i < blanks && (
              <span className="mx-1 inline-flex min-w-24 items-center gap-1 border-b-2 border-dashed border-generation pb-0.5">
                {current[i] != null ? (
                  <>
                    <span className={`font-semibold ${item.answers != null && current[i] === item.answers[i] ? 'text-evalmint' : item.answers != null ? 'text-danger' : 'text-generation'}`}>{item.options[current[i] as number]}</span>
                    {!locked && (
                      <button aria-label={`clear blank ${i + 1}`} onClick={() => setBlank(i, undefined)} className="press inline-flex min-h-11 min-w-11 items-center justify-center font-code text-xs text-mid hover:text-danger">×</button>
                    )}
                  </>
                ) : (
                  <span className="font-code text-xs text-mid">{i + 1}?</span>
                )}
              </span>
            )}
          </span>
        ))}
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="word bank">
        {choiceOrder(item.id ?? 'cloze', item.options.length, dayKey(new Date())).map((oi) => {
          const opt = item.options[oi]
          if (opt === undefined) return null
          const taken = current.includes(oi)
          return (
            <button
              key={oi}
              data-testid="cloze-option"
              disabled={locked || taken}
              onClick={() => {
                const firstEmpty = current.findIndex((v) => v == null)
                setBlank(firstEmpty === -1 ? blanks - 1 : firstEmpty, oi)
              }}
              className={`press min-h-11 rounded-sm border px-3 py-2 font-code text-sm ${taken ? 'border-line bg-line/20 text-mid line-through opacity-40' : 'border-retrieval bg-retrieval/10 font-semibold text-hi hover:border-retrieval'}`}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Arrange the canonical RAG pipeline stages. Value: stage-id array.
 * Drag-and-drop with the same splice semantics as OrderingEditor.
 * Shows a daily seeded starting order; grading keeps using the canonical stages.
 */
export function StagesEditor({
  item,
  locked,
  value,
  onChange,
}: {
  item?: { id?: string; steps?: string[] }
  locked: boolean
  value: string[] | null
  onChange: (v: string[]) => void
}) {
  const canonical = pipelineOrder(item)
  const initialOrder = choiceOrder(item?.id ?? 'pipeline-stages', canonical.length, dayKey(new Date()))
    .map((originalIndex) => canonical[originalIndex])
    .filter((stage): stage is string => stage !== undefined)
  const order = value ?? initialOrder
  const allowed = new Set(canonical)
  const safeOrder = order.filter((s) => allowed.has(s))
  const displayOrder = safeOrder.length === canonical.length ? safeOrder : [...canonical]
  const move = (pos: number, dir: -1 | 1) => {
    if (locked) return
    const j = pos + dir
    if (j < 0 || j >= displayOrder.length) return
    const copy = [...displayOrder];[copy[pos], copy[j]] = [copy[j], copy[pos]]; onChange(copy)
  }
  const dragFromRef = useRef(-1)
  return (
    <ol className="grid gap-2">
      {displayOrder.map((stage, pos) => (
        <li
          key={stage}
          draggable={!locked}
          onDragStart={(e) => { dragFromRef.current = pos; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(pos)) }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }}
          onDrop={(e) => {
            e.preventDefault()
            const from = dragFromRef.current
            dragFromRef.current = -1
            if (!locked && from >= 0 && from !== pos) {
              const copy = [...displayOrder]
              const [moved] = copy.splice(from, 1)
              copy.splice(pos, 0, moved)
              onChange(copy)
            }
          }}
          data-testid="pipeline-stage"
          className={`flex items-center gap-2 rounded-sm border bg-base p-2 font-code text-sm ${locked ? '' : 'cursor-grab active:cursor-grabbing'} ${displayOrder[pos] === canonical[pos] ? 'border-evalmint/60' : 'border-line'}`}
        >
          {!locked && <span aria-hidden className="select-none font-bold text-mid">⠿</span>}
          <span className="text-mid">{pos + 1}.</span>
          <span className={`flex-1 font-bold uppercase tracking-wide ${stage === 'retrieve' ? 'text-retrieval' : stage === 'generate' ? 'text-generation' : stage === 'eval' ? 'text-evalmint' : 'text-hi'}`}>{stage}</span>
          <span className="flex gap-1">
            <button aria-label={`move ${stage} up`} className="press min-h-11 min-w-11 rounded-sm border border-line hover:border-mid disabled:opacity-30" disabled={locked || pos === 0} onClick={() => move(pos, -1)}>↑</button>
            <button aria-label={`move ${stage} down`} className="press min-h-11 min-w-11 rounded-sm border border-line hover:border-mid disabled:opacity-30" disabled={locked || pos === displayOrder.length - 1} onClick={() => move(pos, 1)}>↓</button>
          </span>
        </li>
      ))}
    </ol>
  )
}

export function OrderingEditor({ item, locked, spoil = true, value, onChange }: { item: { id?: string; steps: string[]; correctOrder: number[] }; locked: boolean; spoil?: boolean; value: number[] | null; onChange: (v: number[]) => void }) {
  const stepsLen = item?.steps?.length ?? 0
  const order = value ?? choiceOrder(item.id ?? 'ordering', stepsLen, dayKey(new Date()))
  const safeOrder = order.filter((idx) => idx >= 0 && idx < stepsLen)
  const displayOrder = safeOrder.length === stepsLen ? safeOrder : Array.from({ length: stepsLen }, (_, i) => i)
  const move = (pos: number, dir: -1 | 1) => {
    if (locked) return
    const j = pos + dir
    if (j < 0 || j >= displayOrder.length) return
    const copy = [...displayOrder];[copy[pos], copy[j]] = [copy[j], copy[pos]]; onChange(copy)
  }
  // HTML5 drag-and-drop: splice semantics — remove `from`, insert at `to`.
  const dragTo = (from: number, to: number) => {
    if (locked || from === to) return
    if (from < 0 || to < 0 || from >= displayOrder.length || to >= displayOrder.length) return
    const copy = [...displayOrder]
    const [moved] = copy.splice(from, 1)
    copy.splice(to, 0, moved)
    onChange(copy)
  }
  const dragFromRef = useRef(-1)
  if (stepsLen === 0) return <p className="font-code text-xs text-mid">No steps to order.</p>
  return (
    <ol className="grid gap-2">
      {displayOrder.map((stepIdx, pos) => (
        <li
          key={stepIdx}
          draggable={!locked}
          onDragStart={(e) => { dragFromRef.current = pos; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(pos)) }}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move' }}
          onDrop={(e) => {
            e.preventDefault()
            const from = dragFromRef.current
            dragFromRef.current = -1
            dragTo(from, pos)
          }}
          className={`flex items-center gap-2 rounded-sm border bg-base p-2 font-code text-xs ${locked ? '' : 'cursor-grab active:cursor-grabbing'} ${spoil && item.correctOrder[pos] === stepIdx ? 'border-evalmint/60' : 'border-line'}`}
          data-testid="order-card"
        >
          {!locked && (
            <span aria-hidden className="select-none font-bold text-mid" title="drag to reorder">⠿</span>
          )}
          <span className="text-mid">{pos + 1}.</span><span className="flex-1 font-ui text-sm">{item.steps[stepIdx] ?? `step ${stepIdx}`}</span>
          <span className="flex gap-1">
            <button aria-label="move up" className="press min-h-11 min-w-11 rounded-sm border border-line hover:border-mid disabled:opacity-30" disabled={locked || pos === 0} onClick={() => move(pos, -1)}>↑</button>
            <button aria-label="move down" className="press min-h-11 min-w-11 rounded-sm border border-line hover:border-mid disabled:opacity-30" disabled={locked || pos === displayOrder.length - 1} onClick={() => move(pos, 1)}>↓</button>
          </span>
        </li>
      ))}
    </ol>
  )
}

/**
 * Free numeric input with optional unit label. Value contract: number | null.
 * Keyboard-native (input type=text inputmode=decimal so mobile gets a numpad).
 */
export function NumericEditor({ item, locked, value, onChange }: { item: { answer?: number; unit?: string; placeholder?: string; tolerance?: number }; locked: boolean; value: number | null; onChange: (v: number | null) => void }) {
  const has = typeof value === 'number' && Number.isFinite(value)
  const [draft, setDraft] = useState(() => (has ? String(value) : ''))
  useEffect(() => {
    if (value == null) {
      setDraft('')
      return
    }
    setDraft((raw) => (parseNumericInput(raw) === value ? raw : String(value)))
  }, [value])
  const inRange =
    has && item.answer != null && Math.abs((value as number) - item.answer) <= (item.tolerance ?? 0) + 1e-9
  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        inputMode="decimal"
        aria-label="numeric answer"
        disabled={locked}
        value={draft}
        placeholder={item.placeholder ?? 'your number'}
        onChange={(e) => {
          const raw = e.target.value
          setDraft(raw)
          onChange(parseNumericInput(raw))
        }}
        className={`min-h-11 w-40 rounded-sm border px-3 font-code text-base tabular-nums outline-none ${
          locked
            ? 'border-line bg-line/30 opacity-70'
            : inRange
              ? 'border-evalmint bg-evalmint/5 focus:border-evalmint'
              : has
                ? 'border-generation bg-base focus:border-generation'
                : 'border-line bg-base focus:border-generation'
        }`}
      />
      {item.unit && <span className="font-code text-sm text-mid">{item.unit}</span>}
    </div>
  )
}

/**
 * Hallucination hunt: context lines on top; click the unsupported claim.
 * Value contract: claim index (number | null).
 */
export function HuntEditor({ item, locked, spoil = true, value, onChange }: { item: { id: string; context: string[]; claims: string[]; badIndex: number }; locked: boolean; spoil?: boolean; value: number | null; onChange: (v: number) => void }) {
  return (
    <div className="grid gap-3">
      <div className="rounded-sm border border-dashed border-line bg-base p-3">
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">retrieved context</p>
        <ul className="mt-1.5 grid gap-1">
          {item.context.map((line, i) => (
            <li key={i} className="font-code text-xs leading-relaxed text-mid">▸ {line}</li>
          ))}
        </ul>
      </div>
      <div className="grid gap-2" role="group" aria-label="claims in the answer">
        {choiceOrder(item.id, item.claims.length, dayKey(new Date())).map((original, display) => {
          const claim = item.claims[original]
          if (claim === undefined) return null
          const selected = value === original
          return (
            <button
              key={original}
              data-testid="hunt-claim"
              disabled={locked}
              aria-pressed={selected}
              onClick={() => onChange(original)}
              className={`press w-full rounded-sm border p-3 text-left font-ui text-sm leading-snug ${selected && !locked ? 'border-danger bg-danger/10' : 'border-line bg-base hover:border-mid'} ${locked && spoil ? original === item.badIndex ? 'border-evalmint bg-evalmint/10' : selected ? 'line-through decoration-danger opacity-70' : '' : ''}`}
            >
              <span className="mr-2 font-code text-xs text-mid">{String.fromCharCode(65 + display)}</span>{claim}
              {locked && spoil && original === item.badIndex && <span className="mt-2 block font-code text-xs font-bold text-evalmint">Correct answer · Unsupported claim</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Pairwise judge: pick the better-grounded answer. Value: 'A' | 'B'. */
export function JudgeEditor({ item, locked, spoil = true, value, onChange }: { item: { answerA: string; answerB: string; better: 'A' | 'B' }; locked: boolean; spoil?: boolean; value: string | null; onChange: (v: 'A' | 'B') => void }) {
  const side = (label: 'A' | 'B', text: string) => {
    const selected = value === label
    return (
      <button
        data-testid={`judge-${label.toLowerCase()}`}
        disabled={locked}
        aria-pressed={selected}
        onClick={() => onChange(label)}
        className={`press grid gap-2 rounded-sm border p-3 text-left font-ui text-sm leading-snug ${selected && !locked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${locked && spoil ? label === item.better ? 'border-evalmint bg-evalmint/10' : selected ? 'line-through decoration-danger opacity-70' : '' : ''}`}
      >
        <span className="font-code text-[11px] font-bold uppercase tracking-widest text-mid">answer {label}</span>
        {text}
        {locked && spoil && label === item.better && <span className="font-code text-xs font-bold text-evalmint">Correct answer</span>}
      </button>
    )
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {side('A', item.answerA)}
      {side('B', item.answerB)}
    </div>
  )
}

/**
 * Query lab: type your own rewritten query. Live coverage chips show which
 * gold concepts you've hit. Value: the raw string.
 */
export function QueryLabEditor({ item, locked, value, onChange }: { item: { goldTerms: string[]; goldAlternates?: Record<string, string[]>; minCoverage: number; antiTerms?: string[] }; locked: boolean; value: string | null; onChange: (v: string) => void }) {
  const q = (value ?? '').toLowerCase()
  const hit = (t: string) => queryLabTermHit(item, t, q)
  const covered = item.goldTerms.filter(hit).length
  const meetsBar = covered >= item.minCoverage
  const antiHits = (item.antiTerms ?? []).filter((t) => q.includes(t.toLowerCase()))
  return (
    <div className="grid gap-3">
      <input
        type="text"
        aria-label="your rewritten query"
        disabled={locked}
        value={value ?? ''}
        placeholder="type your rewritten query…"
        onChange={(e) => onChange(e.target.value)}
        className={`min-h-11 w-full rounded-sm border px-3 font-code text-sm outline-none ${
          locked
            ? 'border-line bg-line/30 opacity-70'
            : antiHits.length > 0
              ? 'border-danger bg-danger/5 focus:border-danger'
              : meetsBar
                ? 'border-evalmint bg-evalmint/5 focus:border-evalmint'
                : 'border-line bg-base focus:border-generation'
        }`}
      />
      <div>
        <p className="font-code text-[11px] uppercase tracking-widest text-mid">concept coverage — hit at least {item.minCoverage}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {item.goldTerms.map((t) => (
            <span
              key={t}
              data-testid="coverage-chip"
              className={`inline-flex min-h-11 items-center rounded-sm border px-2 py-1 font-code text-xs font-semibold ${hit(t) ? 'border-evalmint/60 bg-evalmint/15 text-evalmint' : 'border-line bg-base text-mid'}`}
            >
              {hit(t) ? '✓ ' : '○ '}{t}
            </span>
          ))}
        </div>
        {antiHits.length > 0 && !locked && (
          <p className="mt-1.5 font-code text-xs text-danger" role="status">
            Drop filler like {antiHits.map((t) => `“${t}”`).join(', ')} — it tanks retrieval.
          </p>
        )}
        {!locked && covered > 0 && antiHits.length === 0 && (
          <p className={`mt-1.5 font-code text-xs ${meetsBar ? 'text-evalmint' : 'text-mid'}`} role="status">
            {meetsBar ? `✓ ${covered}/${item.goldTerms.length} concepts — good rewrite` : `${covered}/${item.goldTerms.length} concepts — keep going`}
          </p>
        )}
      </div>
    </div>
  )
}

const GRID_COLS = 8
const GRID_ROWS = 6

/** Concept-map pinning: assign each doc chip a grid cell. Value: Record<chipIndex, {gx,gy}>. */
export function ScatterEditor({ item, locked, value, onChange }: { item: { chips: { label: string; gx?: number; gy?: number }[]; tolerance?: number }; locked: boolean; value: Record<number, { gx: number; gy: number }> | null; onChange: (v: Record<number, { gx: number; gy: number }>) => void }) {
  const [selected, setSelected] = useState<number | null>(null)
  const current = value ?? {}
  const chipsLen = item?.chips?.length ?? 0
  if (chipsLen === 0) return <p className="font-code text-xs text-mid">Nothing to pin.</p>

  const pin = (chipIdx: number | null, gx: number, gy: number) => {
    if (locked || chipIdx == null || chipIdx < 0) return
    onChange({ ...current, [chipIdx]: { gx, gy } })
    setSelected(null)
  }

  return (
    <div className="grid gap-3">
      {/* chip tray */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="items to place">
        {item.chips.map((c, i) => {
          const placed = current[i]
          const isSelected = selected === i
          return (
            <button
              key={i}
              data-testid="scatter-chip"
              disabled={locked}
              aria-pressed={isSelected}
              onClick={() => setSelected(isSelected ? null : i)}
              className={`press min-h-11 rounded-sm border px-2.5 py-1.5 font-code text-xs ${
                isSelected && !locked
                  ? 'border-generation bg-generation/15 font-bold text-hi'
                  : placed
                    ? 'border-retrieval/50 bg-retrieval/5 text-hi'
                    : 'border-line bg-base text-hi hover:border-mid'
              }`}
            >
              {placed ? `📍 ${c.label}` : c.label}
            </button>
          )
        })}
      </div>
      {/* spatial grid */}
      <div
        role="grid"
        aria-label="concept map grid — select a document then tap a cell to place it"
        className="grid w-full max-w-md gap-0.5 rounded-sm border border-line bg-base p-1.5"
        style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: GRID_ROWS }, (_, gy) =>
          Array.from({ length: GRID_COLS }, (_, gx) => {
            const occupant = item.chips.findIndex((_, ci) => current[ci]?.gx === gx && current[ci]?.gy === gy)
            const activeTarget = selected != null && !locked
            return (
              <button
                key={`${gx}-${gy}`}
                data-testid="scatter-cell"
                disabled={!activeTarget}
                aria-label={`cell x${gx} y${gy}${occupant >= 0 ? `, holds ${item.chips[occupant].label}` : ''}`}
                onClick={() => pin(selected, gx, gy)}
                className={`aspect-square min-h-11 rounded-sm border text-center font-code text-[9px] leading-none ${activeTarget ? 'border-generation/40 hover:bg-generation/20' : 'border-line'} ${occupant >= 0 ? 'bg-retrieval/25' : ''}`}
              />
            )
          }),
        )}
      </div>
      {selected != null && !locked && (
        <p className="font-code text-xs text-generation" role="status">Now tap a cell for “{item.chips[selected].label}”. Related items should land near each other.</p>
      )}
    </div>
  )
}

/**
 * Tap-to-pair matcher: pick a left card, then its partner on the right.
 * Keyboard: Tab to a card, Enter to pick/assign/clear. Same value contract as
 * before (Record<leftIndex, rightIndex> over original pair positions).
 */
export function MatchingEditor({ item, locked, spoil = true, value, onChange }: { item: { id: string; pairs: { left: string; right: string }[] }; locked: boolean; spoil?: boolean; value: Record<number, number> | null; onChange: (v: Record<number, number>) => void }) {
  const pairLen = item?.pairs?.length ?? 0
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null)
  const day = dayKey(new Date())

  const displayOrder = useMemo(
    () => choiceOrder(item.id || 'matching', pairLen, day),
    [item.id, pairLen, day],
  )

  const current = value ?? {}
  const usedRights = new Set(Object.values(current))

  if (pairLen === 0) return <p className="font-code text-xs text-mid">No pairs to match.</p>

  const assign = (left: number, right: number) => {
    if (locked) return
    onChange({ ...current, [left]: right })
    setSelectedLeft(null)
  }
  const clear = (left: number) => {
    if (locked || current[left] == null) return
    const next = { ...current }
    delete next[left]
    onChange(next)
  }

  const leftCard = (i: number) => {
    const matchedRight = current[i]
    const isSelected = selectedLeft === i
    const pairOk = matchedRight === i
    return (
      <button
        key={`l-${i}`}
        data-testid="match-left"
        disabled={locked}
        aria-pressed={isSelected}
        aria-label={`${item.pairs[i].left}${matchedRight != null ? `, paired with ${item.pairs[matchedRight].right}` : ', not paired'}`}
        onClick={() => {
          if (locked) return
          if (matchedRight != null) { clear(i); return }
          setSelectedLeft(isSelected ? null : i)
        }}
        className={`press w-full rounded-sm border p-3 text-left font-ui text-sm leading-snug ${
          isSelected && !locked
            ? 'border-retrieval bg-retrieval/10'
            : matchedRight != null && spoil && pairOk
              ? 'border-evalmint/60 bg-evalmint/5'
              : matchedRight != null && spoil && !pairOk
                ? 'border-danger/50 bg-danger/5'
                : matchedRight != null
                  ? 'border-retrieval/40 bg-retrieval/5'
                  : 'border-line bg-base hover:border-mid'
        } ${locked ? 'cursor-default' : ''}`}
      >
        <span className="font-semibold">{item.pairs[i].left}</span>
        {matchedRight != null && (
          <span className={`mt-1 flex items-center justify-between font-code text-xs ${spoil ? (pairOk ? 'text-evalmint' : 'text-danger') : 'text-mid'}`}>
            <span>→ {item.pairs[matchedRight].right}</span>
            {!locked && <span className="text-mid">tap to undo</span>}
          </span>
        )}
      </button>
    )
  }

  const rightCard = (pairIdx: number) => {
    // a partner card is unusable once paired to any left card
    const isUsed = usedRights.has(pairIdx)
    return (
      <button
        key={`r-${pairIdx}`}
        data-testid="match-right"
        disabled={locked || isUsed}
        aria-label={`partner option ${item.pairs[pairIdx].right}${isUsed ? ', already paired' : ''}`}
        onClick={() => {
          if (locked) return
          if (selectedLeft != null) assign(selectedLeft, pairIdx)
        }}
        className={`press w-full rounded-sm border p-3 text-left font-ui text-sm leading-snug ${selectedLeft != null && !isUsed ? 'border-generation bg-generation/10 hover:border-generation' : 'border-line bg-base'} ${isUsed ? 'opacity-25 line-through decoration-danger' : ''}`}
      >
        {item.pairs[pairIdx].right}
      </button>
    )
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid content-start gap-2" role="group" aria-label="items to match">
          {Array.from({ length: pairLen }, (_, i) => leftCard(i))}
        </div>
        <div className="grid content-start gap-2" role="group" aria-label="possible partners">
          {displayOrder.map((pairIdx) => rightCard(pairIdx))}
        </div>
      </div>
      {selectedLeft != null && !locked && (
        <p className="font-code text-xs text-generation" role="status">Now pick the partner for “{item.pairs[selectedLeft].left}”.</p>
      )}
    </div>
  )
}
