/**
 * Typed API facade. Each function maps 1:1 to an Express /api/v2 route.
 * When VITE_USE_MOCKS !== 'false' (default during the rebuild) the seeded mock
 * implementations are returned with a small artificial latency.
 */
import api from '@utils/api';
import type {
  AuditorPayload, DriverProfilePayload, DriversPayload, OverviewPayload, PowertrainTrendPoint,
  RegistryPayload, RoutesPayload, TripTelemetrySlice, VehicleHealthPayload,
} from '@/types/api';
import type { DriverCode, UnitId } from '@/types/domain';

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';

async function viaMock<T>(load: () => Promise<T>, latencyMs = 250): Promise<T> {
  const [data] = await Promise.all([load(), new Promise((r) => setTimeout(r, latencyMs))]);
  return data;
}

const mocks = () => import('@/mocks/endpoints'); // code-split: mocks never ship when disabled

async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const res = await api.get<T>(`/v2${url}`, { params });
  return res.data;
}

export const fleetApi = {
  overview: () => (USE_MOCKS ? viaMock(async () => (await mocks()).getOverview()) : get<OverviewPayload>('/overview')),

  auditor: (fuelPricePhp: number) =>
    USE_MOCKS ? viaMock(async () => (await mocks()).getAuditor(fuelPricePhp)) : get<AuditorPayload>('/auditor', { fuelPricePhp }),

  /** Tier 3 — 1 Hz slice, fetched ONLY when the investigation drawer opens. */
  tripTelemetry: (tripId: string) =>
    USE_MOCKS ? viaMock(async () => (await mocks()).getTripTelemetry(tripId), 400) : get<TripTelemetrySlice>(`/trips/${tripId}/telemetry`),

  drivers: () => (USE_MOCKS ? viaMock(async () => (await mocks()).getDrivers()) : get<DriversPayload>('/drivers')),
  driverProfile: (driverId: DriverCode) =>
    USE_MOCKS ? viaMock(async () => (await mocks()).getDriverProfile(driverId)) : get<DriverProfilePayload>(`/drivers/${driverId}/profile`),

  vehicleHealth: () => (USE_MOCKS ? viaMock(async () => (await mocks()).getVehicleHealth()) : get<VehicleHealthPayload>('/vehicles/health')),
  powertrainTrends: (vehicleId: UnitId) =>
    USE_MOCKS ? viaMock(async () => (await mocks()).getPowertrainTrends(vehicleId)) : get<PowertrainTrendPoint[]>(`/vehicles/${vehicleId}/trends`, { days: 7 }),

  routes: () => (USE_MOCKS ? viaMock(async () => (await mocks()).getRoutes()) : get<RoutesPayload>('/routes')),
  registry: () => (USE_MOCKS ? viaMock(async () => (await mocks()).getRegistry()) : get<RegistryPayload>('/registry')),
};
