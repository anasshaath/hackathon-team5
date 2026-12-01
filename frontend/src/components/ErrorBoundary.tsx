import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-bold">This page could not be displayed</h1><p className="my-4">Reload to try again.</p><a href="/" className="underline">Return home</a></main>;
    return this.props.children;
  }
}
