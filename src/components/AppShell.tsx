import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useProgress } from '../game/state/progress'
import { levelForXp, xpIntoLevel } from '../game/progression/xp'
import { SKINS, unlockedSkins } from '../game/progression/skins'
import { isPlayFocusPath } from '../game/engine/focus-path'
import { dueCount } from '../game/engine/today'
import { dayKey } from '../game/progression/streaks'
import { isOn } from '../config/features'

function nav(label: string, to: string) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      className={({ isActive }) =>
        `press inline-flex min-h-9 items-center rounded-sm border px-2.5 py-1.5 font-code text-[11px] font-bold tracking-widest ${isActive ? 'border-retrieval bg-retrieval text-on-accent' : 'border-line bg-raised text-mid hover:border-mid hover:text-hi'}`
      }
    >
      {label}
    </NavLink>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const raw = useProgress()
  const xp = typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? raw.xp : 0
  const streak = raw.streak && typeof raw.streak.current === 'number' ? raw.streak : { current: 0, best: 0, lastDay: null, freezes: 0 }
  const skins = raw.skins && typeof raw.skins.active === 'string' ? raw.skins : { unlocked: ['cluster-default'], active: 'cluster-default' }
  const settings = raw.settings && typeof raw.settings.sound === 'boolean' ? raw.settings : { sound: true, theme: 'dark' as const }
  const nodes = (raw.nodes ?? {}) as Record<string, { depthsCleared?: unknown }>
  const misses = raw.misses ?? []
  const due = dueCount(misses, dayKey(new Date()))
  const location = useLocation()

  // apply active skin theme
  useEffect(() => {
    try {
      const skin = SKINS.find((s) => s.id === (skins as { active: string }).active)
      const has = (() => {
        try { return unlockedSkins(useProgress.getState()).has((skins as { active: string }).active) } catch { return false }
      })()
      document.documentElement.dataset.theme = has ? (skin?.theme ?? 'dark') : 'dark'
      document.documentElement.dataset.skin = (skins as { active: string }).active
    } catch { /* ignore skin errors */ }
  }, [skins.active])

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
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2.5 sm:px-4">
          <Link to="/" className="press inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <span className="grid h-6 w-6 place-items-center rounded-sm bg-retrieval font-code text-[10px] font-bold text-on-accent">RQ</span>
            RAG<span className="text-retrieval">Q</span>
            <span className="hidden font-code text-[10px] font-normal tracking-widest text-mid sm:inline">LAB NOTEBOOK</span>
          </Link>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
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

            {due > 0 ? (
              <Link
                to="/review"
                aria-label={`streak ${streak.current}d, ${due} due`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-line bg-raised px-2.5 font-code text-xs tabular-nums"
                title="day streak"
              >
                <span className="h-2 w-2 rounded-full bg-generation" aria-hidden />
                {streak.current}d
                <span className="grid min-h-5 min-w-5 place-items-center rounded-sm bg-generation px-1 font-bold text-on-accent">{due}</span>
              </Link>
            ) : (
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-line bg-raised px-2.5 font-code text-xs tabular-nums" title="day streak">
                <span className="h-2 w-2 rounded-full bg-generation" aria-hidden />
                {streak.current}d
              </span>
            )}

            <nav className="flex items-center gap-1.5" aria-label="Primary">
              {nav('MAP', '/')}
              {nav('GLOSSARY', '/glossary')}
              {isOn('profile') && nav('PROFILE', '/profile')}
              {isOn('medals') && nav('MEDALS', '/medals')}
              {isOn('locker') && nav('LOCKER', '/locker')}
            </nav>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-line bg-raised/40 py-6 text-center font-code text-[11px] tracking-widest text-mid">
        RAG QUEST · LAB NOTEBOOK · 12 LABS · NO ACCOUNTS · NO TRACKING
      </footer>
      {/* silence unused var for sound until wired into lesson */}
      <span hidden>{String(settings.sound)}{Object.keys(nodes).length}</span>
    </div>
  )
}
