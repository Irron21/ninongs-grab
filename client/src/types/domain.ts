/**
 * Ninong's Calamba Grab — Provisional Frontend Domain Contracts (@temporary)
 * ----------------------------------------------------------------------------
 * NOTE: The PostgreSQL database is not provisioned yet. These interfaces define
 * the temporary frontend/mock contract mirroring the planned 11-table schema
 * (`VITE_USE_MOCKS` runs standalone without a DB) and can be adjusted once the
 * backend schema is finalized:
 *
 *   Vehicles · Drivers · Trips · VehicleTelemetryLog · GPSRouteLog · Zones ·
 *   FuelForecasts · OptimizationSuggestions · MaintenanceRecords ·
 *   RentalRemittances · ConditionScores
 *
 * Scope guard: no passenger fares, no booking-app payments. Money is limited to
 * the ₱800 daily boundary, fuel cost estimates (PHP), and ₱60 SLEX RFID tolls.
 */

// ---------------------------------------------------------------------------
// Primitive aliases
// ---------------------------------------------------------------------------
export type ISODateTime = string; // "2026-12-09T08:15:00+08:00"
export type ISODate = string; // "2026-12-09"
export type UnitId = `NT-${string}`; // "NT-001" … "NT-015"
export type DriverCode = `DRV-${string}`; // anonymized, e.g. "DRV-07"
export type LatLng = [lat: number, lng: number];
export type PHP = number;

/** Operational severity — the ONLY values allowed to drive red/amber/green. */
export type Severity = 'critical' | 'caution' | 'good';

// ---------------------------------------------------------------------------
// 1. Vehicles
// ---------------------------------------------------------------------------
export type VehicleStatus = 'Active' | 'Idle' | 'Maintenance';

