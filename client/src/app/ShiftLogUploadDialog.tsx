import { useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileUp, Loader2, X } from 'lucide-react';
import { links } from '@/lib/links';
import type { UnitId } from '@/types/domain';

const UNITS: UnitId[] = Array.from({ length: 15 }, (_, i) => `NT-${String(i + 1).padStart(3, '0')}` as UnitId);

const SAMPLE_SHIFTS = [
  {
    id: 'sample-aggressive',
    label: 'NT-004 · DRV-04 — SM Calamba → Southwoods (SLEX, +24.3% fuel anomaly)',
    unit: 'NT-004' as UnitId,
    tripId: 'T-20261209-NT004-09',
    tab: 'driver' as const,
    rows: 1940,
  },
  {
    id: 'sample-thermostat',
    label: 'NT-007 · DRV-07 — Intra-Calamba Loop (74 °C coolant plateau, no DTC)',
    unit: 'NT-007' as UnitId,
    tripId: 'T-20261209-NT007-09',
    tab: 'engine' as const,
    rows: 1120,
  },
  {
    id: 'sample-gridlock',
    label: 'NT-011 · DRV-11 — Calamba → Los Baños (Pansol 4–6 PM gridlock, +31.4%)',
    unit: 'NT-011' as UnitId,
    tripId: 'T-20261209-NT011-09',
    tab: 'route' as const,
    rows: 2680,
  },
];

const PIPELINE_STEPS = [
  'Validating 1 Hz Torque Pro OBD-II + GPS columns',
  'Map-matching trajectory to OSM & segmenting MA / SA (<2 km/h ≥30s)',
  'Running FastAPI LSTM baseline fuel forecast & 3-factor attribution',
];

export function ShiftLogUploadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [unit, setUnit] = useState<UnitId>('NT-004');
  const [fileName, setFileName] = useState<string | null>(null);
  const [sampleId, setSampleId] = useState<string>(SAMPLE_SHIFTS[0].id);
  const [stage, setStage] = useState<'idle' | 'running' | 'done'>('idle');
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedSample = SAMPLE_SHIFTS.find((s) => s.id === sampleId) ?? SAMPLE_SHIFTS[0];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setFileName(f ? f.name : null);
  };

  const handleRun = () => {
    setStage('running');
    setStepIdx(0);
    window.setTimeout(() => setStepIdx(1), 450);
    window.setTimeout(() => setStepIdx(2), 950);
    window.setTimeout(() => setStage('done'), 1450);
  };

  const handleResetAndClose = () => {
    setStage('idle');
    setStepIdx(0);
    onClose();
  };

  const handleOpenResult = () => {
    const target = fileName
      ? links.auditor()
      : links.trip(selectedSample.tripId, selectedSample.tab);
    handleResetAndClose();
    navigate(target);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="upload-title">
      <div className="absolute inset-0 bg-ink/40" onClick={handleResetAndClose} />
      <div className="relative w-full max-w-lg rounded-xl border border-line bg-surface p-6 shadow-xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          className="absolute right-3 top-3 rounded p-1 text-ink-muted hover:bg-canvas"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <h2 id="upload-title" className="text-base font-semibold text-ink">
          Upload Post-Shift Torque Pro Log
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Ingest a 1 Hz OBD-II + GPS CSV shift log (anonymized driver codes only) for LSTM baseline auditing.
        </p>

        {stage === 'idle' && (
          <div className="mt-4 space-y-4 text-xs">
            <label className="block">
              <span className="mb-1 block font-medium text-ink-muted">Toyota Vios Unit</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitId)}
                className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 font-medium text-ink outline-none focus:border-accent"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed border-line bg-canvas/50 px-4 py-6 text-center hover:border-accent/60">
              <FileUp size={24} className="text-ink-muted" />
              <span className="font-semibold text-ink">
                {fileName ? fileName : 'Choose Torque Pro .CSV file'}
              </span>
              <span className="text-[11px] text-ink-muted">1 Hz OBD-II (RPM, MAF, Fuel Flow, Coolant, STFT/LTFT) + GPS</span>
              <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
            </label>

            {!fileName && (
              <div>
                <span className="mb-1.5 block font-medium text-ink-muted">Or evaluate with a built-in diagnostic shift log:</span>
                <div className="space-y-1.5">
                  {SAMPLE_SHIFTS.map((s) => (
                    <label
                      key={s.id}
                      className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 ${
                        sampleId === s.id ? 'border-accent bg-accent-bg/50' : 'border-line bg-surface hover:bg-canvas'
                      }`}
                    >
                      <input
                        type="radio"
                        name="sample-shift"
                        checked={sampleId === s.id}
                        onChange={() => {
                          setSampleId(s.id);
                          setUnit(s.unit);
                        }}
                        className="mt-0.5 accent-accent"
                      />
                      <div>
                        <div className="font-medium text-ink">{s.label}</div>
                        <div className="text-[11px] text-ink-muted">{s.rows.toLocaleString()} 1 Hz telemetry rows</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-md border border-line px-3 py-1.5 font-medium text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRun}
                className="rounded-md bg-ink px-3.5 py-1.5 font-semibold text-white hover:bg-ink/90"
              >
                Process Shift Log
              </button>
            </div>
          </div>
        )}

        {stage === 'running' && (
          <div className="mt-5 space-y-2.5 py-4 text-xs">
            {PIPELINE_STEPS.map((label, idx) => {
              const done = idx < stepIdx;
              const active = idx === stepIdx;
              return (
                <div key={label} className="flex items-center gap-2.5">
                  {done ? (
                    <CheckCircle2 size={16} className="shrink-0 text-good" />
                  ) : active ? (
                    <Loader2 size={16} className="shrink-0 animate-spin text-accent" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-line" />
                  )}
                  <span className={active ? 'font-semibold text-ink' : done ? 'text-ink-muted' : 'text-ink-subtle'}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {stage === 'done' && (
          <div className="mt-5 space-y-4 text-xs">
            <div className="flex items-start gap-2.5 rounded-lg bg-good-bg p-3 text-good">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold">Shift log scored against LSTM baseline</div>
                <div className="mt-0.5 text-ink-muted">
                  Unit <strong className="text-ink">{unit}</strong> ready for 1 Hz forensic inspection in the Trip Anomaly Auditor.
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-md border border-line px-3 py-1.5 font-medium text-ink-muted hover:text-ink"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleOpenResult}
                className="inline-flex items-center gap-1 rounded-md bg-ink px-3.5 py-1.5 font-semibold text-white hover:bg-ink/90"
              >
                Inspect in Auditor Hub <ArrowRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
