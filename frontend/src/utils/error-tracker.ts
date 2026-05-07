/**
 * ErrorTracker - BeautyAI Frontend
 *
 * Global error tracking and reporting system.
 *
 * Captures:
 *   - window.onerror (JS runtime errors)
 *   - window.onunhandledrejection (unhandled Promise rejections)
 *   - API errors (endpoint, status, message)
 *   - Errors with contextual information
 *
 * Batches errors and reports to the backend. Uses sendBeacon for
 * reliable delivery during page unload.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ErrorReport {
  id: string;
  type: 'javascript' | 'promise' | 'api' | 'manual';
  message: string;
  stack?: string;
  source?: string;
  line?: number;
  column?: number;
  context?: Record<string, unknown>;
  url: string;
  userAgent: string;
  timestamp: number;
}

export interface ErrorTrackerOptions {
  /** Maximum errors to keep in buffer before flushing */
  maxBufferSize?: number;
  /** Auto-flush interval in ms */
  flushInterval?: number;
  /** API endpoint to send errors to */
  apiEndpoint?: string;
  /** Whether to also log to console in production */
  silentConsole?: boolean;
  /** Callback for each captured error */
  onError?: (error: ErrorReport) => void;
  /** Tags added to every error report */
  tags?: Record<string, string>;
}

// ─── Internal State ──────────────────────────────────────────────────────────

let errorBuffer: ErrorReport[] = [];
let options: Required<Pick<ErrorTrackerOptions, 'maxBufferSize' | 'flushInterval'>> &
  ErrorTrackerOptions = {
  maxBufferSize: 20,
  flushInterval: 15_000,
  apiEndpoint: '',
  silentConsole: false,
  onError: undefined,
  tags: {},
};
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;
let originalOnError: OnErrorEventHandler | null = null;
let originalOnUnhandledRejection: ((this: WindowEventHandlers, ev: PromiseRejectionEvent) => void) | null = null;

// ─── Utility ─────────────────────────────────────────────────────────────────

function generateErrorId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

function getApiUrl(): string {
  if (options.apiEndpoint) return options.apiEndpoint;
  const baseUrl = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:3001/api/v1';
  return `${baseUrl}/analytics/errors`;
}

function truncateString(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.substring(0, maxLen) + '... [truncated]';
}

// ─── Core Capture Functions ──────────────────────────────────────────────────

function createErrorReport(partial: Omit<ErrorReport, 'id' | 'url' | 'userAgent' | 'timestamp'>): ErrorReport {
  return {
    id: generateErrorId(),
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: Date.now(),
    ...partial,
  };
}

function addToBuffer(report: ErrorReport) {
  errorBuffer.push(report);

  // Trim buffer if exceeds max size
  if (errorBuffer.length > options.maxBufferSize) {
    errorBuffer = errorBuffer.slice(-options.maxBufferSize);
  }

  // Call user callback
  options.onError?.(report);

  // Console output in development
  if (import.meta.env.DEV) {
    console.error('[ErrorTracker]', report);
  }
}

// ─── Global Handlers ─────────────────────────────────────────────────────────

function handleGlobalError(
  event: Event | string,
  source?: string,
  lineno?: number,
  colno?: number,
  error?: Error,
): boolean {
  const message = typeof event === 'string' ? event : (event as ErrorEvent).message || 'Unknown error';
  const stack = error?.stack;

  const report = createErrorReport({
    type: 'javascript',
    message: truncateString(message, 500),
    stack: stack ? truncateString(stack, 2000) : undefined,
    source,
    line: lineno,
    column: colno,
    context: { ...options.tags },
  });

  addToBuffer(report);

  // Call original handler if exists
  if (typeof originalOnError === 'function') {
    originalOnError(event, source, lineno, colno, error);
  }

  // Prevent default browser error display
  return true;
}

