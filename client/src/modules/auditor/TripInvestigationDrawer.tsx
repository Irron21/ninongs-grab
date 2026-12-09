import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
import type { MouseHandlerDataParam } from 'recharts/types/synchronisation/types';
import { Circle, MapContainer, Marker, Polyline, TileLayer, Tooltip as LeafletTooltip } from 'react-leaflet';
import { ArrowUpRight, Gauge, RotateCcw, Route as RouteIcon, Wrench, X } from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useSettings } from '@/app/SettingsContext';
import { SingleAxisPanel } from '@/components/charts/SingleAxisPanel';
import { MapFitBounds, makeEndpointIcon, makePlaybackIcon } from '@/components/map/LeafletHelpers';
import { AttributionPills, SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel, ViewLoading } from '@/components/ui/States';
import { CCS, CORRIDOR_LABEL, NEUTRAL, ROUTE, SEVERITY_COLOR } from '@/lib/thresholds';
import { deviationSeverity } from '@/lib/severity';
import { links } from '@/lib/links';
import { fmtLiters, fmtNum, fmtPct, fmtPhp, fmtTime } from '@/lib/format';
import type { ActivityType, LatLng, Severity, ZoneId } from '@/types/domain';

type SpokeTab = 'driver' | 'engine' | 'route';

const VALID_TABS: SpokeTab[] = ['driver', 'engine', 'route'];
const SYNC_ID = 'trip-forensic-1hz';

/** Merged 1 Hz row joining VehicleTelemetryLog + GPSRouteLog on tSec. */
interface MergedSample {
  idx: number;
  tSec: number;
  mmss: string;
  obdSpeedKph: number;
  gpsSpeedKph: number;
  rpm: number;
  throttlePct: number;
  engineLoadPct: number;
  mafGps: number;
  fuelFlowLph: number;
  coolantC: number;
  stftPct: number;
  ltftPct: number;
  combinedTrimPct: number;
  moduleVoltage: number;
  jerkMps3: number;
  ecoModeDisengaged: boolean;
  lat: number;
  lng: number;
  altitudeM: number;
  bearingDeg: number;
  activity: ActivityType;
  zoneId: ZoneId | null;
}

function fmtElapsed(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Extracts contiguous lat/lng sub-polylines matching a predicate (for SA or Eco-disengaged segments). */
function extractSegments(samples: MergedSample[], predicate: (s: MergedSample) => boolean): LatLng[][] {
  const out: LatLng[][] = [];
  let cur: LatLng[] = [];
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (predicate(s)) {
      if (cur.length === 0 && i > 0) cur.push([samples[i - 1].lat, samples[i - 1].lng]);
      cur.push([s.lat, s.lng]);
    } else if (cur.length > 0) {
      if (cur.length >= 2) out.push(cur);
      cur = [];
    }
  }
  if (cur.length >= 2) out.push(cur);
  return out;
}

