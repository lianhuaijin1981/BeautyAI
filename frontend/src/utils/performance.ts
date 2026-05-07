/**
 * PerformanceMonitor - BeautyAI Frontend
 *
 * Automatic Web Vitals collection, API performance tracking,
 * page load metrics, and user behavior analytics.
 *
 * Collects:
 *   - FCP, LCP, CLS, FID, TTFB (Core Web Vitals)
 *   - API call durations & success rates
 *   - Page-level load timing
 *   - Custom user events
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface WebVitalsReport {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta?: number;
  entries?: PerformanceEntry[];
}

export interface ApiMetric {
  endpoint: string;
  method: string;
  duration: number;
  success: boolean;
  statusCode?: number;
  timestamp: number;
}

export interface PageMetric {
  page: string;
  duration: number;
  loadEventStart?: number;
  domContentLoaded?: number;
  timestamp: number;
}

export interface UserEvent {
  event: string;
  properties: Record<string, unknown>;
  timestamp: number;
}

interface PerformanceMetrics {
  webVitals: WebVitalsReport[];
  apiCalls: ApiMetric[];
  pageLoads: PageMetric[];
  userEvents: UserEvent[];
}

// ─── Metric Thresholds (per CrUX / Google standards) ─────────────────────────

const THRESHOLDS = {
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 },
};

function getRating(
  value: number,
  thresholds: { good: number; poor: number },
  lowerIsBetter = true,
): 'good' | 'needs-improvement' | 'poor' {
  if (lowerIsBetter) {
    if (value <= thresholds.good) return 'good';
    if (value >= thresholds.poor) return 'poor';
    return 'needs-improvement';
  }
  return 'needs-improvement';
}

// ─── Internal State ──────────────────────────────────────────────────────────

let metrics: PerformanceMetrics = {
  webVitals: [],
  apiCalls: [],
  pageLoads: [],
  userEvents: [],
};

let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;
let observerCallbacks: ((report: WebVitalsReport) => void)[] = [];

// Batch flush interval (ms)
const FLUSH_INTERVAL = 30_000;

// ─── CLS Accumulation ────────────────────────────────────────────────────────

let clsValue = 0;
let clsEntries: PerformanceEntry[] = [];

// ─── Core Observers ──────────────────────────────────────────────────────────

function observeWebVitals() {
  // FCP — First Contentful Paint
  observeFCP();

  // LCP — Largest Contentful Paint
  observeLCP();

  // CLS — Cumulative Layout Shift
  observeCLS();

  // FID — First Input Delay
  observeFID();

  // TTFB — Time to First Byte
  measureTTFB();

  // INP — Interaction to Next Paint (modern FID replacement)
  if ('PerformanceEventTiming' in window) {
    observeINP();
  }

  // Navigation Timing
  measureNavigationTiming();
}

function observeFCP() {
  try {
    const po = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          const value = entry.startTime;
          const report: WebVitalsReport = {
            name: 'FCP',
            value,
            rating: getRating(value, THRESHOLDS.FCP),
            entries: [entry],
          };
          metrics.webVitals.push(report);
          notifyObservers(report);
        }
      }
    });
    po.observe({ type: 'paint', buffered: true });
  } catch {
    // PerformanceObserver not supported
  }
}

function observeLCP() {
  try {
    const po = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      if (lastEntry) {
        const value = (lastEntry as PerformanceEntry & { startTime: number }).startTime;
        const report: WebVitalsReport = {
          name: 'LCP',
          value,
          rating: getRating(value, THRESHOLDS.LCP),
          entries: [lastEntry],
        };
        metrics.webVitals.push(report);
        notifyObservers(report);
      }
    });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Not supported
  }
}

function observeCLS() {
  try {
    const po = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const layoutShift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!layoutShift.hadRecentInput) {
          clsValue += layoutShift.value;
          clsEntries.push(entry);
        }
      }
    });
    po.observe({ type: 'layout-shift', buffered: true });

    // Report CLS on visibility change (as per spec)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        const report: WebVitalsReport = {
          name: 'CLS',
          value: Math.round(clsValue * 1000) / 1000,
          rating: getRating(clsValue, THRESHOLDS.CLS),
          entries: clsEntries,
        };
        metrics.webVitals.push(report);
        notifyObservers(report);
      }
    });
  } catch {
    // Not supported
  }
}

function observeFID() {
  try {
    const po = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const eventEntry = entry as PerformanceEntry & {
          processingStart: number;
          startTime: number;
        };
        const value = eventEntry.processingStart - eventEntry.startTime;
        const report: WebVitalsReport = {
          name: 'FID',
          value,
          rating: getRating(value, THRESHOLDS.FID),
          entries: [entry],
        };
        metrics.webVitals.push(report);
        notifyObservers(report);
      }
    });
    po.observe({ type: 'first-input', buffered: true });
  } catch {
    // Not supported
  }
}

function observeINP() {
  try {
    let maxDuration = 0;
    const po = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const eventEntry = entry as PerformanceEntry & {
          duration: number;
          interactionId: number;
        };
        if (eventEntry.interactionId > 0) {
          maxDuration = Math.max(maxDuration, eventEntry.duration);
        }
      }
    });
    try { po.observe({ type: 'event', buffered: true } as PerformanceObserverInit); } catch { /* not supported */ }

    // Report INP after page load
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (maxDuration > 0) {
          const report: WebVitalsReport = {
            name: 'INP',
            value: maxDuration,
            rating: getRating(maxDuration, THRESHOLDS.INP),
          };
          metrics.webVitals.push(report);
          notifyObservers(report);
        }
      }, 100);
    });
  } catch {
    // Not supported
  }
}

