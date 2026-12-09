/**
 * Mock implementations of every /api/v2 endpoint, built from the seeded tables.
 * The real Express controllers should return byte-compatible JSON.
 */
import type {
  AuditorPayload, DriverAggregate, DriverProfilePayload, DriversPayload, KpiMetric,
  OverviewPayload, PowertrainTrendPoint, RegistryPayload, RoutesPayload, TripTelemetrySlice,
  VehicleHealthPayload,
} from '@/types/api';
import type { DriverCode, UnitId } from '@/types/domain';
import { CCS, FLEET } from '@/lib/thresholds';
import { scoreSeverity } from '@/lib/severity';
import {
  CONDITION_SCORES, CORRIDORS, DRIVERS, FORECAST_24H, MAINTENANCE_RECORDS, MOCK_DAYS, REMITTANCES,
  SCENARIO, SCENARIO_TRIPS, SUGGESTIONS, TODAY, TRIPS, UNIT_IDS, VEHICLES, ZONES, rng,
} from './fleet';
import { generateTripTelemetry } from './telemetry';

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const r2 = (v: number) => Math.round(v * 100) / 100;
const r1 = (v: number) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------------------
// View 1 — Overview
// ---------------------------------------------------------------------------
export function getOverview(): OverviewPayload {
  const units = UNIT_IDS.map((vehicleId) => {
    const trips = TRIPS.filter((t) => t.vehicleId === vehicleId);
    const rem = REMITTANCES.filter((x) => x.vehicleId === vehicleId);
    const due = rem.filter((x) => x.boundaryDuePhp > 0);
    const cs = CONDITION_SCORES.find((c) => c.vehicleId === vehicleId)!;
    const medianFci = r2(median(trips.map((t) => t.actualFci)));
    const remittanceRatePct = due.length ? r1((due.reduce((a, x) => a + x.amountPaidPhp, 0) / (due.length * FLEET.boundaryPhp)) * 100) : 0;
    const downtimeDays = rem.filter((x) => x.status === 'Downtime' || x.status === 'Unrented').length;
    const mobileUtilizationPct = trips.length ? r1((1 - trips.reduce((a, t) => a + t.stationaryMin, 0) / trips.reduce((a, t) => a + t.durationMin, 0)) * 100) : 0;
    const sF = Math.max(0, Math.min(100, 100 - (medianFci - 1) * 300));
    const sC = cs.ccs;
    const sU = Math.min(100, (trips.length / (MOCK_DAYS.length * 5)) * 100);
    const sR = remittanceRatePct * ((MOCK_DAYS.length - downtimeDays) / MOCK_DAYS.length);
    const ooi = r1(0.25 * sF + 0.25 * sC + 0.25 * sU + 0.25 * sR);
    return {
      row: {
        vehicleId,
        plateNo: VEHICLES.find((v) => v.vehicleId === vehicleId)!.plateNo,
        driverId: DRIVERS.find((d) => d.assignedVehicleId === vehicleId)?.driverId ?? null,
        weeklyOoi: ooi,
        medianFci,
        meanDailyCcs: cs.ccs,
        mobileUtilizationPct,
        remittanceRatePct,
        downtimeDays,
        status: cs.status === 'critical' ? 'critical' as const : scoreSeverity(ooi),
      },
      ooi: { vehicleId, ooi, sF: r1(sF / 4), sC: r1(sC / 4), sU: r1(sU / 4), sR: r1(sR / 4) },
    };
  });

  const fciByDay = MOCK_DAYS.map((date) => ({ date, medianFci: r2(median(TRIPS.filter((t) => t.shiftDate === date).map((t) => t.actualFci))) }));
  const today = fciByDay[fciByDay.length - 1].medianFci;
  const yday = fciByDay[fciByDay.length - 2].medianFci;
  const allDue = REMITTANCES.filter((x) => x.boundaryDuePhp > 0);

  const kpis: KpiMetric[] = [
    { id: 'ooi', label: 'Fleet Average OOI', value: r1(mean(units.map((u) => u.ooi.ooi))), unit: '/ 100', severity: scoreSeverity(mean(units.map((u) => u.ooi.ooi))) },
    { id: 'fci', label: 'Fleet Median FCI', value: today.toFixed(2), delta: { value: r1(((today - yday) / yday) * 100), unit: '%', label: 'vs yesterday', goodWhen: 'down' } },
    { id: 'idle', label: 'Avg Idle Duration', value: r1(mean(TRIPS.map((t) => t.stationaryMin)) * 4), unit: 'min / shift' },
    { id: 'boundary', label: '₱800 Boundary Collection', value: r1((allDue.reduce((a, x) => a + x.amountPaidPhp, 0) / (allDue.length * FLEET.boundaryPhp)) * 100), unit: '%' },
  ];

  return { kpis, ooiByUnit: units.map((u) => u.ooi), fciByDay, units: units.map((u) => u.row) };
}

