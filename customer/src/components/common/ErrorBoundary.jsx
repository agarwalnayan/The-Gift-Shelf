import { Component } from 'react';

/**
 * Top-level error boundary so an unexpected render error in one page shows a
 * friendly recovery screen instead of a blank white page.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined') {
      console.error('Unhandled storefront error', error, info?.componentStack);
    }
  }

  handleReload = () => {
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fffaf4] px-6 text-center">
        <div className="max-w-md rounded-2xl border border-charcoal/[0.1] bg-white p-8 shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-charcoal">Something went wrong</h1>
          <p className="mt-2 text-sm text-charcoal/[0.6]">
            We hit an unexpected problem while loading this page. Your cart and account are safe.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="btn-primary mt-6 w-full"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
