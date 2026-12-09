/**
 * Deterministic mock entities for Ninong's Calamba Grab (15 × Toyota Vios).
 * Seeded so every reload yields identical numbers (stable screenshots / demos).
 *
 * Built-in diagnostic scenarios (referenced throughout the UI):
 *   S1 — Aggressive driving   : NT-004 / DRV-04, SLEX Calamba→Southwoods, +24 % fuel
 *   S2 — Stuck-open thermostat: NT-007, coolant plateau ~74 °C, NO DTC, +17 % fuel
 *   S3 — Pansol gridlock      : NT-011 / DRV-11, Natl Hwy Calamba→Los Baños, +31 % fuel
 *   S4 — Stored DTC (P0171)   : NT-012 → Critical override
 */
import type {
  ConditionScore, CorridorId, Driver, DriverCode, FuelForecast, MaintenanceRecord,
  OptimizationSuggestion, RentalRemittance, Severity, ThreeFactorAttribution, Trip,
  UnitId, Vehicle, Zone,
} from '@/types/domain';
import { ANOMALY_THRESHOLD_PCT, CCS } from '@/lib/thresholds';
import { ccsSeverity, computeCcs } from '@/lib/severity';

// ---------------------------------------------------------------------------
// Seeded PRNG (mulberry32)
// ---------------------------------------------------------------------------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(20261209);
const between = (lo: number, hi: number, rand = r) => lo + (hi - lo) * rand();
const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

export const TODAY = '2026-12-09';
export const unitId = (i: number) => `NT-${String(i).padStart(3, '0')}` as UnitId;
export const driverCode = (i: number) => `DRV-${String(i).padStart(2, '0')}` as DriverCode;
export const UNIT_IDS: UnitId[] = Array.from({ length: 15 }, (_, i) => unitId(i + 1));

export const SCENARIO = {
  aggressive: { vehicleId: 'NT-004' as UnitId, driverId: 'DRV-04' as DriverCode },
  thermostat: { vehicleId: 'NT-007' as UnitId, driverId: 'DRV-07' as DriverCode },
  gridlock: { vehicleId: 'NT-011' as UnitId, driverId: 'DRV-11' as DriverCode },
  dtc: { vehicleId: 'NT-012' as UnitId, driverId: 'DRV-12' as DriverCode },
} as const;

// ---------------------------------------------------------------------------
// Zones (500 m congestion buffers + terminals)
// ---------------------------------------------------------------------------
export const ZONES: Zone[] = [
  { zoneId: 'PANSOL', label: 'Pansol', kind: 'congestion', center: [14.1834, 121.1962], radiusM: 500 },
  { zoneId: 'BUKAL', label: 'Bukal', kind: 'congestion', center: [14.1755, 121.2185], radiusM: 500 },
  { zoneId: 'LOS_BANOS', label: 'Los Baños', kind: 'congestion', center: [14.1672, 121.2421], radiusM: 500 },
  { zoneId: 'TURBINA', label: 'Turbina', kind: 'congestion', center: [14.1953, 121.1402], radiusM: 500 },
  { zoneId: 'MAYAPA', label: 'Mayapa', kind: 'congestion', center: [14.2268, 121.1274], radiusM: 500 },
  { zoneId: 'SM_CALAMBA', label: 'SM Calamba Terminal', kind: 'terminal', center: [14.2104, 121.1552], radiusM: 150 },
  { zoneId: 'SOUTHWOODS', label: 'Southwoods Mall Terminal', kind: 'terminal', center: [14.3218, 121.0503], radiusM: 150 },
];

