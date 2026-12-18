import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('화면 렌더링 중 오류가 발생했습니다.', error, errorInfo)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="error-boundary">
        <style>{`
          .error-boundary{display:grid;min-height:100vh;place-items:center;padding:24px;background:var(--color-background);color:var(--color-text)}
          .error-boundary-card{width:min(560px,100%);padding:28px;border:1px solid var(--color-card-border);border-radius:12px;background:var(--color-card);color:var(--color-card-text);box-shadow:var(--surface-shadow)}
          .error-boundary-card h1{margin:0 0 12px;font-size:1.35rem}
          .error-boundary-card p{color:var(--color-card-muted);line-height:1.6}
          .error-boundary-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
          @media(max-width:480px){.error-boundary-card{padding:20px}.error-boundary-actions{flex-direction:column}.error-boundary-actions .button{width:100%}}
        `}</style>
        <section className="error-boundary-card" role="alert" aria-live="assertive">
          <h1>화면을 불러오는 중 문제가 발생했습니다.</h1>
          <p>저장된 학습 기록은 그대로 보존되어 있으니 안심하세요.</p>
          <div className="error-boundary-actions">
            <button
              className="button button-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              새로고침
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => window.location.assign('/')}
            >
              홈으로 돌아가기
            </button>
          </div>
        </section>
      </main>
    )
  }
}
