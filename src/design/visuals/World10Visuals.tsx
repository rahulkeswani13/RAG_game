export function PackFewVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Few for this ask</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Hand the writer the pages that answer this question. A short tray is the point.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Select, then hand over.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Whole pile</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Twenty neighbors bury the exception. A bigger pile is not a safer pile.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Extra pages hide the line.</p>
      </div>
    </div>
  )
}

export function NamePackVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Pack context</p>
      <p className="mt-1 font-ui text-sm leading-snug text-hi">Choose the few retrieved pages this ask needs. Drop copies and off-ask recitations.</p>
      <p className="mt-2 font-code text-[10px] text-mid">The tray is a choice, not a dump.</p>
    </div>
  )
}

export function LostMiddleVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">U-shaped use</p>
      <div className="mt-2 flex items-end gap-1" aria-hidden>
        <span className="h-12 w-8 rounded-sm bg-agentic" />
        <span className="h-6 w-8 rounded-sm bg-line" />
        <span className="h-4 w-8 rounded-sm bg-danger/50" />
        <span className="h-6 w-8 rounded-sm bg-line" />
        <span className="h-12 w-8 rounded-sm bg-agentic" />
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Start and end are used. The middle of a long pack is not.</p>
    </div>
  )
}

export function NameUShapeVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Lost in the middle</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A present page can still go unused if it sits in the center of a long tray.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Presence is not use.</p>
      </div>
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Keep short packs short</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Padding a working three-page pack creates the dead middle you then have to rescue.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Do not invent a middle.</p>
      </div>
    </div>
  )
}

export function TokenBudgetVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Hard cap</p>
      <div className="mt-2 grid gap-1.5" aria-hidden>
        <div className="flex items-center gap-2">
          <span className="h-8 w-2/3 rounded-sm bg-agentic/60" />
          <span className="font-code text-[10px] text-hi">Fits</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 flex-1 rounded-sm bg-danger/40" />
          <span className="font-code text-[10px] text-danger">Cut — unseen</span>
        </div>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Overflow is not magically read. Fit the exception inside the budget.</p>
    </div>
  )
}

export function NameBudgetScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k asks whether the page arrived. Faithfulness dies if the budget then cuts it or the write stitches it.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Arrived, then unseen, is a stick miss.</p>
      </div>
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Do not fill the window</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A large window is not a reason to spend it. Extra tokens recreate a dead middle.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Budget what you use.</p>
      </div>
    </div>
  )
}

export function OrderEdgesVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Seat on the edges</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-agentic px-2 py-2 font-code text-[10px] text-on-accent">Needed</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Neighbors</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-mid">Neighbors</span>
        <span className="rounded-sm bg-agentic px-2 py-2 font-code text-[10px] text-on-accent">Ask</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Same pages. Different seat. Use changes.</p>
    </div>
  )
}

export function OrderBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Re-seat, do not add</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Moving a page to an edge is cheaper than growing the pile. Speed and cost are the bot now.</p>
        <p className="mt-2 font-code text-[10px] text-mid">0.9s and $1.00 start here.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Shuffle lottery</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Random order makes the middle a coin flip. Pin the seats that matter.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Index order is not use order.</p>
      </div>
    </div>
  )
}

export function PolicyCardVisual() {
  return (
    <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Keep / seat / cut</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Keep: pages that answer this ask</p>
        <p>Seat: those pages on the edges</p>
        <p>Cut: copies and off-ask pages first</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Written. Same every time. Habits are not a policy.</p>
    </div>
  )
}

export function PolicyDropVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Demo does not waive</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A launch thread does not pad the tray. Do not invent a filler page to look complete.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Users get the same pack.</p>
      </div>
      <div className="rounded-sm border border-agentic/50 bg-agentic/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-agentic">Never-cut list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The answering page and the citation rule stay. Junk goes when the budget is tight.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Name the untouchables.</p>
      </div>
    </div>
  )
}
