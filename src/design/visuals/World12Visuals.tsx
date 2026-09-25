export function ShipGateVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Release check</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-generation px-2 py-2 font-code text-[10px] text-on-accent">Replay</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-generation/70 px-2 py-2 font-code text-[10px] text-hi">Small live trial</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Expand</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Check labeled cases, then test a small live traffic slice.</p>
    </div>
  )
}

export function NameShipSafelyVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Canary release</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Expose a small share of requests before wider rollout.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Compare failures and response time with the current version.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Demo-only release</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A polished demo cannot represent unfamiliar user questions.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Keep rollback ready.</p>
      </div>
    </div>
  )
}

export function FreshClockVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Source freshness</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>How old can the indexed price be?</p>
        <p>Nightly updates miss a one-hour target</p>
        <p>Check when source changes reach the index</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A supported answer can still use stale data.</p>
    </div>
  )
}

export function NameFreshSlaVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Freshness SLA</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Promise a maximum delay between source update and searchable index.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Monitor whether the update process meets the target.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Stale index</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A changed price can remain wrong until the index is updated.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Use a fresher source when the target is missed.</p>
      </div>
    </div>
  )
}

export function AclAtRetrieveVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">ACL filter at retrieval</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-generation px-2 py-2 font-code text-[10px] text-on-accent">Authenticated user</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-generation/70 px-2 py-2 font-code text-[10px] text-hi">ACL filter</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Generate</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Return only chunks the caller may read.</p>
    </div>
  )
}

export function NameAclScoresVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Recall@k checks allowed evidence; forbidden text is an access failure.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check source support only within authorized context.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Post-filter</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Filtering after a global shortlist may leave too few allowed chunks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Apply caller scope during retrieval.</p>
      </div>
    </div>
  )
}

export function CostCapVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Cost budget</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Set a request or period budget</p>
        <p>Keep access and freshness checks</p>
        <p>Reduce optional calls and excess context</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Measure cost without weakening safeguards.</p>
    </div>
  )
}

export function CostBudgetMetersVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Time and cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Compare response time and cost with the current system. Lower is better.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Check quality and access too.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Cache key</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Match the query, source version, and caller scope before reuse.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A cheap near match can still be wrong.</p>
      </div>
    </div>
  )
}

export function OpsCardVisual() {
  return (
    <div className="rounded-sm border border-generation bg-generation/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Incident playbook</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Who investigates</p>
        <p>Who can roll back</p>
        <p>How users are informed</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Write the roles and steps before launch.</p>
    </div>
  )
}

export function OpsNeverCutVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-generation bg-generation/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Critical safeguards</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Keep caller access filtering and source freshness checks.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Reduce optional work when budgets tighten.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unsafe release</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">If access or quality fails, restore the safe version first.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Report the incident and follow the playbook.</p>
      </div>
    </div>
  )
}