// ---------------------------------------------------------------------------
// Corridors (approximate road-following waypoints)
// ---------------------------------------------------------------------------
export const CORRIDORS: Record<CorridorId, { label: string; waypoints: [number, number][]; toll: 0 | 60 }> = {
  'SM_CALAMBA-SOUTHWOODS_SLEX': {
    label: 'SM Calamba → Southwoods (SLEX)', toll: 60,
    waypoints: [[14.2104, 121.1552], [14.2190, 121.1430], [14.2268, 121.1274], [14.2520, 121.1150], [14.2780, 121.0980], [14.3020, 121.0760], [14.3218, 121.0503]],
  },
  'SM_CALAMBA-SOUTHWOODS_NATL_HWY': {
    label: 'SM Calamba → Southwoods (National Hwy)', toll: 0,
    waypoints: [[14.2104, 121.1552], [14.2260, 121.1470], [14.2550, 121.1330], [14.2750, 121.1250], [14.3050, 121.1020], [14.3150, 121.0750], [14.3218, 121.0503]],
  },
  'CALAMBA-LOS_BANOS_NATL_HWY': {
    label: 'Calamba → Los Baños (National Hwy)', toll: 0,
    waypoints: [[14.2104, 121.1552], [14.2010, 121.1700], [14.1900, 121.1850], [14.1834, 121.1962], [14.1755, 121.2185], [14.1700, 121.2320], [14.1672, 121.2421]],
  },
  'CALAMBA-STA_ROSA_SLEX': {
    label: 'Calamba → Sta. Rosa (SLEX)', toll: 60,
    waypoints: [[14.2104, 121.1552], [14.2268, 121.1274], [14.2600, 121.1120], [14.2900, 121.1060], [14.3050, 121.1020]],
  },
  INTRA_CALAMBA: {
    label: 'Intra-Calamba (Turbina loop)', toll: 0,
    waypoints: [[14.2104, 121.1552], [14.2052, 121.1610], [14.1953, 121.1402], [14.2030, 121.1480], [14.2104, 121.1552]],
  },
};

// ---------------------------------------------------------------------------
// 1. Vehicles + 2. Drivers
// ---------------------------------------------------------------------------
const MODELS: Vehicle['model'][] = ['Toyota Vios 1.3 XE CVT', 'Toyota Vios 1.3 E MT', 'Toyota Vios 1.5 G CVT'];

export const VEHICLES: Vehicle[] = UNIT_IDS.map((id, i) => {
  const yearModel = 2019 + (i % 6);
  const odometerKm = Math.round(between(28_000, 165_000));
  // NT-009 is past the 10,000 km interval (critical override); NT-007 pinned for the thermostat scenario.
  const sinceOil = id === 'NT-009' ? 10_420 : id === 'NT-007' ? 6_800 : Math.round(between(800, 9_000));
  return {
    vehicleId: id,
    plateNo: `N${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(66 + ((i * 3) % 24))} ${4100 + i * 37}`,
    model: MODELS[i % 3],
    yearModel,
    odometerKm,
    lastOilChangeKm: odometerKm - sinceOil,
    obdAdapterId: `ELM327-${(0xa1b0 + i).toString(16).toUpperCase()}`,
    obdPaired: id !== 'NT-014',
    status: id === 'NT-012' ? 'Maintenance' : id === 'NT-015' ? 'Idle' : 'Active',
    idleLoadBaselinePct: round(between(19, 25), 1),
    fciBaselineLPer100km: round(between(6.4, 7.8), 2),
    createdAt: '2026-06-01T08:00:00+08:00',
  };
});

export const DRIVERS: Driver[] = UNIT_IDS.map((id, i) => ({
  driverId: driverCode(i + 1),
  assignedVehicleId: id,
  consentStatus: i === 13 ? 'Pending' : 'Granted',
  consentSignedAt: i === 13 ? null : '2026-06-03',
  throttleThresholdPct: round(between(38, 46), 0),
  active: id !== 'NT-015',
}));

// ---------------------------------------------------------------------------
// 11. ConditionScores
// ---------------------------------------------------------------------------
export const CONDITION_SCORES: ConditionScore[] = VEHICLES.map((v) => {
  const kmSinceOilChange = v.odometerKm - v.lastOilChangeKm;
  let coolant = round(between(86, 96), 1);
  let trim = round(between(-6, 7), 1);
  let voltage = round(between(13.6, 14.3), 2);
  let idleLoad = round(v.idleLoadBaselinePct + between(-1.5, 3), 1);
  let fuelDev = round(between(0.96, 1.07), 2);
  let dtcs: string[] = [];

  if (v.vehicleId === SCENARIO.thermostat.vehicleId) { coolant = 74.2; fuelDev = 1.14; trim = 8.4; }
  if (v.vehicleId === SCENARIO.dtc.vehicleId) { dtcs = ['P0171']; trim = 17.6; fuelDev = 1.12; }
  if (v.vehicleId === 'NT-006') { idleLoad = 36.8; fuelDev = 1.09; }
  if (v.vehicleId === 'NT-013') { voltage = 12.9; }

  const band = (x: number, lo: number, hi: number, soft: number) =>
    x >= lo && x <= hi ? 1 : Math.max(0, 1 - (x < lo ? lo - x : x - hi) / soft);
  const subscores = {
    s1Coolant: round(band(coolant, CCS.coolant.min, CCS.coolant.max, 10), 2),
    s2FuelTrim: round(band(Math.abs(trim), 0, CCS.fuelTrim.healthy, 10), 2),
    s3Voltage: round(band(voltage, CCS.voltage.min, CCS.voltage.max, 1.2), 2),
    s4Dtc: (dtcs.length ? 0 : 1) as 0 | 1,
    s5IdleLoad: round(band(idleLoad, CCS.idleLoad.min, CCS.idleLoad.max, 15), 2),
    s6FuelDeviation: round(band(fuelDev, 0, 1.05, 0.15), 2),
    s7ServiceInterval: round(Math.max(0, 1 - kmSinceOilChange / CCS.oilChangeIntervalKm), 2),
  };
  const ccs = computeCcs(subscores);
  return {
    vehicleId: v.vehicleId,
    date: TODAY,
    ccs,
    subscores,
    storedDtcs: dtcs,
    raw: {
      coolantWarmMedianC: coolant,
      fuelTrimCombinedPct: trim,
      runningVoltageMedian: voltage,
      idleLoadMedianPct: idleLoad,
      fuelDeviationRatio: fuelDev,
      kmSinceOilChange,
    },
    status: ccsSeverity(ccs, { hasDtc: dtcs.length > 0, kmSinceOilChange }),
  };
});

