import type { ReactNode } from 'react';

/**
 * 3-Tier Progressive Disclosure scaffold used by EVERY view.
 *   banner  → optional unavoidable alert strip (e.g. Active DTC banner)
 *   tier1   → Hero KPI strip
 *   tier2   → Primary visual workspace (charts / split map)
 *   tier3   → Details-on-demand (tables, logs, drill-down links)
 */
export function ViewScaffold(props: { banner?: ReactNode; tier1: ReactNode; tier2: ReactNode; tier3?: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 p-4 lg:p-6">
      {props.banner}
      <section aria-label="Key indicators">{props.tier1}</section>
      <section aria-label="Primary workspace">{props.tier2}</section>
      {props.tier3 && <section aria-label="Details">{props.tier3}</section>}
      {props.overlay}
    </div>
  );
}

export function Panel(props: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <div className={`flex min-w-0 flex-col rounded-xl border border-line bg-surface ${props.className ?? ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{props.title}</h2>
          {props.subtitle && <p className="mt-0.5 text-xs text-ink-muted">{props.subtitle}</p>}
        </div>
        {props.actions}
      </div>
      <div className={props.bodyClassName ?? 'p-4'}>{props.children}</div>
    </div>
  );
}

/** Dashed placeholder used while a view's Tier 2/3 is pending implementation. */
export function PendingBlock({ title, items, height = 'min-h-[220px]' }: { title: string; items: string[]; height?: string }) {
  return (
    <div className={`flex flex-col justify-center rounded-xl border-2 border-dashed border-line bg-surface/60 p-5 ${height}`}>
      <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">Pending build</div>
      <div className="mt-1 text-sm font-semibold text-ink">{title}</div>
      <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-ink-muted">
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}
