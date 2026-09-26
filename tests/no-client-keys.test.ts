import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

async function sourceFiles(directory: string): Promise<string[]> {
  const files: string[] = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await sourceFiles(path))
    else if (/\.[jt]sx?$/.test(entry.name)) files.push(path)
  }
  return files
}

describe('build-time provider key isolation', () => {
  it('keeps provider key names out of browser source files', async () => {
    const forbidden = ['GEMINI_API_KEY', 'OPENAI_API_KEY']
    const violations: string[] = []
    for (const path of await sourceFiles(resolve('src'))) {
      const source = await readFile(path, 'utf8')
      for (const key of forbidden) {
        if (source.includes(key)) violations.push(`${path}: ${key}`)
      }
    }
    expect(violations).toEqual([])
  })
})
