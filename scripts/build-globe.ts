import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, resolve } from 'node:path'
import { env, pipeline } from '@huggingface/transformers'
import { lessons } from '../src/content/lessons.ts'
import { createGlobeData, type EmbeddedGlobeItem } from './lib/globe-data.ts'

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'
const GLOSSARY_PATH = resolve('src/content/glossary.json')
const OUTPUT_PATH = resolve('src/content/generated/globe.json')
const BATCH_SIZE = 24

interface GlossaryEntry {
  tag: string
  term: string
  shortDef: string
  longDef: string
  firstIntroduced: { worldId: string }
}

interface SourceText extends Omit<EmbeddedGlobeItem, 'embedding'> {
  text: string
}

async function main(): Promise<void> {
  const glossary = JSON.parse(await readFile(GLOSSARY_PATH, 'utf8')) as GlossaryEntry[]
  const sources = sourceTexts(glossary)
  if (sources.length > 400) throw new Error(`Globe source has ${sources.length} entries; maximum is 400`)

  env.cacheDir = process.env.RAG_GLOBE_CACHE ?? resolve(tmpdir(), 'rag-quest-hf-cache')
  let lastReportedProgress = -10
  const embedder = await pipeline('feature-extraction', MODEL_ID, {
    dtype: 'fp32',
    progress_callback: (info) => {
      if (info.status === 'progress_total') {
        const progress = Math.floor(info.progress)
        if (progress - lastReportedProgress >= 10 || progress === 100) {
          lastReportedProgress = progress
          console.log(`Downloading ${MODEL_ID}: ${progress}%`)
        }
      }
    },
  })

  const embedded: EmbeddedGlobeItem[] = []
  try {
    for (let start = 0; start < sources.length; start += BATCH_SIZE) {
      const batch = sources.slice(start, start + BATCH_SIZE)
      const output = await embedder(batch.map(({ text }) => text), { pooling: 'mean', normalize: true })
      let vectors: number[][]
      try {
        vectors = output.tolist() as unknown as number[][]
      } finally {
        output.dispose()
      }
      if (vectors.length !== batch.length) throw new Error('Embedding model returned an unexpected batch size')
      for (const [index, vector] of vectors.entries()) {
        const source = batch[index]!
        embedded.push({
          id: source.id,
          worldId: source.worldId,
          kind: source.kind,
          label: source.label,
          embedding: vector,
        })
      }
      process.stdout.write(`Embedded ${Math.min(start + BATCH_SIZE, sources.length)}/${sources.length}\n`)
    }
  } finally {
    await embedder.dispose()
  }

  const worldIds = [...new Set(lessons.map(({ worldId }) => worldId))]
  const data = createGlobeData(embedded, worldIds, MODEL_ID)
  await mkdir(dirname(OUTPUT_PATH), { recursive: true })
  await writeFile(OUTPUT_PATH, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  console.log(`Wrote ${data.points.length} globe points across ${data.worldCentroids.length} worlds to ${OUTPUT_PATH}`)
}

function sourceTexts(glossary: readonly GlossaryEntry[]): SourceText[] {
  const panels: SourceText[] = lessons.flatMap((lesson) =>
    lesson.panels.map((panel, index) => ({
      id: `panel:${lesson.worldId}:level-${lesson.depth}:${index + 1}`,
      worldId: lesson.worldId,
      kind: 'panel' as const,
      label: panel.title,
      text: `${panel.title}. ${panel.body}`,
    })),
  )
  const terms: SourceText[] = glossary.map((entry) => ({
    id: `glossary:${entry.tag}`,
    worldId: entry.firstIntroduced.worldId,
    kind: 'glossary' as const,
    label: entry.term,
    text: `${entry.term}. ${entry.shortDef} ${entry.longDef}`,
  }))
  return [...panels, ...terms]
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
