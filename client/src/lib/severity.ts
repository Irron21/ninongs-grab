import type { CcsSubscores, Severity } from '@/types/domain';
import { ANOMALY_THRESHOLD_PCT, CCS } from './thresholds';

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  caution: 'Needs Attention',
  good: 'Good',
};

/** CCS → severity, applying DTC and past-10,000-km overrides. */
export function ccsSeverity(ccs: number, opts: { hasDtc?: boolean; kmSinceOilChange?: number } = {}): Severity {
  if (opts.hasDtc) return 'critical';
  if ((opts.kmSinceOilChange ?? 0) > CCS.oilChangeIntervalKm) return 'critical';
  if (ccs >= CCS.good) return 'good';
  if (ccs >= CCS.attention) return 'caution';
  return 'critical';
}

/** Trip deviation → severity (red only above the 15 % anomaly rule). */
export function deviationSeverity(deviationPct: number): Severity {
  if (deviationPct > ANOMALY_THRESHOLD_PCT) return 'critical';
  if (deviationPct > ANOMALY_THRESHOLD_PCT / 2) return 'caution';
  return 'good';
}

/** Generic 0–100 score → severity (OOI, Eco score). */
export function scoreSeverity(score: number): Severity {
  if (score >= CCS.good) return 'good';
  if (score >= CCS.attention) return 'caution';
  return 'critical';
}

/** CCS = 100 × mean(s1…s7), but any DTC (s4 = 0) forces critical status. */
export function computeCcs(s: CcsSubscores): number {
  const vals = [s.s1Coolant, s.s2FuelTrim, s.s3Voltage, s.s4Dtc, s.s5IdleLoad, s.s6FuelDeviation, s.s7ServiceInterval];
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100);
}