export default function TripInvestigationDrawer() {
  const { tripId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fuelPricePhp } = useSettings();

  const rawTab = searchParams.get('tab') as SpokeTab | null;
  const activeTab: SpokeTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'driver';

  // Fetch 1 Hz telemetry slice strictly on demand when opening the drawer.
  const q = useApiQuery(tripId ? `trip:${tripId}` : null, () => fleetApi.tripTelemetry(tripId));

  // Shared hover index across Recharts panels and React-Leaflet route marker (scoped to tripId)
  const [hover, setHover] = useState<{ tripId: string; idx: number } | null>(null);
  const hoverIdx = hover?.tripId === tripId ? hover.idx : null;
  // Key to allow instant reset of Recharts <Brush> zoom window
  const [brushResetNonce, setBrushResetNonce] = useState(0);

  const closeDrawer = useCallback(() => {
    setHover(null);
    navigate(links.auditor());
  }, [navigate]);

  const switchTab = (next: SpokeTab) => {
    // Requirement: clear shared hover state when switching tabs
    setHover(null);
    setSearchParams({ tab: next }, { replace: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeDrawer]);

  const series = useMemo<MergedSample[]>(() => {
    if (!q.data) return [];
    const { telemetry, route } = q.data;
    const len = Math.min(telemetry.length, route.length);
    const out = new Array<MergedSample>(len);
    for (let i = 0; i < len; i++) {
      const tel = telemetry[i];
      const gps = route[i];
      out[i] = {
        idx: i,
        tSec: tel.tSec,
        mmss: fmtElapsed(tel.tSec),
        obdSpeedKph: tel.obdSpeedKph,
        gpsSpeedKph: gps.gpsSpeedKph,
        rpm: tel.rpm,
        throttlePct: tel.throttlePct,
        engineLoadPct: tel.engineLoadPct,
        mafGps: tel.mafGps,
        fuelFlowLph: tel.fuelFlowLph,
        coolantC: tel.coolantC,
        stftPct: tel.stftPct,
        ltftPct: tel.ltftPct,
        combinedTrimPct: Math.round((tel.stftPct + tel.ltftPct) * 10) / 10,
        moduleVoltage: tel.moduleVoltage,
        jerkMps3: tel.jerkMps3,
        ecoModeDisengaged: tel.ecoModeDisengaged,
        lat: gps.lat,
        lng: gps.lng,
        altitudeM: gps.altitudeM,
        bearingDeg: gps.bearingDeg,
        activity: gps.activity,
        zoneId: gps.zoneId,
      };
    }
    return out;
  }, [q.data]);

  const fullPath = useMemo<LatLng[]>(() => series.map((s) => [s.lat, s.lng]), [series]);
  const saSegments = useMemo(() => extractSegments(series, (s) => s.activity === 'SA'), [series]);
  const ecoSegments = useMemo(() => extractSegments(series, (s) => s.ecoModeDisengaged), [series]);

  // Forensic summary counts
  const stats = useMemo(() => {
    if (!series.length) return { saSeconds: 0, ecoSeconds: 0, warmCoolantMedian: 0, multipathSeconds: 0 };
    let saSeconds = 0;
    let ecoSeconds = 0;
    let multipathSeconds = 0;
    const warmCoolant: number[] = [];
    for (let i = 0; i < series.length; i++) {
      const s = series[i];
      if (s.activity === 'SA') saSeconds++;
      if (s.ecoModeDisengaged) ecoSeconds++;
      if (Math.abs(s.gpsSpeedKph - s.obdSpeedKph) > 15) multipathSeconds++;
      if (i > Math.min(300, Math.floor(series.length * 0.35))) warmCoolant.push(s.coolantC);
    }
    warmCoolant.sort((a, b) => a - b);
    const warmCoolantMedian = warmCoolant.length ? warmCoolant[Math.floor(warmCoolant.length / 2)] : 0;
    return { saSeconds, ecoSeconds, warmCoolantMedian, multipathSeconds };
  }, [series]);

  /**
   * Captures active hover point from any synchronized Recharts panel.
   * Uses `activeLabel` (`tSec`) first so zoom windows via `<Brush>` never shift indices,
   * with `activeTooltipIndex` fallback.
   */
  const handleChartMouseMove = useCallback(
    (state: MouseHandlerDataParam) => {
      if (!state?.isTooltipActive) {
        setHover((prev) => (prev === null ? prev : null));
        return;
      }
      const byLabel = typeof state.activeLabel === 'number' ? state.activeLabel : Number(state.activeLabel);
      const byTooltipIdx = Number(state.activeTooltipIndex);
      const resolved = Number.isFinite(byLabel) ? byLabel : Number.isFinite(byTooltipIdx) ? byTooltipIdx : null;
      if (resolved === null || resolved < 0 || resolved >= series.length) return;
      setHover((prev) => (prev?.tripId === tripId && prev.idx === resolved ? prev : { tripId, idx: resolved }));
    },
    [series.length, tripId],
  );

  const clearHover = useCallback(() => {
    setHover((prev) => (prev === null ? prev : null));
  }, []);

  const hovered = hoverIdx !== null ? series[hoverIdx] ?? null : null;

  const originIcon = useMemo(() => makeEndpointIcon('O'), []);
  const destIcon = useMemo(() => makeEndpointIcon('D'), []);

  const hoveredSeverity: Severity | 'neutral' = useMemo(() => {
    if (!hovered) return 'neutral';
    if (activeTab === 'driver' && hovered.ecoModeDisengaged) return 'critical';
    if (activeTab === 'engine' && hovered.tSec > 240 && hovered.coolantC < CCS.coolant.min) return 'caution';
    if (activeTab === 'route' && hovered.activity === 'SA') return 'critical';
    if (hovered.ecoModeDisengaged || hovered.activity === 'SA') return 'caution';
    return 'neutral';
  }, [hovered, activeTab]);

  const playbackIcon = useMemo(
    () => makePlaybackIcon(hoveredSeverity, hovered?.bearingDeg ?? 0),
    [hoveredSeverity, hovered?.bearingDeg],
  );

  const trip = q.data?.trip;
  const congestionZoneHit = q.data?.zonesHit.find((z) => z !== 'SM_CALAMBA' && z !== 'SOUTHWOODS');

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Single-trip forensic investigation for ${tripId}`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-ink/35 backdrop-blur-[1px]" onClick={closeDrawer} />

      {/* Drawer sheet */}
      <div className="relative flex h-full w-full max-w-[1380px] flex-col bg-canvas shadow-2xl">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-5 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                Tier 3 · Single-Trip Forensic Drawer
              </span>
              {trip && (
                <SeverityBadge
                  size="xs"
                  severity={deviationSeverity(trip.deviationPct)}
                  label={`${fmtPct(trip.deviationPct, 1, true)} vs LSTM`}
                />
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm">
              <span className="font-semibold text-ink">{tripId}</span>
              {trip && (
                <span className="text-xs text-ink-muted">
                  · {trip.vehicleId} ({trip.driverId}) · {CORRIDOR_LABEL[trip.corridorId]} · {fmtTime(trip.startedAt)}–{fmtTime(trip.endedAt)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {trip && <AttributionPills attribution={trip.attribution} />}
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg border border-line p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
              aria-label="Close investigation drawer"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Body */}
        {q.error ? (
          <ErrorPanel error={q.error} onRetry={q.refetch} />
        ) : q.loading || !q.data || !trip ? (
          <ViewLoading label="Fetching on-demand 1 Hz OBD-II + GPS telemetry slice…" />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {/* Compact trip summary strip */}
            <div className="grid grid-cols-2 gap-2 border-b border-line bg-surface/80 px-5 py-2.5 text-xs sm:grid-cols-5">
              <div>
                <span className="text-ink-muted">Measured vs LSTM:</span>{' '}
                <span className="font-semibold tabular-nums text-ink">
                  {fmtLiters(trip.actualFuelL)} / {fmtLiters(trip.expectedFuelL)}
                </span>
              </div>
              <div>
                <span className="text-ink-muted">Excess Fuel Cost:</span>{' '}
                <span className={`font-semibold tabular-nums ${trip.actualFuelL > trip.expectedFuelL ? 'text-critical' : 'text-good'}`}>
                  {fmtPhp((trip.actualFuelL - trip.expectedFuelL) * fuelPricePhp, true)}
                </span>
              </div>
              <div>
                <span className="text-ink-muted">Actual / Exp FCI:</span>{' '}
                <span className="font-semibold tabular-nums text-ink">
                  {trip.actualFci.toFixed(2)} / {trip.expectedFci.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-ink-muted">Stationary Dwell (SA):</span>{' '}
                <span className="font-semibold tabular-nums text-ink">
                  {fmtElapsed(stats.saSeconds)} ({fmtPct((stats.saSeconds / Math.max(1, series.length)) * 100, 0)})
                </span>
              </div>
              <div>
                <span className="text-ink-muted">1 Hz Samples:</span>{' '}
                <span className="font-semibold tabular-nums text-ink">
                  {series.length.toLocaleString()} s {trip.slexTollPhp === 60 ? '· ₱60 RFID' : ''}
                </span>
              </div>
            </div>

            {/* Split forensic workspace: Left STPS Map + Right 3-Tab Synchronized Timelines */}
            <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-12">
              {/* LEFT: Reconstructed Space-Time Path Segment (STPS) Map */}
              <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface lg:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
                  <div>
                    <h2 className="text-xs font-semibold text-ink">Reconstructed STPS Route (OSM Map-Matched)</h2>
                    <p className="text-[11px] text-ink-muted">
                      Hover any 1 Hz chart on the right to scrub the vehicle marker along the trajectory.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1 w-3 rounded-full" style={{ background: NEUTRAL.baseline }} /> MA
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-3 rounded-full" style={{ background: SEVERITY_COLOR.critical }} />{' '}
                      {activeTab === 'driver' ? 'Eco Off' : 'SA (<2 km/h ≥30s)'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full border border-caution bg-caution/20" /> 500m Zone
                    </span>
                  </div>
                </div>

                <div className="relative min-h-[340px] flex-1">
                  <MapContainer
                    center={fullPath[0] ?? [14.2104, 121.1552]}
                    zoom={13}
                    className="h-full min-h-[340px] w-full"
                    scrollWheelZoom
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
                      url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    />
                    <MapFitBounds points={fullPath} />

                    {/* 500 m Congestion Hotspot Buffers */}
                    {q.data.zones
                      .filter((z) => z.kind === 'congestion')
                      .map((z) => {
                        const hit = q.data!.zonesHit.includes(z.zoneId);
                        return (
                          <Circle
                            key={z.zoneId}
                            center={z.center}
                            radius={z.radiusM}
                            pathOptions={{
                              color: hit ? SEVERITY_COLOR.caution : NEUTRAL.axis,
                              weight: hit ? 2 : 1,
                              dashArray: hit ? undefined : '4 4',
                              fillColor: hit ? SEVERITY_COLOR.caution : NEUTRAL.axis,
                              fillOpacity: hit ? 0.16 : 0.05,
                            }}
                          >
                            <LeafletTooltip direction="top">
                              <span className="text-xs font-medium">
                                {z.label} (500 m buffer){hit ? ' · Hit on trip' : ''}
                              </span>
                            </LeafletTooltip>
                          </Circle>
                        );
                      })}

                    {/* Base Mobile Activity (MA) trajectory */}
                    {fullPath.length >= 2 && (
                      <Polyline positions={fullPath} pathOptions={{ color: NEUTRAL.baseline, weight: 4, opacity: 0.85 }} />
                    )}

                    {/* Highlighted Stationary Activity (SA) or Eco-Disengaged sub-segments */}
                    {(activeTab === 'driver' ? ecoSegments : saSegments).map((seg, idx) => (
                      <Polyline
                        key={idx}
                        positions={seg}
                        pathOptions={{ color: SEVERITY_COLOR.critical, weight: 7, opacity: 0.92 }}
                      />
                    ))}

                    {/* Origin & Destination markers */}
                    {fullPath.length >= 2 && (
                      <>
                        <Marker position={fullPath[0]} icon={originIcon}>
                          <LeafletTooltip direction="top">Origin: {trip.originLabel}</LeafletTooltip>
                        </Marker>
                        <Marker position={fullPath[fullPath.length - 1]} icon={destIcon}>
                          <LeafletTooltip direction="top">Destination: {trip.destinationLabel}</LeafletTooltip>
                        </Marker>
                      </>
                    )}

                    {/* Real-time synchronized playback marker */}
                    {hovered && (
                      <Marker position={[hovered.lat, hovered.lng]} icon={playbackIcon} zIndexOffset={1000}>
                        <LeafletTooltip direction="top" offset={[0, -14]} permanent>
                          <div className="min-w-[165px] text-[11px] leading-snug">
                            <div className="flex items-center justify-between gap-2 font-semibold text-ink">
                              <span>t = {hovered.mmss}</span>
                              <span
                                className={`rounded px-1 py-0.2 text-[10px] font-bold text-white ${
                                  hovered.activity === 'SA' ? 'bg-critical' : 'bg-ink-muted'
                                }`}
                              >
                                {hovered.activity}
                              </span>
                            </div>
                            <div className="mt-0.5 tabular-nums text-ink-muted">
                              Fuel: <strong className="text-ink">{hovered.fuelFlowLph.toFixed(2)} L/hr</strong> · OBD:{' '}
                              <strong className="text-ink">{hovered.obdSpeedKph.toFixed(0)} km/h</strong>
                            </div>
                            {activeTab === 'driver' && (
                              <div className="tabular-nums text-ink-muted">
                                {hovered.rpm} RPM · Thr {hovered.throttlePct.toFixed(0)}%
                                {hovered.ecoModeDisengaged ? ' · ECO OFF' : ''}
                              </div>
                            )}
                            {activeTab === 'engine' && (
                              <div className="tabular-nums text-ink-muted">
                                Coolant {hovered.coolantC.toFixed(1)} °C · Trim {hovered.combinedTrimPct > 0 ? '+' : ''}
                                {hovered.combinedTrimPct.toFixed(1)}%
                              </div>
                            )}
                            {activeTab === 'route' && (
                              <div className="tabular-nums text-ink-muted">
                                GPS {hovered.gpsSpeedKph.toFixed(0)} km/h · Alt {hovered.altitudeM} m
                                {hovered.zoneId ? ` · ${hovered.zoneId}` : ''}
                              </div>
                            )}
                          </div>
                        </LeafletTooltip>
                      </Marker>
                    )}
                  </MapContainer>
                </div>

                {/* Live scrub readout footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/70 px-3.5 py-2 text-xs">
                  {hovered ? (
                    <span className="tabular-nums text-ink">
                      <strong>Cursor @ {hovered.mmss}</strong> · ({hovered.lat.toFixed(4)}, {hovered.lng.toFixed(4)}) · Heading{' '}
                      {hovered.bearingDeg}° {hovered.zoneId ? `· Zone: ${hovered.zoneId}` : ''}
                    </span>
                  ) : (
                    <span className="text-ink-muted">Move cursor over any timeline chart to synchronize map position</span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setHover(null);
                      setBrushResetNonce((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:text-ink"
                  >
                    <RotateCcw size={11} /> Reset Zoom
                  </button>
                </div>
              </div>

              {/* RIGHT: 3-Tab Diagnostic Panel with Synchronized Single-Y-Axis Stacked Charts */}
              <div className="flex flex-col rounded-xl border border-line bg-surface lg:col-span-7">
                {/* 3 Spoke Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 pt-2.5">
                  <div className="flex gap-1" role="tablist" aria-label="Diagnostic factor tabs">
                    <TabButton
                      active={activeTab === 'driver'}
                      onClick={() => switchTab('driver')}
                      icon={<Gauge size={14} />}
                      label="Driving Habits"
                      severity={trip.attribution.driver}
                    />
                    <TabButton
                      active={activeTab === 'engine'}
                      onClick={() => switchTab('engine')}
                      icon={<Wrench size={14} />}
                      label="Vehicle Engine"
                      severity={trip.attribution.engine}
                    />
                    <TabButton
                      active={activeTab === 'route'}
                      onClick={() => switchTab('route')}
                      icon={<RouteIcon size={14} />}
                      label="Route & Congestion"
                      severity={trip.attribution.traffic}
                    />
                  </div>

                  {/* Direct Pivot CTA into Longitudinal Spoke */}
                  <div className="pb-2">
                    {activeTab === 'driver' && (
                      <Link
                        to={links.driver(trip.driverId)}
                        className="inline-flex items-center gap-1 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink/90"
                      >
                        Open Driver Scorecard ({trip.driverId}) <ArrowUpRight size={13} />
                      </Link>
                    )}
                    {activeTab === 'engine' && (
                      <Link
                        to={links.vehicle(trip.vehicleId)}
                        className="inline-flex items-center gap-1 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink/90"
                      >
                        Open Unit Maintenance Profile ({trip.vehicleId}) <ArrowUpRight size={13} />
                      </Link>
                    )}
                    {activeTab === 'route' && (
                      <Link
                        to={links.routes({ unit: trip.vehicleId, zone: congestionZoneHit, tripId: trip.tripId })}
                        className="inline-flex items-center gap-1 rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink/90"
                      >
                        Open Route &amp; Congestion Profile <ArrowUpRight size={13} />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Forensic diagnosis summary callout for active tab */}
                <div className="border-b border-line bg-canvas/50 px-4 py-2 text-xs text-ink-muted">
                  {activeTab === 'driver' && (
                    <span>
                      Calibrated throttle threshold for <strong className="text-ink">{trip.driverId}</strong>:{' '}
                      <strong className="text-ink">{q.data.driverThrottleThresholdPct}%</strong> · Eco-mode disengaged (≥ 2 s
                      over threshold) for{' '}
                      <strong className={stats.ecoSeconds > 30 ? 'text-critical' : 'text-ink'}>{stats.ecoSeconds} s</strong>.
                    </span>
                  )}
                  {activeTab === 'engine' && (
                    <span>
                      Warmed-up median coolant:{' '}
                      <strong
                        className={
                          stats.warmCoolantMedian >= CCS.coolant.thermostatPlateauMin &&
                          stats.warmCoolantMedian < CCS.coolant.min
                            ? 'text-critical'
                            : 'text-ink'
                        }
                      >
                        {fmtNum(stats.warmCoolantMedian, 1)} °C
                      </strong>{' '}
                      (healthy band {CCS.coolant.min}–{CCS.coolant.max} °C
                      {stats.warmCoolantMedian < CCS.coolant.min
                        ? ' · 70–80 °C plateau indicates potential stuck-open thermostat even without a stored DTC'
                        : ''}
                      ) · Week-1 idle load baseline L₀,v = <strong className="text-ink">{q.data.vehicleIdleLoadBaselinePct}%</strong>.
                    </span>
                  )}
                  {activeTab === 'route' && (
                    <span>
                      Stationary Activities (OBD &lt; {ROUTE.stationarySpeedKph} km/h for ≥ {ROUTE.stationaryMinSec} s):{' '}
                      <strong className={stats.saSeconds > 300 ? 'text-critical' : 'text-ink'}>
                        {fmtElapsed(stats.saSeconds)}
                      </strong>{' '}
                      · 500 m hotspots hit:{' '}
                      <strong className="text-ink">
                        {q.data.zonesHit.filter((z) => z !== 'SM_CALAMBA' && z !== 'SOUTHWOODS').join(', ') || 'None'}
                      </strong>{' '}
                      · GPS multipath spikes (&gt;15 km/h Δ): <strong className="text-ink">{stats.multipathSeconds} s</strong>.
                    </span>
                  )}
                </div>

                {/* Vertically stacked single-Y-axis synchronized Recharts panels */}
                <div className="flex flex-col gap-2.5 p-3.5" key={`${tripId}-${brushResetNonce}`} onMouseLeave={clearHover}>
                  {/* Panel 1 (Shared across all tabs): Instantaneous Fuel Flow (L/hr) */}
                  <SingleAxisPanel
                    title="Instantaneous Fuel Flow"
                    unit="L/hr"
                    liveValue={hovered ? `${hovered.fuelFlowLph.toFixed(2)} L/hr @ ${hovered.mmss}` : undefined}
                    heightClass="h-28 w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={series}
                        syncId={SYNC_ID}
                        onMouseMove={handleChartMouseMove}
                        onMouseLeave={clearHover}
                        margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                        <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                        <RechartsTooltip content={<CompactSyncTooltip unit="L/hr" />} />
                        <Line
                          type="monotone"
                          dataKey="fuelFlowLph"
                          name="Fuel Flow"
                          stroke={NEUTRAL.focus}
                          strokeWidth={1.6}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </SingleAxisPanel>

                  {/* TAB 1: DRIVING HABITS */}
                  {activeTab === 'driver' && (
                    <>
                      <SingleAxisPanel
                        title="Engine Speed"
                        unit="RPM"
                        liveValue={hovered ? `${hovered.rpm} RPM` : undefined}
                        heightClass="h-28 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="RPM" />} />
                            <ReferenceLine y={3000} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                            <Line
                              type="monotone"
                              dataKey="rpm"
                              name="Engine RPM"
                              stroke={NEUTRAL.baseline}
                              strokeWidth={1.5}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>

                      <SingleAxisPanel
                        title="Throttle Position"
                        unit="%"
                        badge={
                          <span className="text-[10px] text-ink-muted">
                            Dashed: {q.data.driverThrottleThresholdPct}% calibrated eco threshold
                          </span>
                        }
                        liveValue={
                          hovered
                            ? `${hovered.throttlePct.toFixed(1)}%${hovered.ecoModeDisengaged ? ' (ECO OFF)' : ''}`
                            : undefined
                        }
                        heightClass="h-28 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="%" />} />
                            <ReferenceLine
                              y={q.data.driverThrottleThresholdPct}
                              stroke={SEVERITY_COLOR.critical}
                              strokeDasharray="4 4"
                            />
                            <Line
                              type="monotone"
                              dataKey="throttlePct"
                              name="Throttle"
                              stroke={trip.attribution.driver === 'critical' ? SEVERITY_COLOR.critical : NEUTRAL.baseline}
                              strokeWidth={1.5}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>

                      <SingleAxisPanel
                        title="Vehicular Jerk (with Shared Timeline Brush)"
                        unit="m/s³"
                        liveValue={hovered ? `${hovered.jerkMps3.toFixed(2)} m/s³` : undefined}
                        heightClass="h-36 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 2 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="m/s³" />} />
                            <Line
                              type="monotone"
                              dataKey="jerkMps3"
                              name="Jerk"
                              stroke={NEUTRAL.series}
                              strokeWidth={1.4}
                              dot={false}
                              isAnimationActive={false}
                            />
                            <Brush
                              dataKey="tSec"
                              height={22}
                              stroke={NEUTRAL.baseline}
                              tickFormatter={(v) => fmtElapsed(Number(v))}
                              travellerWidth={7}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>
                    </>
                  )}

                  {/* TAB 2: VEHICLE ENGINE */}
                  {activeTab === 'engine' && (
                    <>
                      <SingleAxisPanel
                        title="Coolant Temperature"
                        unit="°C"
                        badge={<span className="text-[10px] text-ink-muted">Healthy band 80–105 °C · Amber band 70–80 °C plateau</span>}
                        liveValue={hovered ? `${hovered.coolantC.toFixed(1)} °C` : undefined}
                        heightClass="h-28 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis domain={[55, 110]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="°C" />} />
                            <ReferenceArea
                              y1={CCS.coolant.thermostatPlateauMin}
                              y2={CCS.coolant.thermostatPlateauMax}
                              fill={SEVERITY_COLOR.caution}
                              fillOpacity={0.14}
                            />
                            <ReferenceLine y={CCS.coolant.min} stroke={SEVERITY_COLOR.good} strokeDasharray="4 4" />
                            <ReferenceLine y={CCS.coolant.max} stroke={SEVERITY_COLOR.critical} strokeDasharray="4 4" />
                            <Line
                              type="monotone"
                              dataKey="coolantC"
                              name="Coolant"
                              stroke={
                                stats.warmCoolantMedian < CCS.coolant.min ? SEVERITY_COLOR.critical : NEUTRAL.baseline
                              }
                              strokeWidth={1.8}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>

                      <SingleAxisPanel
                        title="Calculated Engine Load"
                        unit="%"
                        badge={<span className="text-[10px] text-ink-muted">Dashed: L₀,v idle baseline ({q.data.vehicleIdleLoadBaselinePct}%)</span>}
                        liveValue={hovered ? `${hovered.engineLoadPct.toFixed(1)}%` : undefined}
                        heightClass="h-28 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="%" />} />
                            <ReferenceLine y={q.data.vehicleIdleLoadBaselinePct} stroke={NEUTRAL.axis} strokeDasharray="4 4" />
                            <ReferenceLine y={CCS.idleLoad.dragWarn} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                            <Line
                              type="monotone"
                              dataKey="engineLoadPct"
                              name="Engine Load"
                              stroke={NEUTRAL.baseline}
                              strokeWidth={1.5}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>

                      <SingleAxisPanel
                        title="Bank 1 Fuel Trims — STFT & LTFT (with Shared Timeline Brush)"
                        unit="%"
                        badge={<span className="text-[10px] text-ink-muted">Healthy bounds ±{CCS.fuelTrim.healthy}%</span>}
                        liveValue={
                          hovered
                            ? `STFT ${hovered.stftPct > 0 ? '+' : ''}${hovered.stftPct.toFixed(1)}% · LTFT ${hovered.ltftPct > 0 ? '+' : ''}${hovered.ltftPct.toFixed(1)}%`
                            : undefined
                        }
                        heightClass="h-36 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 2 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis domain={[-20, 20]} tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="%" />} />
                            <ReferenceLine y={CCS.fuelTrim.healthy} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                            <ReferenceLine y={-CCS.fuelTrim.healthy} stroke={SEVERITY_COLOR.caution} strokeDasharray="4 4" />
                            <ReferenceLine y={0} stroke={NEUTRAL.grid} />
                            <Line
                              type="monotone"
                              dataKey="stftPct"
                              name="STFT"
                              stroke={NEUTRAL.series}
                              strokeWidth={1.3}
                              dot={false}
                              isAnimationActive={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="ltftPct"
                              name="LTFT"
                              stroke={NEUTRAL.focus}
                              strokeWidth={1.8}
                              dot={false}
                              isAnimationActive={false}
                            />
                            <Brush
                              dataKey="tSec"
                              height={22}
                              stroke={NEUTRAL.baseline}
                              tickFormatter={(v) => fmtElapsed(Number(v))}
                              travellerWidth={7}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>
                    </>
                  )}

                  {/* TAB 3: ROUTE & CONGESTION */}
                  {activeTab === 'route' && (
                    <>
                      <SingleAxisPanel
                        title="OBD Speed vs. GPS Speed"
                        unit="km/h"
                        badge={<span className="text-[10px] text-ink-muted">SA &lt; 2 km/h (≥ 30 s) · Gray spikes = GPS multipath</span>}
                        liveValue={
                          hovered
                            ? `OBD ${hovered.obdSpeedKph.toFixed(0)} km/h · GPS ${hovered.gpsSpeedKph.toFixed(0)} km/h`
                            : undefined
                        }
                        heightClass="h-32 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 0 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="km/h" />} />
                            <ReferenceLine y={ROUTE.stationarySpeedKph} stroke={SEVERITY_COLOR.critical} strokeDasharray="3 3" />
                            <Line
                              type="monotone"
                              dataKey="gpsSpeedKph"
                              name="GPS Speed"
                              stroke={NEUTRAL.seriesAlt}
                              strokeWidth={1.3}
                              dot={false}
                              isAnimationActive={false}
                            />
                            <Line
                              type="monotone"
                              dataKey="obdSpeedKph"
                              name="OBD Speed"
                              stroke={NEUTRAL.focus}
                              strokeWidth={1.7}
                              dot={false}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>

                      <SingleAxisPanel
                        title="Elevation Profile (with Shared Timeline Brush)"
                        unit="m ASL"
                        badge={<span className="text-[10px] text-ink-muted">Separates uphill climb load from flat-road gridlock</span>}
                        liveValue={hovered ? `${hovered.altitudeM} m ASL` : undefined}
                        heightClass="h-40 w-full"
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={series}
                            syncId={SYNC_ID}
                            onMouseMove={handleChartMouseMove}
                            onMouseLeave={clearHover}
                            margin={{ top: 4, right: 12, left: 0, bottom: 2 }}
                          >
                            <CartesianGrid stroke={NEUTRAL.grid} strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="tSec" tickFormatter={fmtElapsed} tick={{ fontSize: 10, fill: NEUTRAL.axis }} minTickGap={45} />
                            <YAxis tick={{ fontSize: 10, fill: NEUTRAL.axis }} width={40} axisLine={false} tickLine={false} />
                            <RechartsTooltip content={<CompactSyncTooltip unit="m" />} />
                            <Line
                              type="monotone"
                              dataKey="altitudeM"
                              name="Altitude"
                              stroke={NEUTRAL.baseline}
                              strokeWidth={1.6}
                              dot={false}
                              isAnimationActive={false}
                            />
                            <Brush
                              dataKey="tSec"
                              height={22}
                              stroke={NEUTRAL.baseline}
                              tickFormatter={(v) => fmtElapsed(Number(v))}
                              travellerWidth={7}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </SingleAxisPanel>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton(props: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  severity: Severity;
}) {
  const dotCls =
    props.severity === 'critical' ? 'bg-critical' : props.severity === 'caution' ? 'bg-caution' : 'bg-good';
  return (
    <button
      type="button"
      role="tab"
      aria-selected={props.active}
      onClick={props.onClick}
      className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
        props.active ? 'border-accent text-accent' : 'border-transparent text-ink-muted hover:text-ink'
      }`}
    >
      {props.icon}
      <span>{props.label}</span>
      <span className={`h-2 w-2 rounded-full ${dotCls}`} title={`Attribution: ${props.severity}`} />
    </button>
  );
}

function CompactSyncTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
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
            {typeof entry.value === 'number' ? fmtNum(entry.value, entry.value % 1 === 0 ? 0 : 2) : entry.value} {unit}
          </span>
        </div>
      ))}
    </div>
  );
}
