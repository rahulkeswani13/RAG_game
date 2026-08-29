/**
 * Pure chunking helpers for ChunkSlicer sandbox.
 * Tokens approximated as whitespace-separated words for browser demo.
 * Real pipeline uses tokenizer; this is intentionally naive but deterministic.
 */

export function approxTokens(text: string): number {
  if (!text.trim()) return 0
  return text.trim().split(/\s+/).length
}

export function chunkText(text: string, targetTokens: number, overlapTokens: number): string[] {
  if (targetTokens <= 0) return [text]
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const overlap = Math.min(Math.max(0, overlapTokens), Math.floor(targetTokens / 2))
  const step = Math.max(1, targetTokens - overlap)
  const chunks: string[] = []
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + targetTokens)
    if (slice.length === 0) break
    chunks.push(slice.join(' '))
    if (i + targetTokens >= words.length) break
  }
  return chunks
}

export function chunkStats(chunks: string[]): { count: number; avgTokens: number; min: number; max: number } {
  if (chunks.length === 0) return { count: 0, avgTokens: 0, min: 0, max: 0 }
  const lens = chunks.map(approxTokens)
  return {
    count: chunks.length,
    avgTokens: Math.round(lens.reduce((a, b) => a + b, 0) / lens.length),
    min: Math.min(...lens),
    max: Math.max(...lens),
  }
}

// For testing: recursive character splitter simulation - not used in UI but documents 512t benchmark
export function recommendChunking(docType: 'prose' | 'structured' | 'transcript'): { size: number; overlap: number; note: string } {
  switch (docType) {
    case 'structured':
      return { size: 512, overlap: 50, note: 'header-aware split with metadata' }
    case 'transcript':
      return { size: 400, overlap: 40, note: 'semantic boundaries on topic shifts' }
    default:
      return { size: 512, overlap: 50, note: 'recursive 512 tokens + about 10% overlap as a starting default' }
  }
}
