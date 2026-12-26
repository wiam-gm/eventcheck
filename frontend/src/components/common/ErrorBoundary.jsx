import { Component } from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('EventCheck ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-cream p-6">
          <div className="max-w-md rounded-[var(--radius-card)] border border-border-warm bg-surface p-8 text-center shadow-[var(--shadow-card)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-bg text-danger">
              <AlertOctagon className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-navy">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-navy-soft">
              EventCheck encountered an unexpected display error. Reload to return safely home.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-navy px-5 font-display text-sm font-bold text-cream-light transition hover:bg-navy-deep"
            >
              <RefreshCw className="h-4 w-4" />
              Return to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
