export const interviewerLines = {
  intro: [
    "Thanks for coming. Let's see what you actually know.",
    "I've read your résumé. Impressed? Not yet.",
    "We'll start easy. It won't stay that way.",
  ],
  correct: [
    "Hm. Acceptable.",
    "Okay, you've read something.",
    "Not the answer I expected — but defensible.",
    "Fine. Next one's harder.",
  ],
  wrong: [
    "That's not what we do in production.",
    "Are you sure? Because the index isn't.",
    "I'll pretend I didn't hear that.",
    "Walk me through it again. Slower.",
  ],
  timeout: ["Clock's ticking in real systems too."],
  win: [
    "…I'd forward your CV. Don't make me regret it.",
    "Strong close. We'll be in touch.",
  ],
  lose: ["Let's stop here. Read the docs and try again."],
}

export function pick<T>(pool: T[], seed: number): T {
  return pool[Math.abs(seed) % pool.length]
}