// ---------------------------------------------------------------------------
// 3. Trips (today + past 6 days)
// ---------------------------------------------------------------------------
const CORRIDOR_IDS = Object.keys(CORRIDORS) as CorridorId[];
const CORRIDOR_KM: Record<CorridorId, number> = {
  'SM_CALAMBA-SOUTHWOODS_SLEX': 21.4, 'SM_CALAMBA-SOUTHWOODS_NATL_HWY': 19.8,
  'CALAMBA-LOS_BANOS_NATL_HWY': 11.6, 'CALAMBA-STA_ROSA_SLEX': 14.2, INTRA_CALAMBA: 6.3,
};
const CORRIDOR_ENDS: Record<CorridorId, [string, string]> = {
  'SM_CALAMBA-SOUTHWOODS_SLEX': ['SM Calamba', 'Southwoods Mall'],
  'SM_CALAMBA-SOUTHWOODS_NATL_HWY': ['SM Calamba', 'Southwoods Mall'],
  'CALAMBA-LOS_BANOS_NATL_HWY': ['SM Calamba', 'Los Baños (UPLB)'],
  'CALAMBA-STA_ROSA_SLEX': ['SM Calamba', 'Sta. Rosa'],
  INTRA_CALAMBA: ['SM Calamba', 'Turbina'],
};

function level(v: number, caution: number, critical: number): Severity {
  return v >= critical ? 'critical' : v >= caution ? 'caution' : 'good';
}

function makeTrip(opts: {
  vehicleId: UnitId; driverId: DriverCode; date: string; seq: number; hour: number;
  corridorId: CorridorId; deviationPct: number; stationaryShare: number; attribution?: ThreeFactorAttribution;
}): Trip {
  const v = VEHICLES.find((x) => x.vehicleId === opts.vehicleId)!;
  const distanceKm = round(CORRIDOR_KM[opts.corridorId] * between(0.97, 1.05), 1);
  const durationMin = Math.round(distanceKm * between(2.2, 3.1) * (1 + opts.stationaryShare));
  const expectedFuelL = round((distanceKm * v.fciBaselineLPer100km) / 100 * between(0.97, 1.06), 2);
  const actualFuelL = round(expectedFuelL * (1 + opts.deviationPct / 100), 2);
  const startedAt = `${opts.date}T${String(opts.hour).padStart(2, '0')}:${String(Math.floor(between(0, 50))).padStart(2, '0')}:00+08:00`;
  const endedAt = new Date(new Date(startedAt).getTime() + durationMin * 60_000).toISOString();
  const [o, d] = CORRIDOR_ENDS[opts.corridorId];
  return {
    tripId: `T-${opts.date.replace(/-/g, '')}-${opts.vehicleId.replace('-', '')}-${String(opts.seq).padStart(2, '0')}`,
    vehicleId: opts.vehicleId,
    driverId: opts.driverId,
    shiftDate: opts.date,
    startedAt,
    endedAt,
    corridorId: opts.corridorId,
    originLabel: o,
    destinationLabel: d,
    distanceKm,
    durationMin,
    stationaryMin: Math.round(durationMin * opts.stationaryShare),
    actualFuelL,
    expectedFuelL,
    deviationPct: round(opts.deviationPct, 1),
    actualFci: round(((actualFuelL / distanceKm) * 100) / v.fciBaselineLPer100km, 2),
    expectedFci: round(((expectedFuelL / distanceKm) * 100) / v.fciBaselineLPer100km, 2),
    isAnomalous: opts.deviationPct > ANOMALY_THRESHOLD_PCT,
    attribution: opts.attribution ?? {
      driver: level(opts.deviationPct, 8, 18),
      engine: 'good',
      traffic: level(opts.stationaryShare * 100, 20, 35),
    },
    slexTollPhp: CORRIDORS[opts.corridorId].toll,
  };
}

