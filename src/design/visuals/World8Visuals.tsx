export function TwoJobsScoreVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Find job</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed page arrive? A clean write on the wrong pile still failed this job.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Count it on its own.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Stick job</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the write stay on those pages? A blend hides which half broke.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Two jobs. Two scores.</p>
      </div>
    </div>
  )
}

export function NameScoreAnswersVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Score answers</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Count find and stick against official answers. Taste is not a score. A single 72% tile is not a diagnosis.</p>
      <p className="mt-2 font-code text-[10px] text-mid">Official list in. Separate counts out.</p>
    </div>
  )
}

export function GoldCardVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Gold row</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Ask: refund fee cap</p>
        <p>Must arrive: exception page</p>
        <p>Must hold: the dollar cap</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Labeled. Replayable. Not a remembered chat.</p>
    </div>
  )
}

export function NameGoldSetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Gold set</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A frozen sample of real asks with known right pages. Include the ugly misses.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Hand-check generated rows.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Anecdote</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">“It felt better last week.” You cannot rerun that.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Not a row.</p>
      </div>
    </div>
  )
}

export function OfflineRunVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Offline run</p>
      <div className="mt-2 flex items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Frozen set</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint/30 px-2 py-2 font-code text-[10px] text-hi">Bot</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-evalmint px-2 py-2 font-code text-[10px] text-on-accent">Two scores</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Replay before everyone gets the change.</p>
    </div>
  )
}

export function NameOfflineScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall@k</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the needed gold page make the cut?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Coverage on the frozen set.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Did the write stay on the pages that arrived?</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not blend the two into 8%.</p>
      </div>
    </div>
  )
}

export function LiveSignalsVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Live signals</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Retries, tickets, abandon. They see asks the frozen set never labeled.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A net. Not a replay.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Thumbs only</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Easy to game. Silent on wait. Blind to a missing cap.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Too weak to be the only live score.</p>
      </div>
    </div>
  )
}

export function OnlineBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Speed</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Wait before the first word. Lower is better. Thumbs can hide a stall.</p>
        <p className="mt-2 font-code text-[10px] text-mid">0.9s is the bot right now.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">What you paid to answer live traffic. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">$1.00 is the bot right now.</p>
      </div>
    </div>
  )
}

export function GateBarVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Gate</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-danger/50" />
          <span className="font-code text-[10px] text-danger">Gold drop → block</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-evalmint/50" />
          <span className="font-code text-[10px] text-hi">Flat → canary</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-1/3 rounded-sm bg-retrieval" />
          <span className="font-code text-[10px] text-hi">Live sour → rollback</span>
        </div>
      </div>
    </div>
  )
}

export function ShipOrStopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Thread ready</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The launch post is written. Gold Recall@k still dropped. The thread does not override the gate.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Stop.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Per-job lines</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Fail Recall@k even if Faithfulness is fine. No blended pass.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Two lines. Two jobs.</p>
      </div>
    </div>
  )
}
