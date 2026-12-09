import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Brush,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPlus,
  OctagonAlert,
  Wrench,
} from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { SingleAxisPanel } from '@/components/charts/SingleAxisPanel';
import { KpiStrip } from '@/components/ui/KpiCard';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel, ViewLoading } from '@/components/ui/States';
import { Panel, ViewScaffold } from '@/components/ui/ViewScaffold';
import { VirtualTable, type VirtualColumn } from '@/components/ui/VirtualTable';
import { CCS, NEUTRAL, SEVERITY_COLOR } from '@/lib/thresholds';
import { links } from '@/lib/links';
import { fmtDate, fmtNum, fmtPhp } from '@/lib/format';
import type { ConditionScore, MaintenanceRecord, MaintenanceType, Severity, UnitId } from '@/types/domain';
import type { KpiMetric, MaintenanceProjection } from '@/types/api';

const SYNC_ID = 'vehicle-powertrain-7d';
const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, caution: 1, good: 2 };

const DTC_DESCRIPTIONS: Record<string, string> = {
  P0171: 'System Too Lean (Bank 1) — vacuum leak, MAF contamination, or fuel delivery',
  P0128: 'Coolant Thermostat (Coolant Temp Below Thermostat Regulating Temp)',
  P0420: 'Catalyst System Efficiency Below Threshold (Bank 1)',
  P0562: 'System Voltage Low',
};

const MAINTENANCE_TYPES: MaintenanceType[] = [
  'Oil Change',
  'Thermostat',
  'Battery',
  'Tune-up',
  'Inspection',
  'DTC Repair',
  'Other',
];

/** Unavoidable red banner for any unit with stored DTCs (forces Critical). */
export function ActiveDtcBanner({ scores }: { scores: ConditionScore[] }) {
  const withDtc = scores.filter((s) => s.storedDtcs.length > 0);
  if (!withDtc.length) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-critical px-4 py-3 text-sm text-white shadow-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-2 font-semibold">
          <OctagonAlert size={18} /> Active DTC Alert — Status Automatically Overridden to Critical
        </span>
        <span className="text-xs text-white/85">Detected via Torque Pro shift-start/end OBD-II scan:</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {withDtc.map((s) => (
          <Link
            key={s.vehicleId}
            to={links.vehicle(s.vehicleId)}
            className="rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
          >
            {s.vehicleId}: {s.storedDtcs.join(', ')}
          </Link>
        ))}
      </div>
    </div>
  );
}

interface ProjectionRow {
  score: ConditionScore;
  projection: MaintenanceProjection;
  plateNo: string;
  within7Days: boolean;
}

