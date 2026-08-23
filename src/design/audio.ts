let ctx: AudioContext | null = null

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null
  ctx ??= new (window.AudioContext || (window as never as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  return ctx.state === 'suspended' ? (ctx.resume(), ctx) : ctx
}

function tone(freq: number, startMs: number, durMs: number, type: OscillatorType = 'sine', gain = 0.08) {
  const c = ac()
  if (!c) return
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t0 = c.currentTime + startMs / 1000
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + durMs / 1000)
}

export const sfx = {
  correct(high = false) {
    tone(high ? 880 : 660, 0, 120, 'triangle')
    tone(high ? 1320 : 990, 90, 140, 'triangle', 0.06)
  },
  wrong() {
    tone(220, 0, 180, 'sawtooth', 0.05)
    tone(180, 100, 200, 'sawtooth', 0.05)
  },
  fanfare() {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 110, 200, 'triangle', 0.07))
  },
  tick() {
    tone(1200, 0, 40, 'square', 0.03)
  },
}
