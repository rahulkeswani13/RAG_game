export function LookThenCheckVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Retrieve and check</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-retrieval px-2 py-2 font-code text-[10px] text-on-accent">Retrieve</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Check evidence</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-retrieval/50 px-2 py-2 font-code text-[10px] text-hi">Retrieve if needed</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Search again only if the evidence check finds a gap.</p>
    </div>
  )
}

export function NameToolLoopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Tool loop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The system can search again for a missing fact.</p>
        <p className="mt-2 font-code text-[10px] text-mid">A single retrieval pass does not include another search.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Guess first</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">An unsupported draft does not become grounded by adding citations later.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Retrieve source text before making claims.</p>
      </div>
    </div>
  )
}

export function NextLookFirstVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Next search action</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Missing: return exception</p>
        <p>Query: return exception policy</p>
        <p>Then run retrieval</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">A stated evidence gap directs the next tool call.</p>
    </div>
  )
}

export function NamePlanActVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Plan then act</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Name the missing evidence, run a targeted query, and inspect results.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Update the plan from observed results.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Unrelated call</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">An unrelated query does not close the stated evidence gap.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Each call should have a reason.</p>
      </div>
    </div>
  )
}

export function ChainOfLooksVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Dependent searches</p>
      <div className="mt-2 flex flex-wrap items-center gap-2" aria-hidden>
        <span className="rounded-sm bg-retrieval px-2 py-2 font-code text-[10px] text-on-accent">Project → studio</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-retrieval/70 px-2 py-2 font-code text-[10px] text-hi">Studio → owner</span>
        <span className="text-mid">→</span>
        <span className="rounded-sm bg-line px-2 py-2 font-code text-[10px] text-hi">Draft</span>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">The first result supplies the entity in the second query.</p>
    </div>
  )
}

export function NameMultiHopVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Multi-hop</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">The second search depends on a fact from the first result.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Inspect both retrieved sources.</p>
      </div>
      <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Recall and Faithfulness</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Check that both required sources arrived and the final claim follows.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Measure coverage and support separately.</p>
      </div>
    </div>
  )
}

export function PassCapRefuseVisual() {
  return (
    <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-hi">Stop rule</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Enough evidence → answer</p>
        <p>Call cap → report the gap</p>
        <p>No useful lead → decline the claim</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Do not invent missing evidence.</p>
    </div>
  )
}

export function StopBudgetVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-line bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-mid">Time and cost</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Measure response time and cost for each added call.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Stop when the evidence check passes.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">No call limit</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">Repeated queries can waste calls without finding new evidence.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Set an explicit call cap.</p>
      </div>
    </div>
  )
}

export function PathNotLastLineVisual() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <div className="rounded-sm border border-retrieval bg-retrieval/10 p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-hi">Review the trace</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">A correct final answer can conceal unnecessary tool calls.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Inspect evidence found and work spent.</p>
      </div>
      <div className="rounded-sm border border-danger/40 bg-base p-3">
        <p className="font-code text-[10px] font-bold tracking-widest text-danger">Raw call count</p>
        <p className="mt-1 font-ui text-sm leading-snug text-hi">More calls do not mean better evidence or reasoning.</p>
        <p className="mt-2 font-code text-[10px] text-mid">Score useful actions and a valid stop.</p>
      </div>
    </div>
  )
}

export function NameAgentEvalVisual() {
  return (
    <div className="rounded-sm border border-evalmint/50 bg-evalmint/10 p-3">
      <p className="font-code text-[10px] font-bold tracking-widest text-evalmint">Agent evaluation</p>
      <div className="mt-2 grid gap-1.5 font-code text-[10px] text-hi">
        <p>Each query targeted a gap</p>
        <p>The stop followed the rule</p>
        <p>Claims used retrieved evidence</p>
      </div>
      <p className="mt-2 font-code text-[10px] text-mid">Compare traces on the same task.</p>
    </div>
  )
}
