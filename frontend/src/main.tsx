import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { PerformanceMonitor } from './utils/performance'
import { ErrorTracker } from './utils/error-tracker'
import './index.css'
import App from './App.tsx'

// ─── Initialize Performance Monitoring & Error Tracking ──────────────────────

// Initialize error tracking first to catch any errors during app startup
ErrorTracker.initGlobalHandler({
  maxBufferSize: 20,
  flushInterval: 15_000,
  tags: {
    app: 'BeautyAI',
    version: (import.meta.env.VITE_APP_VERSION as string) || '1.0.0',
    env: import.meta.env.MODE,
  },
});

// Initialize performance monitoring
PerformanceMonitor.init();

// Track app startup event
PerformanceMonitor.trackEvent('app_initialized', {
  userAgent: navigator.userAgent,
  language: navigator.language,
  screenWidth: window.screen.width,
  screenHeight: window.screen.height,
  devicePixelRatio: window.devicePixelRatio,
});

// ─── Mount React App ─────────────────────────────────────────────────────────

const rootEl = document.getElementById('root')!;

createRoot(rootEl).render(
  <HashRouter>
    <App />
  </HashRouter>,
)
