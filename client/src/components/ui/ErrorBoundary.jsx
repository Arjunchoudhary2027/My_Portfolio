import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="grid min-h-screen place-items-center bg-bg px-6 text-center text-fg">
        <div>
          <h1 className="text-2xl font-bold">This page hit an unexpected error</h1>
          <p className="mt-2 text-muted">Reload the page. If it keeps happening, try again in a few minutes.</p>
          <button className="btn-primary mt-6" onClick={() => window.location.reload()}>Reload page</button>
        </div>
      </div>
    );
  }
}
