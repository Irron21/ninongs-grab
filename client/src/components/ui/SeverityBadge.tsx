import type { Severity, ThreeFactorAttribution } from '@/types/domain';
import { SEVERITY_LABEL } from '@/lib/severity';

const STYLES: Record<Severity, string> = {
  critical: 'bg-critical-bg text-critical ring-critical/30',
  caution: 'bg-caution-bg text-[#B06000] ring-caution/40', // darkened amber text for WCAG contrast
  good: 'bg-good-bg text-good ring-good/30',
};
const DOT: Record<Severity, string> = { critical: 'bg-critical', caution: 'bg-caution', good: 'bg-good' };

/** The ONLY component allowed to paint red/amber/green chips. */
export function SeverityBadge({ severity, label, size = 'sm' }: { severity: Severity; label?: string; size?: 'xs' | 'sm' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium ring-1 ring-inset ${STYLES[severity]} ${
        size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[severity]}`} aria-hidden />
      {label ?? SEVERITY_LABEL[severity]}
    </span>
  );
}

/** Three-Factor Attribution Pill Row: Driver · Engine · Traffic. */
export function AttributionPills({ attribution }: { attribution: ThreeFactorAttribution }) {
  return (
    <div className="flex flex-wrap gap-1" aria-label="Three-factor attribution">
      <SeverityBadge size="xs" severity={attribution.driver} label="Driver" />
      <SeverityBadge size="xs" severity={attribution.engine} label="Engine" />
      <SeverityBadge size="xs" severity={attribution.traffic} label="Traffic" />
    </div>
  );
}
