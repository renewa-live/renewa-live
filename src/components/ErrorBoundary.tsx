import { Component, type ReactNode } from 'react';

/** Shows what went wrong instead of a blank page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="min-h-screen flex flex-col items-center justify-center text-center gap-5 px-6 bg-slate-950 text-white">
        <h1 className="text-3xl md:text-4xl font-extrabold">This page stopped working</h1>
        <p className="text-slate-400 max-w-md">Reload to try again. If it keeps happening, send this message to whoever looks after the site:</p>
        <code className="max-w-xl text-sm text-emerald-300 bg-white/5 border border-white/10 rounded-xl px-4 py-3 break-words">{this.state.error.message}</code>
        <div className="flex gap-3">
          <button onClick={() => window.location.reload()} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 font-bold rounded-xl text-sm">Reload</button>
          <a href="/" className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 font-bold rounded-xl text-sm">Go to the home page</a>
        </div>
      </div>
    );
  }
}
