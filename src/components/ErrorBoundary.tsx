import React, { ErrorInfo, ReactNode } from 'react';
import { RefreshCw, AlertTriangle, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackMode?: 'fullscreen' | 'inline';
  resetKeys?: ReadonlyArray<unknown>;
  onRecover?: () => void;
  onNavigateHome?: () => void;
  viewLabel?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  recoveryKey: number;
  autoRecoverAttempts: number;
  manualRetryCount: number;
}

const CHUNK_RELOAD_GUARD_KEY = 'ador_chunk_reload_at';

export function isChunkOrModuleLoadError(error: unknown): boolean {
  const msg = String((error as any)?.message || error || '');
  const name = String((error as any)?.name || '');
  return (
    name === 'ChunkLoadError' ||
    /dynamically imported module/i.test(msg) ||
    /Loading chunk/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Unable to preload CSS/i.test(msg)
  );
}

export function triggerGuardedHardReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const lastReloadRaw = sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY);
    const lastReloadAt = lastReloadRaw ? Number(lastReloadRaw) : 0;
    const now = Date.now();
    if (Number.isFinite(lastReloadAt) && now - lastReloadAt < 15000) {
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, String(now));
  } catch {
    // Proceed even if sessionStorage is unavailable
  }
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_ador_refresh', String(Date.now()));
    window.location.replace(url.toString());
    return true;
  } catch {
    try {
      window.location.reload();
      return true;
    } catch {
      return false;
    }
  }
}

function areResetKeysEqual(
  prevKeys?: ReadonlyArray<unknown>,
  nextKeys?: ReadonlyArray<unknown>
): boolean {
  if (prevKeys === nextKeys) return true;
  if (!prevKeys || !nextKeys || prevKeys.length !== nextKeys.length) return false;
  for (let i = 0; i < prevKeys.length; i += 1) {
    if (!Object.is(prevKeys[i], nextKeys[i])) return false;
  }
  return true;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      recoveryKey: 0,
      autoRecoverAttempts: 0,
      manualRetryCount: 0,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && !areResetKeysEqual(prevProps.resetKeys, this.props.resetKeys)) {
      this.setState((prev) => ({
        hasError: false,
        error: null,
        recoveryKey: prev.recoveryKey + 1,
        autoRecoverAttempts: 0,
        manualRetryCount: 0,
      }));
    }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const msg = String(error?.message || '');
    const isTransientDomError =
      msg.includes('removeChild') ||
      msg.includes('insertBefore') ||
      msg.includes('appendChild') ||
      msg.includes('NotFoundError');

    if (isTransientDomError && this.state.autoRecoverAttempts < 5) {
      // Silently self-heal transient DOM reconciliation desync without blanking the view
      requestAnimationFrame(() => {
        this.setState((prev) => ({
          hasError: false,
          error: null,
          recoveryKey: prev.recoveryKey + 1,
          autoRecoverAttempts: prev.autoRecoverAttempts + 1,
        }));
      });
      return;
    }

    if (isChunkOrModuleLoadError(error)) {
      console.warn('[ErrorBoundary] Detected stale or failed module chunk, refreshing bundle:', error);
      if (triggerGuardedHardReload()) {
        return;
      }
    }

    console.warn('[ErrorBoundary] Caught boundary error:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('ador_transient_error');
      }
    } catch {
      // Ignore storage error
    }

    const shouldHardReload =
      isChunkOrModuleLoadError(this.state.error) || this.state.manualRetryCount >= 1;

    if (shouldHardReload && typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(CHUNK_RELOAD_GUARD_KEY);
      } catch {
        // Ignore storage error
      }
      if (triggerGuardedHardReload()) {
        return;
      }
    }

    try {
      this.props.onRecover?.();
    } catch {
      // Ignore recovery callback error
    }

    this.setState((prev) => ({
      hasError: false,
      error: null,
      recoveryKey: prev.recoveryKey + 1,
      autoRecoverAttempts: 0,
      manualRetryCount: prev.manualRetryCount + 1,
    }));
  };

  private handleReturnHome = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('ador_transient_error');
      }
    } catch {
      // Ignore storage error
    }

    if (this.props.onNavigateHome) {
      this.setState((prev) => ({
        hasError: false,
        error: null,
        recoveryKey: prev.recoveryKey + 1,
        autoRecoverAttempts: 0,
        manualRetryCount: 0,
      }));
      try {
        this.props.onNavigateHome();
        return;
      } catch {
        // Fall through to root navigation
      }
    }

    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  public render() {
    if (this.state.hasError) {
      const viewTitle = this.props.viewLabel || 'this page';

      if (this.props.fallbackMode === 'inline') {
        return (
          <div
            role="alert"
            className="my-6 mx-auto max-w-2xl rounded-3xl bg-white border-2 border-[#004AAD] p-6 sm:p-8 shadow-lg text-[#004AAD] space-y-5"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#004AAD] text-white flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#004AAD] leading-snug">
                  Unable to Display {this.props.viewLabel ? this.props.viewLabel : 'This Section'}
                </h2>
                <p className="text-sm font-medium text-[#004AAD]/85 leading-relaxed">
                  A temporary loading issue interrupted {viewTitle}. Click below to reload cleanly or return to the Home page without losing your saved data.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#004AAD] text-white font-extrabold text-sm border-2 border-[#004AAD] hover:bg-[#003a8c] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload View</span>
              </button>
              <button
                type="button"
                onClick={this.handleReturnHome}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#004AAD] font-extrabold text-sm border-2 border-[#004AAD] hover:bg-[#004AAD]/5 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Return to Home</span>
              </button>
            </div>
          </div>
        );
      }

      return (
        <div
          role="alert"
          className="min-h-screen bg-[#004AAD] text-white flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white text-[#004AAD] border-2 border-white rounded-3xl p-8 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#004AAD] text-white flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-[#004AAD]">
                Ador Tutorial Center Recovery
              </h2>
              <p className="text-sm font-medium text-[#004AAD]/85 leading-relaxed">
                The page encountered an unexpected loading error. Reload cleanly or return to the Home page to continue without losing your saved work.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#004AAD] text-white font-extrabold text-sm shadow-md transition-colors hover:bg-[#003a8c] cursor-pointer border-2 border-[#004AAD]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleReturnHome}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#004AAD] font-extrabold text-sm transition-colors hover:bg-[#004AAD]/5 cursor-pointer border-2 border-[#004AAD]"
              >
                <Home className="w-4 h-4" />
                <span>Return Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return <React.Fragment key={`eb-root-${this.state.recoveryKey}`}>{this.props.children}</React.Fragment>;
  }
}
