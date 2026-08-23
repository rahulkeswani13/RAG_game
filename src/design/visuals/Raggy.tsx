/**
 * RAGgy the Retrieval Raccoon — inline SVG mascot, four moods.
 * Drawn with the brand tokens so he re-themes with skins automatically.
 * Small (<3kb), no assets, crisp at any size.
 */

export type RaggyMood = 'idle' | 'correct' | 'wrong' | 'think'

export function Raggy({
  mood = 'idle',
  size = 72,
  className = '',
}: {
  mood?: RaggyMood
  size?: number
  className?: string
}) {
  const accent =
    mood === 'correct'
      ? 'var(--rq-evalmint)'
      : mood === 'wrong'
        ? 'var(--rq-danger)'
        : mood === 'think'
          ? 'var(--rq-generation)'
          : 'var(--rq-retrieval)'

  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      role="img"
      aria-label={`RAGgy the raccoon looks ${mood}`}
      className={className}
    >
      {/* tail rings */}
      <g transform="rotate(-28 24 74)">
        <ellipse cx={22} cy={76} rx={13} ry={7.5} fill="#5b6472" />
        <ellipse cx={14} cy={79} rx={5} ry={6} fill="#2a303c" />
        <ellipse cx={30} cy={73} rx={4.5} ry={5.5} fill="#2a303c" />
      </g>

      {/* body */}
      <ellipse cx={48} cy={70} rx={26} ry={20} fill="#6b7482" />
      <ellipse cx={48} cy={75} rx={17} ry={12} fill="#d8dde6" />

      {/* head */}
      <g>
        {/* ears */}
        <path d="M26 30 L31 12 L42 24 Z" fill="#6b7482" />
        <path d="M29 27 L32 16 L39 23 Z" fill="#2a303c" />
        <path d="M70 30 L65 12 L54 24 Z" fill="#6b7482" />
        <path d="M67 27 L64 16 L57 23 Z" fill="#2a303c" />

        {/* face */}
        <ellipse cx={48} cy={38} rx={25} ry={21} fill="#8a93a3" />
        {/* mask */}
        <path d="M24 33 Q36 26 47 33 Q47 41 35 42 Q26 41 24 33Z" fill="#2a303c" />
        <path d="M72 33 Q60 26 49 33 Q49 41 61 42 Q70 41 72 33Z" fill="#2a303c" />
        {/* eyes by mood */}
        {mood === 'wrong' ? (
          <>
            <path d="M32 34 l7 5 M39 34 l-7 5" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
            <path d="M57 34 l7 5 M64 34 l-7 5" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
          </>
        ) : mood === 'think' ? (
          <>
            <circle cx={37} cy={36} r={3.1} fill="#fff" />
            <circle cx={59} cy={35} r={3.1} fill="#fff" />
            <circle cx={38} cy={37} r={1.5} fill="#0b0e14" />
            <circle cx={58} cy={36} r={1.5} fill="#0b0e14" />
          </>
        ) : (
          <>
            <circle cx={37} cy={36} r={3.4} fill="#fff" />
            <circle cx={59} cy={36} r={3.4} fill="#fff" />
            <circle cx={37} cy={36.5} r={1.7} fill="#0b0e14" />
            <circle cx={59} cy={36.5} r={1.7} fill="#0b0e14" />
            {mood === 'correct' && (
              <>
                <path d="M30 30 l4 -3 M44 30 l-4 -3" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
                <path d="M52 30 l4 -3 M66 30 l-4 -3" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
              </>
            )}
          </>
        )}
        {/* snout */}
        <ellipse cx={48} cy={46} rx={9} ry={6.5} fill="#d8dde6" />
        <ellipse cx={48} cy={43.5} rx={3} ry={2.2} fill="#1c212b" />
        {/* mouth */}
        {mood === 'correct' ? (
          <path d="M42 50 Q48 55 54 50" stroke="#1c212b" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        ) : mood === 'wrong' ? (
          <path d="M43 52 Q48 48.5 53 52" stroke="#1c212b" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M44 50 H52" stroke="#1c212b" strokeWidth={1.6} strokeLinecap="round" />
        )}
      </g>

      {/* paws */}
      <ellipse cx={30} cy={82} rx={6} ry={4.5} fill="#4d5462" />
      <ellipse cx={66} cy={82} rx={6} ry={4.5} fill="#4d5462" />

      {/* mood antenna: the little retrieval signal */}
      <g>
        <circle cx={80} cy={18} r={3} fill={accent}>
          {(mood === 'correct' || mood === 'wrong') && (
            <animate attributeName="opacity" values="1;0.35;1" dur="0.9s" repeatCount="indefinite" />
          )}
        </circle>
        <path d="M76 24 Q80 20 84 24" stroke={accent} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        <path d="M73 28 Q80 21 87 28" stroke={accent} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
    </svg>
  )
}
