export interface ReportContext {
  id: string
  worldId: string
  depth: number | string
  answer?: string | null
  sha: string
}

type ReportableItem =
  | { kind: 'scenario'; options: readonly { label: string }[] }
  | { kind: 'quiz'; format: string; choices?: readonly string[] }

export function reportAnswer(item: ReportableItem, response: unknown): string | null {
  if (response === null || response === undefined) return null
  const choices = item.kind === 'scenario' ? item.options.map((option) => option.label) : item.choices
  if (choices) {
    if (typeof response === 'number') return choices[response] ?? String(response)
    if (Array.isArray(response) && response.every((index) => typeof index === 'number')) {
      return response.map((index: number) => choices[index] ?? String(index)).join('; ')
    }
  }
  return typeof response === 'string' ? response : JSON.stringify(response)
}

export function reportIssueUrl(context: ReportContext): string {
  const url = new URL('https://github.com/rahulkeswani13/RAG_game/issues/new')
  url.searchParams.set('labels', 'content-report')
  url.searchParams.set('title', `Content report: ${context.id}`)
  url.searchParams.set('body', [
    `Item: ${context.id}`,
    `World: ${context.worldId}`,
    `Depth: ${context.depth}`,
    `Answer picked: ${context.answer || 'None yet'}`,
    `Build: ${context.sha}`,
    '',
    'What is wrong or unclear?',
    '',
  ].join('\n'))
  return url.toString()
}
