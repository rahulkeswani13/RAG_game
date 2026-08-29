export const raggyLines = {
  correct: [
    "Trash panda approves.",
    "Retrieved that like a pro.",
    "The raccoon nods slowly. Respect.",
    "Clean context, clean answer.",
    "You dug through the garbage and found gold.",
  ],
  wrong: [
    "RAGgy side-eyes your source.",
    "That answer came from imagination, not the index.",
    "Hmm. RAGgy smells a hallucination.",
    "Even the raccoon checked the docs on that one.",
    "Bold guess. Wrong, but bold.",
  ],
}

/** One scripted noticing line per opening do mechanic (Epic 3). */
export const raggyNoticing = {
  paramlab: 'Watch the meters. Overlap and hybrid lift recall; cost and latency still collect a tax.',
  chunkSlicer: 'Slide the cut. If a chunk can’t stand alone cold, retrieval will choke on it too.',
  embedScatter: 'Drag the points. Same meaning should cluster; mixed embedders scatter into noise.',
} as const

export type RaggyMechanic = keyof typeof raggyNoticing

export function raggySays(kind: keyof typeof raggyLines, seed: number): string {
  const pool = raggyLines[kind]
  return pool[seed % pool.length]
}

export function raggyNotice(mechanic: RaggyMechanic): string {
  return raggyNoticing[mechanic]
}
