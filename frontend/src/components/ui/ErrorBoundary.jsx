import { Component } from 'react';
import { Button } from './Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Uncaught UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-sand-50 px-4 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
            Something went wrong
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-pine-900">
            We hit an unexpected bump
          </h1>
          <p className="mt-2 max-w-md text-sm text-sand-600">
            Please reload the page or return to the Wanderlust homepage.
          </p>
          <div className="mt-6 flex gap-3">
            <Button onClick={() => window.location.assign('/')}>
              Return Home
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
