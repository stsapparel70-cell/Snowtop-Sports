import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Snowtop UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#080A0F] text-white flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-[#111111] border border-[#E50914]/50 rounded-2xl p-8 shadow-2xl">
            <span className="material-symbols-outlined text-4xl text-[#E50914] mb-3">warning</span>
            <h1 className="font-display text-2xl uppercase tracking-wide mb-2">Render Recovery</h1>
            <p className="text-sm text-[#AAABB2] mb-5 break-words">
              {this.state.error?.message || 'An unexpected UI error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#C0000C] hover:bg-[#A80710] text-white text-xs font-bold uppercase tracking-wider"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </React.StrictMode>
);
