import { useEffect, useState } from 'react'
import { choiceOrder } from '../../game/engine/shuffle'
import { dayKey } from '../../game/progression/streaks'
import type { QuizItem } from '../../content/schema'
import { isHeldKey } from '../../game/engine/play-input'
import type { Response } from '../../game/engine/scoring'
import { reportAnswer } from '../../content/report'
import { ReportLink } from '../ReportLink'
import { QuizSolution } from './QuizSolution'
import {
  BucketsEditor,
  ClozeEditor,
  HuntEditor,
  JudgeEditor,
  MatchingEditor,
  NumericEditor,
  OrderingEditor,
  QueryLabEditor,
  ScatterEditor,
  StagesEditor,
} from './QuizEditors'

const STRUCTURED_FORMATS: ReadonlySet<QuizItem['format']> = new Set([
  'matching',
  'ordering',
  'buckets',
  'cloze',
  'scatter',
  'stages',
  'querylab',
  'numeric',
])

export function isStructuredFormat(format: QuizItem['format']): boolean {
  return STRUCTURED_FORMATS.has(format)
}

export function useQuizKeys({
  item,
  locked,
  enabled = true,
  onChange,
  onEnter,
}: {
  item: QuizItem | undefined
  locked: boolean
  enabled?: boolean
  onChange: React.Dispatch<React.SetStateAction<Response | null>>
  onEnter?: () => void
}): void {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (isHeldKey(e)) return
      const target = e.target as HTMLElement | null
      const typing =
        !!target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (e.key === 'Enter') {
        // Let native keyboard activation reach focused answer buttons and
        // selects. Otherwise this page-level shortcut submits before a user
        // can choose the focused option.
        if (target?.tagName === 'BUTTON' || target?.tagName === 'SELECT') return
        if (typing && target.tagName === 'TEXTAREA') return
        e.preventDefault()
        onEnter?.()
        return
      }
      if (locked || !item || typing) return
      if (item.format === 'mcq' || item.format === 'multi') {
        const order = choiceOrder(item.id, item.choices.length, dayKey(new Date()))
        const n = Number(e.key)
        if (!Number.isInteger(n) || n < 1 || n > order.length) return
        const original = order[n - 1]
        if (original === undefined) return
        if (item.format === 'multi') {
          onChange((r) => {
            const arr = Array.isArray(r) ? r : []
            return arr.includes(original) ? arr.filter((v) => v !== original) : [...arr, original]
          })
        } else {
          onChange(original)
        }
        return
      }
      if (item.format === 'hunt') {
        const order = choiceOrder(item.id, item.claims.length, dayKey(new Date()))
        const n = Number(e.key)
        if (!Number.isInteger(n) || n < 1 || n > order.length) return
        const original = order[n - 1]
        if (original !== undefined) onChange(original)
        return
      }
      if (item.format === 'judge') {
        if (e.key === '1' || e.key === 'a' || e.key === 'A') onChange('A')
        if (e.key === '2' || e.key === 'b' || e.key === 'B') onChange('B')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
}

export function QuizPrompt({
  item,
  locked,
  value,
  onChange,
  spoil = true,
  allowStartOver = true,
}: {
  item: QuizItem
  locked: boolean
  value: Response | null
  onChange: React.Dispatch<React.SetStateAction<Response | null>>
  spoil?: boolean
  allowStartOver?: boolean
}) {
  const [draftKey, setDraftKey] = useState(0)
  return (
    <>
      {locked && spoil && isStructuredFormat(item.format) && <p className="mb-2 font-ui text-sm font-semibold text-hi">Your answer</p>}
      <QuizPromptFields
        key={draftKey}
        item={item}
        locked={locked}
        spoil={spoil}
        value={value}
        onChange={onChange}
      />
      {!locked && allowStartOver && isStructuredFormat(item.format) && (
        <button
          type="button"
          data-testid="start-over"
          onClick={() => {
            onChange(null)
            setDraftKey((k) => k + 1)
          }}
          className="press mt-3 inline-flex min-h-11 items-center justify-center self-start rounded-sm border border-line bg-raised px-4 font-code text-xs font-bold text-mid hover:border-mid hover:text-hi"
        >
          Start over
        </button>
      )}
      {locked && spoil && <QuizSolution item={item} value={value} />}
      <ReportLink id={item.id} worldId={item.worldId} depth={item.depth} answer={reportAnswer(item, value)} />
    </>
  )
}

function QuizPromptFields({
  item,
  locked,
  spoil,
  value,
  onChange,
}: {
  item: QuizItem
  locked: boolean
  spoil: boolean
  value: Response | null
  onChange: React.Dispatch<React.SetStateAction<Response | null>>
}) {
  if (item.format === 'mcq') {
    const order = choiceOrder(item.id, item.choices.length, dayKey(new Date()))
    return (
      <>
        {order.map((original) => {
          const c = item.choices[original]
          if (c === undefined) return null
          const showRationale = spoil && locked && (value === original || original === item.answerIndex)
          return (
            <div key={original}>
              <button
                onClick={() => !locked && onChange(original)}
                disabled={locked}
                className={`press w-full rounded-sm border p-3 text-left font-ui text-sm ${!locked && value === original ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${spoil && locked && original === item.answerIndex ? 'border-evalmint bg-evalmint/5' : ''} ${spoil && locked && value === original && original !== item.answerIndex ? 'line-through decoration-danger opacity-70' : ''}`}
              >
                {c}
                {spoil && locked && original === item.answerIndex && <span className="mt-2 block font-code text-xs font-bold text-evalmint">Correct answer</span>}
              </button>
              {showRationale && <p className="px-3 pt-1 font-code text-xs leading-relaxed text-mid">{item.rationales[original]}</p>}
            </div>
          )
        })}
      </>
    )
  }
  if (item.format === 'multi') {
    const order = choiceOrder(item.id, item.choices.length, dayKey(new Date()))
    return (
      <>
        {order.map((original) => {
          const c = item.choices[original]
          if (c === undefined) return null
          const sel = Array.isArray(value) && value.includes(original)
          const correct = item.answerIndices.includes(original)
          const showRationale = spoil && locked && (sel || correct)
          return (
            <div key={original}>
              <button
                onClick={() =>
                  !locked &&
                  onChange((r) => {
                    const arr = Array.isArray(r) ? r : []
                    return arr.includes(original) ? arr.filter((v) => v !== original) : [...arr, original]
                  })
                }
                disabled={locked}
                className={`press flex w-full items-center gap-3 rounded-sm border p-3 text-left font-ui text-sm ${sel && !locked ? 'border-retrieval bg-retrieval/10' : 'border-line bg-base hover:border-mid'} ${spoil && locked && correct ? 'border-evalmint bg-evalmint/5' : ''} ${spoil && locked && sel && !correct ? 'line-through decoration-danger opacity-70' : ''}`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-sm border font-code text-[10px] ${sel ? 'border-retrieval bg-retrieval text-on-accent' : 'border-line'}`}
                >
                  {sel ? '✓' : ''}
                </span>
                <span>{c}{spoil && locked && correct && <span className="mt-2 block font-code text-xs font-bold text-evalmint">Correct answer</span>}</span>
              </button>
              {showRationale && <p className="px-3 pt-1 font-code text-xs leading-relaxed text-mid">{item.rationales[original]}</p>}
            </div>
          )
        })}
      </>
    )
  }
  if (item.format === 'ordering') {
    return (
      <OrderingEditor
        item={item}
        locked={locked}
        spoil={spoil}
        value={Array.isArray(value) ? (value as number[]) : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'matching') {
    return (
      <MatchingEditor
        item={item}
        locked={locked}
        spoil={spoil}
        value={value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<number, number>) : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'numeric') {
    return (
      <NumericEditor
        item={item}
        locked={locked}
        value={typeof value === 'number' && Number.isFinite(value) ? value : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'buckets') {
    return (
      <BucketsEditor
        item={item}
        locked={locked}
        value={value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<number, number>) : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'cloze') {
    return (
      <ClozeEditor
        item={item}
        locked={locked}
        value={Array.isArray(value) ? (value as (number | undefined)[]) : null}
        onChange={(v) => onChange(v as Response)}
      />
    )
  }
  if (item.format === 'stages') {
    return (
      <StagesEditor
        item={item}
        locked={locked}
        value={Array.isArray(value) ? (value as unknown as string[]) : null}
        onChange={(v) => onChange(v as unknown as Response)}
      />
    )
  }
  if (item.format === 'hunt') {
    return (
      <HuntEditor
        item={item}
        locked={locked}
        spoil={spoil}
        value={typeof value === 'number' ? value : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'judge') {
    return (
      <JudgeEditor
        item={item}
        locked={locked}
        spoil={spoil}
        value={typeof value === 'string' && (value === 'A' || value === 'B') ? value : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'querylab') {
    return (
      <QueryLabEditor
        item={item}
        locked={locked}
        value={typeof value === 'string' ? value : null}
        onChange={(v) => onChange(v)}
      />
    )
  }
  if (item.format === 'scatter') {
    return (
      <ScatterEditor
        item={item}
        locked={locked}
        value={
          value && typeof value === 'object' && !Array.isArray(value)
            ? (value as Record<number, { gx: number; gy: number }>)
            : null
        }
        onChange={(v) => onChange(v)}
      />
    )
  }
  return null
}
