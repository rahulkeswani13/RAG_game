import { isMisconception } from './misconceptions'
import { lengthWarning, standInHits } from './quality'
import type { ContentItem, Lesson } from './schema'

function fullSentence(text: string): boolean {
  return text.trim().split(/\s+/).filter(Boolean).length >= 6 && /\.\s*$/.test(text)
}

export function standInsInValues(value: unknown, worldOrder: number): string[] {
  const hits = new Set<string>()
  const visit = (part: unknown): void => {
    if (typeof part === 'string') {
      for (const hit of standInHits(part, worldOrder)) hits.add(hit)
    } else if (Array.isArray(part)) {
      for (const member of part) visit(member)
    } else if (part && typeof part === 'object') {
      for (const member of Object.values(part)) visit(member)
    }
  }
  visit(value)
  return [...hits]
}

function learnerCopy(item: ContentItem): string[] {
  const common = [item.prompt, item.explanation, item.hint1, item.hint2, item.reveal].filter((value): value is string => !!value)
  if (item.kind === 'scenario') {
    const evidence = item.evidence ? [item.evidence.inputLabel, item.evidence.inputText] : []
    const options = item.options.flatMap((option) => [
      option.label,
      option.why,
      option.evidence?.consequence,
      ...((option.evidence?.lines ?? []).flatMap((line) => [line.label, line.text])),
    ]).filter((value): value is string => !!value)
    return [...common, item.situation, ...evidence, ...options]
  }
  switch (item.format) {
    case 'mcq':
    case 'multi': return [...common, ...item.choices, ...(item.rationales ?? [])]
    case 'ordering': return [...common, ...item.steps]
    case 'matching': return [...common, ...item.pairs.flatMap((pair) => [pair.left, pair.right])]
    case 'numeric': return [...common, item.unit ?? '', item.placeholder ?? '']
    case 'buckets': return [...common, ...item.buckets.map((bucket) => bucket.label), ...item.chips.map((chip) => chip.label)]
    case 'cloze': return [...common, item.template, ...item.options]
    case 'stages': return [...common, ...(item.steps ?? [])]
    case 'hunt': return [...common, ...item.context, ...item.claims]
    case 'judge': return [...common, item.context, item.answerA, item.answerB, item.why]
    case 'querylab': return [...common, ...item.goldTerms, ...Object.values(item.goldAlternates ?? {}).flat(), ...(item.antiTerms ?? [])]
    case 'scatter': return [...common, ...item.chips.map((chip) => chip.label)]
  }
}

export function auditPhase2Item(item: ContentItem, worldOrder: number): string[] {
  const findings: string[] = []
  if (!fullSentence(item.explanation)) findings.push('explanation must be a full sentence of at least six words ending with a period')
  if (item.reveal && !fullSentence(item.reveal)) findings.push('reveal must be a full sentence of at least six words ending with a period')

  if (item.kind === 'scenario') {
    const correct = item.options.find((option) => option.best)
    if (correct && lengthWarning(correct.label, item.options.filter((option) => !option.best).map((option) => option.label))) {
      findings.push('correct option length outside 0.6–1.5× wrong-option mean')
    }
    for (const [index, option] of item.options.entries()) {
      if (!option.why) findings.push(`option ${index + 1} missing why`)
      if (option.best && option.misconception) findings.push(`option ${index + 1} correct answer has misconception`)
      if (!option.best && !option.misconception) findings.push(`option ${index + 1} missing misconception`)
      if (option.misconception && !isMisconception(option.misconception)) findings.push(`option ${index + 1} unknown misconception`)
    }
  } else if (item.format === 'mcq' || item.format === 'multi') {
    if (!item.rationales || item.rationales.length !== item.choices.length) findings.push('missing rationales')
    if (!item.misconceptions || item.misconceptions.length !== item.choices.length) findings.push('missing misconceptions')
    const correct = new Set(item.format === 'mcq' ? [item.answerIndex] : item.answerIndices)
    for (const [index, tag] of (item.misconceptions ?? []).entries()) {
      if (correct.has(index) && tag !== null) findings.push(`choice ${index + 1} correct answer has misconception`)
      if (!correct.has(index) && !tag) findings.push(`choice ${index + 1} missing misconception`)
      if (tag && !isMisconception(tag)) findings.push(`choice ${index + 1} unknown misconception`)
    }
    if (item.format === 'mcq' && lengthWarning(item.choices[item.answerIndex] ?? '', item.choices.filter((_, index) => index !== item.answerIndex))) {
      findings.push('correct option length outside 0.6–1.5× wrong-option mean')
    }
  } else if (item.format === 'querylab') {
    if (item.minCoverage > item.goldTerms.length) findings.push('querylab minCoverage exceeds goldTerms count')
    for (const term of Object.keys(item.goldAlternates ?? {})) {
      if (!item.goldTerms.includes(term)) findings.push(`querylab alternates have unknown gold term "${term}"`)
    }
  }

  for (const hit of new Set(learnerCopy(item).flatMap((text) => standInHits(text, worldOrder)))) {
    findings.push(`stand-in "${hit}"`)
  }
  return findings
}

export function auditPhase2Lesson(lesson: Lesson, worldOrder: number): string[] {
  const findings: string[] = []
  for (const [index, panel] of lesson.panels.entries()) {
    if (!panel.sources?.length) findings.push(`panel ${index + 1} missing sources`)
    for (const hit of new Set([panel.title, panel.body, panel.caption ?? ''].flatMap((text) => standInHits(text, worldOrder)))) {
      findings.push(`panel ${index + 1} stand-in "${hit}"`)
    }
  }
  return findings
}
