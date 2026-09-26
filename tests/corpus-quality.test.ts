import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

describe('corpus document quality', () => {
  it('does not pad article-specific rules with repeated template prose', async () => {
    const names = (await readdir(resolve('corpus/docs'))).filter((name) => name.endsWith('.md'))
    const texts = await Promise.all(names.map((name) => readFile(resolve('corpus/docs', name), 'utf8')))
    const paragraphs = texts.flatMap((text) => text.split('\n\n').map((paragraph) => paragraph.trim()))
      .filter((paragraph) => paragraph.split(/\s+/).length >= 20)
    const counts = new Map<string, number>()
    for (const paragraph of paragraphs) counts.set(paragraph, (counts.get(paragraph) ?? 0) + 1)
    const repeated = paragraphs.filter((paragraph) => (counts.get(paragraph) ?? 0) > 1)

    expect(repeated.length / paragraphs.length).toBeLessThan(0.25)

    const sentences = texts.flatMap((text) => text.split(/(?<=[.!?])\s+/))
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.split(/\s+/).length >= 12)
    const sentenceCounts = new Map<string, number>()
    for (const sentence of sentences) sentenceCounts.set(sentence, (sentenceCounts.get(sentence) ?? 0) + 1)
    const repeatedSentences = sentences.filter((sentence) => (sentenceCounts.get(sentence) ?? 0) > 1)
    expect(repeatedSentences.length / sentences.length).toBeLessThan(0.25)
  })
})
