export const raggyLines = {
  correct: [
    'Strong retrieval choice.',
    'The cited evidence supports that answer.',
    'The context contains the detail you needed.',
    'Good call: check the retrieved source.',
    'That change improves the evidence path.',
  ],
  wrong: [
    'That answer is not supported by the retrieved context.',
    'Check whether retrieval returned the source.',
    'The response makes a claim the context cannot support.',
    'A plausible answer still needs evidence.',
    'That choice does not address the retrieval failure.',
  ],
}

/** One scripted noticing line per opening do mechanic (Epic 3). */
export const raggyNoticing = {
  paramlab: 'Compare the current retrieval result with your target before changing the available parameters.',
  chunkSlicer: 'Adjust chunk boundaries so each chunk keeps enough surrounding text to make sense when retrieved.',
  embedScatter: 'Compare the embeddings produced by the same model for related pieces of text.',
} as const

export type RaggyMechanic = keyof typeof raggyNoticing

export function raggySays(kind: keyof typeof raggyLines, seed: number): string {
  const pool = raggyLines[kind]
  return pool[seed % pool.length]
}

export function raggyNotice(mechanic: RaggyMechanic): string {
  return raggyNoticing[mechanic]
}