const days = Array.from({ length: 7 }, (_, k) => {
  const d = new Date(`${TODAY}T00:00:00+08:00`);
  d.setDate(d.getDate() - (6 - k));
  return d.toISOString().slice(0, 10);
});

export const TRIPS: Trip[] = [];
days.forEach((date, di) => {
  UNIT_IDS.forEach((vid, ui) => {
    if (vid === 'NT-015' || (vid === 'NT-012' && di >= 5)) return; // idle / in shop
    const n = 3 + Math.floor(between(0, 3));
    for (let s = 1; s <= n; s++) {
      const corridorId = CORRIDOR_IDS[Math.floor(between(0, CORRIDOR_IDS.length))];
      let dev = between(-8, 12);
      if (vid === SCENARIO.aggressive.vehicleId) dev += 7;
      if (vid === SCENARIO.thermostat.vehicleId) dev += 9;
      TRIPS.push(makeTrip({
        vehicleId: vid, driverId: driverCode(ui + 1), date, seq: s, hour: 6 + s * 3,
        corridorId, deviationPct: dev, stationaryShare: between(0.06, 0.24),
        attribution: vid === SCENARIO.thermostat.vehicleId
          ? { driver: 'good', engine: dev > 15 ? 'critical' : 'caution', traffic: 'good' }
          : undefined,
      }));
    }
  });
});

// Hand-authored scenario trips (today) — appear first in the triage table.
export const SCENARIO_TRIPS = {
  aggressive: makeTrip({
    ...SCENARIO.aggressive, date: TODAY, seq: 9, hour: 10, corridorId: 'SM_CALAMBA-SOUTHWOODS_SLEX',
    deviationPct: 24.3, stationaryShare: 0.07, attribution: { driver: 'critical', engine: 'good', traffic: 'caution' },
  }),
  thermostat: makeTrip({
    ...SCENARIO.thermostat, date: TODAY, seq: 9, hour: 7, corridorId: 'INTRA_CALAMBA',
    deviationPct: 17.2, stationaryShare: 0.12, attribution: { driver: 'good', engine: 'critical', traffic: 'good' },
  }),
  gridlock: makeTrip({
    ...SCENARIO.gridlock, date: TODAY, seq: 9, hour: 16, corridorId: 'CALAMBA-LOS_BANOS_NATL_HWY',
    deviationPct: 31.4, stationaryShare: 0.46, attribution: { driver: 'good', engine: 'good', traffic: 'critical' },
  }),
};
TRIPS.push(SCENARIO_TRIPS.aggressive, SCENARIO_TRIPS.thermostat, SCENARIO_TRIPS.gridlock);

// ---------------------------------------------------------------------------
// 7. FuelForecasts (24 h fleet)
// ---------------------------------------------------------------------------
export const FORECAST_24H: FuelForecast[] = Array.from({ length: 24 }, (_, h) => {
  const peak = Math.exp(-((h - 8) ** 2) / 6) + Math.exp(-((h - 17) ** 2) / 5);
  const base = h < 5 ? 1.2 : 4 + 7 * peak;
  const predicted = round(base * between(0.95, 1.05), 2);
  return {
    forecastId: `FF-${TODAY}-${h}`,
    scope: 'fleet',
    forecastFor: `${TODAY}T${String(h).padStart(2, '0')}:00:00+08:00`,
    predictedFuelL: predicted,
    lowerL: round(predicted * 0.88, 2),
    upperL: round(predicted * 1.12, 2),
    modelVersion: 'lstm-v1.3',
    generatedAt: `${TODAY}T00:05:00+08:00`,
  };
});

