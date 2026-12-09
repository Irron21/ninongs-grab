import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
import { ArrowUpRight, Flame, Info, Search, ShieldCheck, Timer } from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useSettings } from '@/app/SettingsContext';
import { SingleAxisPanel } from '@/components/charts/SingleAxisPanel';
import { KpiStrip } from '@/components/ui/KpiCard';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel, ViewLoading } from '@/components/ui/States';
import { Panel, ViewScaffold } from '@/components/ui/ViewScaffold';
import { VirtualTable, type VirtualColumn } from '@/components/ui/VirtualTable';
import { DRIVER, FCI_BASELINE, NEUTRAL, SEVERITY_COLOR } from '@/lib/thresholds';
import { links } from '@/lib/links';
import { fmtLiters, fmtNum, fmtPhp, fmtTime } from '@/lib/format';
import type { DriverAggregate, RpmBin } from '@/types/api';
import type { DriverCode, Severity } from '@/types/domain';

type SeverityFilter = 'ALL' | Severity;

const FCI_METHOD_NOTE = `Vehicle-normalized FCI divides each trip's L/100 km by the assigned Toyota Vios unit's ${DRIVER.fciRollingBaselineDays}-day rolling median baseline so older or higher-mileage cars never penalize drivers.`;

export default function DriverScorecardView() {
  const { driverId: paramDriverId } = useParams<{ driverId?: DriverCode }>();
  const navigate = useNavigate();
  const { fuelPricePhp } = useSettings();

  const q = useApiQuery('drivers', fleetApi.drivers);

  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');
  const [search, setSearch] = useState('');

  // Rank drivers descending by vehicle-normalized FCI (highest excess fuel intensity first)
  const leaderboard = useMemo(
    () => [...(q.data?.drivers ?? [])].sort((a, b) => b.normalizedFci - a.normalizedFci),
    [q.data],
  );

  // Active selected driver: URL param if valid, otherwise top coaching candidate
  const selectedDriver = useMemo<DriverAggregate | null>(() => {
    if (!leaderboard.length) return null;
    if (paramDriverId) {
      const found = leaderboard.find((d) => d.driverId === paramDriverId);
      if (found) return found;
    }
    return leaderboard[0];
  }, [leaderboard, paramDriverId]);

  const selectedId = selectedDriver?.driverId ?? null;
  const profileQ = useApiQuery(selectedId ? `driver-profile:${selectedId}` : null, () =>
    fleetApi.driverProfile(selectedId!),
  );

  const selectDriver = (id: DriverCode) => {
    navigate(links.driver(id));
  };

  // RPM histogram converted to minutes on a single Y-axis
  const rpmData = useMemo(
    () =>
      (profileQ.data?.rpmHistogram ?? []).map((b: RpmBin, idx: number) => ({
        ...b,
        minutes: Math.round((b.seconds / 60) * 10) / 10,
        tier: idx >= 6 ? ('critical' as const) : idx === 5 ? ('caution' as const) : ('normal' as const),
      })),
    [profileQ.data],
  );

  // Fleet-wide idle decomposition totals (reported strictly in Idle Fuel Liters)
  const idleTotals = useMemo(() => {
    const list = q.data?.drivers ?? [];
    const avoidableL = list.reduce((sum, d) => sum + d.terminalQueueIdleL, 0);
    const congestionL = list.reduce((sum, d) => sum + d.congestionIdleL, 0);
    const totalStops = list.reduce((sum, d) => sum + d.terminalQueueStops, 0);
    return { avoidableL, congestionL, totalStops };
  }, [q.data]);

  const idleChartData = useMemo(
    () => [...(q.data?.drivers ?? [])].sort((a, b) => b.terminalQueueIdleL - a.terminalQueueIdleL),
    [q.data],
  );

  const filteredTableRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leaderboard.filter((d) => {
      if (severityFilter !== 'ALL' && d.severity !== severityFilter) return false;
      if (!term) return true;
      return d.driverId.toLowerCase().includes(term) || (d.vehicleId ?? '').toLowerCase().includes(term);
    });
  }, [leaderboard, severityFilter, search]);

  const columns = useMemo<VirtualColumn<DriverAggregate>[]>(
    () => [
      {
        id: 'driver',
        header: 'Driver / Unit',
        width: 'minmax(130px, 1fr)',
        sortValue: (d) => d.driverId,
        render: (d) => (
          <div className="leading-tight">
            <div className="font-semibold text-ink">{d.driverId}</div>
            <div className="text-[11px] text-ink-muted">
              {d.vehicleId ?? 'Unassigned'} · {d.shifts} shifts
            </div>
          </div>
        ),
      },
      {
        id: 'ecoScore',
        header: 'Eco Score',
        width: 'minmax(155px, 1.2fr)',
        sortValue: (d) => d.ecoScore,
        render: (d) => (
          <div className="flex items-center gap-2">
            <span className="w-8 font-semibold tabular-nums text-ink">{d.ecoScore}</span>
            <SeverityBadge size="xs" severity={d.severity} />
          </div>
        ),
      },
      {
        id: 'fci',
        header: 'Vehicle-Norm. FCI',
        width: 'minmax(135px, 1.05fr)',
        align: 'right',
        sortValue: (d) => d.normalizedFci,
        render: (d) => (
          <div className="leading-tight tabular-nums">
            <div className={`font-semibold ${d.normalizedFci > 1.12 ? 'text-critical' : 'text-ink'}`}>
              {d.normalizedFci.toFixed(2)}
            </div>
            <div className="text-[11px] text-ink-muted">base {d.unitBaselineLPer100km.toFixed(2)} L/100km</div>
          </div>
        ),
      },
      {
        id: 'rpm',
        header: 'Avg RPM',
        width: '100px',
        align: 'right',
        sortValue: (d) => d.avgRpm,
        render: (d) => (
          <span className={`tabular-nums ${d.avgRpm >= 2500 ? 'font-semibold text-critical' : 'text-ink'}`}>
            {d.avgRpm.toLocaleString()}
          </span>
        ),
      },
      {
        id: 'ecoOff',
        header: 'Eco Off / 100km',
        width: '125px',
        align: 'right',
        sortValue: (d) => d.ecoDisengagementsPer100km,
        render: (d) => (
          <div className="leading-tight tabular-nums">
            <div className={d.ecoDisengagementsPer100km >= 10 ? 'font-semibold text-critical' : 'text-ink'}>
              {fmtNum(d.ecoDisengagementsPer100km, 1)}
            </div>
            <div className="text-[11px] text-ink-muted">&gt;{d.throttleThresholdPct}% ≥2s</div>
          </div>
        ),
      },
      {
        id: 'kinematics',
        header: 'Throttle / P95 Jerk',
        width: 'minmax(140px, 1.1fr)',
        align: 'right',
        sortValue: (d) => d.p95JerkMps3,
        render: (d) => (
          <div className="leading-tight tabular-nums">
            <div className="font-medium text-ink">{fmtNum(d.avgThrottlePct, 1)}% thr</div>
            <div className={`text-[11px] ${d.p95JerkMps3 >= 4 ? 'font-semibold text-critical' : 'text-ink-muted'}`}>
              {fmtNum(d.p95JerkMps3, 2)} m/s³
            </div>
          </div>
        ),
      },
      {
        id: 'idleMin',
        header: 'Idle / Shift',
        width: '105px',
        align: 'right',
        sortValue: (d) => d.avgIdleMinPerShift,
        render: (d) => <span className="tabular-nums text-ink">{fmtNum(d.avgIdleMinPerShift, 1)} min</span>,
      },
      {
        id: 'idleLiters',
        header: 'Terminal vs Buffer Idle',
        width: 'minmax(185px, 1.4fr)',
        align: 'right',
        sortValue: (d) => d.terminalQueueIdleL,
        render: (d) => (
          <div className="leading-tight tabular-nums">
            <div className={d.terminalQueueIdleL >= 1.5 ? 'font-semibold text-critical' : 'font-medium text-ink'}>
              {fmtLiters(d.terminalQueueIdleL)} avoidable ({fmtPhp(d.terminalQueueIdleL * fuelPricePhp)})
            </div>
            <div className="text-[11px] text-ink-muted">{fmtLiters(d.congestionIdleL)} traffic-forced</div>
          </div>
        ),
      },
    ],
    [fuelPricePhp],
  );

  if (q.error) return <ErrorPanel error={q.error} onRetry={q.refetch} />;

  return (
    <ViewScaffold
      tier1={<KpiStrip metrics={q.data?.kpis} loading={q.loading} />}
      tier2={
        <div className="grid gap-4 lg:grid-cols-[60fr_40fr]">
          {/* LEFT 60%: Driver-Level Aggregates Leaderboard */}
          <Panel
            title={
              <span className="inline-flex items-center gap-1.5">
                Driver-Level Aggregates Leaderboard (Vehicle-Normalized FCI)
                <span title={FCI_METHOD_NOTE} className="cursor-help text-ink-subtle">
                  <Info size={14} />
                </span>
              </span>
            }
            subtitle="Ranked by vehicle-normalized FCI and color-coded by Eco-Driving Score. Click any driver bar to inspect kinematics."
          >
            {/* Fairness methodology callout */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas/65 px-3 py-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="shrink-0 text-ink-muted" />
                <span>
                  <strong className="text-ink">Fairness Normalization:</strong> FCI uses each vehicle&rsquo;s{' '}
                  {DRIVER.fciRollingBaselineDays}-day rolling median L/100 km baseline so older units do not penalize drivers.
                </span>
              </span>
            </div>

            <div className="mb-2.5 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.critical }} /> Critical Eco (&lt; 60)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.caution }} /> Needs Attention (60–79)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.good }} /> Good (≥ 80)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 border-t border-dashed border-ink-muted" /> 1.00 Unit Rolling Baseline
              </span>
            </div>

            <div className="h-[430px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={leaderboard}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                  onClick={(state) => {
                    const idx = Number(state?.activeTooltipIndex);
                    const clicked = Number.isFinite(idx) ? leaderboard[idx] : undefined;
                    if (clicked) selectDriver(clicked.driverId);
                  }}
                >
                  <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0.85, 'dataMax + 0.05']}
                    tick={{ fontSize: 11, fill: NEUTRAL.axis }}
                    axisLine={{ stroke: NEUTRAL.grid }}
                    tickLine={false}
                    tickFormatter={(v: number) => v.toFixed(2)}
                  />
                  <YAxis
                    type="category"
                    dataKey="driverId"
                    width={58}
                    tick={{ fontSize: 11, fill: NEUTRAL.focus, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip content={<LeaderboardTooltip />} cursor={{ fill: 'rgba(32,33,36,0.05)' }} />
                  <ReferenceLine x={FCI_BASELINE} stroke={NEUTRAL.baseline} strokeDasharray="4 4" strokeWidth={1.5} />
                  <Bar dataKey="normalizedFci" name="Vehicle-Normalized FCI" radius={[0, 4, 4, 0]} maxBarSize={20} className="cursor-pointer">
                    {leaderboard.map((entry) => {
                      const fill =
                        entry.severity === 'critical'
                          ? SEVERITY_COLOR.critical
                          : entry.severity === 'caution'
                            ? SEVERITY_COLOR.caution
                            : SEVERITY_COLOR.good;
                      const isSelected = entry.driverId === selectedId;
                      return (
                        <Cell
                          key={entry.driverId}
                          fill={fill}
                          fillOpacity={isSelected ? 1 : 0.78}
                          stroke={isSelected ? NEUTRAL.focus : 'none'}
                          strokeWidth={isSelected ? 2 : 0}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* RIGHT 40%: Aggressive Kinematics & Eco-Mode Profile for Selected Driver */}
          <Panel
            title={
              selectedDriver
                ? `Aggressive Kinematics & Eco-Mode Profile — ${selectedDriver.driverId}`
                : 'Aggressive Kinematics & Eco-Mode Profile'
            }
            subtitle="RPM operating distribution and calibrated Eco-mode disengagement events (sustained ≥ 2 s)."
            actions={
              selectedDriver?.vehicleId && (
                <Link
                  to={links.vehicle(selectedDriver.vehicleId)}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink hover:bg-line/60"
                >
                  Unit {selectedDriver.vehicleId} <ArrowUpRight size={12} />
                </Link>
              )
            }
          >
            {!selectedDriver ? (
              <ViewLoading label="Loading driver kinematics…" />
            ) : (
              <div className="flex flex-col gap-3.5">
                {/* Selected driver summary pills */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas/60 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">Eco Score: {selectedDriver.ecoScore}/100</span>
                    <SeverityBadge size="xs" severity={selectedDriver.severity} />
                  </div>
                  <div className="tabular-nums text-ink-muted">
                    Calibrated Threshold:{' '}
                    <strong className="text-ink">&gt;{selectedDriver.throttleThresholdPct}%</strong> for ≥{' '}
                    {DRIVER.ecoDisengageMinSec} s · P95 Jerk:{' '}
                    <strong className="text-ink">{selectedDriver.p95JerkMps3.toFixed(2)} m/s³</strong>
                  </div>
                </div>

                {/* RPM Distribution Histogram (Single Y-axis: Minutes) */}
                <SingleAxisPanel
                  title="RPM Distribution Histogram"
                  unit="min (7d)"
                  badge={<span className="text-[10px] text-ink-muted">Amber/Red ≥ 3,000 RPM high-revving zone</span>}
                  liveValue={`Avg ${selectedDriver.avgRpm.toLocaleString()} RPM`}
                  heightClass="h-44 w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rpmData} margin={{ top: 6, right: 8, left: -8, bottom: 12 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="bin"
                        tick={{ fontSize: 10, fill: NEUTRAL.axis }}
                        axisLine={{ stroke: NEUTRAL.grid }}
                        tickLine={false}
                        interval={0}
                        angle={-22}
                        textAnchor="end"
                        height={34}
                      />
                      <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} axisLine={false} tickLine={false} width={36} />
                      <RechartsTooltip content={<RpmTooltip />} cursor={{ fill: 'rgba(32,33,36,0.05)' }} />
                      <Bar dataKey="minutes" name="Operating Time" radius={[3, 3, 0, 0]} maxBarSize={28}>
                        {rpmData.map((entry) => (
                          <Cell
                            key={entry.bin}
                            fill={
                              entry.tier === 'critical'
                                ? SEVERITY_COLOR.critical
                                : entry.tier === 'caution'
                                  ? SEVERITY_COLOR.caution
                                  : NEUTRAL.baseline
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* Throttle / Jerk Event Log */}
                <div className="rounded-lg border border-line bg-surface">
                  <div className="flex items-center justify-between border-b border-line bg-canvas/60 px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Flame size={13} className="text-ink-muted" /> Eco-Mode Disengagement Log
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {profileQ.data?.events.length ?? 0} calibrated events (≥ {DRIVER.ecoDisengageMinSec} s)
                    </span>
                  </div>
                  <div className="max-h-52 divide-y divide-line overflow-y-auto">
                    {profileQ.loading ? (
                      <div className="px-3 py-6 text-center text-xs text-ink-muted">Loading events…</div>
                    ) : (
                      (profileQ.data?.events ?? []).map((ev) => (
                        <div key={ev.eventId} className="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-canvas/50">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-medium text-ink">
                              <span className="tabular-nums">{fmtTime(ev.t)}</span>
                              <span className="text-ink-subtle">·</span>
                              <span className="truncate">{ev.locationLabel}</span>
                            </div>
                            <div className="mt-0.5 tabular-nums text-[11px] text-ink-muted">
                              Sustained <strong className="text-critical">{ev.durationSec}s</strong> · Peak{' '}
                              <strong className="text-ink">{ev.peakThrottlePct}%</strong> thr · Jerk{' '}
                              <strong className="text-ink">{ev.peakJerkMps3.toFixed(2)} m/s³</strong> @ {ev.speedKph} km/h
                            </div>
                          </div>
                          {ev.tripId && (
                            <Link
                              to={links.trip(ev.tripId, 'driver')}
                              className="shrink-0 rounded border border-line bg-canvas px-2 py-1 text-[11px] font-semibold text-accent hover:bg-accent-bg"
                            >
                              1 Hz Trip →
                            </Link>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </Panel>
        </div>
      }
      tier3={
        <div className="flex flex-col gap-5">
          {/* Idle & Terminal Habit Breakdown */}
          <Panel
            title="Idle & Terminal Habit Breakdown (Reported Strictly in Idle Fuel Liters)"
            subtitle={`Separates avoidable terminal queuing idle (stops ≥ ${DRIVER.terminalQueueMinMin} min with engine running at SM Calamba or Southwoods Mall) from traffic-forced stops inside 500 m congestion buffers.`}
          >
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-line bg-canvas/50 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Timer size={13} /> Avoidable Terminal Queuing Idle (7d Fleet)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tabular-nums text-critical">{fmtLiters(idleTotals.avoidableL)}</span>
                  <span className="text-xs font-medium tabular-nums text-ink-muted">
                    ({fmtPhp(idleTotals.avoidableL * fuelPricePhp)} · {idleTotals.totalStops} stops ≥ {DRIVER.terminalQueueMinMin}m)
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-line bg-canvas/50 p-3">
                <div className="text-xs font-medium text-ink-muted">Traffic-Forced Congestion Buffer Idle (7d Fleet)</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tabular-nums text-ink">{fmtLiters(idleTotals.congestionL)}</span>
                  <span className="text-xs text-ink-muted">Excluded from driver coaching penalty</span>
                </div>
              </div>
              <div className="rounded-lg border border-line bg-canvas/50 p-3">
                <div className="text-xs font-medium text-ink-muted">
                  Selected Driver ({selectedDriver?.driverId ?? '—'}) Terminal Habit
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tabular-nums text-ink">
                    {selectedDriver ? fmtLiters(selectedDriver.terminalQueueIdleL) : '—'}
                  </span>
                  {selectedDriver && (
                    <span className="text-xs text-ink-muted">
                      across {selectedDriver.terminalQueueStops} SM Calamba / Southwoods stops ≥ {DRIVER.terminalQueueMinMin}m
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: SEVERITY_COLOR.caution }} /> Avoidable Terminal Queuing Idle (L) — SM Calamba &amp; Southwoods ≥ {DRIVER.terminalQueueMinMin} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs" style={{ background: NEUTRAL.seriesAlt }} /> Traffic-Forced Congestion Buffer Idle (L) — 500 m Hotspots
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={idleChartData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 6 }}
                  onClick={(state) => {
                    const idx = Number(state?.activeTooltipIndex);
                    const clicked = Number.isFinite(idx) ? idleChartData[idx] : undefined;
                    if (clicked) selectDriver(clicked.driverId);
                  }}
                >
                  <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="driverId" tick={{ fontSize: 11, fill: NEUTRAL.focus }} axisLine={{ stroke: NEUTRAL.grid }} tickLine={false} />
                  <YAxis unit=" L" tick={{ fontSize: 11, fill: NEUTRAL.axis }} axisLine={false} tickLine={false} width={48} />
                  <RechartsTooltip content={<IdleBreakdownTooltip fuelPricePhp={fuelPricePhp} />} cursor={{ fill: 'rgba(32,33,36,0.05)' }} />
                  <Bar dataKey="terminalQueueIdleL" name="Avoidable Terminal Idle" radius={[3, 3, 0, 0]} maxBarSize={20} className="cursor-pointer">
                    {idleChartData.map((d) => (
                      <Cell
                        key={d.driverId}
                        fill={d.terminalQueueIdleL >= 1.5 ? SEVERITY_COLOR.critical : SEVERITY_COLOR.caution}
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="congestionIdleL"
                    name="Traffic-Forced Buffer Idle"
                    fill={NEUTRAL.seriesAlt}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={20}
                    className="cursor-pointer"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          {/* Sortable Driver Scorecard Table */}
          <Panel
            title="Sortable Driver Eco-Driving Scorecard"
            subtitle="Anonymized driver codes only (consent-governed). Click any row to focus that driver's kinematics & Eco-mode profile."
            bodyClassName="p-0"
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs font-medium">
                  {(['ALL', 'critical', 'caution', 'good'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverityFilter(sev)}
                      className={`rounded-md px-2.5 py-1 capitalize ${
                        severityFilter === sev ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {sev === 'ALL' ? 'All Drivers' : sev === 'caution' ? 'Needs Attention' : sev}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted">
                  <Search size={13} />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="DRV-xx, NT-xxx…"
                    className="w-32 bg-transparent text-xs text-ink outline-none placeholder:text-ink-subtle"
                  />
                </label>
              </div>
            }
          >
            <VirtualTable
              rows={filteredTableRows}
              rowKey={(d) => d.driverId}
              columns={columns}
              initialSort={{ columnId: 'fci', dir: 'desc' }}
              rowHeight={58}
              maxHeight={420}
              selectedKey={selectedId}
              rowAccent={(d) => (d.severity === 'critical' ? 'critical' : d.severity === 'caution' ? 'caution' : 'none')}
              onRowClick={(d) => selectDriver(d.driverId)}
              emptyMessage={q.loading ? 'Loading driver aggregates…' : 'No drivers match the active filter.'}
              ariaLabel="Driver eco-driving scorecard table"
            />
          </Panel>
        </div>
      }
    />
  );
}

interface PayloadWrap<T> {
  payload?: T;
}

function LeaderboardTooltip({ active, payload }: { active?: boolean; payload?: PayloadWrap<DriverAggregate>[] }) {
  const d = active && payload?.[0]?.payload ? payload[0].payload : null;
  if (!d) return null;
  return (
    <div className="w-72 rounded-lg border border-line bg-surface p-3 text-xs shadow-lg">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-ink">
          {d.driverId} {d.vehicleId ? `· Unit ${d.vehicleId}` : ''}
        </span>
        <SeverityBadge size="xs" severity={d.severity} label={`Eco ${d.ecoScore}/100`} />
      </div>
      <div className="my-2 border-t border-line" />
      <div className="space-y-1 tabular-nums">
        <div className="flex justify-between">
          <span className="text-ink-muted">Vehicle-Normalized FCI:</span>
          <span className="font-semibold text-ink">{d.normalizedFci.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">{d.vehicleId} 30-Day Baseline:</span>
          <span className="text-ink">{d.unitBaselineLPer100km.toFixed(2)} L/100 km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Eco Disengagements:</span>
          <span className="text-ink">{fmtNum(d.ecoDisengagementsPer100km, 1)} / 100 km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Avg RPM / P95 Jerk:</span>
          <span className="text-ink">
            {d.avgRpm} RPM · {d.p95JerkMps3.toFixed(2)} m/s³
          </span>
        </div>
      </div>
      <p className="mt-2 border-t border-line pt-1.5 text-[11px] leading-snug text-ink-muted">
        Normalized against {d.vehicleId}&rsquo;s {DRIVER.fciRollingBaselineDays}-day rolling median so vehicle age/wear does not
        penalize the driver.
      </p>
    </div>
  );
}

function RpmTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: PayloadWrap<RpmBin & { minutes: number }>[];
}) {
  const b = active && payload?.[0]?.payload ? payload[0].payload : null;
  if (!b) return null;
  return (
    <div className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs shadow-md">
      <div className="font-semibold text-ink">{b.bin} RPM</div>
      <div className="tabular-nums text-ink-muted">
        {fmtNum(b.minutes, 1)} min ({b.seconds.toLocaleString()} s)
      </div>
    </div>
  );
}

function IdleBreakdownTooltip({
  active,
  payload,
  fuelPricePhp,
}: {
  active?: boolean;
  payload?: PayloadWrap<DriverAggregate>[];
  fuelPricePhp: number;
}) {
  const d = active && payload?.[0]?.payload ? payload[0].payload : null;
  if (!d) return null;
  return (
    <div className="w-64 rounded-lg border border-line bg-surface p-3 text-xs shadow-lg">
      <div className="font-semibold text-ink">
        {d.driverId} ({d.vehicleId ?? 'Unassigned'}) — 7d Idle Fuel
      </div>
      <div className="my-1.5 border-t border-line" />
      <div className="space-y-1 tabular-nums">
        <div className="flex justify-between">
          <span className="text-ink-muted">Avoidable Terminal (≥5m):</span>
          <span className="font-semibold text-critical">
            {fmtLiters(d.terminalQueueIdleL)} ({fmtPhp(d.terminalQueueIdleL * fuelPricePhp)})
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Terminal Queue Stops:</span>
          <span className="text-ink">{d.terminalQueueStops} stops</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-muted">Traffic-Forced (500m):</span>
          <span className="text-ink">{fmtLiters(d.congestionIdleL)}</span>
        </div>
      </div>
    </div>
  );
}
