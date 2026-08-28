import type { Metrics } from '../../content/schema'

/**
 * Branching production-incident simulator.
 * A "Saturday page" story: triage a RAG outage, choose fixes, watch the four
 * meters respond, land on one of several verdicts. Pure data + pure functions;
 * the screen is a thin renderer.
 */

export interface IncidentState {
  nodeId: string
  metrics: Metrics
  log: string[]
  over: boolean
}

type MetricsDelta = Partial<Metrics>

export interface IncidentChoice {
  label: string
  /** metric deltas applied immediately */
  delta?: MetricsDelta
  /** one-line story beat appended to the incident log */
  note: string
  next: string
}

export interface IncidentNode {
  /** situation text; supports the same tone as scenario items */
  text: string
  choices?: IncidentChoice[]
  /** terminal nodes carry a verdict instead of choices */
  verdict?: { title: string; grade: 'S' | 'A' | 'B' | 'C'; takeaway: string }
}

type IncidentNodes = Record<string, IncidentNode>

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export const INCIDENT: { startId: string; nodes: IncidentNodes } = {
  startId: 'page',
  nodes: {
    'page': {
      text: '09:12 Saturday. PagerDuty: "support-bot answers are wrong about pricing — customers quoting old prices." The on-call doc says the bot is plain RAG over the docs site. First move?',
      choices: [
        { label: 'Read three sample answers and diff them against current docs', delta: {}, note: 'You pull three failing transcripts. All quote a "2025 pricing page" that no longer exists.', next: 'found-stale' },
        { label: 'Restart everything, it is probably transient', delta: {}, note: 'Full restart. Nothing changes. You burned 20 minutes and the queue grew.', next: 'found-stale' },
        { label: 'Blame the model and roll back last week\'s prompt change', delta: { faithfulness: -0.05 }, note: 'Prompt rollback shipped blind. Complaints continue — the prompt was never the problem.', next: 'found-stale' },
      ],
    },
    'found-stale': {
      text: 'Confirmed: the index still serves the retired 2025 pricing page, and the new one was never ingested. The docs team shipped a redesign on Friday at 6pm. What now?',
      choices: [
        { label: 'Re-ingest just the /pricing subtree right away', delta: { recallAtK: 0.2 }, note: 'Targeted re-crawl of /pricing finishes in minutes. New pages are in the index.', next: 'partial-fix' },
        { label: 'Kick off a full re-crawl of the whole docs site', delta: { recallAtK: 0.15, latencyMs: 400 }, note: 'Full crawl queued — 40 minutes ETA. Index churn spikes latency meanwhile.', next: 'full-recrawl' },
        { label: 'Delete the stale URLs from the index manually', delta: { recallAtK: -0.05 }, note: 'Stale pages gone — but the new content is missing too, so answers get worse.', next: 'worse' },
      ],
    },
    'partial-fix': {
      text: 'Pricing queries improve, but support tickets mention another product area answering oddly too. Do you keep digging or declare victory?',
      choices: [
        { label: 'Sample answers across all product areas for the same failure', delta: {}, note: 'You find two more subtrees skipped by the same redesign migration.', next: 'scope-full' },
        { label: 'Close the ticket as fixed and go back to bed', delta: { faithfulness: -0.1 }, note: 'The other areas keep hallucinating from gaps. Monday you are paged twice as hard.', next: 'burned-monday' },
      ],
    },
    'full-recrawl': {
      text: 'The full crawl is 30 minutes from done. Support asks for an ETA you can actually promise.',
      choices: [
        { label: 'Give a conservative ETA and post it in the incident channel', delta: { faithfulness: 0.05 }, note: 'Clear comms calm everyone down. Trust survives the outage.', next: 'crawl-done' },
        { label: 'Say "any minute now" and hope', delta: { faithfulness: -0.1 }, note: 'Three false ETAs later, stakeholders stop believing status updates.', next: 'crawl-done' },
      ],
    },
    'scope-full': {
      text: 'Two more broken subtrees confirmed. Same fix will work — run it?',
      choices: [
        { label: 'Re-ingest each broken subtree, then verify with spot checks', delta: { recallAtK: 0.15, faithfulness: 0.15 }, note: 'All gaps closed. Spot-check pass shows grounded answers everywhere.', next: 'verify' },
        { label: 'Bulk re-ingest everything to be safe', delta: { recallAtK: 0.18, costUsdPer1k: 3, latencyMs: 600 }, note: 'Works, but the bill triples for content nobody asked about.', next: 'verify' },
      ],
    },
    'worse': {
      text: 'Answers are now confidently wrong from an even smaller index. Leadership wants an update.',
      choices: [
        { label: 'Admit the delete made it worse and restore from snapshot while re-ingesting', delta: { recallAtK: 0.25, faithfulness: 0.1 }, note: 'Honest rollback. Snapshot restores coverage; targeted ingest brings freshness back.', next: 'verify' },
        { label: 'Quietly wait for the nightly crawl to fix it', delta: { faithfulness: -0.15, latencyMs: 200 }, note: 'Six more hours of bad answers. The postmortem writes itself, badly.', next: 'burned-monday' },
      ],
    },
    'burned-monday': {
      text: 'Monday standup is a bloodbath. The gap you left open caused customer-visible wrong answers all weekend.',
      verdict: { title: 'Incident prolonged', grade: 'C', takeaway: 'Half-fixed incidents fail twice. Close the loop or escalate before sleeping.' },
    },
    'crawl-done': {
      text: 'Crawl completes. Coverage restored, but you never verified whether answers actually improved.',
      choices: [
        { label: 'Run a golden-question eval against the fresh index', delta: { faithfulness: 0.1 }, note: 'Eval suite passes: 94% grounded. You close the incident with evidence.', next: 'verified-close' },
        { label: 'Trust the green crawl logs and close', delta: {}, note: 'Logs were green last time too. You get paged Thursday for the same class of bug.', next: 'thursday-boogaloo' },
      ],
    },
    'verify': {
      text: 'Fixes are in. Before closing: how do you make this not happen again?',
      choices: [
        { label: 'Add a freshness check: alert when indexed docs diverge from source sitemaps', delta: { faithfulness: 0.1 }, note: 'New detector would have caught tonight in minutes instead of hours.', next: 'verified-close' },
        { label: 'Write the runbook and move on', delta: {}, note: 'Solid runbook — but the detector stays missing until the next redesign.', next: 'verified-close' },
      ],
    },
    'thursday-boogaloo': {
      text: 'Thursday, 2am: same pager tone. The un-verified fix had silently rotted.',
      verdict: { title: 'Fixed, then unfixed', grade: 'B', takeaway: 'A fix without verification is just a hypothesis with good PR.' },
    },
    'verified-close': {
      text: 'Incident closed with eval evidence and a prevention step. Postmortem scheduled.',
      verdict: { title: 'Clean resolution', grade: 'A', takeaway: 'Verify with evals, communicate honestly, prevent recurrence. That is the whole job.' },
    },
  },
} as const

