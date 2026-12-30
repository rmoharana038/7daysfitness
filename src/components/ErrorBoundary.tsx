import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-obsidian text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-surface border border-border p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-crimson/15 border border-crimson/40 flex items-center justify-center mx-auto text-crimson">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="font-display text-3xl font-extrabold uppercase text-white">
              Something went wrong
            </h1>
            <p className="text-sm text-zinc-400">
              An unexpected error occurred. Try reloading the page. If the issue persists after a bad backup import,
              clear site data in your browser.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-bold px-5 py-3 rounded-xl text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
