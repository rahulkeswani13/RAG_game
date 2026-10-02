export interface RecordedVariantOutput {
  itemIndex: number
  text: string
}

export interface RecordedVariantOutputs {
  task: string
  outputs: readonly RecordedVariantOutput[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMultiQueryEnvelope(text: string): boolean {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return false
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.items)) return false
  return parsed.items.every((item): item is string => typeof item === 'string')
}

/** Excludes the structured multi-query wrapper while preserving each parsed search question. */
export function selectUsableVariantOutputs(variant: RecordedVariantOutputs): RecordedVariantOutput[] {
  if (variant.task !== 'multi_query') return [...variant.outputs]
  return variant.outputs.filter(({ text }) => !isMultiQueryEnvelope(text))
}
