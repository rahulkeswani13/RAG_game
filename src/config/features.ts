/** Build-time feature switches. Defaults are the focused launch. */

export const FEATURE_FLAGS = [
  'boss',
  'interview',
  'readiness',
  'weekly',
  'quests',
  'medals',
  'locker',
  'combo',
  'spellbook',
  'hints',
  'xpUi',
  'mascot',
  'profile',
  'worldGate',
  'pipelineStrip',
  'simParamLab',
  'liveMode',
  'analytics',
  'problems',
  'daily',
  'xCaseStudy',
] as const

export type FeatureFlag = (typeof FEATURE_FLAGS)[number]

const FLAG_SET = new Set<string>(FEATURE_FLAGS)

export function isFeatureFlag(value: string): value is FeatureFlag {
  return FLAG_SET.has(value)
}

/** `all`, or a comma-separated list. The completed case study is on by default. */
export function resolveFeatureSet(raw: string | undefined): Record<FeatureFlag, boolean> {
  const trimmed = raw?.trim() ?? ''
  const all = trimmed === 'all'
  const defaults = trimmed === ''
  const listed = new Set(
    trimmed
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0 && part !== 'all'),
  )
  return Object.fromEntries(
    FEATURE_FLAGS.map((flag) => [flag, all || listed.has(flag) || (defaults && flag === 'xCaseStudy')]),
  ) as Record<FeatureFlag, boolean>
}

/** Dev-only `?flags=boss,medals` preview. Unknown names are ignored. */
export function parseDevFlags(search: string): FeatureFlag[] {
  const query = search.startsWith('?') ? search.slice(1) : search
  const raw = new URLSearchParams(query).get('flags')
  if (!raw) return []
  const out: FeatureFlag[] = []
  for (const part of raw.split(',')) {
    const token = part.trim()
    if (isFeatureFlag(token) && !out.includes(token)) out.push(token)
  }
  return out
}

const envRaw = (import.meta.env as { VITE_FEATURES?: string }).VITE_FEATURES

export const FEATURES: Record<FeatureFlag, boolean> = resolveFeatureSet(envRaw)

export function isOn(flag: FeatureFlag): boolean {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    if (parseDevFlags(window.location.search).includes(flag)) return true
  }
  return FEATURES[flag]
}