function measureTTFB() {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav) {
      const value = nav.responseStart;
      const report: WebVitalsReport = {
        name: 'TTFB',
        value,
        rating: getRating(value, THRESHOLDS.TTFB),
      };
      metrics.webVitals.push(report);
      notifyObservers(report);
    }
  } catch {
    // Fallback: try performance.timing
    if (performance.timing) {
      const t = performance.timing;
      const value = t.responseStart - t.navigationStart;
      if (value > 0) {
        const report: WebVitalsReport = {
          name: 'TTFB',
          value,
          rating: getRating(value, THRESHOLDS.TTFB),
        };
        metrics.webVitals.push(report);
        notifyObservers(report);
      }
    }
  }
}

function measureNavigationTiming() {
  try {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (nav) {
      const page = window.location.hash || '/';
      const pageMetric: PageMetric = {
        page,
        duration: nav.loadEventEnd - nav.startTime,
        loadEventStart: nav.loadEventStart,
        domContentLoaded: nav.domContentLoadedEventEnd,
        timestamp: Date.now(),
      };
      metrics.pageLoads.push(pageMetric);
    }
  } catch {
    // Ignore
  }
}

// ─── Observer Pattern ────────────────────────────────────────────────────────

function notifyObservers(report: WebVitalsReport) {
  observerCallbacks.forEach((cb) => {
    try {
      cb(report);
    } catch {
      /* ignore */
    }
  });
}

// ─── Public API ──────────────────────────────────────────────────────────────

