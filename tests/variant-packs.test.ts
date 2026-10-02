import { describe, expect, it } from 'vitest'
import { findItem, getWorld, quizForAttempt, worlds } from '../src/content'
import { pipelineOrder, type QuizItem } from '../src/content/schema'
import {
  ONE_OFF_FORMATS,
  VARIANT_DECISIONS,
  decisionFingerprint,
  jaccard,
  shingles,
} from '../src/content/variant-packs'
import { isCorrect } from '../src/game/engine/scoring'

describe('Epic 10 variant packs', () => {
  it('catalogs two clones per one-off format with unique decisions', () => {
    for (const format of ONE_OFF_FORMATS) {
      const rows = VARIANT_DECISIONS.filter((r) => r.format === format)
      const min = format === 'numeric' ? 5 : 3
      expect(rows.length, format).toBeGreaterThanOrEqual(min)
      const decisions = rows.map((r) => r.decision)
      expect(new Set(decisions).size, format).toBe(decisions.length)
    }
  })

  it('every catalog id exists, matches format, and lives in its world JSON', () => {
    for (const row of VARIANT_DECISIONS) {
      const item = findItem(row.id)
      expect(item, row.id).toBeDefined()
      expect(item?.kind).toBe('quiz')
      expect((item as QuizItem).format, row.id).toBe(row.format)
    }
  })

  it('one-leap: payload fingerprints are unique per format', () => {
    const byFormat = new Map<string, string[]>()
    for (const w of worlds) {
      for (const item of w.items) {
        if (item.kind !== 'quiz') continue
        if (!(ONE_OFF_FORMATS as readonly string[]).includes(item.format)) continue
        const prints = byFormat.get(item.format) ?? []
        prints.push(decisionFingerprint(item))
        byFormat.set(item.format, prints)
      }
    }
    for (const format of ONE_OFF_FORMATS) {
      const prints = byFormat.get(format) ?? []
      expect(prints.length, format).toBeGreaterThanOrEqual(format === 'numeric' ? 5 : 3)
      expect(new Set(prints).size, `${format} fingerprints ${prints.join(' | ')}`).toBe(prints.length)
    }
  })

  it('one-leap: same-format prompts are not noun-swap near-dups', () => {
    for (const format of ONE_OFF_FORMATS) {
      const items = worlds.flatMap((w) => w.items).filter((i): i is QuizItem => i.kind === 'quiz' && i.format === format)
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const sim = jaccard(shingles(items[i].prompt), shingles(items[j].prompt))
          expect(sim, `${items[i].id} ~ ${items[j].id}`).toBeLessThan(0.5)
        }
      }
    }
  })

  it('append-only: attempt 0 still opens on the original MCQ burst', () => {
    const world = getWorld('rag-basics')
    expect(world).toBeDefined()
    const first = quizForAttempt(world!, 1, 0, 3).map((q) => q.id)
    expect(first).toEqual(['rag-basics.d1.q1', 'rag-basics.d1.q2', 'rag-basics.d1.q3'])
  })
})

describe('stages optional steps', () => {
  it('omitted steps still grade the canonical six', () => {
    expect(pipelineOrder({})).toEqual(['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval'])
    const item = findItem('rag-basics.d1.q11') as QuizItem
    expect(item.format).toBe('stages')
    const want = [
      'Read the question',
      'Retrieve relevant source text',
      'Pass source text to generation',
      'Generate an answer from the source',
    ]
    expect(pipelineOrder(item)).toEqual(want)
    expect(isCorrect(item, want)).toBe(true)
  })

  it('query-time clone rejects the wrong order and accepts look-up-then-write', () => {
    const item = findItem('rag-basics.d2.q12') as QuizItem
    expect(item.format).toBe('stages')
    const want = pipelineOrder(item)
    expect(want[0]).toMatch(/query/i)
    expect(want[1]).toMatch(/retriev/i)
    expect(isCorrect(item, ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval'])).toBe(false)
    expect(isCorrect(item, want)).toBe(true)
  })

  it('agentic clone grades a retrieve-check-retrieve loop', () => {
    const item = findItem('agentic-rag.d2.q11') as QuizItem
    expect(item.format).toBe('stages')
    const want = ['retrieve', 'generate', 'check grounding', 'retrieve again', 'generate final']
    expect(pipelineOrder(item)).toEqual(want)
    expect(isCorrect(item, want)).toBe(true)
    expect(isCorrect(item, ['ingest', 'embed', 'retrieve', 'rerank', 'generate', 'eval'])).toBe(false)
  })
})
