import { Component, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: unknown) {
    console.error('RAG Quest error boundary', error, info)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <main className="mx-auto grid min-h-dvh max-w-xl place-items-center px-4 py-10">
          <div className="rounded-sm border border-danger/40 bg-raised p-6 text-center">
            <p className="font-code text-[11px] uppercase tracking-widest text-danger">something broke — safe fallback</p>
            <p className="mt-2 font-ui text-sm leading-relaxed text-mid">
              The lab hit an error but your progress is saved. This fallback prevents a black screen.
            </p>
            {this.state.error && (
              <p className="mt-2 rounded-sm border border-line bg-base px-2 py-1 text-left font-code text-[11px] text-mid">
                {String(this.state.error.message).slice(0, 200)}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => this.setState({ hasError: false, error: undefined })}
                className="press flex-1 rounded-sm border border-line bg-base px-3 py-2 font-code text-xs font-bold text-hi"
              >
                Try again
              </button>
              <Link to="/" className="press flex-1 rounded-sm border border-retrieval bg-retrieval px-3 py-2 text-center font-code text-xs font-bold text-on-accent">
                Back to Map →
              </Link>
            </div>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