// ---------------------------------------------------------------------------
// View 2 — Trip Anomaly Auditor (Hub)
// ---------------------------------------------------------------------------
export function getAuditor(fuelPricePhp: number = FLEET.defaultFuelPricePhp): AuditorPayload {
  const trips = TRIPS.filter((t) => t.shiftDate === TODAY).sort((a, b) => b.deviationPct - a.deviationPct);
  const flagged = trips.filter((t) => t.isAnomalous);
  const excessL = flagged.reduce((a, t) => a + (t.actualFuelL - t.expectedFuelL), 0);
  const idleL = trips.reduce((a, t) => a + t.stationaryMin * (0.8 / 60), 0);
  const kpis: KpiMetric[] = [
    { id: 'flagged', label: 'Flagged Anomalous Trips', value: flagged.length, unit: `of ${trips.length}`, severity: flagged.length ? 'critical' : 'good', hint: '> 15 % above LSTM expected fuel' },
    { id: 'fci', label: 'Fleet Actual vs Expected FCI', value: `${median(trips.map((t) => t.actualFci)).toFixed(2)} / ${median(trips.map((t) => t.expectedFci)).toFixed(2)}` },
    { id: 'excess', label: 'Est. Excess Fuel Cost', value: Math.round(excessL * fuelPricePhp), unit: 'PHP', hint: `${r2(excessL)} L × ₱${fuelPricePhp}/L` },
    { id: 'idleFuel', label: 'Stationary Idle Fuel', value: r1(idleL), unit: 'L' },
  ];
  return { kpis, trips, forecast24h: FORECAST_24H, suggestions: SUGGESTIONS, fuelPricePhp };
}

export function getTripTelemetry(tripId: string): TripTelemetrySlice {
  const trip = TRIPS.find((t) => t.tripId === tripId);
  if (!trip) throw new Error(`Trip ${tripId} not found`);
  return generateTripTelemetry(trip);
}

