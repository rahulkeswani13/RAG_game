import type { ProgressShape } from './migrations'

export interface SkinDef {
  id: string
  title: string
  description: string
  theme: 'dark' | 'light'
  unlock: (p: ProgressShape) => boolean
  hint: string
}

export const SKINS: SkinDef[] = [
  {
    id: 'cluster-default',
    title: 'Cluster Default',
    description: 'The original vector field palette.',
    theme: 'dark',
    unlock: () => true,
    hint: 'Always available',
  },
  {
    id: 'terminal-green',
    title: 'Terminal Green',
    description: 'For people with opinions about fonts.',
    theme: 'dark',
    unlock: (p) => p.xp >= 1500,
    hint: 'Unlocks at 1,500 XP',
  },
  {
    id: 'paper-light',
    title: 'Paper Light',
    description: 'Daylight-friendly torn chunks.',
    theme: 'light',
    unlock: (p) => p.stats.lessons >= 5,
    hint: 'Unlocks after 5 lessons',
  },
  {
    id: 'sunset-rrf',
    title: 'Sunset RRF',
    description: 'Warm fusion of day and night.',
    theme: 'dark',
    unlock: (p) => p.streak.best >= 7,
    hint: 'Unlocks at a 7-day streak',
  },
]

export function unlockedSkins(p: ProgressShape): Set<string> {
  return new Set(SKINS.filter((s) => s.unlock(p)).map((s) => s.id))
}
