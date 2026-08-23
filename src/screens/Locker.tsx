import { SKINS, unlockedSkins } from '../game/progression/skins'
import { useProgress } from '../game/state/progress'
import { sfx } from '../design/audio'

export default function Locker() {
  const progress = useProgress()
  const unlocked = unlockedSkins(progress)

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Locker</h1>
      <p className="mt-1 text-mid">Skins earn themselves. No shop, no coins, no nonsense.</p>

      <h2 className="mt-6 mb-3 font-code text-xs uppercase tracking-widest text-mid">Themes</h2>
      <div className="space-y-2">
        {SKINS.map((skin) => {
          const isUnlocked = unlocked.has(skin.id)
          const isActive = progress.skins.active === skin.id
          return (
            <button
              key={skin.id}
              disabled={!isUnlocked}
              onClick={() => {
                progress.setSkin(skin.id)
                if (progress.settings.sound) sfx.tick()
              }}
              className={`press flex w-full items-center gap-3 rounded-xl border p-4 text-left ${
                isActive && isUnlocked ? 'border-retrieval bg-retrieval/10' : 'border-line hover:border-mid'
              } ${!isUnlocked ? 'opacity-45' : ''}`}
            >
              <span aria-hidden className="text-2xl">{isUnlocked ? (isActive ? '✅' : '🎨') : '🔒'}</span>
              <span className="flex-1">
                <span className="block font-semibold">{skin.title}</span>
                <span className="block text-xs text-mid">{isUnlocked ? skin.description : skin.hint}</span>
              </span>
            </button>
          )
        })}
      </div>

      <h2 className="mt-8 mb-3 font-code text-xs uppercase tracking-widest text-mid">Settings</h2>
      <button
        onClick={progress.toggleSound}
        className="press flex w-full items-center justify-between rounded-xl border border-line p-4"
        aria-pressed={progress.settings.sound}
      >
        <span>Sound effects</span>
        <span className="font-code text-sm text-mid">{progress.settings.sound ? 'on 🔊' : 'off 🔇'}</span>
      </button>

      <h2 className="mt-8 mb-3 font-code text-xs uppercase tracking-widest text-mid">Danger zone</h2>
      <button
        onClick={() => {
          if (window.confirm('Wipe ALL local progress? This cannot be undone.')) progress.reset()
        }}
        className="press w-full rounded-xl border border-danger/40 p-4 text-left text-danger"
      >
        Reset all progress
      </button>
    </main>
  )
}
