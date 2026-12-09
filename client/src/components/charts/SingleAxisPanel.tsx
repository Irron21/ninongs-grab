import type { ReactNode } from 'react';

/**
 * Shared frame for vertically-stacked single-Y-axis Recharts panels.
 * Enforces the strict "No Dual-Y-Axis Charts" rule by giving each physical unit
 * its own lightweight, synchronized horizontal lane.
 */
export function SingleAxisPanel(props: {
  title: string;
  unit: string;
  badge?: ReactNode;
  liveValue?: ReactNode;
  heightClass?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink">{props.title}</span>
          <span className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">{props.unit}</span>
          {props.badge}
        </div>
        {props.liveValue && <div className="text-xs font-medium tabular-nums text-ink">{props.liveValue}</div>}
      </div>
      <div className={props.heightClass ?? 'h-32 w-full'}>{props.children}</div>
    </div>
  );
}
