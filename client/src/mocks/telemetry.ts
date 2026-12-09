/**
 * On-demand 1 Hz telemetry + GPS slice generator for a single trip.
 * Mirrors GET /api/v2/trips/:tripId/telemetry (VehicleTelemetryLog ⨝ GPSRouteLog).
 */
import type { GpsRouteSample, Trip, VehicleTelemetrySample, ZoneId } from '@/types/domain';
import type { TripTelemetrySlice } from '@/types/api';
import { haversineM, pointAlong } from '@/lib/geo';
import { ROUTE } from '@/lib/thresholds';
import { CORRIDORS, DRIVERS, SCENARIO, VEHICLES, ZONES, rng } from './fleet';

const CRUISE: Record<Trip['corridorId'], number> = {
  'SM_CALAMBA-SOUTHWOODS_SLEX': 82,
  'SM_CALAMBA-SOUTHWOODS_NATL_HWY': 46,
  'CALAMBA-LOS_BANOS_NATL_HWY': 44,
  'CALAMBA-STA_ROSA_SLEX': 78,
  INTRA_CALAMBA: 32,
};

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

export function generateTripTelemetry(trip: Trip): TripTelemetrySlice {
  const rand = rng(hash(trip.tripId));
  const path = CORRIDORS[trip.corridorId].waypoints;
  const totalM = trip.distanceKm * 1000;
  const cruise = CRUISE[trip.corridorId];
  const aggressive = trip.vehicleId === SCENARIO.aggressive.vehicleId;
  const thermostat = trip.vehicleId === SCENARIO.thermostat.vehicleId;
  const gridlock = trip.attribution.traffic === 'critical';
  const threshold = DRIVERS.find((d) => d.driverId === trip.driverId)?.throttleThresholdPct ?? 42;
  const idleLoadBaseline = VEHICLES.find((v) => v.vehicleId === trip.vehicleId)?.idleLoadBaselinePct ?? 22;
  const t0 = new Date(trip.startedAt).getTime();

  const telemetry: VehicleTelemetrySample[] = [];
  const route: GpsRouteSample[] = [];
  const zonesHit = new Set<ZoneId>();

  let dist = 0;
  let speed = 0;
  let prevAccel = 0;
  let stopTimer = 0;
  let overThrottleSec = 0;
  let coolant = thermostat ? 62 : 70;
  const maxSec = trip.durationMin * 60 * 1.6 + 600;

  for (let tSec = 0; dist < totalM && tSec < maxSec; tSec++) {
    const p = dist / totalM;
    const { pos, bearing } = pointAlong(path, p);

    // Which 500 m zone (if any) are we inside?
    const zone = ZONES.find((z) => haversineM(pos, z.center) <= z.radiusM);
    if (zone) zonesHit.add(zone.zoneId);
    const inCongestion = zone?.kind === 'congestion';

    // Target speed profile
    let target = cruise * (0.85 + 0.3 * rand());
    if (p < 0.03 || p > 0.97) target = Math.min(target, 25);
    if (inCongestion) target *= gridlock ? 0.12 : 0.55;

    // Random stops (traffic lights / gridlock stop-and-go)
    if (stopTimer > 0) { target = 0; stopTimer--; }
    else if (rand() < (inCongestion && gridlock ? 0.03 : 0.004)) stopTimer = Math.round(gridlock && inCongestion ? 40 + rand() * 80 : 10 + rand() * 30);

    const maxAccel = aggressive ? 3.4 : 1.7; // km/h per second
    const accel = Math.max(-6, Math.min(maxAccel * (0.6 + rand() * 0.6), target - speed));
    speed = Math.max(0, speed + accel + (rand() - 0.5) * (aggressive ? 2 : 0.8));
    if (target === 0 && speed < 3) speed = 0;

    const accelMs2 = accel / 3.6;
    const jerk = Math.abs(accelMs2 - prevAccel / 3.6);
    prevAccel = accel;

    const throttle = Math.min(100, speed === 0 ? 0 : 12 + Math.max(0, accel) * (aggressive ? 22 : 11) + speed * 0.18 + rand() * 4);
    overThrottleSec = throttle > threshold ? overThrottleSec + 1 : 0;
    const rpm = speed === 0 ? 720 + rand() * 60 : Math.min(6200, 1100 + speed * 22 + throttle * (aggressive ? 28 : 14));
    const load = speed === 0 ? 21 + rand() * 4 : Math.min(95, 25 + throttle * 0.6);
    const maf = speed === 0 ? 2.4 + rand() * 0.4 : 3 + throttle * 0.32 + speed * 0.05;
    const fuelFlow = speed === 0 ? 0.75 + rand() * 0.12 : maf * 0.33 * (thermostat ? 1.18 : 1);

    // Coolant warm-up: normal → ~90 °C, stuck-open thermostat plateaus ~74 °C
    const coolantTarget = thermostat ? 74 + rand() : 89 + rand() * 3;
    coolant += (coolantTarget - coolant) * 0.01;

    dist += (speed / 3.6);
    const iso = new Date(t0 + tSec * 1000).toISOString();

    telemetry.push({
      tripId: trip.tripId,
      vehicleId: trip.vehicleId,
      t: iso,
      tSec,
      obdSpeedKph: round1(speed),
      rpm: Math.round(rpm),
      throttlePct: round1(throttle),
      engineLoadPct: round1(load),
      mafGps: round1(maf),
      fuelFlowLph: Math.round(fuelFlow * 100) / 100,
      coolantC: round1(coolant),
      stftPct: round1((thermostat ? 4 : 0) + (rand() - 0.5) * 6),
      ltftPct: round1(thermostat ? 5.5 : 1.5 + (rand() - 0.5)),
      moduleVoltage: Math.round((13.9 + (rand() - 0.5) * 0.3) * 100) / 100,
      jerkMps3: Math.round(jerk * 100) / 100,
      ecoModeDisengaged: overThrottleSec >= 2,
    });

    const multipath = rand() < 0.01;
    route.push({
      tripId: trip.tripId,
      tSec,
      lat: pos[0],
      lng: pos[1],
      gpsSpeedKph: round1(multipath ? speed + 25 + rand() * 30 : speed + (rand() - 0.5) * 3),
      altitudeM: Math.round(18 + 22 * Math.sin(p * Math.PI * 2) + (trip.corridorId.includes('LOS_BANOS') ? p * 25 : 0)),
      bearingDeg: Math.round(bearing),
      hdopM: multipath ? 18 : 3 + rand() * 2,
      osmWayId: 100000 + Math.floor(p * 40),
      activity: speed < ROUTE.stationarySpeedKph ? 'SA' : 'MA',
      zoneId: zone?.zoneId ?? null,
    });
  }

  // Post-pass: Stationary Activity (SA) requires OBD speed < 2 km/h sustained for >= 30 s.
  let runStart = -1;
  for (let i = 0; i <= telemetry.length; i++) {
    const lowSpeed = i < telemetry.length && telemetry[i].obdSpeedKph < ROUTE.stationarySpeedKph;
    if (lowSpeed && runStart === -1) {
      runStart = i;
    } else if (!lowSpeed && runStart !== -1) {
      const isSa = i - runStart >= ROUTE.stationaryMinSec;
      for (let k = runStart; k < i; k++) route[k].activity = isSa ? 'SA' : 'MA';
      runStart = -1;
    }
  }

  return {
    trip,
    telemetry,
    route,
    zonesHit: [...zonesHit],
    zones: ZONES,
    driverThrottleThresholdPct: threshold,
    vehicleIdleLoadBaselinePct: idleLoadBaseline,
  };
}

const round1 = (v: number) => Math.round(v * 10) / 10;