// ---------------------------------------------------------------------------
// 8. OptimizationSuggestions
// ---------------------------------------------------------------------------
export const SUGGESTIONS: OptimizationSuggestion[] = [
  {
    suggestionId: 'OS-001', category: 'route', severity: 'critical', zoneId: 'PANSOL', vehicleId: null, driverId: null,
    title: 'Pansol 4–6 PM stationary idle spike',
    detail: 'Stationary Activities inside the Pansol 500 m buffer average 11.4 min/trip between 16:00–18:00. Re-sequence Los Baños trips before 15:30 or after 18:30.',
    estSavingsPhpPerWeek: 1840, createdAt: `${TODAY}T06:00:00+08:00`,
  },
  {
    suggestionId: 'OS-002', category: 'route', severity: 'caution', zoneId: 'MAYAPA', vehicleId: null, driverId: null,
    title: 'Mayapa SLEX feeder fuel spike',
    detail: 'Fuel/km is 22 % above corridor median on the Mayapa on-ramp during 07:00–09:00. Prefer the Turbina entry for northbound SLEX trips.',
    estSavingsPhpPerWeek: 960, createdAt: `${TODAY}T06:00:00+08:00`,
  },
  {
    suggestionId: 'OS-003', category: 'idle', severity: 'caution', zoneId: 'SM_CALAMBA', vehicleId: null, driverId: 'DRV-04',
    title: 'Avoidable terminal queuing idle — SM Calamba',
    detail: 'DRV-04 logged 7 terminal stops ≥ 5 min with engine running this week (1.9 L idle fuel). Engine-off queuing recommended.',
    estSavingsPhpPerWeek: 170, createdAt: `${TODAY}T06:00:00+08:00`,
  },
  {
    suggestionId: 'OS-004', category: 'maintenance', severity: 'caution', zoneId: null, vehicleId: 'NT-007', driverId: null,
    title: 'NT-007 coolant plateau at 74 °C (no DTC)',
    detail: 'Warm-engine coolant never reaches the 80 °C band — likely stuck-open thermostat. Schedule inspection before CCS crosses 60.',
    estSavingsPhpPerWeek: 620, createdAt: `${TODAY}T06:00:00+08:00`,
  },
];

// ---------------------------------------------------------------------------
// 9. MaintenanceRecords
// ---------------------------------------------------------------------------
export const MAINTENANCE_RECORDS: MaintenanceRecord[] = [
  { recordId: 'MR-101', vehicleId: 'NT-012', performedAt: '2026-12-08', odometerKm: 0, type: 'DTC Repair', notes: 'P0171 lean bank 1 — vacuum leak suspected, MAF cleaning scheduled.', alertConfirmed: true, costPhp: 1800 },
  { recordId: 'MR-100', vehicleId: 'NT-003', performedAt: '2026-12-02', odometerKm: 0, type: 'Oil Change', notes: 'Routine 10,000 km PMS.', alertConfirmed: null, costPhp: 2450 },
  { recordId: 'MR-099', vehicleId: 'NT-013', performedAt: '2026-11-28', odometerKm: 0, type: 'Battery', notes: 'Low running voltage alert — alternator belt tightened.', alertConfirmed: true, costPhp: 650 },
  { recordId: 'MR-098', vehicleId: 'NT-006', performedAt: '2026-11-25', odometerKm: 0, type: 'Inspection', notes: 'Idle load drift alert — brake drag not reproduced.', alertConfirmed: false, costPhp: 0 },
].map((m) => ({ ...m, odometerKm: VEHICLES.find((v) => v.vehicleId === m.vehicleId)!.odometerKm - 400 })) as MaintenanceRecord[];

// ---------------------------------------------------------------------------
// 10. RentalRemittances (₱800 boundary, 7 days)
// ---------------------------------------------------------------------------
export const REMITTANCES: RentalRemittance[] = days.flatMap((date) =>
  UNIT_IDS.map((vid, i) => {
    let status: RentalRemittance['status'] = 'Paid';
    if (vid === 'NT-015') status = 'Unrented';
    else if (vid === 'NT-012' && date >= days[5]) status = 'Downtime';
    else if (r() < 0.06) status = 'Partial';
    else if (r() < 0.03) status = 'Unpaid';
    const due = status === 'Unrented' || status === 'Downtime' ? 0 : 800;
    const paid = status === 'Paid' ? 800 : status === 'Partial' ? 500 : 0;
    return {
      remittanceId: `RR-${date}-${vid}`,
      vehicleId: vid,
      driverId: status === 'Unrented' ? null : driverCode(i + 1),
      date,
      boundaryDuePhp: due as 800 | 0,
      amountPaidPhp: paid,
      status,
    };
  }),
);

export const MOCK_DAYS = days;
