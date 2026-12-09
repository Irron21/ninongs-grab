import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import api from '@utils/api';
import AppShell from './AppShell';
import { SettingsProvider, type SessionUser } from './SettingsContext';
import { RouteError, ViewLoading } from '@/components/ui/States';

// Each view is its own chunk — Tier 3 telemetry code never loads until needed.
const OverviewView = lazy(() => import('@/modules/overview/OverviewView'));
const AuditorView = lazy(() => import('@/modules/auditor/AuditorView'));
const TripInvestigationDrawer = lazy(() => import('@/modules/auditor/TripInvestigationDrawer'));
const DriverScorecardView = lazy(() => import('@/modules/drivers/DriverScorecardView'));
const VehicleHealthView = lazy(() => import('@/modules/vehicles/VehicleHealthView'));
const RouteCongestionView = lazy(() => import('@/modules/routes/RouteCongestionView'));
const RegistryView = lazy(() => import('@/modules/registry/RegistryView'));

const s = (node: ReactNode) => <Suspense fallback={<ViewLoading />}>{node}</Suspense>;

/**
 * Route map
 * ─────────────────────────────────────────────────────────────────────────
 *  /overview                         View 1  KPI & OOI Overview
 *  /auditor                          View 2  Trip Anomaly Auditor (Hub)
 *  /auditor/trips/:tripId?tab=…      └ Tier 3 Single-Trip Investigation Drawer
 *  /drivers/:driverId?               View 3  Driver Eco-Driving Scorecard
 *  /vehicles/:vehicleId?             View 4  Vehicle Engine & Car Condition
 *  /routes?unit=&zone=&tripId=       View 5  Route & Congestion Analysis
 *  /registry/:tab?                   View 6  Rental Returns & Fleet Registry
 */
function buildRouter() {
  return createBrowserRouter([
    {
      path: '/',
      element: <AppShell />,
      errorElement: <RouteError />,
      children: [
        { index: true, element: <Navigate to="/overview" replace /> },
        { path: 'overview', element: s(<OverviewView />) },
        {
          path: 'auditor',
          element: s(<AuditorView />),
          children: [{ path: 'trips/:tripId', element: s(<TripInvestigationDrawer />) }],
        },
        { path: 'drivers/:driverId?', element: s(<DriverScorecardView />) },
        { path: 'vehicles/:vehicleId?', element: s(<VehicleHealthView />) },
        { path: 'routes', element: s(<RouteCongestionView />) },
        { path: 'registry/:tab?', element: s(<RegistryView />) },
        { path: '*', element: <Navigate to="/overview" replace /> },
      ],
    },
  ]);
}

const IDLE_TIMEOUT_MS = 60 * 60 * 1000;

export default function AppRouter(props: { user: SessionUser | null; token: string | null; onLogout: () => void }) {
  const router = useMemo(buildRouter, []);
  const { token, onLogout } = props;
  const lastActivityRef = useRef(0);

  const handleLogout = useCallback(async () => {
    try {
      await api.post('/logout', {}, token ? { headers: { Authorization: `Bearer ${token}` } } : {});
    } catch {
      /* best-effort */
    } finally {
      onLogout();
    }
  }, [token, onLogout]);

  useEffect(() => {
    lastActivityRef.current = Date.now();
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const;
    const touch = () => { lastActivityRef.current = Date.now(); };
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    const id = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) void handleLogout();
    }, 60_000);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.clearInterval(id);
    };
  }, [handleLogout]);

  return (
    <SettingsProvider user={props.user} token={token} onLogout={handleLogout}>
      <RouterProvider router={router} />
    </SettingsProvider>
  );
}
