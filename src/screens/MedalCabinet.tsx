import { Link } from 'react-router-dom'
import { MEDALS } from '../game/progression/medals'
import { useProgress } from '../game/state/progress'

export default function MedalCabinet() {
  const owned = new Set(useProgress((s) => s.medals))

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Medal cabinet</h1>
      <p className="mt-1 text-mid">
        {owned.size}/{MEDALS.length} earned
      </p>

      <ul className="stagger mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {MEDALS.map((m) => {
          const has = owned.has(m.id)
          return (
            <li
              key={m.id}
              className={`rounded-xl border p-4 text-center ${
                has ? 'border-medal/50 bg-raised/60' : 'border-line bg-raised/30 opacity-50'
              }`}
            >
              <span aria-hidden className={`block text-3xl ${has ? '' : 'grayscale'}`}>{m.icon}</span>
              <p className="mt-2 font-semibold">{has ? m.title : '???'}</p>
              <p className="mt-1 text-xs text-mid">{m.description}</p>
            </li>
          )
        })}
      </ul>

      <Link to="/" className="press mt-6 inline-block font-code text-xs text-mid hover:text-hi">← back to the field</Link>
    </main>
  )
}
