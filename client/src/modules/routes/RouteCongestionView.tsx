import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  Brush,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Circle, CircleMarker, MapContainer, Polyline, TileLayer, Tooltip as LeafletTooltip, useMap } from 'react-leaflet';
import { ArrowUpRight, Calendar, Compass, Crosshair, Flame, Layers, MapPin, SplitSquareHorizontal } from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useSettings } from '@/app/SettingsContext';
import { SingleAxisPanel } from '@/components/charts/SingleAxisPanel';
import { KpiStrip } from '@/components/ui/KpiCard';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel, ViewLoading } from '@/components/ui/States';
import { Panel, ViewScaffold } from '@/components/ui/ViewScaffold';
import { VirtualTable, type VirtualColumn } from '@/components/ui/VirtualTable';
import { CORRIDOR_LABEL, NEUTRAL, ROUTE, SEVERITY_COLOR } from '@/lib/thresholds';
import { links } from '@/lib/links';
import { fmtLiters, fmtNum, fmtPct, fmtPhp } from '@/lib/format';
import type { CorridorComparison, SegmentProfile } from '@/types/api';
import type { LatLng, UnitId, VehicleStatus, ZoneId } from '@/types/domain';

type LowerTab = 'segments' | 'crossval' | 'corridors';

const CONGESTION_ZONE_IDS: ZoneId[] = ['PANSOL', 'BUKAL', 'LOS_BANOS', 'TURBINA', 'MAYAPA'];
const CALABARZON_CENTER: LatLng = [14.225, 121.148];
const CROSSVAL_SYNC_ID = 'route-crossval-1hz';

function fmtElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function MapFlyTo({ target }: { target: { center: LatLng; zoom: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    map.flyTo(target.center, target.zoom, { duration: 0.65 });
  }, [map, target]);
  return null;
}

