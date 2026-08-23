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

export function raggySays(kind: keyof typeof raggyLines, seed: number): string {
  const pool = raggyLines[kind]
  return pool[seed % pool.length]
}
