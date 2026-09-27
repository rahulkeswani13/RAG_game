import { copyFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const source = resolve('corpus/feed')
const destination = resolve('public/data/feed')
const files = ['posts.json', 'accounts.json', 'viewers.json', 'embeddings.json', 'embeddings.f32.bin'] as const

await mkdir(destination, { recursive: true })
for (const name of files) {
  await copyFile(resolve(source, name), resolve(destination, name))
}

console.log(`Published ${files.length} feed files to public/data/feed`)
