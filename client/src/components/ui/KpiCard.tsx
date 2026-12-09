import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import type { KpiMetric } from '@/types/api';

const ACCENT: Record<NonNullable<KpiMetric['severity']>, string> = {
  critical: 'before:bg-critical',
  caution: 'before:bg-caution',
  good: 'before:bg-good',
};

/** Tier 1 hero card — answers one question in < 3 seconds. */
export function KpiHeroCard({ metric }: { metric: KpiMetric }) {
  const { label, value, unit, delta, severity, hint } = metric;
  const deltaGood = delta && (delta.goodWhen === 'up' ? delta.value >= 0 : delta.value <= 0);
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-line bg-surface p-4 before:absolute before:inset-y-0 before:left-0 before:w-1 ${
        severity ? ACCENT[severity] : 'before:bg-transparent'
      }`}
    >
      <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
        {label}
        {hint && (
          <span title={hint} className="cursor-help text-ink-subtle">
            <Info size={12} />
          </span>
        )}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tabular-nums tracking-tight text-ink">{value}</span>
        {unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>
      {delta && (
        <div className={`mt-1 flex items-center gap-1 text-xs ${deltaGood ? 'text-good' : 'text-critical'}`}>
          {delta.value >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {delta.value > 0 ? '+' : ''}
          {delta.value}
          {delta.unit === '%' ? '%' : delta.unit === 'pts' ? ' pts' : ''} <span className="text-ink-muted">{delta.label}</span>
        </div>
      )}
    </div>
  );
}

export function KpiStrip({ metrics, loading }: { metrics?: KpiMetric[]; loading?: boolean }) {
  const count = metrics?.length ?? 4;
  return (
    <div className={`grid gap-3 sm:grid-cols-2 ${count === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-4'}`}>
      {loading || !metrics
        ? Array.from({ length: count }, (_, i) => <div key={i} className="h-[98px] animate-pulse rounded-xl border border-line bg-surface" />)
        : metrics.map((m) => <KpiHeroCard key={m.id} metric={m} />)}
    </div>
  );
}
