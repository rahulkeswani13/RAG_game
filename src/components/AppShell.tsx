import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useProgress } from '../game/state/progress'
import { levelForXp, xpIntoLevel } from '../game/progression/xp'
import { SKINS, unlockedSkins } from '../game/progression/skins'
import { isPlayFocusPath } from '../game/engine/focus-path'
import { dueCount } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import { isOn } from '../config/features'
import type { ThemePreference } from '../game/progression/migrations'

const navIcons = {
  Home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-6h6v6" />
    </svg>
  ),
  Problems: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 2.8 20h18.4L12 3Z" />
      <path d="M12 9v5m0 3h.01" />
    </svg>
  ),
  Review: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4" />
      <path d="M9 12h6m-6 3h4" />
    </svg>
  ),
  Glossary: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
      <path d="M4 18a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8m-8 4h8" />
    </svg>
  ),
} as const

function nav(label: keyof typeof navIcons, to: string, due = 0) {
  const accessibleLabel = label === 'Review' && due > 0 ? `Review, ${due} due` : label
  return (
    <NavLink
      to={to}
      aria-label={accessibleLabel}
      title={label}
      className={({ isActive }) =>
        `press relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm border px-2 font-code text-[11px] font-bold tracking-widest sm:justify-start sm:px-2.5 ${isActive ? 'border-retrieval bg-retrieval text-on-accent' : 'border-line bg-raised text-mid hover:border-mid hover:text-hi'}`
      }
    >
      <span className="h-4 w-4 shrink-0">{navIcons[label]}</span>
      <span className="sr-only sm:not-sr-only">{label}</span>
      {label === 'Review' && due > 0 && (
        <span aria-hidden="true" className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-generation px-1 font-code text-[10px] font-bold text-on-accent">
          {due > 99 ? '99+' : due}
        </span>
      )}
    </NavLink>
  )
}

function themeIcon(theme: ThemePreference) {
  if (theme === 'system') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8m-4-4v4" />
      </svg>
    )
  }
  if (theme === 'light') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />
    </svg>
  )
}

function nextTheme(theme: ThemePreference): ThemePreference {
  if (theme === 'system') return 'light'
  if (theme === 'light') return 'dark'
  return 'system'
}

export function AppShell({ children }: { children: ReactNode }) {
  const raw = useProgress()
  const setTheme = useProgress((state) => state.setTheme)
  const xp = typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? raw.xp : 0
  const streak = raw.streak && typeof raw.streak.current === 'number' ? raw.streak : { current: 0, best: 0, lastDay: null, freezes: 0 }
  const skins = raw.skins && typeof raw.skins.active === 'string' ? raw.skins : { unlocked: ['cluster-default'], active: 'cluster-default' }
  const settings = raw.settings && typeof raw.settings.sound === 'boolean' ? raw.settings : { sound: true, theme: 'system' as const }
  const themePreference: ThemePreference = settings.theme === 'light' || settings.theme === 'dark' ? settings.theme : 'system'
  const nodes = (raw.nodes ?? {}) as Record<string, { depthsCleared?: unknown }>
  const misses = raw.misses ?? []
  const due = dueCount(misses, dayKey(new Date()))
  const location = useLocation()

  useEffect(() => {
    const media = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null

    const applyTheme = () => {
      const systemTheme = media?.matches ? 'dark' : 'light'
      let effectiveTheme = themePreference === 'system' ? systemTheme : themePreference
      if (isOn('locker')) {
        try {
          const activeSkin = skins.active
          const available = unlockedSkins(useProgress.getState()).has(activeSkin)
          const skin = available ? SKINS.find((candidate) => candidate.id === activeSkin) : undefined
          if (skin) {
            document.documentElement.dataset.skin = activeSkin
            if (themePreference === 'system' && activeSkin !== 'cluster-default') effectiveTheme = skin.theme
          } else {
            delete document.documentElement.dataset.skin
          }
        } catch {
          delete document.documentElement.dataset.skin
        }
      } else {
        delete document.documentElement.dataset.skin
      }
      document.documentElement.dataset.theme = effectiveTheme
      const themeColor = window.getComputedStyle(document.documentElement).getPropertyValue('--rq-base').trim()
      const themeColorMeta = document.querySelector('meta[name="theme-color"]')
      if (themeColor && themeColorMeta) themeColorMeta.setAttribute('content', themeColor)
    }

    applyTheme()
    media?.addEventListener('change', applyTheme)
    return () => media?.removeEventListener('change', applyTheme)
  }, [themePreference, skins.active])

  let level = 1
  let into = 0
  let need = 100
  try {
    level = levelForXp(xp)
    const v = xpIntoLevel(xp)
    into = v.into
    need = v.need
  } catch { /* keep defaults */ }

  // hide chrome during focused play
  const focusMode = isPlayFocusPath(location.pathname)

  if (focusMode) return <>{children}</>

  return (
    <div className="min-h-dvh">
      <div className="app-atmosphere" aria-hidden />
      <header className="sticky top-0 z-40 border-b border-line bg-base/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-2 py-2 sm:gap-3 sm:px-4">
          <Link to="/" aria-label="RAG Quest home" className="press inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 font-display text-lg font-extrabold tracking-tight sm:justify-start">
            <span className="grid h-6 w-6 place-items-center rounded-sm bg-retrieval font-code text-[10px] font-bold text-on-accent">RQ</span>
            <span className="hidden sm:inline">RAG<span className="text-retrieval">Q</span></span>
            <span className="sr-only">RAG Quest</span>
          </Link>

          <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2">
            {isOn('xpUi') && (
              <div className="hidden min-w-[140px] sm:block" title={`${into}/${need} XP`}>
                <div className="flex justify-between font-code text-[10px] tracking-widest text-mid">
                  <span>LVL {level}</span>
                  <span className="tabular-nums">{xp} XP</span>
                </div>
                <div className="mt-1 h-1 rounded bg-line">
                  <div className="h-full rounded-sm bg-medal transition-all duration-500 ease-out" style={{ width: `${(into / need) * 100}%` }} />
                </div>
              </div>
            )}

            <nav className="flex items-center gap-0.5 sm:gap-1.5" aria-label="Primary">
              {nav('Home', '/')}
              {isOn('problems') && nav('Problems', '/incident')}
              {nav('Review', '/review', due)}
              {nav('Glossary', '/glossary')}
            </nav>

            <span className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-sm border border-line bg-raised px-1.5 font-code text-xs tabular-nums sm:gap-1.5 sm:px-2.5" title="day streak" aria-label={`${streak.current} day streak`}>
              <span className="h-2 w-2 rounded-full bg-generation" aria-hidden="true" />
              {streak.current}d
            </span>

            <button
              type="button"
              onClick={() => setTheme(nextTheme(themePreference))}
              aria-label={`Theme: ${themePreference}`}
              title={`Theme: ${themePreference}`}
              className="press inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-sm border border-line bg-raised px-2 font-code text-[11px] font-bold tracking-widest text-mid hover:border-mid hover:text-hi"
            >
              <span className="h-4 w-4">{themeIcon(themePreference)}</span>
              <span className="hidden sm:inline">{themePreference}</span>
            </button>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-line bg-raised/40 py-6 text-center font-code text-[11px] tracking-widest text-mid">
        RAG QUEST · LEARN RAG BY RUNNING IT
      </footer>
      {/* silence unused var for sound until wired into lesson */}
      <span hidden>{String(settings.sound)}{Object.keys(nodes).length}</span>
    </div>
  )
}
