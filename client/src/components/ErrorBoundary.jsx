import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application render failed', error, info)
  }

  render() {
    if (this.state.hasError) {
      return <main className="app-error-fallback" role="alert">
        <h1>Something went wrong</h1>
        <p>Please reload the page to continue.</p>
        <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    }
    return this.props.children
  }
}