// ---------------------------------------------------------------------------
// View 3 — Driver Scorecard (Spoke 1)
// ---------------------------------------------------------------------------
export function getDrivers(): DriversPayload {
  const drivers: DriverAggregate[] = DRIVERS.filter((d) => d.active).map((d, i) => {
    const trips = TRIPS.filter((t) => t.driverId === d.driverId);
    const unit = VEHICLES.find((v) => v.vehicleId === d.assignedVehicleId);
    const rand = rng(1000 + i);
    const aggressive = d.driverId === SCENARIO.aggressive.driverId;
    const moderate = d.driverId === 'DRV-02' || d.driverId === 'DRV-09';
    const rawFci = r2(median(trips.map((t) => t.actualFci)));
    const normalizedFci = aggressive ? Math.max(1.19, rawFci) : moderate ? r2(1.08 + rand() * 0.04) : rawFci;
    const ecoScore = aggressive
      ? 49
      : moderate
        ? Math.round(66 + rand() * 9)
        : Math.round(Math.max(80, Math.min(96, 94 - Math.max(0, normalizedFci - 0.96) * 75 - rand() * 6)));
    const terminalQueueIdleL = r2(aggressive ? 1.92 : moderate ? 1.25 + rand() * 0.35 : 0.25 + rand() * 0.65);
    return {
      driverId: d.driverId,
      vehicleId: d.assignedVehicleId,
      unitBaselineLPer100km: unit?.fciBaselineLPer100km ?? 7.0,
      throttleThresholdPct: d.throttleThresholdPct,
      normalizedFci,
      ecoScore,
      avgRpm: Math.round(aggressive ? 2740 : moderate ? 2360 + rand() * 140 : 1860 + rand() * 310),
      ecoDisengagementsPer100km: r1(aggressive ? 14.2 : moderate ? 8.1 + rand() * 2.1 : 1.8 + rand() * 3.8),
      avgIdleMinPerShift: r1(aggressive ? 54.5 : 26 + rand() * 26),
      avgThrottlePct: r1(aggressive ? 38.4 : moderate ? 30.5 + rand() * 3 : 21 + rand() * 6.5),
      p95JerkMps3: r2(aggressive ? 4.82 : moderate ? 3.15 + rand() * 0.45 : 1.55 + rand() * 0.95),
      terminalQueueIdleL,
      terminalQueueStops: Math.max(1, Math.round(terminalQueueIdleL / 0.27)),
      congestionIdleL: r2(d.driverId === SCENARIO.gridlock.driverId ? 2.65 : 0.65 + rand() * 1.45),
      shifts: MOCK_DAYS.length,
      severity: scoreSeverity(ecoScore),
    };
  });
  const kpis: KpiMetric[] = [
    { id: 'rpm', label: 'Fleet Avg Engine RPM', value: Math.round(mean(drivers.map((d) => d.avgRpm))), unit: 'rpm' },
    { id: 'eco', label: 'Eco-Mode Disengagements', value: r1(mean(drivers.map((d) => d.ecoDisengagementsPer100km))), unit: '/ 100 km', hint: 'Throttle sustained above calibrated ride-along threshold for ≥ 2 s' },
    { id: 'idle', label: 'Avg Idle Duration', value: r1(mean(drivers.map((d) => d.avgIdleMinPerShift))), unit: 'min / shift' },
    { id: 'throttle', label: 'Avg Throttle / P95 Jerk', value: `${r1(mean(drivers.map((d) => d.avgThrottlePct)))}% · ${r2(mean(drivers.map((d) => d.p95JerkMps3)))}`, unit: 'm/s³' },
  ];
  return { kpis, drivers };
}

