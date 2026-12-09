import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { AlertTriangle, Loader2, RotateCw } from 'lucide-react';

export function ViewLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[240px] items-center justify-center gap-2 text-sm text-ink-muted">
      <Loader2 size={18} className="animate-spin" /> {label}
    </div>
  );
}

export function ErrorPanel({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="m-6 flex items-start gap-3 rounded-lg border border-line bg-surface p-4 text-sm">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-ink-muted" />
      <div className="flex-1">
        <div className="font-medium">Couldn&rsquo;t load this view</div>
        <div className="text-ink-muted">{error.message}</div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="flex items-center gap-1 rounded-md border border-line px-2.5 py-1 hover:bg-canvas">
          <RotateCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}

export function RouteError() {
  const err = useRouteError();
  const message = isRouteErrorResponse(err) ? `${err.status} ${err.statusText}` : err instanceof Error ? err.message : 'Unknown error';
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <AlertTriangle size={28} className="text-ink-muted" />
      <div className="text-lg font-semibold">Something went wrong</div>
      <div className="max-w-md text-sm text-ink-muted">{message}</div>
      <Link to="/overview" className="rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-white">Back to Overview</Link>
    </div>
  );
}
