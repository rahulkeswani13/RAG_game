export function ShipGateVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Ship gate</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-generation px-2 py-2 font-code text-[10px] text-on-accent">Replay</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-generation/70 px-2 py-2 font-code text-[10px] text-hi">Slice</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Grow</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">The two jobs first. Then a small live slice. A thread is not a gate.</p>
    </div>
  )
}

export function NameShipSafelyVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Ship safely</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Hold until the two jobs hold on labeled asks, then canary a slice with a rollback ready.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Evidence, then a slice.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Thread ship</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A launch note or a fluent demo is not a check. Users get the change, not the thread.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Confidence is not a gate.</p>
      </div>
    </div>
  )
}

export function FreshClockVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Fresh clock</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>How old may this page be?</p>
        <p>Nightly cannot hit an hour line</p>
        <p>Grants age even when words do not</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A grounded write on last month’s list is still wrong.</p>
    </div>
  )
}

export function NameFreshSlaVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Freshness line</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A freshness SLA is a clock plus a refresh that can hit it. Refresh on change when the line is an hour.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Clock, then a refresh that meets it.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Stale grant</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Access can move while the words stay. Refresh permission metadata, not only the page text.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Unchanged words can still leak.</p>
      </div>
    </div>
  )
}

export function AclAtRetrieveVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">ACL at retrieve</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-generation px-2 py-2 font-code text-[10px] text-on-accent">Who</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-generation/70 px-2 py-2 font-code text-[10px] text-hi">Filter</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Write</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Allowed pages only, before the writer reads.</p>
    </div>
  )
}

export function NameAclScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k is find on the authorized set. Faithfulness to a forbidden page is a leak, not a quality win.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Legal pages first. Then stick.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Post-filter</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Grab 50, drop 45, and the leftovers starve Recall@k. A prompt cannot unsay a read page.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Filter first. Then rank.</p>
      </div>
    </div>
  )
}

export function CostCapVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cost cap</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Hold wait plus bill</p>
        <p>Keep the allow list</p>
        <p>Cut extras, not gates</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A cheaper leak is still a leak.</p>
    </div>
  )
}

export function CostBudgetMetersVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Spend cap</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Speed is wait before the first word. Cost is what you paid. Lower is better. 0.9s and $1.00 are the bot now.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Caps cut spend. Not safety.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Near-miss cache</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A cheap hit on the wrong policy is a quality miss. Same ask, then cache.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The bill dropped. The answer did not.</p>
      </div>
    </div>
  )
}

export function OpsCardVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Ops card</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Who is paged</p>
        <p>Who rolls back</p>
        <p>What users hear</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A Slack guess is not a playbook.</p>
    </div>
  )
}

export function OpsNeverCutVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Never-cut list</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Name the untouchables: the allow list and the freshness refresh. Cut extra hops and 100% judging first.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Judgment is not a clause.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Thread override</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A launch note does not keep a leaking ranker. Roll back, then patch.</p>
        <p className="mt-2 font-code text-[10px] text-mid">The playbook wins.</p>
      </div>
    </div>
  )
}
