import { Component } from 'react';
import { IconRefresh, IconX } from './Icons';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // In production, send to error tracking service (e.g., Sentry)
    if (import.meta.env.PROD) {
      console.error('ErrorBoundary caught:', error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#0C0A09' }}>
          <div className="max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
              <IconX size={28} className="text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-stone-100 mb-2" style={{ fontFamily: 'Outfit' }}>
              Something went wrong
            </h1>
            <p className="text-stone-400 text-sm mb-6 leading-relaxed">
              An unexpected error occurred. This has been logged and we'll look into it.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <details className="text-left mb-6 bg-stone-800 rounded-xl p-4 border border-stone-700/50">
                <summary className="text-xs text-stone-400 cursor-pointer font-medium mb-2">Error Details (dev only)</summary>
                <pre className="text-xs text-red-400 whitespace-pre-wrap overflow-auto max-h-48 font-mono">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}

            <div className="flex gap-3 justify-center">
              <button onClick={this.handleRetry}
                className="btn-primary !py-2.5 inline-flex items-center gap-2 text-sm">
                <IconRefresh size={14} /> Try Again
              </button>
              <a href="/" className="btn-secondary !py-2.5 text-sm">
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