export default function VehicleHealthView() {
  const { vehicleId: paramVehicleId } = useParams<{ vehicleId?: UnitId }>();
  const navigate = useNavigate();

  const q = useApiQuery('vehicle-health', fleetApi.vehicleHealth);

  // Local inspection records appended via the Tier 3 form (merges with server records)
  const [addedRecords, setAddedRecords] = useState<MaintenanceRecord[]>([]);
  const [subscoresExpanded, setSubscoresExpanded] = useState(true);

  // Sort units Critical -> Needs Attention -> Good, then lowest CCS first
  const sortedScores = useMemo(
    () =>
      [...(q.data?.scores ?? [])].sort(
        (a, b) => SEVERITY_ORDER[a.status] - SEVERITY_ORDER[b.status] || a.ccs - b.ccs,
      ),
    [q.data],
  );

  const selectedScore = useMemo<ConditionScore | null>(() => {
    if (!sortedScores.length) return null;
    if (paramVehicleId) {
      const match = sortedScores.find((s) => s.vehicleId === paramVehicleId);
      if (match) return match;
    }
    return sortedScores[0];
  }, [sortedScores, paramVehicleId]);

  const selectedId = selectedScore?.vehicleId ?? null;
  const selectedMeta = selectedId && q.data ? q.data.unitMeta[selectedId] : null;

  const trendsQ = useApiQuery(selectedId ? `vehicle-trends:${selectedId}` : null, () =>
    fleetApi.powertrainTrends(selectedId!),
  );

  const allRecords = useMemo(
    () => [...addedRecords, ...(q.data?.records ?? [])],
    [addedRecords, q.data],
  );

  // Recompute Alert Confirmation Rate live if new confirmation records are logged
  const liveKpis = useMemo<KpiMetric[] | undefined>(() => {
    if (!q.data) return undefined;
    const confirmedList = allRecords.filter((r) => r.alertConfirmed !== null);
    const rate =
      confirmedList.length > 0
        ? Math.round((confirmedList.filter((r) => r.alertConfirmed).length / confirmedList.length) * 1000) / 10
        : 0;
    return q.data.kpis.map((k) => (k.id === 'confirm' ? { ...k, value: rate } : k));
  }, [q.data, allRecords]);

  const trendSeries = useMemo(
    () =>
      (trendsQ.data ?? []).map((p) => ({
        ...p,
        label: `${fmtDate(p.t)} ${new Date(p.t).getHours().toString().padStart(2, '0')}h`,
      })),
    [trendsQ.data],
  );

  const projectionRows = useMemo<ProjectionRow[]>(() => {
    if (!q.data) return [];
    const projMap = new Map(q.data.projections.map((p) => [p.vehicleId, p]));
    return sortedScores.map((score) => {
      const projection = projMap.get(score.vehicleId) ?? {
        vehicleId: score.vehicleId,
        daysToOilChange: 30,
        daysToCcsCritical: null,
      };
      const within7Days =
        projection.daysToOilChange <= CCS.projectionWarnDays ||
        (projection.daysToCcsCritical !== null && projection.daysToCcsCritical <= CCS.projectionWarnDays);
      return {
        score,
        projection,
        plateNo: q.data!.unitMeta[score.vehicleId]?.plateNo ?? '—',
        within7Days,
      };
    });
  }, [q.data, sortedScores]);

  const dtcUnits = useMemo(() => sortedScores.filter((s) => s.storedDtcs.length > 0), [sortedScores]);

  const selectUnit = (id: UnitId) => navigate(links.vehicle(id));

  const projectionColumns = useMemo<VirtualColumn<ProjectionRow>[]>(
    () => [
      {
        id: 'unit',
        header: 'Unit / Plate',
        width: 'minmax(130px, 1fr)',
        sortValue: (r) => r.score.vehicleId,
        render: (r) => (
          <div className="leading-tight">
            <div className="font-semibold text-ink">{r.score.vehicleId}</div>
            <div className="text-[11px] text-ink-muted">{r.plateNo}</div>
          </div>
        ),
      },
      {
        id: 'ccs',
        header: 'CCS & Status',
        width: 'minmax(160px, 1.2fr)',
        sortValue: (r) => r.score.ccs,
        render: (r) => (
          <div className="flex items-center gap-2">
            <span className="w-8 font-semibold tabular-nums text-ink">{r.score.ccs}</span>
            <SeverityBadge size="xs" severity={r.score.status} />
          </div>
        ),
      },
      {
        id: 'oilKm',
        header: 'Since Oil Change',
        width: 'minmax(150px, 1.15fr)',
        align: 'right',
        sortValue: (r) => r.score.raw.kmSinceOilChange,
        render: (r) => {
          const overdue = r.score.raw.kmSinceOilChange > CCS.oilChangeIntervalKm;
          return (
            <div className="leading-tight tabular-nums">
              <div className={overdue ? 'font-bold text-critical' : 'font-medium text-ink'}>
                {r.score.raw.kmSinceOilChange.toLocaleString()} km
              </div>
              <div className="text-[11px] text-ink-muted">of {CCS.oilChangeIntervalKm.toLocaleString()} km</div>
            </div>
          );
        },
      },
      {
        id: 'daysOil',
        header: 'Days to Oil Change',
        width: '145px',
        align: 'right',
        sortValue: (r) => r.projection.daysToOilChange,
        render: (r) => {
          const d = r.projection.daysToOilChange;
          if (d <= 0) return <SeverityBadge size="xs" severity="critical" label={`Overdue (${Math.abs(d)}d)`} />;
          if (d <= CCS.projectionWarnDays) return <SeverityBadge size="xs" severity="caution" label={`${d} days`} />;
          return <span className="tabular-nums text-ink">{d} days</span>;
        },
      },
      {
        id: 'daysCcs',
        header: 'Days to CCS < 60',
        width: '145px',
        align: 'right',
        sortValue: (r) => r.projection.daysToCcsCritical ?? 999,
        render: (r) => {
          const d = r.projection.daysToCcsCritical;
          if (d === null) return <span className="text-xs text-ink-muted">Stable</span>;
          if (d <= 0) return <SeverityBadge size="xs" severity="critical" label="Below 60" />;
          if (d <= CCS.projectionWarnDays) return <SeverityBadge size="xs" severity="caution" label={`${d} days`} />;
          return <span className="tabular-nums text-ink">{d} days</span>;
        },
      },
      {
        id: 'flags',
        header: 'Primary Mechanical Signal',
        width: 'minmax(200px, 1.5fr)',
        render: (r) => {
          const s = r.score;
          if (s.storedDtcs.length) {
            return <span className="text-xs font-semibold text-critical">DTC {s.storedDtcs.join(', ')} (Critical override)</span>;
          }
          if (s.raw.kmSinceOilChange > CCS.oilChangeIntervalKm) {
            return <span className="text-xs font-semibold text-critical">Past 10,000 km oil interval</span>;
          }
          if (s.raw.coolantWarmMedianC < CCS.coolant.min) {
            return (
              <span className="text-xs font-semibold text-[#B06000]">
                Coolant {s.raw.coolantWarmMedianC} °C plateau (no DTC · suspect thermostat)
              </span>
            );
          }
          if (s.raw.idleLoadMedianPct > CCS.idleLoad.max) {
            return <span className="text-xs font-medium text-[#B06000]">Idle load {s.raw.idleLoadMedianPct}% (drag trend)</span>;
          }
          if (s.raw.runningVoltageMedian < CCS.voltage.min) {
            return <span className="text-xs font-medium text-[#B06000]">Low voltage {s.raw.runningVoltageMedian} V</span>;
          }
          return <span className="text-xs text-ink-muted">All 7 subscores within nominal bounds</span>;
        },
      },
    ],
    [],
  );

  if (q.error) return <ErrorPanel error={q.error} onRetry={q.refetch} />;

  return (
    <ViewScaffold
      banner={q.data && <ActiveDtcBanner scores={q.data.scores} />}
      tier1={<KpiStrip metrics={liveKpis} loading={q.loading} />}
      tier2={
        <div className="grid gap-4 xl:grid-cols-12">
          {/* LEFT 5 COLS: Fleet Mechanical Health Matrix + Expandable s1–s7 Breakdown */}
          <div className="flex flex-col gap-4 xl:col-span-5">
            <Panel
              title="Fleet Mechanical Health Matrix (NT-001 to NT-015)"
              subtitle="Sorted by severity. Click any Toyota Vios unit to inspect its 7-subscore breakdown and 7-day powertrain trends."
            >
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-3">
                {sortedScores.map((s) => {
                  const active = s.vehicleId === selectedId;
                  const ring =
                    s.status === 'critical'
                      ? 'border-critical/50 bg-critical-bg/40'
                      : s.status === 'caution'
                        ? 'border-caution/50 bg-caution-bg/40'
                        : 'border-line bg-canvas/40';
                  const dot =
                    s.status === 'critical' ? 'bg-critical' : s.status === 'caution' ? 'bg-caution' : 'bg-good';
                  return (
                    <button
                      key={s.vehicleId}
                      type="button"
                      onClick={() => selectUnit(s.vehicleId)}
                      className={`flex flex-col rounded-lg border p-2.5 text-left transition-all ${ring} ${
                        active ? 'ring-2 ring-accent ring-offset-1' : 'hover:border-ink-muted/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-ink">{s.vehicleId}</span>
                        <span className={`h-2 w-2 rounded-full ${dot}`} />
                      </div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-lg font-bold tabular-nums leading-none text-ink">{s.ccs}</span>
                        <span className="text-[10px] text-ink-muted">CCS</span>
                      </div>
                      <div className="mt-1 truncate text-[10px] font-medium text-ink-muted">
                        {s.storedDtcs.length > 0 ? (
                          <span className="font-bold text-critical">DTC {s.storedDtcs[0]}</span>
                        ) : s.raw.kmSinceOilChange > CCS.oilChangeIntervalKm ? (
                          <span className="font-bold text-critical">&gt;10k km</span>
                        ) : s.raw.coolantWarmMedianC < CCS.coolant.min ? (
                          <span className="text-[#B06000]">{s.raw.coolantWarmMedianC}°C · No DTC</span>
                        ) : (
                          <span>Nominal</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Panel>

            {/* Expandable Seven-Subscore Breakdown (s1–s7) */}
            {selectedScore && selectedMeta && (
              <Panel
                title={
                  <span className="inline-flex items-center gap-2">
                    <span>Seven-Subscore Breakdown (s1–s7) — {selectedScore.vehicleId}</span>
                    <SeverityBadge size="xs" severity={selectedScore.status} />
                  </span>
                }
                subtitle={`${selectedMeta.plateNo} · Odometer ${selectedMeta.odometerKm.toLocaleString()} km · CCS ${selectedScore.ccs}/100`}
                actions={
                  <div className="flex items-center gap-2">
                    {selectedMeta.driverId && (
                      <Link
                        to={links.driver(selectedMeta.driverId)}
                        className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2 py-1 text-xs font-medium text-ink hover:bg-line/60"
                      >
                        {selectedMeta.driverId} <ArrowUpRight size={12} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubscoresExpanded((e) => !e)}
                      className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs font-medium text-ink-muted hover:text-ink"
                    >
                      {subscoresExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {subscoresExpanded ? 'Hide' : 'Expand'}
                    </button>
                  </div>
                }
              >
                {subscoresExpanded ? (
                  <SubscoreBreakdownList score={selectedScore} idleLoadBaselinePct={selectedMeta.idleLoadBaselinePct} />
                ) : (
                  <div className="text-xs text-ink-muted">
                    Click <strong>Expand</strong> to inspect individual s1–s7 telemetry subscores and reference bounds.
                  </div>
                )}
              </Panel>
            )}
          </div>

          {/* RIGHT 7 COLS: Powertrain & Combustion Telemetry Trends (6 stacked single-Y panels) */}
          <Panel
            className="xl:col-span-7"
            title={
              selectedScore
                ? `Powertrain & Combustion Telemetry Trends (7 Days) — ${selectedScore.vehicleId}`
                : 'Powertrain & Combustion Telemetry Trends'
            }
            subtitle="Six vertically stacked single-Y-axis panels sharing a synchronized 7-day cursor and bottom <Brush> zoom window."
          >
            {trendsQ.loading || !selectedScore || !selectedMeta ? (
              <ViewLoading label="Loading 7-day powertrain telemetry trends…" />
            ) : (
              <div className="flex flex-col gap-2.5">
                {/* 1. Instantaneous Fuel Flow (L/hr) */}
                <SingleAxisPanel title="Instantaneous Fuel Flow" unit="L/hr" heightClass="h-24 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="L/hr" />} />
                      <Line type="monotone" dataKey="fuelFlowLph" name="Fuel Flow" stroke={NEUTRAL.focus} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* 2. Mass Air Flow (g/s) */}
                <SingleAxisPanel title="Mass Air Flow (MAF)" unit="g/s" heightClass="h-24 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="g/s" />} />
                      <Line type="monotone" dataKey="mafGps" name="MAF" stroke={NEUTRAL.baseline} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* 3. Calculated Engine Load (%) split by Idle vs Moving */}
                <SingleAxisPanel
                  title="Calculated Engine Load — Stationary Idle vs. Moving"
                  unit="%"
                  badge={
                    <span className="text-[10px] text-ink-muted">
                      Baseline L₀,v {selectedMeta.idleLoadBaselinePct}% · Drag warn {CCS.idleLoad.dragWarn}%
                    </span>
                  }
                  heightClass="h-28 w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis domain={[0, 70]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="%" />} />
                      <ReferenceLine y={selectedMeta.idleLoadBaselinePct} stroke={NEUTRAL.axis} strokeDasharray="4 4" />
                      <ReferenceLine y={CCS.idleLoad.dragWarn} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                      <Line type="monotone" dataKey="loadMovingPct" name="Moving Load" stroke={NEUTRAL.seriesAlt} strokeWidth={1.5} dot={false} connectNulls={false} isAnimationActive={false} />
                      <Line
                        type="monotone"
                        dataKey="loadIdlePct"
                        name="Idle Load (SA)"
                        stroke={selectedScore.raw.idleLoadMedianPct > CCS.idleLoad.max ? SEVERITY_COLOR.caution : NEUTRAL.focus}
                        strokeWidth={2}
                        dot={false}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* 4. Bank 1 STFT & LTFT (%) */}
                <SingleAxisPanel
                  title="Bank 1 Fuel Trims (STFT & LTFT)"
                  unit="%"
                  badge={<span className="text-[10px] text-ink-muted">Healthy ±{CCS.fuelTrim.healthy}% · Drift ±15–20%</span>}
                  heightClass="h-28 w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis domain={[-20, 22]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="%" />} />
                      <ReferenceLine y={CCS.fuelTrim.healthy} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                      <ReferenceLine y={-CCS.fuelTrim.healthy} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                      <ReferenceLine y={0} stroke={NEUTRAL.grid} />
                      <Line type="monotone" dataKey="stftPct" name="STFT" stroke={NEUTRAL.series} strokeWidth={1.3} dot={false} isAnimationActive={false} />
                      <Line
                        type="monotone"
                        dataKey="ltftPct"
                        name="LTFT"
                        stroke={Math.abs(selectedScore.raw.fuelTrimCombinedPct) > CCS.fuelTrim.healthy ? SEVERITY_COLOR.critical : NEUTRAL.focus}
                        strokeWidth={1.8}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* 5. Coolant Temperature (°C) */}
                <SingleAxisPanel
                  title="Coolant Temperature"
                  unit="°C"
                  badge={<span className="text-[10px] text-ink-muted">Bounds 80 / 105 °C · Shaded 70–80 °C thermostat plateau</span>}
                  heightClass="h-28 w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis domain={[20, 115]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="°C" />} />
                      <ReferenceArea
                        y1={CCS.coolant.thermostatPlateauMin}
                        y2={CCS.coolant.thermostatPlateauMax}
                        fill={SEVERITY_COLOR.caution}
                        fillOpacity={0.18}
                      />
                      <ReferenceLine y={CCS.coolant.min} stroke={SEVERITY_COLOR.good} strokeDasharray="4 4" />
                      <ReferenceLine y={CCS.coolant.max} stroke={SEVERITY_COLOR.critical} strokeDasharray="4 4" />
                      <Line
                        type="monotone"
                        dataKey="coolantC"
                        name="Coolant"
                        stroke={selectedScore.raw.coolantWarmMedianC < CCS.coolant.min ? SEVERITY_COLOR.critical : NEUTRAL.baseline}
                        strokeWidth={1.7}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                {/* 6. Control Module Voltage (V) + Shared Brush */}
                <SingleAxisPanel
                  title="Control Module Voltage (with Shared 7-Day Brush)"
                  unit="V"
                  badge={<span className="text-[10px] text-ink-muted">Running band {CCS.voltage.min}–{CCS.voltage.max} V</span>}
                  heightClass="h-36 w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} syncId={SYNC_ID} margin={{ top: 4, right: 10, left: 0, bottom: 2 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                      <YAxis domain={[11.8, 15.4]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={38} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<TrendTooltip unit="V" />} />
                      <ReferenceLine y={CCS.voltage.min} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                      <ReferenceLine y={CCS.voltage.max} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                      <Line
                        type="monotone"
                        dataKey="voltage"
                        name="Voltage"
                        stroke={selectedScore.raw.runningVoltageMedian < CCS.voltage.min ? SEVERITY_COLOR.caution : NEUTRAL.baseline}
                        strokeWidth={1.6}
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Brush dataKey="label" height={20} stroke={NEUTRAL.baseline} travellerWidth={7} />
                    </LineChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>
              </div>
            )}
          </Panel>
        </div>
      }
      tier3={
        <div className="flex flex-col gap-5">
          {/* Preventive Maintenance Projection Table */}
          <Panel
            title="Preventive Maintenance Projection (Oil Change & CCS < 60 Forecast)"
            subtitle={`Flags units within ${CCS.projectionWarnDays} days of the 10,000 km oil-change interval or projected CCS < 60 critical threshold.`}
            bodyClassName="p-0"
          >
            <VirtualTable
              rows={projectionRows}
              rowKey={(r) => r.score.vehicleId}
              columns={projectionColumns}
              initialSort={{ columnId: 'ccs', dir: 'asc' }}
              rowHeight={56}
              maxHeight={360}
              selectedKey={selectedId}
              rowAccent={(r) => (r.score.status === 'critical' ? 'critical' : r.within7Days ? 'caution' : 'none')}
              onRowClick={(r) => selectUnit(r.score.vehicleId)}
              ariaLabel="Preventive maintenance projection table"
            />
          </Panel>

          {/* Bottom Split: DTC Fault Table + Inspection Log (Left) & Alert Confirmation Entry Form (Right) */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-7">
              {/* DTC Fault Table */}
              <Panel
                title="Stored DTC Fault Table (Torque Pro Shift Scans)"
                subtitle="Any stored Diagnostic Trouble Code automatically sets s4 = 0 and overrides unit status to Critical."
                bodyClassName="p-0"
              >
                {dtcUnits.length === 0 ? (
                  <div className="px-4 py-6 text-xs text-ink-muted">No active DTCs stored across the 15-unit fleet.</div>
                ) : (
                  <div className="divide-y divide-line">
                    {dtcUnits.map((s) =>
                      s.storedDtcs.map((code) => (
                        <div key={`${s.vehicleId}-${code}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-ink">{s.vehicleId}</span>
                              <SeverityBadge size="xs" severity="critical" label={code} />
                              <span className="text-ink-muted">Scanned {s.date}</span>
                            </div>
                            <div className="mt-1 text-ink-muted">
                              {DTC_DESCRIPTIONS[code] ?? 'Stored powertrain fault code — physical inspection required'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => selectUnit(s.vehicleId)}
                            className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-ink hover:bg-line/60"
                          >
                            Inspect Unit
                          </button>
                        </div>
                      )),
                    )}
                  </div>
                )}
              </Panel>

              {/* Maintenance & Alert-Confirmation Log */}
              <Panel
                title="Maintenance & Inspection Log"
                subtitle="Tracks mechanic confirmations against predictive alerts to compute Alert Confirmation Rate (%)."
                bodyClassName="divide-y divide-line"
              >
                {allRecords.map((rec) => (
                  <div key={rec.recordId} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{rec.vehicleId}</span>
                        <span className="rounded bg-canvas px-1.5 py-0.5 font-medium text-ink-muted ring-1 ring-inset ring-line">
                          {rec.type}
                        </span>
                        <span className="text-ink-muted">
                          {rec.performedAt} · {rec.odometerKm.toLocaleString()} km
                        </span>
                        {rec.alertConfirmed === true && <SeverityBadge size="xs" severity="good" label="Alert Confirmed" />}
                        {rec.alertConfirmed === false && <SeverityBadge size="xs" severity="caution" label="Not Reproduced" />}
                      </div>
                      <p className="mt-1 text-ink-muted">{rec.notes}</p>
                    </div>
                    <div className="shrink-0 font-semibold tabular-nums text-ink">{fmtPhp(rec.costPhp)}</div>
                  </div>
                ))}
              </Panel>
            </div>

            {/* Maintenance / Alert-Confirmation Entry Form */}
            <div className="lg:col-span-5">
              <MaintenanceEntryForm
                units={sortedScores.map((s) => s.vehicleId)}
                selectedUnit={selectedId ?? 'NT-007'}
                unitMeta={q.data?.unitMeta}
                onAdd={(record) => setAddedRecords((prev) => [record, ...prev])}
              />
            </div>
          </div>
        </div>
      }
    />
  );
}

