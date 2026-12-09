/**
 * Server-aggregated view payloads (Express → React).
 * ----------------------------------------------------------------------------
 * Tier 1 + Tier 2 of every view are served as ONE pre-aggregated JSON payload.
 * Tier 3 single-trip 1 Hz telemetry is fetched lazily via `TripTelemetrySlice`.
 */
import type {
  ConditionScore, CorridorId, Driver, DriverCode, FuelForecast, GpsRouteSample,
  MaintenanceRecord, OptimizationSuggestion, PHP, RentalRemittance, Severity,
  Trip, UnitId, Vehicle, VehicleStatus, VehicleTelemetrySample, Zone, ZoneId,
} from './domain';

/** Generic hero KPI card contract shared by every view's Tier 1 strip. */
export interface KpiMetric {
  id: string;
  label: string;
  value: number | string;
  unit?: string;
  /** Optional comparison (e.g. day-over-day). Positive = increase. */
  delta?: { value: number; unit: '%' | 'pts' | 'abs'; label: string; goodWhen: 'up' | 'down' };
  /** Only set when the metric itself represents operational severity. */
  severity?: Severity;
  hint?: string;
}

// ---------------------------------------------------------------------------
// GET /api/v2/overview?weekOf=YYYY-MM-DD           → View 1
// ---------------------------------------------------------------------------
export interface OoiByUnit {
  vehicleId: UnitId;
  ooi: number; // 0–100, equal 25 % weights
  sF: number; // fuel
  sC: number; // car condition
  sU: number; // shift utilization
  sR: number; // rental return
}

export interface FleetFciByDay { date: string; medianFci: number }

export interface UnitSummaryRow {
  vehicleId: UnitId;
  plateNo: string;
  driverId: DriverCode | null;
  weeklyOoi: number;
  medianFci: number;
  meanDailyCcs: number;
  mobileUtilizationPct: number;
  remittanceRatePct: number;
  downtimeDays: number;
  status: Severity;
}

export interface OverviewPayload {
  kpis: KpiMetric[];
  ooiByUnit: OoiByUnit[];
  fciByDay: FleetFciByDay[];
  units: UnitSummaryRow[];
}

// ---------------------------------------------------------------------------
// GET /api/v2/auditor?from&to                      → View 2 (Hub)
// ---------------------------------------------------------------------------
export interface AuditorPayload {
  kpis: KpiMetric[];
  trips: Trip[]; // completed trips in range (flagged + normal)
  forecast24h: FuelForecast[];
  suggestions: OptimizationSuggestion[];
  fuelPricePhp: PHP;
}

// GET /api/v2/trips/:tripId/telemetry               → Tier 3 drawer (on demand)
export interface TripTelemetrySlice {
  trip: Trip;
  telemetry: VehicleTelemetrySample[];
  route: GpsRouteSample[];
  zonesHit: ZoneId[];
  zones: Zone[];
  driverThrottleThresholdPct: number;
  vehicleIdleLoadBaselinePct: number;
}

// ---------------------------------------------------------------------------
// GET /api/v2/drivers?from&to                      → View 3 (Spoke 1)
// ---------------------------------------------------------------------------
export interface DriverAggregate {
  driverId: DriverCode;
  vehicleId: UnitId | null;
  unitBaselineLPer100km: number;
  throttleThresholdPct: number;
  normalizedFci: number;
  ecoScore: number; // 0–100
  avgRpm: number;
  ecoDisengagementsPer100km: number;
  avgIdleMinPerShift: number;
  avgThrottlePct: number;
  p95JerkMps3: number;
  terminalQueueIdleL: number; // avoidable (SM Calamba / Southwoods ≥ 5 min)
  terminalQueueStops: number;
  congestionIdleL: number; // traffic-forced, inside 500 m buffers
  shifts: number;
  severity: Severity;
}

export interface RpmBin { bin: string; seconds: number; highRpm: boolean }

export interface ThrottleEvent {
  eventId: string;
  tripId: string;
  t: string;
  durationSec: number;
  peakThrottlePct: number;
  peakJerkMps3: number;
  speedKph: number;
  locationLabel: string;
}

export interface DriversPayload {
  kpis: KpiMetric[];
  drivers: DriverAggregate[];
}

// GET /api/v2/drivers/:driverId/profile
export interface DriverProfilePayload {
  driverId: DriverCode;
  throttleThresholdPct: number;
  rpmHistogram: RpmBin[];
  events: ThrottleEvent[];
}

// ---------------------------------------------------------------------------
// GET /api/v2/vehicles/health                      → View 4 (Spoke 2)
// ---------------------------------------------------------------------------
export interface MaintenanceProjection {
  vehicleId: UnitId;
  daysToOilChange: number;
  daysToCcsCritical: number | null; // null = not trending toward < 60
}

export interface UnitHealthMeta {
  plateNo: string;
  odometerKm: number;
  idleLoadBaselinePct: number;
  driverId: DriverCode | null;
}

export interface VehicleHealthPayload {
  kpis: KpiMetric[];
  scores: ConditionScore[]; // latest per unit
  projections: MaintenanceProjection[];
  records: MaintenanceRecord[];
  unitMeta: Record<UnitId, UnitHealthMeta>;
}

// GET /api/v2/vehicles/:vehicleId/trends?days=7  (downsampled 1-min buckets)
export interface PowertrainTrendPoint {
  t: string;
  fuelFlowLph: number;
  mafGps: number;
  loadIdlePct: number | null;
  loadMovingPct: number | null;
  stftPct: number;
  ltftPct: number;
  coolantC: number;
  voltage: number;
}

// ---------------------------------------------------------------------------
// GET /api/v2/routes?from&to&units=…               → View 5 (Spoke 3)
// ---------------------------------------------------------------------------
export interface SegmentProfile {
  segmentId: string;
  osmWayId: number;
  roadName: string;
  lengthM: number;
  gradientPct: number;
  histSpeedKph: number;
  stationaryDwellSec: number;
  activity: 'MA' | 'SA';
  zoneId: ZoneId | null;
  fuelLPerKm: number;
}

export interface CorridorComparison {
  corridorId: CorridorId;
  label: string;
  distanceKm: number;
  durationMin: number;
  stationaryMin: number;
  avgFuelL: number;
  fuelCostPhp: PHP;
  tollPhp: 0 | 60;
}

export interface RouteTrajectory {
  tripId: string;
  vehicleId: UnitId;
  corridorId: CorridorId;
  date: string;
  stationarySharePct: number;
  deviationPct: number;
  path: [number, number][];
}

export interface RoutesPayload {
  kpis: KpiMetric[];
  zones: Zone[];
  zoneHitCounts: Record<ZoneId, number>;
  trajectories: RouteTrajectory[];
  heat: [lat: number, lng: number, intensity: number][];
  segments: SegmentProfile[];
  corridors: CorridorComparison[];
  unitStatuses: { vehicleId: UnitId; status: VehicleStatus; tripCount: number }[];
  dateBounds: { min: string; max: string };
  defaultCrossValTripId: string;
  avgRouteVariancePct: number;
}

// ---------------------------------------------------------------------------
// GET /api/v2/registry                             → View 6
// ---------------------------------------------------------------------------
export interface AuditLogEntry {
  logId: number;
  at: string;
  actor: string;
  action: string;
  details: string;
}

export interface RegistryPayload {
  drivers: Driver[];
  vehicles: Vehicle[];
  remittances: RentalRemittance[];
  auditLogs: AuditLogEntry[];
}
