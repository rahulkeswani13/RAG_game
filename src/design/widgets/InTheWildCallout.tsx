import { Link } from 'react-router-dom'
import { X_SOURCE, getInTheWildCallout, xSourceUrl } from '../../content/in-the-wild'
import { isOn } from '../../config/features'
import { ReportLink } from '../ReportLink'

export function InTheWildCallout({ worldId, depth }: { worldId: string; depth: number }) {
  if (!isOn('xCaseStudy')) return null
  const callout = getInTheWildCallout(worldId, depth)
  if (!callout) return null

  return (
    <aside className="mt-3 rounded-sm border border-line bg-base">
      <details className="group">
        <summary className="press flex min-h-11 cursor-pointer list-none items-center gap-3 px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-sm bg-agentic/15 text-agentic">
            <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4 transition-transform duration-150 ease-out group-open:rotate-90">
              <path d="m6 3.5 5 4.5-5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="grid min-w-0 gap-0.5 text-left">
            <span className="font-code text-[10px] font-bold uppercase tracking-widest text-agentic">In the wild</span>
            <span className="font-ui text-sm font-semibold leading-snug text-hi">{callout.title}</span>
          </span>
          <span className="ml-auto shrink-0 font-code text-[10px] text-mid">Optional</span>
        </summary>
        <div className="border-t border-line px-3 pb-3 pt-3 sm:ml-9 sm:pl-4">
          <p className="font-ui text-sm font-semibold leading-relaxed text-hi">
            X&apos;s For You feed is a recommender, not RAG. It has no generation step and ranks predicted engagement; RAG checks whether an answer is supported.
          </p>
          <p className="font-ui text-sm leading-relaxed text-mid">{callout.body}</p>
          <p className="mt-2 font-ui text-sm leading-relaxed text-mid">{callout.ragMapping}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-code text-xs">
            <a
              href={callout.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
            >
              Read {callout.repoPath} at {callout.sha.slice(0, 7)}
            </a>
            <Link
              to="/case-study/x-feed"
              className="inline-flex min-h-11 items-center text-retrieval underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
            >
              Open the feed case study
            </Link>
          </div>
          <p className="font-code text-[10px] leading-relaxed text-mid">
            <a href={xSourceUrl('README.md')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval">
              {X_SOURCE.attribution}
            </a>
          </p>
          <ReportLink id={callout.id} worldId={callout.worldId} depth={callout.depth} />
        </div>
      </details>
    </aside>
  )
}
