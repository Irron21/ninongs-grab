import type { DriverCode, UnitId, ZoneId } from '@/types/domain';

/**
 * Cross-module drill-down links. Every Hub → Spoke pivot goes through here so
 * deep-link URLs stay consistent and shareable.
 */
export const links = {
  overview: () => '/overview',
  auditor: () => '/auditor',
  trip: (tripId: string, tab?: 'driver' | 'engine' | 'route') => `/auditor/trips/${tripId}${tab ? `?tab=${tab}` : ''}`,
  driver: (driverId?: DriverCode) => (driverId ? `/drivers/${driverId}` : '/drivers'),
  vehicle: (vehicleId?: UnitId) => (vehicleId ? `/vehicles/${vehicleId}` : '/vehicles'),
  routes: (q: { unit?: UnitId; zone?: ZoneId; tripId?: string } = {}) => {
    const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `/routes${p.size ? `?${p}` : ''}`;
  },
  registry: (tab: 'drivers' | 'units' | 'remittances' | 'audit' = 'units') => `/registry/${tab}`,
};