export default function RouteCongestionView() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { fuelPricePhp } = useSettings();
  const q = useApiQuery('routes', fleetApi.routes);

  const paramUnit = searchParams.get('unit') as UnitId | null;
  const paramZone = searchParams.get('zone') as ZoneId | null;
  const paramTripId = searchParams.get('tripId');

  const [selectedUnit, setSelectedUnit] = useState<'ALL' | UnitId>(paramUnit ?? 'ALL');
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [enabledZones, setEnabledZones] = useState<Record<ZoneId, boolean>>({
    PANSOL: true,
    BUKAL: true,
    LOS_BANOS: true,
    TURBINA: true,
    MAYAPA: true,
    SM_CALAMBA: true,
    SOUTHWOODS: true,
  });
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [lowerTab, setLowerTab] = useState<LowerTab>(paramTripId ? 'crossval' : 'segments');
  const [flyTarget, setFlyTarget] = useState<{ center: LatLng; zoom: number } | null>(null);
  const [selectedCrossValTripId, setSelectedCrossValTripId] = useState<string | null>(paramTripId);

  const effectiveFrom = dateFrom || q.data?.dateBounds.min || '';
  const effectiveTo = dateTo || q.data?.dateBounds.max || '';

  // If deep-linked with ?zone=PANSOL, fly to that hotspot once zones load
  const initialZoneFocus = useMemo(() => {
    if (!paramZone || !q.data) return null;
    const z = q.data.zones.find((item) => item.zoneId === paramZone);
    return z ? { center: z.center, zoom: 14 } : null;
  }, [paramZone, q.data]);

  const activeFlyTarget = flyTarget ?? initialZoneFocus;

  const toggleZone = (zid: ZoneId) => {
    setEnabledZones((prev) => ({ ...prev, [zid]: !prev[zid] }));
  };

  const handleSelectUnit = (u: 'ALL' | UnitId) => {
    setSelectedUnit(u);
    const next = new URLSearchParams(searchParams);
    if (u === 'ALL') next.delete('unit');
    else next.set('unit', u);
    setSearchParams(next, { replace: true });
  };

  // Filtered trajectories by unit + date range
  const filteredTrajectories = useMemo(() => {
    const list = q.data?.trajectories ?? [];
    return list.filter((t) => {
      if (selectedUnit !== 'ALL' && t.vehicleId !== selectedUnit) return false;
      if (effectiveFrom && t.date < effectiveFrom) return false;
      if (effectiveTo && t.date > effectiveTo) return false;
      return true;
    });
  }, [q.data, selectedUnit, effectiveFrom, effectiveTo]);

  // Dynamic AVG ROUTE VARIANCE for the active filter slice
  const activeVariancePct = useMemo(() => {
    if (!filteredTrajectories.length) return q.data?.avgRouteVariancePct ?? 0;
    const avgSa =
      filteredTrajectories.reduce((sum, t) => sum + t.stationarySharePct, 0) / filteredTrajectories.length;
    return Math.round(avgSa * 0.9 * 10) / 10;
  }, [filteredTrajectories, q.data]);

  const activeSaSharePct = useMemo(() => {
    if (!filteredTrajectories.length) return 0;
    return (
      Math.round(
        (filteredTrajectories.reduce((sum, t) => sum + t.stationarySharePct, 0) / filteredTrajectories.length) * 10,
      ) / 10
    );
  }, [filteredTrajectories]);

  // Cross-validation 1 Hz telemetry (fetched lazily only when Tab B is active)
  const crossValTripId =
    selectedCrossValTripId ??
    filteredTrajectories[0]?.tripId ??
    q.data?.defaultCrossValTripId ??
    null;

  const crossValQ = useApiQuery(
    lowerTab === 'crossval' && crossValTripId ? `trip:${crossValTripId}` : null,
    () => fleetApi.tripTelemetry(crossValTripId!),
  );

  const crossValSeries = useMemo(() => {
    if (!crossValQ.data) return [];
    const { telemetry, route } = crossValQ.data;
    const len = Math.min(telemetry.length, route.length);
    return Array.from({ length: len }, (_, i) => ({
      tSec: telemetry[i].tSec,
      obdSpeedKph: telemetry[i].obdSpeedKph,
      gpsSpeedKph: route[i].gpsSpeedKph,
      altitudeM: route[i].altitudeM,
      bearingDeg: route[i].bearingDeg,
      multipath: Math.abs(route[i].gpsSpeedKph - telemetry[i].obdSpeedKph) > 15,
    }));
  }, [crossValQ.data]);

  const multipathCount = useMemo(() => crossValSeries.filter((p) => p.multipath).length, [crossValSeries]);

  // Corridors with fuel cost grounded to the live header gasoline price
  const liveCorridors = useMemo(
    () =>
      (q.data?.corridors ?? []).map((c: CorridorComparison) => {
        const liveFuelPhp = Math.round(c.avgFuelL * fuelPricePhp);
        return {
          ...c,
          liveFuelPhp,
          totalCostPhp: liveFuelPhp + c.tollPhp,
        };
      }),
    [q.data, fuelPricePhp],
  );

  const slexPair = useMemo(() => {
    const slex = liveCorridors.find((c) => c.corridorId === 'SM_CALAMBA-SOUTHWOODS_SLEX');
    const natl = liveCorridors.find((c) => c.corridorId === 'SM_CALAMBA-SOUTHWOODS_NATL_HWY');
    return { slex, natl };
  }, [liveCorridors]);

  const segmentColumns = useMemo<VirtualColumn<SegmentProfile>[]>(
    () => [
      {
        id: 'road',
        header: 'OSM Road Segment',
        width: 'minmax(220px, 1.7fr)',
        sortValue: (s) => s.roadName,
        render: (s) => (
          <div className="min-w-0 leading-tight">
            <div className="truncate font-semibold text-ink">{s.roadName}</div>
            <div className="font-mono text-[10px] text-ink-muted">OSM Way #{s.osmWayId}</div>
          </div>
        ),
      },
      {
        id: 'activity',
        header: 'Dominant Activity',
        width: '135px',
        sortValue: (s) => (s.activity === 'SA' ? 1 : 0),
        render: (s) =>
          s.activity === 'SA' ? (
            <SeverityBadge size="xs" severity="critical" label="SA (<2 km/h ≥30s)" />
          ) : (
            <SeverityBadge size="xs" severity="good" label="MA (Mobile)" />
          ),
      },
      {
        id: 'length',
        header: 'Length',
        width: '90px',
        align: 'right',
        sortValue: (s) => s.lengthM,
        render: (s) => <span className="tabular-nums text-ink">{fmtNum(s.lengthM / 1000, 2)} km</span>,
      },
      {
        id: 'gradient',
        header: 'Road Gradient',
        width: '110px',
        align: 'right',
        sortValue: (s) => s.gradientPct,
        render: (s) => (
          <span className="tabular-nums text-ink">
            {s.gradientPct > 0 ? '+' : ''}
            {fmtNum(s.gradientPct, 1)}%
          </span>
        ),
      },
      {
        id: 'speed',
        header: 'Hist. Speed',
        width: '100px',
        align: 'right',
        sortValue: (s) => s.histSpeedKph,
        render: (s) => (
          <span className={`tabular-nums ${s.histSpeedKph < 15 ? 'font-semibold text-critical' : 'text-ink'}`}>
            {s.histSpeedKph} km/h
          </span>
        ),
      },
      {
        id: 'dwell',
        header: 'Stationary Dwell',
        width: '120px',
        align: 'right',
        sortValue: (s) => s.stationaryDwellSec,
        render: (s) => (
          <span className={`tabular-nums ${s.stationaryDwellSec >= 240 ? 'font-semibold text-critical' : 'text-ink'}`}>
            {s.stationaryDwellSec >= 60 ? `${fmtNum(s.stationaryDwellSec / 60, 1)} min` : `${s.stationaryDwellSec} s`}
          </span>
        ),
      },
      {
        id: 'zone',
        header: '500m Zone Flag',
        width: '125px',
        sortValue: (s) => s.zoneId ?? 'zzz',
        render: (s) =>
          s.zoneId ? (
            <SeverityBadge size="xs" severity={s.zoneId === 'PANSOL' ? 'critical' : 'caution'} label={s.zoneId.replace('_', ' ')} />
          ) : (
            <span className="text-xs text-ink-muted">Free-flow</span>
          ),
      },
      {
        id: 'fuelPerKm',
        header: 'Fuel / km',
        width: '130px',
        align: 'right',
        sortValue: (s) => s.fuelLPerKm,
        render: (s) => (
          <div className="leading-tight tabular-nums">
            <div className={s.fuelLPerKm >= 0.13 ? 'font-semibold text-critical' : 'font-medium text-ink'}>
              {s.fuelLPerKm.toFixed(2)} L/km
            </div>
            <div className="text-[11px] text-ink-muted">{fmtPhp(s.fuelLPerKm * fuelPricePhp, true)}/km</div>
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
        <div className="grid gap-4 lg:grid-cols-[65fr_35fr]">
          {/* LEFT 65%: React-Leaflet Interactive CALABARZON Map */}
          <Panel
            title="CALABARZON Corridor Trajectories & 500 m Congestion Hotspots"
            subtitle={`Showing ${filteredTrajectories.length} trips${selectedUnit === 'ALL' ? ' across all 15 units' : ` for ${selectedUnit}`} · Pansol, Bukal, Los Baños, Turbina, and Mayapa buffers.`}
            bodyClassName="p-0"
            actions={
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowHeatmap((h) => !h)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-medium transition-colors ${
                    showHeatmap
                      ? 'border-caution/60 bg-caution-bg text-[#B06000]'
                      : 'border-line bg-canvas text-ink-muted hover:text-ink'
                  }`}
                >
                  <Flame size={13} /> Heatmap {showHeatmap ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setFlyTarget({ center: CALABARZON_CENTER, zoom: 12 })}
                  className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas px-2.5 py-1 font-medium text-ink-muted hover:text-ink"
                >
                  <Crosshair size={13} /> Reset View
                </button>
              </div>
            }
          >
            <div className="relative h-[520px] w-full">
              {q.loading || !q.data ? (
                <ViewLoading label="Loading CALABARZON geospatial layer…" />
              ) : (
                <MapContainer center={CALABARZON_CENTER} zoom={12} className="h-full w-full" scrollWheelZoom>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                  />
                  <MapFlyTo target={activeFlyTarget} />

                  {/* Historical Congestion Heatmap blobs */}
                  {showHeatmap &&
                    q.data.heat.map(([lat, lng, intensity], i) => (
                      <CircleMarker
                        key={`heat-${i}`}
                        center={[lat, lng]}
                        radius={10 + intensity * 12}
                        pathOptions={{
                          stroke: false,
                          fillColor: intensity > 0.8 ? SEVERITY_COLOR.critical : SEVERITY_COLOR.caution,
                          fillOpacity: 0.14 + intensity * 0.16,
                        }}
                      />
                    ))}

                  {/* Filtered CALABARZON Trajectories */}
                  {filteredTrajectories.map((traj) => {
                    const congested = traj.stationarySharePct >= 30;
                    return (
                      <Polyline
                        key={traj.tripId}
                        positions={traj.path}
                        pathOptions={{
                          color: congested ? SEVERITY_COLOR.critical : NEUTRAL.baseline,
                          weight: selectedUnit !== 'ALL' ? 4 : congested ? 3.2 : 2,
                          opacity: selectedUnit !== 'ALL' ? 0.88 : congested ? 0.72 : 0.35,
                        }}
                      >
                        <LeafletTooltip sticky>
                          <div className="text-xs">
                            <div className="font-semibold text-ink">
                              {traj.vehicleId} · {traj.tripId}
                            </div>
                            <div className="text-ink-muted">{CORRIDOR_LABEL[traj.corridorId]}</div>
                            <div className="tabular-nums text-ink-muted">
                              SA Share: <strong>{traj.stationarySharePct}%</strong> · Fuel Δ:{' '}
                              <strong>{fmtPct(traj.deviationPct, 1, true)}</strong>
                            </div>
                          </div>
                        </LeafletTooltip>
                      </Polyline>
                    );
                  })}

                  {/* Toggleable 500 m Congestion Zone Flags */}
                  {q.data.zones
                    .filter((z) => z.kind === 'congestion' && enabledZones[z.zoneId])
                    .map((z) => {
                      const high = z.zoneId === 'PANSOL' || z.zoneId === 'MAYAPA';
                      const color = high ? SEVERITY_COLOR.critical : SEVERITY_COLOR.caution;
                      return (
                        <Circle
                          key={z.zoneId}
                          center={z.center}
                          radius={z.radiusM}
                          pathOptions={{
                            color,
                            weight: 2,
                            fillColor: color,
                            fillOpacity: 0.16,
                          }}
                        >
                          <LeafletTooltip direction="top">
                            <div className="text-xs">
                              <div className="font-semibold text-ink">{z.label} (500 m Congestion Zone)</div>
                              <div className="text-ink-muted">
                                {q.data!.zoneHitCounts[z.zoneId]} buffer hits (7d)
                              </div>
                            </div>
                          </LeafletTooltip>
                        </Circle>
                      );
                    })}

                  {/* Terminal markers (SM Calamba & Southwoods Mall) */}
                  {q.data.zones
                    .filter((z) => z.kind === 'terminal')
                    .map((z) => (
                      <CircleMarker
                        key={z.zoneId}
                        center={z.center}
                        radius={6}
                        pathOptions={{ color: '#ffffff', weight: 2, fillColor: NEUTRAL.focus, fillOpacity: 1 }}
                      >
                        <LeafletTooltip direction="top">
                          <span className="text-xs font-semibold">{z.label}</span>
                        </LeafletTooltip>
                      </CircleMarker>
                    ))}
                </MapContainer>
              )}
            </div>
          </Panel>

          {/* RIGHT 35%: Profiling Controls Sidebar */}
          <div className="flex flex-col gap-3">
            {/* Prominent AVG ROUTE VARIANCE delay card */}
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-subtle">AVG ROUTE VARIANCE</span>
                <SeverityBadge
                  size="xs"
                  severity={activeVariancePct > 20 ? 'critical' : activeVariancePct > 12 ? 'caution' : 'good'}
                  label={activeVariancePct > 20 ? 'Heavy Delay' : activeVariancePct > 12 ? 'Moderate Delay' : 'Nominal'}
                />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums tracking-tight text-ink">
                  +{fmtNum(activeVariancePct, 1)}%
                </span>
                <span className="text-xs text-ink-muted">travel time delay over free-flow</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-xs text-ink-muted">
                <span>Filtered Trips: <strong className="text-ink">{filteredTrajectories.length}</strong></span>
                <span>Avg SA Share: <strong className="text-ink">{fmtNum(activeSaSharePct, 1)}%</strong></span>
              </div>
            </div>

            {/* Historical Date Range Picker */}
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Calendar size={13} className="text-ink-muted" /> Historical Date Range
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="block">
                  <span className="mb-0.5 block text-[10px] text-ink-muted">From</span>
                  <input
                    type="date"
                    value={effectiveFrom}
                    min={q.data?.dateBounds.min}
                    max={effectiveTo}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full rounded-md border border-line bg-canvas px-2 py-1 text-xs tabular-nums text-ink outline-none focus:border-accent"
                  />
                </label>
                <label className="block">
                  <span className="mb-0.5 block text-[10px] text-ink-muted">To</span>
                  <input
                    type="date"
                    value={effectiveTo}
                    min={effectiveFrom}
                    max={q.data?.dateBounds.max}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full rounded-md border border-line bg-canvas px-2 py-1 text-xs tabular-nums text-ink outline-none focus:border-accent"
                  />
                </label>
              </div>
            </div>

            {/* 5 Hotspot Overlay Checkboxes */}
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <Layers size={13} className="text-ink-muted" /> 500 m Congestion Zone Flags
                </span>
                <span className="text-[10px] text-ink-muted">5 Hotspots</span>
              </div>
              <div className="space-y-1.5">
                {CONGESTION_ZONE_IDS.map((zid) => {
                  const zone = q.data?.zones.find((z) => z.zoneId === zid);
                  const hits = q.data?.zoneHitCounts[zid] ?? 0;
                  return (
                    <div key={zid} className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-xs hover:bg-canvas">
                      <label className="flex flex-1 cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={enabledZones[zid]}
                          onChange={() => toggleZone(zid)}
                          className="h-3.5 w-3.5 rounded accent-accent"
                        />
                        <span className="font-medium text-ink">{zone?.label ?? zid}</span>
                        <span className="text-[11px] tabular-nums text-ink-muted">({hits} hits)</span>
                      </label>
                      {zone && (
                        <button
                          type="button"
                          onClick={() => setFlyTarget({ center: zone.center, zoom: 14 })}
                          className="inline-flex items-center gap-0.5 rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted hover:text-ink"
                          title={`Center map on ${zone.label}`}
                        >
                          <MapPin size={10} /> Focus
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Unit Status List (NT-001 to NT-015) */}
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-line bg-surface p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Fleet Units (NT-001 to NT-015)</span>
                {selectedUnit !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => handleSelectUnit('ALL')}
                    className="text-[11px] font-semibold text-accent hover:underline"
                  >
                    Show All 15
                  </button>
                )}
              </div>
              <div className="grid max-h-40 grid-cols-3 gap-1.5 overflow-y-auto pr-0.5">
                {(q.data?.unitStatuses ?? []).map((u) => {
                  const active = selectedUnit === u.vehicleId;
                  return (
                    <button
                      key={u.vehicleId}
                      type="button"
                      onClick={() => handleSelectUnit(active ? 'ALL' : u.vehicleId)}
                      className={`flex items-center justify-between rounded-md border px-2 py-1 text-[11px] transition-colors ${
                        active
                          ? 'border-accent bg-accent-bg font-semibold text-accent'
                          : 'border-line bg-canvas/50 text-ink hover:bg-canvas'
                      }`}
                      title={`${u.vehicleId} · ${u.status} · ${u.tripCount} trips (7d)`}
                    >
                      <span>{u.vehicleId}</span>
                      <UnitStatusDot status={u.status} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      }
      tier3={
        <Panel
          title="Geospatial & Corridor Analytical Pane"
          subtitle="Decompose OSM road segments (MA vs. SA), cross-validate OBD vs. GPS telemetry against elevation/bearing, and compare SLEX vs. National Highway."
          bodyClassName="p-0"
          actions={
            <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs font-medium" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={lowerTab === 'segments'}
                onClick={() => setLowerTab('segments')}
                className={`rounded-md px-2.5 py-1 ${
                  lowerTab === 'segments' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Segment-Level STPS
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lowerTab === 'crossval'}
                onClick={() => setLowerTab('crossval')}
                className={`rounded-md px-2.5 py-1 ${
                  lowerTab === 'crossval' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Elevation, Bearing &amp; Speed
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lowerTab === 'corridors'}
                onClick={() => setLowerTab('corridors')}
                className={`rounded-md px-2.5 py-1 ${
                  lowerTab === 'corridors' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Corridor Comparison
              </button>
            </div>
          }
        >
          {/* TAB A — Segment-Level STPS Profiles */}
          {lowerTab === 'segments' && (
            <VirtualTable
              rows={q.data?.segments ?? []}
              rowKey={(s) => s.segmentId}
              columns={segmentColumns}
              initialSort={{ columnId: 'dwell', dir: 'desc' }}
              rowHeight={54}
              maxHeight={380}
              rowAccent={(s) => (s.zoneId === 'PANSOL' ? 'critical' : s.zoneId ? 'caution' : 'none')}
              ariaLabel="Segment-level STPS profiles"
            />
          )}

          {/* TAB B — Elevation, Bearing & Speed Cross-Validation */}
          {lowerTab === 'crossval' && (
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-canvas/60 px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Compass size={15} className="text-ink-muted" />
                  <label className="inline-flex items-center gap-2">
                    <span className="font-medium text-ink-muted">Profiled Trip:</span>
                    <select
                      value={crossValTripId ?? ''}
                      onChange={(e) => setSelectedCrossValTripId(e.target.value)}
                      className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-semibold text-ink outline-none focus:border-accent"
                    >
                      {(q.data?.trajectories ?? []).slice(0, 15).map((t) => (
                        <option key={t.tripId} value={t.tripId}>
                          {t.tripId} · {t.vehicleId} ({CORRIDOR_LABEL[t.corridorId]})
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="text-ink-muted">
                    GPS Multipath Flags (&gt;15 km/h Δ): <strong className="text-ink">{multipathCount} s</strong>
                  </span>
                </div>
                {crossValTripId && (
                  <Link
                    to={links.trip(crossValTripId, 'route')}
                    className="inline-flex items-center gap-1 rounded-md bg-ink px-2.5 py-1 text-xs font-semibold text-white hover:bg-ink/90"
                  >
                    Open in 1 Hz Hub Drawer <ArrowUpRight size={12} />
                  </Link>
                )}
              </div>

              {crossValQ.loading ? (
                <ViewLoading label="Loading 1 Hz OBD vs. GPS cross-validation slice…" />
              ) : (
                <div className="flex flex-col gap-2.5">
                  <SingleAxisPanel
                    title="OBD Speed vs. GPS Speed (Multipath & Gridlock Check)"
                    unit="km/h"
                    badge={
                      <span className="text-[10px] text-ink-muted">
                        Red dashed: {ROUTE.stationarySpeedKph} km/h Stationary Activity floor · Gray spikes = GPS multipath
                      </span>
                    }
                    heightClass="h-32 w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={crossValSeries} syncId={CROSSVAL_SYNC_ID} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                        <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                        <RechartsTooltip content={<CrossValTooltip unit="km/h" />} />
                        <ReferenceLine y={ROUTE.stationarySpeedKph} stroke={SEVERITY_COLOR.critical} strokeDasharray="3 3" />
                        <Line type="monotone" dataKey="gpsSpeedKph" name="GPS Speed" stroke={NEUTRAL.seriesAlt} strokeWidth={1.3} dot={false} isAnimationActive={false} />
                        <Line type="monotone" dataKey="obdSpeedKph" name="OBD Speed" stroke={NEUTRAL.focus} strokeWidth={1.7} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </SingleAxisPanel>

                  <SingleAxisPanel
                    title="Elevation Profile (Separates Uphill Load from Flat-Road Gridlock)"
                    unit="m ASL"
                    heightClass="h-28 w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={crossValSeries} syncId={CROSSVAL_SYNC_ID} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                        <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                        <RechartsTooltip content={<CrossValTooltip unit="m" />} />
                        <Line type="monotone" dataKey="altitudeM" name="Altitude" stroke={NEUTRAL.baseline} strokeWidth={1.6} dot={false} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </SingleAxisPanel>

                  <SingleAxisPanel
                    title="Vehicle Bearing / Heading (with Shared Timeline Brush)"
                    unit="deg"
                    heightClass="h-36 w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={crossValSeries} syncId={CROSSVAL_SYNC_ID} margin={{ top: 4, right: 12, left: 0, bottom: 2 }}>
                        <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                        <YAxis domain={[0, 360]} ticks={[0, 90, 180, 270, 360]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                        <RechartsTooltip content={<CrossValTooltip unit="°" />} />
                        <Line type="monotone" dataKey="bearingDeg" name="Bearing" stroke={NEUTRAL.series} strokeWidth={1.4} dot={false} isAnimationActive={false} />
                        <Brush dataKey="tSec" height={22} stroke={NEUTRAL.baseline} tickFormatter={(v) => fmtElapsed(Number(v))} travellerWidth={7} />
                      </LineChart>
                    </ResponsiveContainer>
                  </SingleAxisPanel>
                </div>
              )}
            </div>
          )}

          {/* TAB C — Corridor Comparison Tool (SLEX vs National Highway) */}
          {lowerTab === 'corridors' && (
            <div className="space-y-4 p-4">
              {/* Head-to-head SLEX vs National Highway for SM Calamba -> Southwoods */}
              {slexPair.slex && slexPair.natl && (
                <div className="rounded-xl border border-line bg-canvas/50 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <SplitSquareHorizontal size={14} className="text-ink-muted" /> Head-to-Head: SM Calamba → Southwoods Mall
                    </span>
                    <span className="text-xs text-ink-muted">
                      Grounded at <strong>₱{fuelPricePhp}/L</strong> + <strong>₱60 SLEX RFID</strong> toll
                    </span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {[slexPair.slex, slexPair.natl].map((c) => {
                      const isSlex = c.tollPhp === 60;
                      return (
                        <div key={c.corridorId} className="rounded-lg border border-line bg-surface p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{c.label}</span>
                            <span className="rounded bg-canvas px-2 py-0.5 text-[11px] font-semibold text-ink-muted ring-1 ring-inset ring-line">
                              {isSlex ? '₱60 SLEX RFID' : 'No Toll (₱0)'}
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
                            <div>
                              <div className="text-ink-muted">Distance</div>
                              <div className="font-semibold text-ink">{fmtNum(c.distanceKm, 1)} km</div>
                            </div>
                            <div>
                              <div className="text-ink-muted">Avg Duration</div>
                              <div className="font-semibold text-ink">{fmtNum(c.durationMin, 0)} min</div>
                            </div>
                            <div>
                              <div className="text-ink-muted">Stationary (SA)</div>
                              <div className="font-semibold text-ink">{fmtNum(c.stationaryMin, 1)} min</div>
                            </div>
                            <div>
                              <div className="text-ink-muted">Fuel ({fmtLiters(c.avgFuelL)})</div>
                              <div className="font-semibold text-ink">{fmtPhp(c.liveFuelPhp)}</div>
                            </div>
                            <div>
                              <div className="text-ink-muted">RFID Toll</div>
                              <div className="font-semibold text-ink">{fmtPhp(c.tollPhp)}</div>
                            </div>
                            <div>
                              <div className="text-ink-muted">Total Trip Cost</div>
                              <div className="font-bold text-ink">{fmtPhp(c.totalCostPhp)}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* All 5 Corridors Cost Breakdown (Single Y-axis: PHP) */}
              <div className="grid gap-4 lg:grid-cols-2">
                <SingleAxisPanel title="Corridor Trip Cost Breakdown (Fuel + SLEX RFID)" unit="PHP" heightClass="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveCorridors} layout="vertical" margin={{ top: 6, right: 16, left: 8, bottom: 4 }}>
                      <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11, fill: NEUTRAL.axis }} tickFormatter={(v: number) => `₱${v}`} />
                      <YAxis type="category" dataKey="label" width={190} tick={{ fontSize: 10, fill: NEUTRAL.focus }} />
                      <RechartsTooltip
                        formatter={(val: unknown, name: unknown) => [fmtPhp(Number(val)), String(name)]}
                        contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: NEUTRAL.grid }}
                      />
                      <Bar dataKey="liveFuelPhp" stackId="cost" name="Fuel Cost" fill={NEUTRAL.baseline} maxBarSize={20} />
                      <Bar dataKey="tollPhp" stackId="cost" name="SLEX RFID Toll" fill={SEVERITY_COLOR.caution} radius={[0, 4, 4, 0]} maxBarSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </SingleAxisPanel>

                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-canvas/80 text-[10px] uppercase tracking-wider text-ink-muted">
                      <tr>
                        <th className="px-3 py-2">Corridor</th>
                        <th className="px-2 py-2 text-right">Dist</th>
                        <th className="px-2 py-2 text-right">Dur / SA</th>
                        <th className="px-2 py-2 text-right">Fuel</th>
                        <th className="px-2 py-2 text-right">RFID</th>
                        <th className="px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line tabular-nums">
                      {liveCorridors.map((c) => (
                        <tr key={c.corridorId} className="hover:bg-canvas/50">
                          <td className="px-3 py-2.5 font-medium text-ink">{c.label}</td>
                          <td className="px-2 py-2.5 text-right text-ink">{fmtNum(c.distanceKm, 1)} km</td>
                          <td className="px-2 py-2.5 text-right text-ink-muted">
                            {fmtNum(c.durationMin, 0)}m / {fmtNum(c.stationaryMin, 0)}m
                          </td>
                          <td className="px-2 py-2.5 text-right text-ink">{fmtPhp(c.liveFuelPhp)}</td>
                          <td className="px-2 py-2.5 text-right text-ink-muted">{fmtPhp(c.tollPhp)}</td>
                          <td className="px-3 py-2.5 text-right font-semibold text-ink">{fmtPhp(c.totalCostPhp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </Panel>
      }
    />
  );
}

function UnitStatusDot({ status }: { status: VehicleStatus }) {
  const cls = status === 'Active' ? 'bg-good' : status === 'Maintenance' ? 'bg-critical' : 'bg-ink-subtle';
  return <span className={`h-2 w-2 shrink-0 rounded-full ${cls}`} />;
}

function CrossValTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number }[];
  label?: number | string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const sec = Number(label);
  return (
    <div className="rounded-md border border-line bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-md">
      <div className="font-semibold tabular-nums text-ink">{Number.isFinite(sec) ? fmtElapsed(sec) : label}</div>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-3 tabular-nums">
          <span className="text-ink-muted">{entry.name}:</span>
          <span className="font-semibold text-ink">
            {typeof entry.value === 'number' ? fmtNum(entry.value, 1) : entry.value} {unit}
          </span>
        </div>
      ))}
    </div>
  );
}