export class PerformanceMonitor {
  /**
   * Initialize the performance monitoring system.
   * Call once at app startup (e.g., in main.tsx).
   */
  static init() {
    if (isInitialized) return;
    isInitialized = true;

    if (typeof window === 'undefined') return;

    observeWebVitals();

    // Start periodic flush
    flushTimer = setInterval(() => {
      PerformanceMonitor.flushMetrics();
    }, FLUSH_INTERVAL);

    // Flush on page hide
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        PerformanceMonitor.flushMetrics();
      }
    });

    // Page load tracking for SPA navigation
    if (window.history) {
      const originalPushState = window.history.pushState;
      window.history.pushState = function (...args) {
        originalPushState.apply(this, args);
        PerformanceMonitor._onRouteChange();
      };
      window.addEventListener('popstate', () => {
        PerformanceMonitor._onRouteChange();
      });
    }
  }

  /**
   * Internal: handle SPA route changes.
   */
  static _onRouteChange() {
    // Small delay to let the route render
    setTimeout(() => {
      const startMark = `route-${Date.now()}`;
      performance.mark(`${startMark}-start`);

      requestAnimationFrame(() => {
        performance.mark(`${startMark}-end`);
        try {
          performance.measure(`page-load`, `${startMark}-start`, `${startMark}-end`);
          const measureEntries = performance.getEntriesByName('page-load');
          const lastEntry = measureEntries[measureEntries.length - 1];
          if (lastEntry) {
            const page = window.location.hash || '/';
            metrics.pageLoads.push({
              page,
              duration: lastEntry.duration,
              timestamp: Date.now(),
            });
          }
          performance.clearMarks(`${startMark}-start`);
          performance.clearMarks(`${startMark}-end`);
          performance.clearMeasures('page-load');
        } catch {
          // Ignore measurement errors
        }
      });
    }, 0);
  }

  /**
   * Record an API call metric.
   */
  static measureApiCall(
    endpoint: string,
    method: string,
    duration: number,
    success: boolean,
    statusCode?: number,
  ) {
    metrics.apiCalls.push({
      endpoint,
      method,
      duration,
      success,
      statusCode,
      timestamp: Date.now(),
    });

    // Keep only last 200 API metrics
    if (metrics.apiCalls.length > 200) {
      metrics.apiCalls = metrics.apiCalls.slice(-200);
    }
  }

  /**
   * Record a page load metric.
   */
  static measurePageLoad(page: string, duration: number) {
    metrics.pageLoads.push({
      page,
      duration,
      timestamp: Date.now(),
    });

    // Keep only last 100 page loads
    if (metrics.pageLoads.length > 100) {
      metrics.pageLoads = metrics.pageLoads.slice(-100);
    }
  }

  /**
   * Track a custom user event.
   */
  static trackEvent(event: string, properties?: Record<string, unknown>) {
    metrics.userEvents.push({
      event,
      properties: properties ?? {},
      timestamp: Date.now(),
    });

    // Keep only last 500 events
    if (metrics.userEvents.length > 500) {
      metrics.userEvents = metrics.userEvents.slice(-500);
    }

    // Also log to console in development
    if (import.meta.env.DEV) {
      console.log(`[Analytics] ${event}`, properties ?? {});
    }
  }

  /**
   * Subscribe to Web Vitals reports.
   */
  static onWebVital(callback: (report: WebVitalsReport) => void): () => void {
    observerCallbacks.push(callback);
    return () => {
      observerCallbacks = observerCallbacks.filter((cb) => cb !== callback);
    };
  }

  /**
   * Get all collected metrics (for debugging or manual inspection).
   */
  static getMetrics(): PerformanceMetrics {
    return {
      webVitals: [...metrics.webVitals],
      apiCalls: [...metrics.apiCalls],
      pageLoads: [...metrics.pageLoads],
      userEvents: [...metrics.userEvents],
    };
  }

  /**
   * Get Web Vitals summary for the current session.
   */
  static getWebVitalsSummary(): Record<string, { value: number; rating: string }> {
    const summary: Record<string, { value: number; rating: string }> = {};
    const latestEntries: Record<string, WebVitalsReport> = {};

    for (const report of metrics.webVitals) {
      latestEntries[report.name] = report;
    }

    for (const [name, report] of Object.entries(latestEntries)) {
      summary[name] = {
        value: Math.round(report.value * 100) / 100,
        rating: report.rating,
      };
    }

    return summary;
  }

  /**
   * Flush metrics to the backend.
   * In development, logs to console instead.
   */
  static async flushMetrics() {
    if (metrics.webVitals.length === 0 && metrics.apiCalls.length === 0) return;

    const payload = {
      url: window.location.href,
      userAgent: navigator.userAgent,
      metrics: PerformanceMonitor.getMetrics(),
      sentAt: new Date().toISOString(),
    };

    if (import.meta.env.DEV) {
      console.log('[PerformanceMonitor] Metrics batch:', payload);
      return;
    }

    // Send via sendBeacon for reliability during page unload
    try {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const apiUrl =
        (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:3001/api/v1';
      const success = navigator.sendBeacon?.(`${apiUrl}/analytics/metrics`, blob);

      if (!success) {
        // Fallback to fetch
        await fetch(`${apiUrl}/analytics/metrics`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      }

      // Clear flushed metrics
      metrics.webVitals = [];
      metrics.apiCalls = [];
      metrics.pageLoads = [];
      metrics.userEvents = [];
    } catch (err) {
      // Silently fail — don't break the app for analytics
      if (import.meta.env.DEV) {
        console.error('[PerformanceMonitor] Flush failed:', err);
      }
    }
  }

  /**
   * Create a timer for manual API call measurement.
   * @returns A function that, when called, records the elapsed time.
   *
   * @example
   * const endTimer = PerformanceMonitor.startApiTimer('/api/users', 'GET');
   * const users = await fetchUsers();
   * endTimer(true, 200);
   */
  static startApiTimer(
    endpoint: string,
    method: string,
  ): (success: boolean, statusCode?: number) => void {
    const start = performance.now();
    return (success: boolean, statusCode?: number) => {
      const duration = performance.now() - start;
      PerformanceMonitor.measureApiCall(endpoint, method, duration, success, statusCode);
    };
  }

  /**
   * Cleanup and dispose the monitor.
   */
  static dispose() {
    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
    isInitialized = false;
    observerCallbacks = [];
  }
}

// ─── Convenience Exports ─────────────────────────────────────────────────────

/**
 * React-friendly hook wrapper for tracking events.
 * Use inside components to track user interactions.
 *
 * @example
 * const track = useTrackEvent();
 * track('button_click', { button: 'submit', page: 'booking' });
 */
export function useTrackEvent() {
  return (event: string, properties?: Record<string, unknown>) => {
    PerformanceMonitor.trackEvent(event, properties);
  };
}

/**
 * HOF to wrap an API call with automatic performance measurement.
 *
 * @example
 * const measuredFetch = withPerformanceTracking('/api/users', 'GET', fetchUsers);
 * const data = await measuredFetch();
 */
export function withPerformanceTracking<T, Args extends unknown[]>(
  endpoint: string,
  method: string,
  fn: (...args: Args) => Promise<T>,
): (...args: Args) => Promise<T> {
  return async (...args: Args): Promise<T> => {
    const endTimer = PerformanceMonitor.startApiTimer(endpoint, method);
    try {
      const result = await fn(...args);
      endTimer(true);
      return result;
    } catch (err) {
      endTimer(false, (err as { status?: number }).status);
      throw err;
    }
  };
}

// ─── Default Export ──────────────────────────────────────────────────────────

export default PerformanceMonitor;
