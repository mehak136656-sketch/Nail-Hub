import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let displayMessage = error.message;
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        displayMessage = `Data access error (${parsed.operationType || 'operation'}): ${parsed.error}`;
      }
    } catch {
      // Plain error string
    }
    return { hasError: true, message: displayMessage };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9FA] text-[#1F171A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E6DEE4] rounded-xl p-8 space-y-4">
            <p className="text-xs uppercase tracking-widest text-[#8E3A59] font-medium">
              Nail Hub by Mehak
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#1F171A]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#63565C] leading-relaxed">
              {this.state.message || 'An unexpected error interrupted this view.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#1F171A] text-white text-sm font-medium rounded-lg hover:bg-[#3A2B30] transition-colors whitespace-nowrap"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