export interface Vehicle {
  vehicleId: UnitId;
  plateNo: string;
  model: 'Toyota Vios 1.3 XE CVT' | 'Toyota Vios 1.3 E MT' | 'Toyota Vios 1.5 G CVT';
  yearModel: number;
  odometerKm: number;
  lastOilChangeKm: number;
  obdAdapterId: string; // ELM327 Bluetooth MAC / serial
  obdPaired: boolean;
  status: VehicleStatus;
  /** Week-1 baseline idle engine load L_0,v (%) used by CCS subscore s5. */
  idleLoadBaselinePct: number;
  /** 30-day rolling median L/100km used to vehicle-normalize FCI. */
  fciBaselineLPer100km: number;
  createdAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// 2. Drivers
// ---------------------------------------------------------------------------
export type ConsentStatus = 'Granted' | 'Pending' | 'Withdrawn';

export interface Driver {
  driverId: DriverCode;
  assignedVehicleId: UnitId | null;
  consentStatus: ConsentStatus;
  consentSignedAt: ISODate | null;
  /** Calibrated per-driver ride-along throttle threshold (%). */
  throttleThresholdPct: number;
  active: boolean;
}

// ---------------------------------------------------------------------------
// 3. Trips
// ---------------------------------------------------------------------------
export type CorridorId =
  | 'SM_CALAMBA-SOUTHWOODS_SLEX'
  | 'SM_CALAMBA-SOUTHWOODS_NATL_HWY'
  | 'CALAMBA-LOS_BANOS_NATL_HWY'
  | 'CALAMBA-STA_ROSA_SLEX'
  | 'INTRA_CALAMBA';

export type AttributionLevel = Severity; // reuse the 3-level semantic scale

export interface ThreeFactorAttribution {
  driver: AttributionLevel;
  engine: AttributionLevel;
  traffic: AttributionLevel;
}

export interface Trip {
  tripId: string; // "T-20261209-NT004-03"
  vehicleId: UnitId;
  driverId: DriverCode;
  shiftDate: ISODate;
  startedAt: ISODateTime;
  endedAt: ISODateTime;
  corridorId: CorridorId;
  originLabel: string;
  destinationLabel: string;
  distanceKm: number;
  durationMin: number;
  stationaryMin: number;
  actualFuelL: number;
  /** LSTM expected fuel (L) from the FastAPI model. */
  expectedFuelL: number;
  /** (actual − expected) / expected × 100 */
  deviationPct: number;
  /** Fuel Consumption Index = actual L/100km ÷ vehicle 30-day median L/100km */
  actualFci: number;
  expectedFci: number;
  /** True when deviationPct > ANOMALY_THRESHOLD_PCT (15). */
  isAnomalous: boolean;
  attribution: ThreeFactorAttribution;
  slexTollPhp: 0 | 60;
}

// ---------------------------------------------------------------------------
// 4. VehicleTelemetryLog (1 Hz OBD-II via Torque Pro / ELM327)
// ---------------------------------------------------------------------------
export interface VehicleTelemetrySample {
  tripId: string;
  vehicleId: UnitId;
  t: ISODateTime;
  /** Seconds since trip start — the shared x-axis for synchronized charts. */
  tSec: number;
  obdSpeedKph: number;
  rpm: number;
  throttlePct: number;
  engineLoadPct: number;
  mafGps: number;
  fuelFlowLph: number;
  coolantC: number;
  stftPct: number;
  ltftPct: number;
  moduleVoltage: number;
  /** Derived server-side from speed derivative. */
  jerkMps3: number;
  ecoModeDisengaged: boolean;
}

// ---------------------------------------------------------------------------
// 5. GPSRouteLog (1 Hz phone GPS, map-matched to OSM)
// ---------------------------------------------------------------------------
export type ActivityType = 'MA' | 'SA'; // Mobile vs Stationary (OBD < 2 km/h ≥ 30 s)

export interface GpsRouteSample {
  tripId: string;
  tSec: number;
  lat: number;
  lng: number;
  gpsSpeedKph: number;
  altitudeM: number;
  bearingDeg: number;
  hdopM: number;
  osmWayId: number | null;
  activity: ActivityType;
  zoneId: ZoneId | null;
}

// ---------------------------------------------------------------------------
// 6. Zones (500 m congestion buffers + terminals)
// ---------------------------------------------------------------------------
export type ZoneId = 'PANSOL' | 'BUKAL' | 'LOS_BANOS' | 'TURBINA' | 'MAYAPA' | 'SM_CALAMBA' | 'SOUTHWOODS';
export type ZoneKind = 'congestion' | 'terminal';

export interface Zone {
  zoneId: ZoneId;
  label: string;
  kind: ZoneKind;
  center: LatLng;
  radiusM: number; // 500 for congestion hotspots
}

// ---------------------------------------------------------------------------
// 7. FuelForecasts (FastAPI LSTM)
// ---------------------------------------------------------------------------
export interface FuelForecast {
  forecastId: string;
  scope: 'fleet' | UnitId;
  forecastFor: ISODateTime; // hourly bucket
  predictedFuelL: number;
  lowerL: number;
  upperL: number;
  modelVersion: string;
  generatedAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// 8. OptimizationSuggestions
// ---------------------------------------------------------------------------
export type SuggestionCategory = 'idle' | 'route' | 'driver' | 'maintenance';

export interface OptimizationSuggestion {
  suggestionId: string;
  category: SuggestionCategory;
  severity: Severity;
  title: string;
  detail: string;
  zoneId: ZoneId | null;
  vehicleId: UnitId | null;
  driverId: DriverCode | null;
  estSavingsPhpPerWeek: PHP;
  createdAt: ISODateTime;
}

// ---------------------------------------------------------------------------
// 9. MaintenanceRecords
// ---------------------------------------------------------------------------
export type MaintenanceType = 'Oil Change' | 'Thermostat' | 'Battery' | 'Tune-up' | 'Inspection' | 'DTC Repair' | 'Other';

export interface MaintenanceRecord {
  recordId: string;
  vehicleId: UnitId;
  performedAt: ISODate;
  odometerKm: number;
  type: MaintenanceType;
  notes: string;
  /** Mechanic confirmed the alert that triggered this visit (for Alert Confirmation Rate). */
  alertConfirmed: boolean | null;
  costPhp: PHP;
}

// ---------------------------------------------------------------------------
// 10. RentalRemittances (₱800 boundary)
// ---------------------------------------------------------------------------
export type RemittanceStatus = 'Paid' | 'Partial' | 'Unpaid' | 'Unrented' | 'Downtime';

export interface RentalRemittance {
  remittanceId: string;
  vehicleId: UnitId;
  driverId: DriverCode | null;
  date: ISODate;
  boundaryDuePhp: 800 | 0;
  amountPaidPhp: PHP;
  status: RemittanceStatus;
  notes?: string;
}

// ---------------------------------------------------------------------------
// 11. ConditionScores (daily CCS with seven subscores)
// ---------------------------------------------------------------------------
export interface CcsSubscores {
  /** Coolant temperature in 80–105 °C warmed-up band (0–1). */
  s1Coolant: number;
  /** Bank 1 STFT + LTFT within ±10 % (0–1). */
  s2FuelTrim: number;
  /** Control module voltage 13.2–14.8 V running (0–1). */
  s3Voltage: number;
  /** 1 = no stored DTCs, 0 = any DTC (forces Critical). */
  s4Dtc: 0 | 1;
  /** Stationary idle engine load vs. L_0,v baseline (0–1). */
  s5IdleLoad: number;
  /** 7-day median fuel deviation ratio r_v (0–1). */
  s6FuelDeviation: number;
  /** Distance since last 10,000 km oil change (0–1). */
  s7ServiceInterval: number;
}

export interface ConditionScore {
  vehicleId: UnitId;
  date: ISODate;
  ccs: number; // 0–100
  subscores: CcsSubscores;
  storedDtcs: string[]; // e.g. ["P0128"]
  /** Raw readings behind each subscore, for tooltips. */
  raw: {
    coolantWarmMedianC: number;
    fuelTrimCombinedPct: number;
    runningVoltageMedian: number;
    idleLoadMedianPct: number;
    fuelDeviationRatio: number;
    kmSinceOilChange: number;
  };
  status: Severity; // derived with DTC / past-10,000-km overrides
}