function handleUnhandledRejection(event: PromiseRejectionEvent) {
  const reason = event.reason;
  let message: string;
  let stack: string | undefined;

  if (reason instanceof Error) {
    message = reason.message;
    stack = reason.stack;
  } else if (typeof reason === 'string') {
    message = reason;
  } else {
    try {
      message = JSON.stringify(reason);
    } catch {
      message = 'Unhandled Promise rejection (non-serializable)';
    }
  }

  const report = createErrorReport({
    type: 'promise',
    message: truncateString(message, 500),
    stack: stack ? truncateString(stack, 2000) : undefined,
    context: {
      ...options.tags,
      reasonType: typeof reason,
    },
  });

  addToBuffer(report);

  // Call original handler if exists
  if (originalOnUnhandledRejection) {
    originalOnUnhandledRejection.call(window, event);
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

export class ErrorTracker {
  /**
   * Initialize the global error tracking system.
   * Call once at app startup (e.g., in main.tsx).
   */
  static initGlobalHandler(opts?: ErrorTrackerOptions) {
    if (isInitialized || typeof window === 'undefined') return;
    isInitialized = true;

    if (opts) {
      options = { ...options, ...opts };
    }

    // Save original handlers
    originalOnError = window.onerror;
    originalOnUnhandledRejection = window.onunhandledrejection;

    // Install global handlers
    window.onerror = handleGlobalError;
    window.onunhandledrejection = handleUnhandledRejection;

    // Start periodic flush
    flushTimer = setInterval(() => {
      ErrorTracker.flushErrors();
    }, options.flushInterval);

    // Flush on page hide
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        ErrorTracker.flushErrors();
      }
    });

    // Capture resource loading errors
    window.addEventListener('error', (event) => {
      const target = event.target as HTMLElement | undefined;
      if (target && (target.tagName === 'IMG' || target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
        const report = createErrorReport({
          type: 'javascript',
          message: `Resource load failed: ${(target as HTMLImageElement).src || (target as HTMLScriptElement).src || (target as HTMLLinkElement).href || 'unknown'}`,
          context: {
            ...options.tags,
            tagName: target.tagName,
            src: (target as HTMLImageElement).src,
          },
        });
        addToBuffer(report);
      }
    }, true);
  }

  /**
   * Manually capture an Error object with optional context.
   */
  static captureError(error: Error, context?: Record<string, unknown>) {
    if (typeof window === 'undefined') return;

    const report = createErrorReport({
      type: 'manual',
      message: truncateString(error.message, 500),
      stack: error.stack ? truncateString(error.stack, 2000) : undefined,
      context: {
        ...options.tags,
        ...context,
      },
    });

    addToBuffer(report);
  }

  /**
   * Capture an API error with endpoint, status, and message.
   */
  static captureApiError(endpoint: string, status: number, message: string, context?: Record<string, unknown>) {
    if (typeof window === 'undefined') return;

    const report = createErrorReport({
      type: 'api',
      message: truncateString(`API ${status}: ${message}`, 500),
      context: {
        ...options.tags,
        endpoint,
        statusCode: status,
        ...context,
      },
    });

    addToBuffer(report);
  }

  /**
   * Capture a message as an error (useful for warnings or non-Error objects).
   */
  static captureMessage(message: string, context?: Record<string, unknown>) {
    if (typeof window === 'undefined') return;

    const report = createErrorReport({
      type: 'manual',
      message: truncateString(message, 500),
      context: {
        ...options.tags,
        ...context,
      },
    });

    addToBuffer(report);
  }

  /**
   * Wrap an async function with automatic error tracking.
   *
   * @example
   * const safeFetch = ErrorTracker.withTracking(fetchData, { context: { userId: '123' } });
   */
  static withTracking<T, Args extends unknown[]>(
    fn: (...args: Args) => Promise<T>,
    opts?: { context?: Record<string, unknown>; label?: string },
  ): (...args: Args) => Promise<T> {
    return async (...args: Args): Promise<T> => {
      try {
        return await fn(...args);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        ErrorTracker.captureError(error, {
          ...opts?.context,
          label: opts?.label || fn.name,
          args: args.map((a) => (typeof a === 'object' ? '[object]' : String(a))),
        });
        throw err;
      }
    };
  }

  /**
   * Get all buffered errors (for debugging).
   */
  static getBufferedErrors(): ErrorReport[] {
    return [...errorBuffer];
  }

  /**
   * Get the count of buffered errors.
   */
  static getErrorCount(): number {
    return errorBuffer.length;
  }

  /**
   * Flush buffered errors to the backend.
   * Uses sendBeacon when available for reliable delivery.
   */
  static async flushErrors() {
    if (errorBuffer.length === 0) return;

    const batch = [...errorBuffer];
    errorBuffer = [];

    const payload = {
      errors: batch,
      url: window.location.href,
      sentAt: new Date().toISOString(),
    };

    if (import.meta.env.DEV) {
      console.log('[ErrorTracker] Flushing errors:', payload);
      return;
    }

    try {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const apiUrl = getApiUrl();
      const success = navigator.sendBeacon?.(apiUrl, blob);

      if (!success) {
        await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      }
    } catch {
      // On flush failure, restore errors to buffer (up to max)
      errorBuffer = [...batch, ...errorBuffer].slice(-options.maxBufferSize);
    }
  }

  /**
   * Update tracker options after initialization.
   */
  static configure(opts: Partial<ErrorTrackerOptions>) {
    options = { ...options, ...opts };

    // Restart flush timer with new interval
    if (flushTimer && opts.flushInterval) {
      clearInterval(flushTimer);
      flushTimer = setInterval(() => {
        ErrorTracker.flushErrors();
      }, options.flushInterval);
    }
  }

  /**
   * Dispose and clean up the error tracker.
   */
  static dispose() {
    if (!isInitialized) return;

    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }

    // Restore original handlers
    window.onerror = originalOnError;
    window.onunhandledrejection = originalOnUnhandledRejection;

    originalOnError = null;
    originalOnUnhandledRejection = null;
    isInitialized = false;
    errorBuffer = [];
  }
}

// ─── React Error Boundary Helper ─────────────────────────────────────────────

/**
 * Error info for React error boundaries.
 */
export interface ReactErrorInfo {
  componentStack: string;
}

/**
 * Helper to capture errors from React Error Boundaries.
 *
 * @example
 * componentDidCatch(error, info) {
 *   captureReactError(error, info, { component: 'MyComponent' });
 * }
 */
export function captureReactError(
  error: Error,
  errorInfo: ReactErrorInfo,
  context?: Record<string, unknown>,
) {
  ErrorTracker.captureError(error, {
    ...context,
    componentStack: errorInfo.componentStack,
  });
}

// ─── Default Export ──────────────────────────────────────────────────────────

export default ErrorTracker;
