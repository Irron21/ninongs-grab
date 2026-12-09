import type { CorridorId } from '@/types/domain';

/**
 * Single source of truth for every cross-signal threshold in the dashboard.
 * Views must import from here — never hard-code a threshold inline.
 */
export const CORRIDOR_LABEL: Record<CorridorId, string> = {
  'SM_CALAMBA-SOUTHWOODS_SLEX': 'SM Calamba → Southwoods (SLEX)',
  'SM_CALAMBA-SOUTHWOODS_NATL_HWY': 'SM Calamba → Southwoods (National Hwy)',
  'CALAMBA-LOS_BANOS_NATL_HWY': 'Calamba → Los Baños (National Hwy)',
  'CALAMBA-STA_ROSA_SLEX': 'Calamba → Sta. Rosa (SLEX)',
  INTRA_CALAMBA: 'Intra-Calamba (Turbina Loop)',
};
export const FLEET = {
  name: "Ninong's Calamba Grab",
  unitCount: 15,
  boundaryPhp: 800,
  slexRfidTollPhp: 60,
  defaultFuelPricePhp: 88.5,
} as const;

/** Hub: trip flagged when actual fuel exceeds LSTM expected by > 15 %. */
export const ANOMALY_THRESHOLD_PCT = 15;
export const FCI_BASELINE = 1.0;

/** Spoke 1 — driving behaviour */
export const DRIVER = {
  ecoDisengageMinSec: 2, // throttle above calibrated threshold for ≥ 2 s
  terminalQueueMinMin: 5, // stops ≥ 5 min at SM Calamba / Southwoods
  fciRollingBaselineDays: 30,
} as const;

/** Spoke 2 — Car Condition Score (CCS) bands & subscore bounds */
export const CCS = {
  good: 80, // ≥ 80
  attention: 60, // 60–79 ; < 60 = critical
  projectionWarnDays: 7,
  oilChangeIntervalKm: 10_000,
  coolant: { min: 80, max: 105, thermostatPlateauMin: 70, thermostatPlateauMax: 80 },
  fuelTrim: { healthy: 10, driftMin: 15, driftMax: 20 },
  voltage: { min: 13.2, max: 14.8 },
  idleLoad: { min: 15, max: 30, dragWarn: 40 },
} as const;

/** Spoke 3 — route & congestion */
export const ROUTE = {
  congestionBufferM: 500,
  stationarySpeedKph: 2,
  stationaryMinSec: 30,
} as const;

/** Semantic palette — used ONLY for operational severity. */
export const SEVERITY_COLOR = {
  critical: '#D93025',
  caution: '#FA903E',
  good: '#1E8E3E',
  goodSoft: '#81C995',
} as const;

/** Neutral palette for baselines, axes, non-focal series. */
export const NEUTRAL = {
  axis: '#9AA0A6',
  grid: '#E8EAED',
  baseline: '#5F6368',
  series: '#80868B',
  seriesAlt: '#BDC1C6',
  focus: '#202124',
} as const;
