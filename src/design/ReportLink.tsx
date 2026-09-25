import { reportIssueUrl } from '../content/report'

declare const __BUILD_SHA__: string

export function ReportLink({
  id,
  worldId,
  depth,
  answer,
}: {
  id: string
  worldId: string
  depth: number | string
  answer?: string | null
}) {
  return (
    <a
      href={reportIssueUrl({ id, worldId, depth, answer, sha: __BUILD_SHA__ })}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 inline-flex min-h-11 items-center rounded-sm px-2 font-code text-xs text-mid underline underline-offset-4 hover:text-hi focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-retrieval"
    >
      Report a problem
    </a>
  )
}
