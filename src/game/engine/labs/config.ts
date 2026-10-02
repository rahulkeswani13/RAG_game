import type { LabControlValues } from './types'

export const CORPUS_CONFIG_IDS = [
  'tokens-128-o0',
  'tokens-128-o20',
  'tokens-256-o0',
  'tokens-256-o20',
  'tokens-512-o0',
  'tokens-512-o20',
  'tokens-1024-o0',
  'tokens-1024-o20',
  'heading-aware',
] as const

function asOverlap(value: unknown): 'o0' | 'o20' | null {
  if (value === undefined || value === null) return 'o0'
  if (value === 0 || value === '0' || value === '0%') return 'o0'
  if (value === 20 || value === '20' || value === '20%' || value === 0.2 || value === '0.2') return 'o20'
  return null
}

function chunkSize(value: unknown): '128' | '256' | '512' | '1024' | null {
  if (value === 128 || value === '128' || value === 'tokens-128') return '128'
  if (value === 256 || value === '256' || value === 'tokens-256') return '256'
  if (value === 512 || value === '512' || value === 'tokens-512') return '512'
  if (value === 1024 || value === '1024' || value === 'tokens-1024') return '1024'
  return null
}

/** Resolve authored chunk controls to one prebuilt corpus configuration. */
export function getCorpusConfigId(
  controls: LabControlValues,
  availableConfigIds?: readonly string[],
): string | null {
  const preset = controls.chunkPreset
  const overlap = asOverlap(controls.overlap)
  let configId: string | null

  if (preset === 'heading-aware') {
    configId = 'heading-aware'
  } else {
    const size = chunkSize(preset)
    if (size) configId = overlap ? `tokens-${size}-${overlap}` : null
    else if (preset === undefined) {
      configId = overlap ? `tokens-512-${overlap}` : null
    } else if (typeof preset === 'string' && CORPUS_CONFIG_IDS.includes(preset as (typeof CORPUS_CONFIG_IDS)[number])) {
      const match = /^tokens-(128|256|512|1024)-(o0|o20)$/.exec(preset)
      if (match && controls.overlap !== undefined) {
        const selectedOverlap = asOverlap(controls.overlap)
        configId = selectedOverlap ? `tokens-${match[1]}-${selectedOverlap}` : null
      } else configId = preset
    } else configId = null
  }

  if (!configId) return null
  if (!CORPUS_CONFIG_IDS.includes(configId as (typeof CORPUS_CONFIG_IDS)[number])) return null
  if (availableConfigIds && !availableConfigIds.includes(configId)) return null
  return configId
}