function SubscoreBreakdownList({
  score,
  idleLoadBaselinePct,
}: {
  score: ConditionScore;
  idleLoadBaselinePct: number;
}) {
  const { subscores: s, raw, storedDtcs } = score;
  const thermostatSuspect =
    raw.coolantWarmMedianC >= CCS.coolant.thermostatPlateauMin && raw.coolantWarmMedianC < CCS.coolant.min;
  const trimDrift = Math.abs(raw.fuelTrimCombinedPct) >= CCS.fuelTrim.driftMin;
  const dragRising = raw.idleLoadMedianPct > CCS.idleLoad.max;
  const overdueOil = raw.kmSinceOilChange > CCS.oilChangeIntervalKm;

  const items: {
    code: string;
    label: string;
    val: number;
    reading: string;
    band: string;
    note?: string;
    severity: Severity;
  }[] = [
    {
      code: 's1',
      label: 'Coolant Temperature (Warmed-Up)',
      val: s.s1Coolant,
      reading: `${raw.coolantWarmMedianC.toFixed(1)} °C`,
      band: `${CCS.coolant.min}–${CCS.coolant.max} °C`,
      note: thermostatSuspect ? '70–80 °C plateau — potential stuck-open thermostat (even without DTC)' : undefined,
      severity: thermostatSuspect || s.s1Coolant < 0.6 ? 'critical' : s.s1Coolant < 0.85 ? 'caution' : 'good',
    },
    {
      code: 's2',
      label: 'Bank 1 Combined Fuel Trim (STFT + LTFT)',
      val: s.s2FuelTrim,
      reading: `${raw.fuelTrimCombinedPct > 0 ? '+' : ''}${raw.fuelTrimCombinedPct.toFixed(1)}%`,
      band: `±${CCS.fuelTrim.healthy}% healthy`,
      note: trimDrift ? '±15–20% lean/rich drift detected' : undefined,
      severity: trimDrift ? 'critical' : s.s2FuelTrim < 0.85 ? 'caution' : 'good',
    },
    {
      code: 's3',
      label: 'Control Module Voltage (Running)',
      val: s.s3Voltage,
      reading: `${raw.runningVoltageMedian.toFixed(2)} V`,
      band: `${CCS.voltage.min}–${CCS.voltage.max} V`,
      severity: s.s3Voltage < 0.6 ? 'critical' : s.s3Voltage < 0.9 ? 'caution' : 'good',
    },
    {
      code: 's4',
      label: 'Stored OBD-II DTCs',
      val: s.s4Dtc,
      reading: storedDtcs.length ? storedDtcs.join(', ') : 'Clear (0)',
      band: '1 = clear, 0 = Critical override',
      note: storedDtcs.length ? 'Automatic Critical status override active' : undefined,
      severity: storedDtcs.length ? 'critical' : 'good',
    },
    {
      code: 's5',
      label: 'Stationary Idle Engine Load vs. L₀,v',
      val: s.s5IdleLoad,
      reading: `${raw.idleLoadMedianPct.toFixed(1)}% (L₀,v ${idleLoadBaselinePct}%)`,
      band: `${CCS.idleLoad.min}–${CCS.idleLoad.max}% healthy`,
      note: dragRising ? 'Rising toward 40% — flags mechanical drag without uphill confounding' : undefined,
      severity: raw.idleLoadMedianPct >= CCS.idleLoad.dragWarn ? 'critical' : dragRising ? 'caution' : 'good',
    },
    {
      code: 's6',
      label: '7-Day Median Fuel Deviation Ratio (r_v)',
      val: s.s6FuelDeviation,
      reading: `${raw.fuelDeviationRatio.toFixed(2)}×`,
      band: '≤ 1.05× nominal',
      severity: s.s6FuelDeviation < 0.5 ? 'critical' : s.s6FuelDeviation < 0.85 ? 'caution' : 'good',
    },
    {
      code: 's7',
      label: 'Oil-Change Service Interval',
      val: s.s7ServiceInterval,
      reading: `${raw.kmSinceOilChange.toLocaleString()} km`,
      band: `10,000 km baseline`,
      note: overdueOil ? 'Past 10,000 km interval — Critical override' : undefined,
      severity: overdueOil ? 'critical' : s.s7ServiceInterval < 0.2 ? 'caution' : 'good',
    },
  ];

  return (
    <div className="space-y-3">
      {items.map((it) => {
        const pct = Math.round(it.val * 100);
        const barColor =
          it.severity === 'critical'
            ? SEVERITY_COLOR.critical
            : it.severity === 'caution'
              ? SEVERITY_COLOR.caution
              : SEVERITY_COLOR.good;
        return (
          <div key={it.code} className="text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium text-ink">
                <span className="mr-1.5 rounded bg-canvas px-1 py-0.5 font-mono text-[10px] font-bold text-ink-muted">
                  {it.code}
                </span>
                {it.label}
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-ink">{it.reading}</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
              </div>
              <span className="w-28 shrink-0 text-right text-[10px] text-ink-muted">{it.band}</span>
            </div>
            {it.note && (
              <div
                className={`mt-1 text-[11px] font-medium ${
                  it.severity === 'critical' ? 'text-critical' : 'text-[#B06000]'
                }`}
              >
                • {it.note}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MaintenanceEntryForm({
  units,
  selectedUnit,
  unitMeta,
  onAdd,
}: {
  units: UnitId[];
  selectedUnit: UnitId;
  unitMeta?: Record<UnitId, { odometerKm: number }>;
  onAdd: (rec: MaintenanceRecord) => void;
}) {
  const [unit, setUnit] = useState<UnitId>(selectedUnit);
  const [type, setType] = useState<MaintenanceType>('Thermostat');
  const [odometerKm, setOdometerKm] = useState<string>(String(unitMeta?.[selectedUnit]?.odometerKm ?? 65000));
  const [costPhp, setCostPhp] = useState<string>('1450');
  const [confirmation, setConfirmation] = useState<'confirmed' | 'false_positive' | 'na'>('confirmed');
  const [notes, setNotes] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleUnitChange = (next: UnitId) => {
    setUnit(next);
    if (unitMeta?.[next]) setOdometerKm(String(unitMeta[next].odometerKm));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    const record: MaintenanceRecord = {
      recordId: `MR-${Date.now().toString().slice(-4)}`,
      vehicleId: unit,
      performedAt: new Date().toISOString().slice(0, 10),
      odometerKm: Math.max(0, Number(odometerKm) || 0),
      type,
      notes: notes.trim(),
      alertConfirmed: confirmation === 'na' ? null : confirmation === 'confirmed',
      costPhp: Math.max(0, Number(costPhp) || 0),
    };
    onAdd(record);
    setNotes('');
    setSavedMsg(`Logged ${record.type} for ${record.vehicleId} (${record.recordId}).`);
    window.setTimeout(() => setSavedMsg(null), 4000);
  };

  return (
    <Panel
      title={
        <span className="inline-flex items-center gap-1.5">
          <ClipboardPlus size={15} className="text-ink-muted" /> Log Maintenance / Alert Confirmation
        </span>
      }
      subtitle="Records mechanic findings and updates the fleet Alert Confirmation Rate (%) live."
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Toyota Vios Unit</span>
            <select
              value={unit}
              onChange={(e) => handleUnitChange(e.target.value as UnitId)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 font-medium text-ink outline-none focus:border-accent"
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Service / Fault Type</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MaintenanceType)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 font-medium text-ink outline-none focus:border-accent"
            >
              {MAINTENANCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Odometer (km)</span>
            <input
              type="number"
              min={0}
              value={odometerKm}
              onChange={(e) => setOdometerKm(e.target.value)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 tabular-nums text-ink outline-none focus:border-accent"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Repair / Parts Cost (PHP)</span>
            <input
              type="number"
              min={0}
              step={50}
              value={costPhp}
              onChange={(e) => setCostPhp(e.target.value)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 tabular-nums text-ink outline-none focus:border-accent"
              required
            />
          </label>
        </div>

        <div>
          <span className="mb-1 block font-medium text-ink-muted">Predictive Alert Verification</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['confirmed', 'Confirmed Fault'],
                ['false_positive', 'Not Reproduced'],
                ['na', 'Routine PMS'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setConfirmation(val)}
                className={`rounded-md border px-2 py-1.5 text-center font-medium transition-colors ${
                  confirmation === val
                    ? 'border-accent bg-accent-bg text-accent'
                    : 'border-line bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1 block font-medium text-ink-muted">Mechanic Inspection Notes</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Replaced stuck-open thermostat on NT-007; warm coolant restored to 90 °C."
            className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-ink outline-none focus:border-accent"
            required
          />
        </label>

        {savedMsg && (
          <div className="flex items-center gap-1.5 rounded-md bg-good-bg px-2.5 py-1.5 text-good">
            <CheckCircle2 size={14} /> {savedMsg}
          </div>
        )}

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-ink/90"
        >
          <Wrench size={14} /> Record Inspection &amp; Update Rate
        </button>
      </form>
    </Panel>
  );
}

function TrendTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number }[];
  label?: string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-line bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-md">
      <div className="font-semibold text-ink">{label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-3 tabular-nums">
          <span className="text-ink-muted">{entry.name}:</span>
          <span className="font-semibold text-ink">
            {typeof entry.value === 'number' ? fmtNum(entry.value, 2) : entry.value} {unit}
          </span>
        </div>
      ))}
    </div>
  );
}