export function startIncident(): IncidentState {
  return {
    nodeId: INCIDENT.startId,
    metrics: { recallAtK: 0.55, faithfulness: 0.6, latencyMs: 900, costUsdPer1k: 1 },
    log: [],
    over: false,
  }
}

function applyDelta(m: Metrics, d: MetricsDelta): Metrics {
  return {
    recallAtK: clamp01(m.recallAtK + (d.recallAtK ?? 0)),
    faithfulness: clamp01(m.faithfulness + (d.faithfulness ?? 0)),
    latencyMs: Math.max(0, m.latencyMs + (d.latencyMs ?? 0)),
    costUsdPer1k: Math.max(0, Math.round((m.costUsdPer1k + (d.costUsdPer1k ?? 0)) * 100) / 100),
  }
}

export function applyChoice(state: IncidentState, choiceIdx: number): IncidentState {
  const node = INCIDENT.nodes[state.nodeId]
  if (!node?.choices || state.over) return state
  const choice = node.choices[choiceIdx]
  if (!choice) return state
  return {
    nodeId: choice.next,
    metrics: applyDelta(state.metrics, choice.delta ?? {}),
    log: [...state.log, choice.note],
    over: Boolean(INCIDENT.nodes[choice.next]?.verdict),
  }
}

export function isIncidentOver(state: IncidentState): boolean {
  return state.over || Boolean(INCIDENT.nodes[state.nodeId]?.verdict)
}
