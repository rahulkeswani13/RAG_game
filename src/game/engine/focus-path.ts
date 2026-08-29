/**
 * Focused play hides Map/Glossary chrome.
 * `/play/:depth` has a trailing segment; `/boss` and `/rubric` often do not.
 */
export function isPlayFocusPath(pathname: string): boolean {
  return /\/(play|learn)\/|\/(boss|rubric)(\/|$)/.test(pathname)
}
