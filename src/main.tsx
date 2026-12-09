import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';

class AppErrorBoundary extends React.Component<React.PropsWithChildren, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('JARVIS loft UI failed to mount:', error, info.componentStack);
  }
  render() {
    if (this.state.error) {
      return <main className="fatal-fallback"><section><strong>THE EXPERIENCE COULD NOT LOAD</strong><p>{this.state.error.message}</p><button onClick={() => window.location.reload()}>Reload page</button></section></main>;
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><AppErrorBoundary><App /></AppErrorBoundary></React.StrictMode>
);
