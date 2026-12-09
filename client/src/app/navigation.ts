import type { LucideIcon } from 'lucide-react';
import { ClipboardList, Gauge, LayoutDashboard, Route, ScanSearch, Wrench } from 'lucide-react';

export type NavRole = 'summary' | 'hub' | 'spoke' | 'registry';

export interface NavItem {
  id: 'overview' | 'auditor' | 'drivers' | 'vehicles' | 'routes' | 'registry';
  path: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  role: NavRole;
  /** The single question this view answers — shown as the header subtitle. */
  question: string;
}

/** The 6 left-rail destinations, in rail order. */
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview', path: '/overview', label: 'KPI & OOI Overview', shortLabel: 'Overview',
    icon: LayoutDashboard, role: 'summary',
    question: 'How is the fleet performing this week?',
  },
  {
    id: 'auditor', path: '/auditor', label: 'Trip Anomaly Auditor', shortLabel: 'Auditor',
    icon: ScanSearch, role: 'hub',
    question: 'Did this completed trip consume abnormal fuel (> 15 % above the LSTM baseline)?',
  },
  {
    id: 'drivers', path: '/drivers', label: 'Driver Eco-Driving Scorecard', shortLabel: 'Drivers',
    icon: Gauge, role: 'spoke',
    question: 'Is aggressive driving behind the excess fuel?',
  },
  {
    id: 'vehicles', path: '/vehicles', label: 'Vehicle Engine & Car Condition', shortLabel: 'Engine',
    icon: Wrench, role: 'spoke',
    question: 'Is a mechanical fault behind the excess fuel?',
  },
  {
    id: 'routes', path: '/routes', label: 'Route & Congestion Analysis', shortLabel: 'Routes',
    icon: Route, role: 'spoke',
    question: 'Is traffic gridlock behind the excess fuel?',
  },
  {
    id: 'registry', path: '/registry', label: 'Rental Returns & Fleet Registry', shortLabel: 'Registry',
    icon: ClipboardList, role: 'registry',
    question: 'Who is driving what, and is the ₱800 boundary being remitted?',
  },
];

export const ROLE_LABEL: Record<NavRole, string> = {
  summary: 'Executive Summary',
  hub: 'Detection Hub',
  spoke: 'Diagnostic Spoke',
  registry: 'Registry',
};
