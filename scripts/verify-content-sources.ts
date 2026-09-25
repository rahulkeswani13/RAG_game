import { lessons } from '../src/content/lessons'

const worldArg = process.argv.find((arg) => arg.startsWith('--world='))
const requestedWorld = worldArg?.slice('--world='.length)
const urls = new Map<string, string[]>()

for (const lesson of lessons) {
  if (requestedWorld && lesson.worldId !== requestedWorld) continue
  for (const [index, panel] of lesson.panels.entries()) {
    for (const source of panel.sources ?? []) {
      const where = `${lesson.worldId} Level ${lesson.depth} panel ${index + 1}`
      urls.set(source.url, [...(urls.get(source.url) ?? []), where])
    }
  }
}

async function resolves(url: string): Promise<{ ok: boolean; detail: string }> {
  for (const method of ['HEAD', 'GET'] as const) {
    try {
      const response = await fetch(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(15_000),
      })
      await response.body?.cancel()
      if (response.ok) return { ok: true, detail: `${response.status} ${response.url}` }
      if (method === 'GET') return { ok: false, detail: `${response.status} ${response.url}` }
    } catch (error) {
      if (method === 'GET') return { ok: false, detail: error instanceof Error ? error.message : String(error) }
    }
  }
  return { ok: false, detail: 'No response' }
}

const entries = [...urls.entries()]
let next = 0
let failures = 0
const workers = Array.from({ length: Math.min(4, entries.length) }, async () => {
  while (next < entries.length) {
    const [url, panels] = entries[next++]!
    const result = await resolves(url)
    console.log(`${result.ok ? 'OK' : 'FAIL'} ${url} — ${result.detail} — ${panels.join(', ')}`)
    if (!result.ok) failures++
  }
})
await Promise.all(workers)
console.log(`checked ${entries.length} unique source URLs — ${failures} unresolved`)
if (failures) process.exitCode = 1
