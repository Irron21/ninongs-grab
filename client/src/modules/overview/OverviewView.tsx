import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Search } from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { KpiStrip } from '@/components/ui/KpiCard';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel } from '@/components/ui/States';
import { Panel, ViewScaffold } from '@/components/ui/ViewScaffold';
import { VirtualTable, type VirtualColumn } from '@/components/ui/VirtualTable';
import { CCS, FCI_BASELINE, NEUTRAL, SEVERITY_COLOR } from '@/lib/thresholds';
import { scoreSeverity } from '@/lib/severity';
import { links } from '@/lib/links';
import { fmtDate, fmtNum, fmtPct } from '@/lib/format';
import type { FleetFciByDay, OoiByUnit, UnitSummaryRow } from '@/types/api';
import type { Severity } from '@/types/domain';

type StatusFilter = 'ALL' | Severity;

/** Neutral-cool monochrome shades for equal-weight OOI pillars (keeps Red/Amber/Green strictly for severity). */
const OOI_SHADES = {
  sF: '#202124', // Fuel (25%)
  sC: '#5F6368', // Car Condition (25%)
  sU: '#9AA0A6', // Shift Utilization (25%)
  sR: '#CBD5E1', // Rental Return (25%)
} as const;

export default function OverviewView() {
  const navigate = useNavigate();
  const q = useApiQuery('overview', fleetApi.overview);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');

  const ooiSorted = useMemo(
    () => [...(q.data?.ooiByUnit ?? [])].sort((a, b) => b.ooi - a.ooi),
    [q.data],
  );

  const fciDays = useMemo(
    () =>
      (q.data?.fciByDay ?? []).map((d: FleetFciByDay) => ({
        ...d,
        dayLabel: fmtDate(d.date),
      })),
    [q.data],
  );

  const filteredUnits = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (q.data?.units ?? []).filter((u) => {
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (!term) return true;
      return (
        u.vehicleId.toLowerCase().includes(term) ||
        u.plateNo.toLowerCase().includes(term) ||
        (u.driverId ?? '').toLowerCase().includes(term)
      );
    });
  }, [q.data, statusFilter, search]);

  const columns = useMemo<VirtualColumn<UnitSummaryRow>[]>(
    () => [
      {
        id: 'unit',
        header: 'Unit ID',
        width: 'minmax(145px, 1.15fr)',
        sortValue: (u) => u.vehicleId,
        render: (u) => (
          <div className="leading-tight">
            <div className="font-semibold text-ink">{u.vehicleId}</div>
            <div className="text-[11px] text-ink-muted">
              {u.plateNo} · {u.driverId ?? 'Unassigned'}
            </div>
          </div>
        ),
      },
      {
        id: 'ooi',
        header: 'Weekly OOI',
        width: 'minmax(150px, 1.15fr)',
        sortValue: (u) => u.weeklyOoi,
        render: (u) => (
          <div className="flex items-center gap-2">
            <span className="w-10 font-semibold tabular-nums text-ink">{fmtNum(u.weeklyOoi, 1)}</span>
            <SeverityBadge size="xs" severity={u.status} />
          </div>
        ),
      },
      {
        id: 'fci',
        header: 'Median FCI',
        width: '95px',
        align: 'right',
        sortValue: (u) => u.medianFci,
        render: (u) => (
          <span
            className={`tabular-nums ${
              u.medianFci > 1.15 ? 'font-bold text-critical' : u.medianFci > 1.05 ? 'font-semibold text-[#B06000]' : 'text-ink'
            }`}
          >
            {u.medianFci.toFixed(2)}
          </span>
        ),
      },
      {
        id: 'ccs',
        header: 'Mean CCS',
        width: '92px',
        align: 'right',
        sortValue: (u) => u.meanDailyCcs,
        render: (u) => (
          <span
            className={`tabular-nums ${
              u.meanDailyCcs < CCS.attention
                ? 'font-bold text-critical'
                : u.meanDailyCcs < CCS.good
                  ? 'font-semibold text-[#B06000]'
                  : 'text-ink'
            }`}
          >
            {u.meanDailyCcs}
          </span>
        ),
      },
      {
        id: 'util',
        header: 'Mobile Util. %',
        width: '115px',
        align: 'right',
        sortValue: (u) => u.mobileUtilizationPct,
        render: (u) => <span className="tabular-nums text-ink">{fmtPct(u.mobileUtilizationPct, 1)}</span>,
      },
      {
        id: 'remit',
        header: '₱800 Remit Rate',
        width: '125px',
        align: 'right',
        sortValue: (u) => u.remittanceRatePct,
        render: (u) => (
          <span className={`tabular-nums ${u.remittanceRatePct < 85 ? 'font-semibold text-[#B06000]' : 'text-ink'}`}>
            {fmtPct(u.remittanceRatePct, 1)}
          </span>
        ),
      },
      {
        id: 'downtime',
        header: 'Downtime',
        width: '92px',
        align: 'right',
        sortValue: (u) => u.downtimeDays,
        render: (u) => (
          <span className={`tabular-nums ${u.downtimeDays >= 2 ? 'font-semibold text-critical' : 'text-ink-muted'}`}>
            {u.downtimeDays}d / 7d
          </span>
        ),
      },
      {
        id: 'drilldowns',
        header: 'Hub & Spoke Drill-Downs',
        width: 'minmax(235px, 1.65fr)',
        render: (u) => (
          <div className="flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Link
              to={links.auditor()}
              className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink hover:border-accent hover:text-accent"
            >
              Hub
            </Link>
            {u.driverId && (
              <Link
                to={links.driver(u.driverId)}
                className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink hover:border-accent hover:text-accent"
              >
                Driver
              </Link>
            )}
            <Link
              to={links.vehicle(u.vehicleId)}
              className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink hover:border-accent hover:text-accent"
            >
              Engine
            </Link>
            <Link
              to={links.routes({ unit: u.vehicleId })}
              className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink hover:border-accent hover:text-accent"
            >
              Routes
            </Link>
          </div>
        ),
      },
    ],
    [],
  );

  if (q.error) return <ErrorPanel error={q.error} onRetry={q.refetch} />;

  return (
    <ViewScaffold
      tier1={<KpiStrip metrics={q.data?.kpis} loading={q.loading} />}
      tier2={
        <div className="grid gap-4 lg:grid-cols-2">
          {/* LEFT 50%: Operational Optimization Index (OOI) by Unit */}
          <Panel
            title="Operational Optimization Index (OOI) by Unit (NT-001 to NT-015)"
            subtitle="Equal 25% weights: Fuel (s_F), Car Condition (s_C), Shift Utilization (s_U), and ₱800 Rental Return (s_R). Click any unit to open its engine profile."
          >
            <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: OOI_SHADES.sF }} /> Fuel (s_F · 25%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: OOI_SHADES.sC }} /> Condition (s_C · 25%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: OOI_SHADES.sU }} /> Utilization (s_U · 25%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: OOI_SHADES.sR }} /> Rental Return (s_R · 25%)
              </span>
            </div>

            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ooiSorted}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
                  onClick={(state) => {
                    const idx = Number(state?.activeTooltipIndex);
                    const clicked = Number.isFinite(idx) ? ooiSorted[idx] : undefined;
                    if (clicked) navigate(links.vehicle(clicked.vehicleId));
                  }}
                >
                  <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: NEUTRAL.axis }} axisLine={{ stroke: NEUTRAL.grid }} tickLine={false} />
                  <YAxis type="category" dataKey="vehicleId" width={54} tick={{ fontSize: 11, fill: NEUTRAL.focus, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <RechartsTooltip content={<OoiTooltip />} cursor={{ fill: 'rgba(32,33,36,0.05)' }} />
                  <ReferenceLine x={CCS.attention} stroke={SEVERITY_COLOR.caution} strokeDasharray="3 3" />
                  <ReferenceLine x={CCS.good} stroke={SEVERITY_COLOR.good} strokeDasharray="3 3" />
                  <Bar dataKey="sF" stackId="ooi" name="Fuel (s_F)" fill={OOI_SHADES.sF} maxBarSize={18} className="cursor-pointer" />
                  <Bar dataKey="sC" stackId="ooi" name="Condition (s_C)" fill={OOI_SHADES.sC} maxBarSize={18} className="cursor-pointer" />
                  <Bar dataKey="sU" stackId="ooi" name="Utilization (s_U)" fill={OOI_SHADES.sU} maxBarSize={18} className="cursor-pointer" />
                  <Bar dataKey="sR" stackId="ooi" name="Rental Return (s_R)" fill={OOI_SHADES.sR} radius={[0, 3, 3, 0]} maxBarSize={18} className="cursor-pointer" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* RIGHT 50%: Fleet FCI by Day (Past 7 Days) */}
          <Panel
            title="Fleet Median FCI by Day (Past 7 Days)"
            subtitle="Dashed 1.00 reference line marks the 30-day rolling fleet baseline. Values above 1.00 indicate excess fuel burn relative to baseline."
          >
            <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.good }} /> At/Below Baseline (≤ 1.00)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: NEUTRAL.baseline }} /> Mild Drift (1.01–1.05)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.caution }} /> Elevated (1.06–1.15)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 border-t border-dashed border-ink-muted" /> 1.00 Baseline
              </span>
            </div>

            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fciDays} margin={{ top: 12, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dayLabel" tick={{ fontSize: 11, fill: NEUTRAL.focus }} axisLine={{ stroke: NEUTRAL.grid }} tickLine={false} />
                  <YAxis
                    domain={[0.85, 1.2]}
                    ticks={[0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2]}
                    tick={{ fontSize: 11, fill: NEUTRAL.axis }}
                    tickFormatter={(v: number) => v.toFixed(2)}
                    axisLine={false}
                    tickLine={false}
                    width={44}
                  />
                  <RechartsTooltip content={<FciDayTooltip />} cursor={{ fill: 'rgba(32,33,36,0.05)' }} />
                  <ReferenceLine y={FCI_BASELINE} stroke={NEUTRAL.baseline} strokeDasharray="5 4" strokeWidth={1.5} />
                  <Bar dataKey="medianFci" name="Fleet Median FCI" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    {fciDays.map((entry) => {
                      const fill =
                        entry.medianFci > 1.15
                          ? SEVERITY_COLOR.critical
                          : entry.medianFci > 1.05
                            ? SEVERITY_COLOR.caution
                            : entry.medianFci <= 1.0
                              ? SEVERITY_COLOR.good
                              : NEUTRAL.baseline;
                      return <Cell key={entry.date} fill={fill} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      }
      tier3={
        <Panel
          title="Fleet Unit Summary Table (NT-001 to NT-015)"
          subtitle="Click any row to open that unit's Car Condition profile, or use direct drill-down links to jump straight to the Hub or any Spoke."
          bodyClassName="p-0"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs font-medium">
                {(['ALL', 'critical', 'caution', 'good'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setStatusFilter(sev)}
                    className={`rounded-md px-2.5 py-1 capitalize ${
                      statusFilter === sev ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {sev === 'ALL' ? 'All Units' : sev === 'caution' ? 'Needs Attention' : sev}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted">
                <Search size={13} />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="NT-xxx, plate, DRV-xx…"
                  className="w-36 bg-transparent text-xs text-ink outline-none placeholder:text-ink-subtle"
                />
              </label>
            </div>
          }
        >
          <VirtualTable
            rows={filteredUnits}
            rowKey={(u) => u.vehicleId}
            columns={columns}
            initialSort={{ columnId: 'ooi', dir: 'asc' }}
            rowHeight={56}
            maxHeight={420}
            rowAccent={(u) => (u.status === 'critical' ? 'critical' : u.status === 'caution' ? 'caution' : 'none')}
            onRowClick={(u) => navigate(links.vehicle(u.vehicleId))}
            emptyMessage={q.loading ? 'Loading fleet summary…' : 'No units match the active filter.'}
            ariaLabel="Fleet unit summary table"
          />
        </Panel>
      }
    />
  );
}

interface Wrap<T> {
  payload?: T;
}

function OoiTooltip({ active, payload }: { active?: boolean; payload?: Wrap<OoiByUnit>[] }) {
  const u = active && payload?.[0]?.payload ? payload[0].payload : null;
  if (!u) return null;
  return (
    <div className="w-60 rounded-lg border border-line bg-surface p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-ink">{u.vehicleId}</span>
        <SeverityBadge size="xs" severity={scoreSeverity(u.ooi)} label={`OOI ${fmtNum(u.ooi, 1)}`} />
      </div>
      <div className="my-1.5 border-t border-line" />
      <div className="space-y-1 tabular-nums">
        <div className="flex justify-between">
          <span className="text-ink-muted">Fuel (s_F · 25%):</span>
          <span className="font-semibold text-ink">{fmtNum(u.sF, 1)} / 25</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Car Condition (s_C · 25%):</span>
          <span className="font-semibold text-ink">{fmtNum(u.sC, 1)} / 25</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Shift Utilization (s_U · 25%):</span>
          <span className="font-semibold text-ink">{fmtNum(u.sU, 1)} / 25</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Rental Return (s_R · 25%):</span>
          <span className="font-semibold text-ink">{fmtNum(u.sR, 1)} / 25</span>
        </div>
      </div>
    </div>
  );
}

function FciDayTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Wrap<FleetFciByDay & { dayLabel: string }>[];
}) {
  const d = active && payload?.[0]?.payload ? payload[0].payload : null;
  if (!d) return null;
  const deltaPct = (d.medianFci - 1) * 100;
  return (
    <div className="w-48 rounded-lg border border-line bg-surface p-2.5 text-xs shadow-lg">
      <div className="font-semibold text-ink">{d.dayLabel} ({d.date})</div>
      <div className="mt-1 tabular-nums text-ink-muted">
        Median FCI: <strong className="text-ink">{d.medianFci.toFixed(2)}</strong>
      </div>
      <div className="tabular-nums text-ink-muted">
        vs 1.00 baseline:{' '}
        <strong className={deltaPct > 5 ? 'text-critical' : deltaPct <= 0 ? 'text-good' : 'text-ink'}>
          {deltaPct > 0 ? '+' : ''}
          {fmtNum(deltaPct, 1)}%
        </strong>
      </div>
    </div>
  );
}
