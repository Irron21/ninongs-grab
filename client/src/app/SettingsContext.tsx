import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { FLEET } from '@/lib/thresholds';

export interface SessionUser {
  fullName?: string;
  firstName?: string;
  role?: string;
}

interface SettingsValue {
  user: SessionUser | null;
  token: string | null;
  onLogout: () => void;
  /** Global gasoline price (PHP/L) grounding every fuel-cost estimate. */
  fuelPricePhp: number;
  setFuelPricePhp: (v: number) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);
const KEY = 'ninongs_fuel_price_php';

export function SettingsProvider(props: { user: SessionUser | null; token: string | null; onLogout: () => void; children: ReactNode }) {
  const [fuelPricePhp, setRaw] = useState<number>(() => {
    const saved = Number(localStorage.getItem(KEY));
    return Number.isFinite(saved) && saved > 0 ? saved : FLEET.defaultFuelPricePhp;
  });
  const setFuelPricePhp = useCallback((v: number) => {
    const val = Math.max(30, Math.min(200, Number(v) || FLEET.defaultFuelPricePhp));
    setRaw(val);
    localStorage.setItem(KEY, String(val));
  }, []);
  const value = useMemo(
    () => ({ user: props.user, token: props.token, onLogout: props.onLogout, fuelPricePhp, setFuelPricePhp }),
    [props.user, props.token, props.onLogout, fuelPricePhp, setFuelPricePhp],
  );
  return <SettingsContext.Provider value={value}>{props.children}</SettingsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