export function getDriverProfile(driverId: DriverCode): DriverProfilePayload {
  const rand = rng(hashCode(driverId));
  const driver = DRIVERS.find((d) => d.driverId === driverId);
  const threshold = driver?.throttleThresholdPct ?? 42;
  const aggressive = driverId === SCENARIO.aggressive.driverId;
  const moderate = driverId === 'DRV-02' || driverId === 'DRV-09';
  const bins = ['<1000', '1000–1500', '1500–2000', '2000–2500', '2500–3000', '3000–3500', '3500–4000', '>4000'];
  const peak = aggressive ? 4.4 : moderate ? 3.2 : 2.1;
  const driverTrips = TRIPS.filter((t) => t.driverId === driverId && t.shiftDate === TODAY);
  const fallbackTripId = TRIPS.find((t) => t.driverId === driverId)?.tripId ?? '';
  const eventCount = aggressive ? 11 : moderate ? 6 : 3;
  return {
    driverId,
    throttleThresholdPct: threshold,
    rpmHistogram: bins.map((bin, i) => ({
      bin,
      seconds: Math.round(3800 * Math.exp(-((i - peak) ** 2) / 2.2) * (0.85 + rand() * 0.3)),
      highRpm: i >= 5, // ≥ 3000 RPM bins
    })),
    events: Array.from({ length: eventCount }, (_, i) => {
      const tripRef =
        driverTrips.find((t) => t.isAnomalous) ??
        driverTrips[i % Math.max(1, driverTrips.length)];
      return {
        eventId: `EV-${driverId}-${i + 1}`,
        tripId: tripRef?.tripId ?? fallbackTripId,
        t: `${TODAY}T${String(7 + (i % 12)).padStart(2, '0')}:${String(Math.floor(rand() * 59)).padStart(2, '0')}:00+08:00`,
        durationSec: Math.round(2 + rand() * (aggressive ? 7 : 3)),
        peakThrottlePct: Math.round(aggressive ? Math.max(threshold + 14, 62 + rand() * 30) : threshold + 4 + rand() * 12),
        peakJerkMps3: r2(aggressive ? 3.5 + rand() * 2.8 : 1.6 + rand() * 1.3),
        speedKph: Math.round(22 + rand() * 58),
        locationLabel: ['SLEX Mayapa on-ramp', 'Chipeco Ave (Calamba)', 'National Hwy Real', 'Turbina interchange', 'Southwoods feeder'][i % 5],
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// View 4 — Vehicle Health (Spoke 2)
// ---------------------------------------------------------------------------
export function getVehicleHealth(): VehicleHealthPayload {
  const projections = CONDITION_SCORES.map((c) => {
    const kmPerDay = 160;
    const daysToOilChange = Math.round((CCS.oilChangeIntervalKm - c.raw.kmSinceOilChange) / kmPerDay);
    const slope = c.vehicleId === SCENARIO.thermostat.vehicleId ? -2.1 : c.vehicleId === 'NT-006' ? -1.2 : -0.3;
    const daysToCcsCritical = c.ccs < CCS.attention ? 0 : Math.round((c.ccs - CCS.attention) / -slope);
    return { vehicleId: c.vehicleId, daysToOilChange, daysToCcsCritical: daysToCcsCritical > 60 ? null : daysToCcsCritical };
  });
  const dtcCount = CONDITION_SCORES.reduce((a, c) => a + c.storedDtcs.length, 0);
  const within7 = projections.filter((p) => p.daysToOilChange <= CCS.projectionWarnDays || (p.daysToCcsCritical ?? 99) <= CCS.projectionWarnDays).length;
  const confirmed = MAINTENANCE_RECORDS.filter((m) => m.alertConfirmed !== null);
  const dist = { good: 0, caution: 0, critical: 0 };
  CONDITION_SCORES.forEach((c) => dist[c.status]++);
  const kpis: KpiMetric[] = [
    { id: 'ccsDist', label: 'Fleet CCS Distribution', value: `${dist.good} / ${dist.caution} / ${dist.critical}`, hint: 'Good ≥ 80 · Needs Attention 60–79 · Critical < 60 / DTC / > 10,000 km' },
    { id: 'dtc', label: 'Active DTCs', value: dtcCount, severity: dtcCount ? 'critical' : 'good' },
    { id: 'within7', label: 'Units ≤ 7 Days to Service/Critical', value: within7, severity: within7 ? 'caution' : 'good' },
    { id: 'confirm', label: 'Alert Confirmation Rate', value: r1((confirmed.filter((m) => m.alertConfirmed).length / Math.max(1, confirmed.length)) * 100), unit: '%' },
  ];
  const unitMeta = Object.fromEntries(
    VEHICLES.map((v) => [
      v.vehicleId,
      {
        plateNo: v.plateNo,
        odometerKm: v.odometerKm,
        idleLoadBaselinePct: v.idleLoadBaselinePct,
        driverId: DRIVERS.find((d) => d.assignedVehicleId === v.vehicleId)?.driverId ?? null,
      },
    ]),
  ) as VehicleHealthPayload['unitMeta'];
  return { kpis, scores: CONDITION_SCORES, projections, records: MAINTENANCE_RECORDS, unitMeta };
}

export function getPowertrainTrends(vehicleId: UnitId): PowertrainTrendPoint[] {
  const rand = rng(hashCode(vehicleId));
  const cs = CONDITION_SCORES.find((c) => c.vehicleId === vehicleId)!;
  return Array.from({ length: 7 * 24 }, (_, h) => {
    const moving = h % 24 >= 6 && h % 24 <= 21;
    return {
      t: new Date(new Date(`${MOCK_DAYS[0]}T00:00:00+08:00`).getTime() + h * 3_600_000).toISOString(),
      fuelFlowLph: r2(moving ? 2.4 + rand() * 1.6 : 0.8 + rand() * 0.1),
      mafGps: r1(moving ? 7 + rand() * 5 : 2.5 + rand() * 0.3),
      loadIdlePct: moving ? null : r1(cs.raw.idleLoadMedianPct + (rand() - 0.5) * 3),
      loadMovingPct: moving ? r1(38 + rand() * 14) : null,
      stftPct: r1(cs.raw.fuelTrimCombinedPct * 0.4 + (rand() - 0.5) * 4),
      ltftPct: r1(cs.raw.fuelTrimCombinedPct * 0.6),
      coolantC: r1(moving ? cs.raw.coolantWarmMedianC + (rand() - 0.5) * 2 : 32),
      voltage: r2(moving ? cs.raw.runningVoltageMedian + (rand() - 0.5) * 0.2 : 12.6),
    };
  });
}

// ---------------------------------------------------------------------------
// View 5 — Route & Congestion (Spoke 3)
// ---------------------------------------------------------------------------
export function getRoutes(): RoutesPayload {
  const rand = rng(55);
  const today = TRIPS.filter((t) => t.shiftDate === TODAY);
  const variance = mean(today.map((t) => (t.stationaryMin / t.durationMin) * 100 * 0.9));
  const congestion = ZONES.filter((z) => z.kind === 'congestion');
  const heat: RoutesPayload['heat'] = congestion.flatMap((z) =>
    Array.from({ length: 18 }, () => [
      z.center[0] + (rand() - 0.5) * 0.0085,
      z.center[1] + (rand() - 0.5) * 0.0085,
      z.zoneId === 'PANSOL' ? 0.92 : z.zoneId === 'MAYAPA' ? 0.78 : 0.45 + rand() * 0.35,
    ] as [number, number, number]),
  );

  const zoneHitCounts = {
    PANSOL: TRIPS.filter((t) => t.corridorId === 'CALAMBA-LOS_BANOS_NATL_HWY').length,
    BUKAL: Math.round(TRIPS.filter((t) => t.corridorId === 'CALAMBA-LOS_BANOS_NATL_HWY').length * 0.85),
    LOS_BANOS: Math.round(TRIPS.filter((t) => t.corridorId === 'CALAMBA-LOS_BANOS_NATL_HWY').length * 0.72),
    TURBINA: TRIPS.filter((t) => t.corridorId === 'INTRA_CALAMBA').length,
    MAYAPA: TRIPS.filter((t) => t.corridorId.includes('SLEX')).length,
    SM_CALAMBA: TRIPS.length,
    SOUTHWOODS: TRIPS.filter((t) => t.corridorId.includes('SOUTHWOODS')).length,
  };
  const activeCongestionHits =
    zoneHitCounts.PANSOL + zoneHitCounts.BUKAL + zoneHitCounts.LOS_BANOS + zoneHitCounts.TURBINA + zoneHitCounts.MAYAPA;

  const kpis: KpiMetric[] = [
    { id: 'variance', label: 'Avg Route Variance', value: r1(variance), unit: '% delay', severity: variance > 18 ? 'caution' : 'good' },
    { id: 'hits', label: 'Active Congestion Buffer Hits', value: activeCongestionHits, unit: '500 m zones (7d)' },
    { id: 'sa', label: 'Stationary Activity Share', value: r1(mean(today.map((t) => (t.stationaryMin / t.durationMin) * 100))), unit: '%' },
  ];

  const corridors = (Object.keys(CORRIDORS) as (keyof typeof CORRIDORS)[]).map((corridorId) => {
    const ts = TRIPS.filter((t) => t.corridorId === corridorId);
    const avgFuelL = r2(mean(ts.map((t) => t.actualFuelL)));
    return {
      corridorId,
      label: CORRIDORS[corridorId].label,
      distanceKm: r1(mean(ts.map((t) => t.distanceKm))),
      durationMin: r1(mean(ts.map((t) => t.durationMin))),
      stationaryMin: r1(mean(ts.map((t) => t.stationaryMin))),
      avgFuelL,
      fuelCostPhp: Math.round(avgFuelL * FLEET.defaultFuelPricePhp),
      tollPhp: CORRIDORS[corridorId].toll,
    };
  });

  const segmentDefs: { way: number; road: string; len: number; grad: number; spd: number; dwell: number; zone: RoutesPayload['segments'][number]['zoneId']; fuel: number }[] = [
    { way: 100201, road: 'National Hwy — Pansol Hot Springs', len: 1850, grad: 0.4, spd: 8, dwell: 685, zone: 'PANSOL', fuel: 0.19 },
    { way: 100202, road: 'National Hwy — Bukal Junction', len: 1620, grad: 0.9, spd: 12, dwell: 410, zone: 'BUKAL', fuel: 0.15 },
    { way: 100203, road: 'National Hwy — Los Baños (UPLB Gate)', len: 1480, grad: 1.6, spd: 14, dwell: 325, zone: 'LOS_BANOS', fuel: 0.14 },
    { way: 100204, road: 'Mayapa SLEX Northbound Feeder', len: 2150, grad: 1.2, spd: 16, dwell: 290, zone: 'MAYAPA', fuel: 0.13 },
    { way: 100205, road: 'Turbina Transit Interchange Loop', len: 1340, grad: 0.6, spd: 15, dwell: 245, zone: 'TURBINA', fuel: 0.13 },
    { way: 100206, road: 'Chipeco Ave (Calamba Proper)', len: 1790, grad: -0.2, spd: 28, dwell: 42, zone: null, fuel: 0.08 },
    { way: 100207, road: 'National Hwy — Real Crossing', len: 1520, grad: 0.3, spd: 31, dwell: 25, zone: null, fuel: 0.08 },
    { way: 100208, road: 'SLEX Calamba → Cabuyao Mainline', len: 6400, grad: 0.2, spd: 76, dwell: 0, zone: null, fuel: 0.06 },
    { way: 100209, road: 'SLEX Sta. Rosa → Southwoods Exit', len: 5250, grad: -0.4, spd: 72, dwell: 18, zone: null, fuel: 0.06 },
  ];

  const segments = segmentDefs.map((s, i) => ({
    segmentId: `SEG-${String(i + 1).padStart(2, '0')}`,
    osmWayId: s.way,
    roadName: s.road,
    lengthM: s.len,
    gradientPct: s.grad,
    histSpeedKph: s.spd,
    stationaryDwellSec: s.dwell,
    activity: (s.dwell >= 30 && s.zone ? 'SA' : 'MA') as 'SA' | 'MA',
    zoneId: s.zone,
    fuelLPerKm: s.fuel,
  }));

  const unitStatuses = VEHICLES.map((v) => ({
    vehicleId: v.vehicleId,
    status: v.status,
    tripCount: TRIPS.filter((t) => t.vehicleId === v.vehicleId).length,
  }));

  // Include recent trips across the 7-day window (always including the 3 scenario trips)
  const featured = [SCENARIO_TRIPS.gridlock, SCENARIO_TRIPS.aggressive, SCENARIO_TRIPS.thermostat];
  const rest = TRIPS.filter((t) => !featured.some((f) => f.tripId === t.tripId)).slice(-45);
  const trajectories = [...featured, ...rest].map((t) => ({
    tripId: t.tripId,
    vehicleId: t.vehicleId,
    corridorId: t.corridorId,
    date: t.shiftDate,
    stationarySharePct: r1((t.stationaryMin / Math.max(1, t.durationMin)) * 100),
    deviationPct: t.deviationPct,
    path: CORRIDORS[t.corridorId].waypoints,
  }));

  return {
    kpis,
    zones: ZONES,
    zoneHitCounts,
    trajectories,
    heat,
    segments,
    corridors,
    unitStatuses,
    dateBounds: { min: MOCK_DAYS[0], max: MOCK_DAYS[MOCK_DAYS.length - 1] },
    defaultCrossValTripId: SCENARIO_TRIPS.gridlock.tripId,
    avgRouteVariancePct: r1(variance),
  };
}

// ---------------------------------------------------------------------------
// View 6 — Registry
// ---------------------------------------------------------------------------
export function getRegistry(): RegistryPayload {
  return {
    drivers: DRIVERS,
    vehicles: VEHICLES,
    remittances: REMITTANCES,
    auditLogs: [
      { logId: 3, at: `${TODAY}T07:42:00+08:00`, actor: 'ops.manager', action: 'SHIFT_LOG_UPLOAD', details: 'NT-004 Torque Pro CSV (shift 2026-12-08)' },
      { logId: 2, at: `${TODAY}T07:15:00+08:00`, actor: 'ops.manager', action: 'MAINTENANCE_ENTRY', details: 'MR-101 NT-012 DTC P0171 confirmed' },
      { logId: 1, at: `${TODAY}T06:58:00+08:00`, actor: 'system', action: 'LSTM_FORECAST', details: 'lstm-v1.3 24 h fleet forecast generated' },
    ],
  };
}

function hashCode(s: string) {
  return [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 11);
}
