const COLORS = ['var(--rq-retrieval)', 'var(--rq-generation)', 'var(--rq-evalmint)', 'var(--rq-agentic)', 'var(--rq-medal)']

/** DOM confetti burst via WAAPI. No-op under prefers-reduced-motion. */
export function burst(count = 60): void {
  if (typeof document === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const host = document.createElement('div')
  Object.assign(host.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '9999' })
  document.body.appendChild(host)

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span')
    const size = 6 + Math.random() * 8
    Object.assign(p.style, {
      position: 'absolute',
      left: `${50 + (Math.random() * 40 - 20)}vw`,
      top: '-3vh',
      width: `${size}px`,
      height: `${size * 0.6}px`,
      background: COLORS[i % COLORS.length],
      borderRadius: '1px',
      opacity: '0',
    })
    host.appendChild(p)

    const driftX = (Math.random() - 0.5) * 60 // vw
    const fallY = 105 // vh
    const rot = (Math.random() - 0.5) * 720

    p.animate(
      [
        { opacity: 1, transform: 'translate(0,0) rotate(0deg)' },
        {
          opacity: 1,
          transform: `translate(${driftX}vw, ${fallY * 0.55}vh) rotate(${rot * 0.5}deg)`,
          offset: 0.55,
        },
        { opacity: 0, transform: `translate(${driftX * 1.3}vw, ${fallY}vh) rotate(${rot}deg)` },
      ],
      { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(0.23,1,0.32,1)' },
    )
  }

  window.setTimeout(() => host.remove(), 2800)
}
