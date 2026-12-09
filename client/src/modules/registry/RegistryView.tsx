import { useMemo, useState, type FormEvent } from 'react';
import { Link, NavLink, Navigate, useParams } from 'react-router-dom';
import { ArrowUpRight, Bluetooth, BluetoothOff, CheckCircle2, PlusCircle, Search } from 'lucide-react';
import { fleetApi } from '@/services/fleetApi';
import { useApiQuery } from '@/hooks/useApiQuery';
import { KpiStrip } from '@/components/ui/KpiCard';
import { SeverityBadge } from '@/components/ui/SeverityBadge';
import { ErrorPanel } from '@/components/ui/States';
import { Panel, ViewScaffold } from '@/components/ui/ViewScaffold';
import { VirtualTable, type VirtualColumn } from '@/components/ui/VirtualTable';
import { CCS, FLEET } from '@/lib/thresholds';
import { links } from '@/lib/links';
import { fmtNum, fmtPhp, fmtTime } from '@/lib/format';
import type { AuditLogEntry, KpiMetric } from '@/types/api';
import type {
  ConsentStatus,
  Driver,
  RemittanceStatus,
  RentalRemittance,
  Severity,
  UnitId,
  Vehicle,
  VehicleStatus,
} from '@/types/domain';

const TABS = [
  { id: 'drivers', label: 'Drivers' },
  { id: 'units', label: 'Toyota Vios Units' },
  { id: 'remittances', label: 'Rental Remittances (₱800)' },
  { id: 'audit', label: 'Audit Logs' },
] as const;

type RegistryTab = (typeof TABS)[number]['id'];

const CONSENT_SEV: Record<ConsentStatus, Severity> = {
  Granted: 'good',
  Pending: 'caution',
  Withdrawn: 'critical',
};

const UNIT_STATUS_SEV: Record<VehicleStatus, Severity> = {
  Active: 'good',
  Idle: 'caution',
  Maintenance: 'critical',
};

const REMIT_SEV: Record<RemittanceStatus, Severity> = {
  Paid: 'good',
  Partial: 'caution',
  Unpaid: 'critical',
  Unrented: 'caution',
  Downtime: 'critical',
};

export default function RegistryView() {
  const { tab } = useParams();
  const q = useApiQuery('registry', fleetApi.registry);

  const [search, setSearch] = useState('');
  const [remitFilter, setRemitFilter] = useState<'ALL' | RemittanceStatus>('ALL');
  const [addedRemittances, setAddedRemittances] = useState<RentalRemittance[]>([]);
  const [addedLogs, setAddedLogs] = useState<AuditLogEntry[]>([]);
  const [unitStatusOverrides, setUnitStatusOverrides] = useState<Partial<Record<UnitId, VehicleStatus>>>({});

  const vehicles = useMemo(
    () =>
      (q.data?.vehicles ?? []).map((v) => ({
        ...v,
        status: unitStatusOverrides[v.vehicleId] ?? v.status,
      })),
    [q.data, unitStatusOverrides],
  );

  const drivers = useMemo(() => q.data?.drivers ?? [], [q.data]);
  const remittances = useMemo(
    () => [...addedRemittances, ...(q.data?.remittances ?? [])],
    [addedRemittances, q.data],
  );
  const auditLogs = useMemo(
    () => [...addedLogs, ...(q.data?.auditLogs ?? [])],
    [addedLogs, q.data],
  );

  // Tier 1 Hero KPIs for Registry & Rental Returns
  const kpis = useMemo<KpiMetric[] | undefined>(() => {
    if (!q.data) return undefined;
    const activeUnits = vehicles.filter((v) => v.status === 'Active').length;
    const pairedUnits = vehicles.filter((v) => v.obdPaired).length;
    const dueRows = remittances.filter((r) => r.boundaryDuePhp > 0);
    const totalDue = dueRows.reduce((s, r) => s + r.boundaryDuePhp, 0);
    const totalPaid = dueRows.reduce((s, r) => s + r.amountPaidPhp, 0);
    const rate = totalDue ? Math.round((totalPaid / totalDue) * 1000) / 10 : 0;
    const lostDays = remittances.filter((r) => r.status === 'Unrented' || r.status === 'Downtime').length;

    return [
      {
        id: 'activeUnits',
        label: 'Active Toyota Vios Units',
        value: `${activeUnits} / ${vehicles.length}`,
        severity: activeUnits >= 13 ? 'good' : 'caution',
      },
      {
        id: 'obdPaired',
        label: 'ELM327 OBD-II Paired',
        value: `${pairedUnits} / ${vehicles.length}`,
        severity: pairedUnits === vehicles.length ? 'good' : 'caution',
      },
      {
        id: 'boundaryCollected',
        label: '₱800 Boundary Collected (7d)',
        value: fmtPhp(totalPaid),
        unit: `(${fmtNum(rate, 1)}%)`,
        hint: `Collected ${fmtPhp(totalPaid)} of ${fmtPhp(totalDue)} due across rented unit-days`,
      },
      {
        id: 'lostDays',
        label: 'Unrented / Downtime Days',
        value: lostDays,
        unit: 'unit-days (7d)',
        severity: lostDays >= 10 ? 'critical' : lostDays > 0 ? 'caution' : 'good',
      },
    ];
  }, [q.data, vehicles, remittances]);

  const term = search.trim().toLowerCase();

  const filteredDrivers = useMemo(
    () =>
      drivers.filter(
        (d) =>
          !term ||
          d.driverId.toLowerCase().includes(term) ||
          (d.assignedVehicleId ?? '').toLowerCase().includes(term) ||
          d.consentStatus.toLowerCase().includes(term),
      ),
    [drivers, term],
  );

  const filteredUnits = useMemo(
    () =>
      vehicles.filter(
        (v) =>
          !term ||
          v.vehicleId.toLowerCase().includes(term) ||
          v.plateNo.toLowerCase().includes(term) ||
          v.obdAdapterId.toLowerCase().includes(term) ||
          v.status.toLowerCase().includes(term),
      ),
    [vehicles, term],
  );

  const filteredRemittances = useMemo(
    () =>
      remittances.filter((r) => {
        if (remitFilter !== 'ALL' && r.status !== remitFilter) return false;
        if (!term) return true;
        return (
          r.vehicleId.toLowerCase().includes(term) ||
          (r.driverId ?? '').toLowerCase().includes(term) ||
          r.date.includes(term) ||
          r.status.toLowerCase().includes(term)
        );
      }),
    [remittances, remitFilter, term],
  );

  const filteredLogs = useMemo(
    () =>
      auditLogs.filter(
        (l) =>
          !term ||
          l.action.toLowerCase().includes(term) ||
          l.actor.toLowerCase().includes(term) ||
          l.details.toLowerCase().includes(term),
      ),
    [auditLogs, term],
  );

  const handleStatusChange = (vehicleId: UnitId, next: VehicleStatus) => {
    setUnitStatusOverrides((prev) => ({ ...prev, [vehicleId]: next }));
    setAddedLogs((prev) => [
      {
        logId: Date.now(),
        at: new Date().toISOString(),
        actor: 'ops.manager',
        action: 'UNIT_STATUS_UPDATE',
        details: `${vehicleId} operational status set to ${next}`,
      },
      ...prev,
    ]);
  };

  const handleAddRemittance = (rec: RentalRemittance) => {
    setAddedRemittances((prev) => [rec, ...prev]);
    setAddedLogs((prev) => [
      {
        logId: Date.now(),
        at: new Date().toISOString(),
        actor: 'ops.manager',
        action: 'BOUNDARY_REMITTANCE',
        details: `${rec.vehicleId} (${rec.date}) logged ${rec.status} — ${fmtPhp(rec.amountPaidPhp)}`,
      },
      ...prev,
    ]);
  };

  const driverCols = useMemo<VirtualColumn<Driver>[]>(
    () => [
      {
        id: 'driverId',
        header: 'Anonymized Driver Code',
        width: 'minmax(160px, 1.2fr)',
        sortValue: (d) => d.driverId,
        render: (d) => <span className="font-semibold text-ink">{d.driverId}</span>,
      },
      {
        id: 'unit',
        header: 'Assigned Unit',
        width: '130px',
        sortValue: (d) => d.assignedVehicleId ?? 'zzz',
        render: (d) =>
          d.assignedVehicleId ? (
            <Link to={links.vehicle(d.assignedVehicleId)} className="font-medium text-accent hover:underline">
              {d.assignedVehicleId}
            </Link>
          ) : (
            <span className="text-ink-muted">Unassigned</span>
          ),
      },
      {
        id: 'consent',
        header: 'Telemetry Consent',
        width: '150px',
        sortValue: (d) => d.consentStatus,
        render: (d) => <SeverityBadge size="xs" severity={CONSENT_SEV[d.consentStatus]} label={d.consentStatus} />,
      },
      {
        id: 'signedAt',
        header: 'Consent Date',
        width: '125px',
        sortValue: (d) => d.consentSignedAt ?? '',
        render: (d) => <span className="tabular-nums text-ink-muted">{d.consentSignedAt ?? 'Pending'}</span>,
      },
      {
        id: 'threshold',
        header: 'Eco Throttle Threshold',
        width: '155px',
        align: 'right',
        sortValue: (d) => d.throttleThresholdPct,
        render: (d) => <span className="tabular-nums font-medium text-ink">&gt; {d.throttleThresholdPct}% (≥ 2 s)</span>,
      },
      {
        id: 'active',
        header: 'Shift Roster',
        width: '115px',
        render: (d) => (
          <SeverityBadge size="xs" severity={d.active ? 'good' : 'caution'} label={d.active ? 'Active' : 'Inactive'} />
        ),
      },
      {
        id: 'action',
        header: 'Spoke 1',
        width: '120px',
        align: 'right',
        render: (d) => (
          <Link
            to={links.driver(d.driverId)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            Scorecard <ArrowUpRight size={12} />
          </Link>
        ),
      },
    ],
    [],
  );

  const unitCols = useMemo<VirtualColumn<Vehicle>[]>(
    () => [
      {
        id: 'unit',
        header: 'Unit / Plate No.',
        width: 'minmax(150px, 1.2fr)',
        sortValue: (v) => v.vehicleId,
        render: (v) => (
          <div className="leading-tight">
            <div className="font-semibold text-ink">{v.vehicleId}</div>
            <div className="text-[11px] text-ink-muted">{v.plateNo}</div>
          </div>
        ),
      },
      {
        id: 'model',
        header: 'Toyota Vios Trim',
        width: 'minmax(175px, 1.35fr)',
        sortValue: (v) => v.yearModel,
        render: (v) => (
          <div className="leading-tight">
            <div className="text-xs font-medium text-ink">{v.model}</div>
            <div className="text-[11px] text-ink-muted">MY {v.yearModel}</div>
          </div>
        ),
      },
      {
        id: 'odo',
        header: 'Odometer / Oil Interval',
        width: 'minmax(150px, 1.15fr)',
        align: 'right',
        sortValue: (v) => v.odometerKm,
        render: (v) => {
          const since = v.odometerKm - v.lastOilChangeKm;
          const overdue = since > CCS.oilChangeIntervalKm;
          return (
            <div className="leading-tight tabular-nums">
              <div className="font-medium text-ink">{v.odometerKm.toLocaleString()} km</div>
              <div className={`text-[11px] ${overdue ? 'font-semibold text-critical' : 'text-ink-muted'}`}>
                {since.toLocaleString()} km since PMS
              </div>
            </div>
          );
        },
      },
      {
        id: 'obd',
        header: 'ELM327 OBD-II Pairing',
        width: 'minmax(165px, 1.25fr)',
        sortValue: (v) => (v.obdPaired ? 1 : 0),
        render: (v) => (
          <div className="flex items-center gap-2">
            {v.obdPaired ? (
              <Bluetooth size={14} className="shrink-0 text-good" />
            ) : (
              <BluetoothOff size={14} className="shrink-0 text-critical" />
            )}
            <div className="leading-tight">
              <div className="font-mono text-[11px] font-semibold text-ink">{v.obdAdapterId}</div>
              <div className={`text-[10px] ${v.obdPaired ? 'text-good' : 'text-critical'}`}>
                {v.obdPaired ? 'Paired' : 'Unpaired'}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'status',
        header: 'Operational Status',
        width: '150px',
        sortValue: (v) => v.status,
        render: (v) => (
          <div className="flex items-center gap-2">
            <SeverityBadge size="xs" severity={UNIT_STATUS_SEV[v.status]} label={v.status} />
            <select
              value={v.status}
              onChange={(e) => handleStatusChange(v.vehicleId, e.target.value as VehicleStatus)}
              aria-label={`Change status for ${v.vehicleId}`}
              className="rounded border border-line bg-canvas px-1 py-0.5 text-[10px] text-ink-muted outline-none focus:border-accent"
            >
              <option value="Active">Active</option>
              <option value="Idle">Idle</option>
              <option value="Maintenance">Maint.</option>
            </select>
          </div>
        ),
      },
      {
        id: 'engine',
        header: 'Spoke 2',
        width: '115px',
        align: 'right',
        render: (v) => (
          <Link
            to={links.vehicle(v.vehicleId)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            Condition <ArrowUpRight size={12} />
          </Link>
        ),
      },
    ],
    [],
  );

  const remittanceCols = useMemo<VirtualColumn<RentalRemittance>[]>(
    () => [
      {
        id: 'date',
        header: 'Shift Date',
        width: '115px',
        sortValue: (r) => r.date,
        render: (r) => <span className="tabular-nums font-medium text-ink">{r.date}</span>,
      },
      {
        id: 'unit',
        header: 'Unit / Driver',
        width: '140px',
        sortValue: (r) => r.vehicleId,
        render: (r) => (
          <div className="leading-tight">
            <div className="font-semibold text-ink">{r.vehicleId}</div>
            <div className="text-[11px] text-ink-muted">{r.driverId ?? 'Unrented'}</div>
          </div>
        ),
      },
      {
        id: 'due',
        header: 'Boundary Due',
        width: '120px',
        align: 'right',
        sortValue: (r) => r.boundaryDuePhp,
        render: (r) => <span className="tabular-nums text-ink-muted">{fmtPhp(r.boundaryDuePhp)}</span>,
      },
      {
        id: 'paid',
        header: 'Amount Remitted',
        width: '130px',
        align: 'right',
        sortValue: (r) => r.amountPaidPhp,
        render: (r) => (
          <span
            className={`tabular-nums font-semibold ${
              r.boundaryDuePhp > 0 && r.amountPaidPhp < r.boundaryDuePhp ? 'text-critical' : 'text-ink'
            }`}
          >
            {fmtPhp(r.amountPaidPhp)}
          </span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        width: '130px',
        sortValue: (r) => r.status,
        render: (r) => <SeverityBadge size="xs" severity={REMIT_SEV[r.status]} label={r.status} />,
      },
      {
        id: 'notes',
        header: 'Notes',
        width: 'minmax(180px, 1.5fr)',
        render: (r) => (
          <span className="truncate text-xs text-ink-muted">
            {r.notes ?? (r.status === 'Downtime' ? 'Unit in shop / maintenance' : r.status === 'Unrented' ? 'No driver deployed' : '—')}
          </span>
        ),
      },
    ],
    [],
  );

  const auditCols = useMemo<VirtualColumn<AuditLogEntry>[]>(
    () => [
      {
        id: 'at',
        header: 'Timestamp',
        width: '175px',
        sortValue: (l) => l.at,
        render: (l) => (
          <span className="tabular-nums text-xs text-ink-muted">
            {l.at.slice(0, 10)} · {fmtTime(l.at)}
          </span>
        ),
      },
      {
        id: 'actor',
        header: 'Actor',
        width: '135px',
        sortValue: (l) => l.actor,
        render: (l) => <span className="font-mono text-xs font-medium text-ink">{l.actor}</span>,
      },
      {
        id: 'action',
        header: 'Action',
        width: '185px',
        sortValue: (l) => l.action,
        render: (l) => (
          <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink ring-1 ring-inset ring-line">
            {l.action}
          </span>
        ),
      },
      {
        id: 'details',
        header: 'Details',
        width: 'minmax(280px, 2fr)',
        render: (l) => <span className="text-xs text-ink">{l.details}</span>,
      },
    ],
    [],
  );

  if (!TABS.some((t) => t.id === tab)) return <Navigate to={links.registry('units')} replace />;
  if (q.error) return <ErrorPanel error={q.error} onRetry={q.refetch} />;

  const activeTab = tab as RegistryTab;
  const counts: Record<RegistryTab, number> = {
    drivers: drivers.length,
    units: vehicles.length,
    remittances: remittances.length,
    audit: auditLogs.length,
  };

  return (
    <ViewScaffold
      tier1={<KpiStrip metrics={kpis} loading={q.loading} />}
      tier2={
        <div className="flex flex-col gap-4">
          {/* Sub-navigation tabs + search */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line">
            <nav className="flex gap-1 overflow-x-auto" aria-label="Registry tabs">
              {TABS.map((t) => (
                <NavLink
                  key={t.id}
                  to={links.registry(t.id)}
                  className={({ isActive }) =>
                    `whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? 'border-accent text-accent' : 'border-transparent text-ink-muted hover:text-ink'
                    }`
                  }
                >
                  {t.label}{' '}
                  <span className="ml-1 rounded-full bg-canvas px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                    {counts[t.id]}
                  </span>
                </NavLink>
              ))}
            </nav>

            <label className="mb-1.5 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-muted">
              <Search size={13} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, plate, date…"
                className="w-44 bg-transparent text-xs text-ink outline-none placeholder:text-ink-subtle"
              />
            </label>
          </div>

          {/* TAB 1: Drivers */}
          {activeTab === 'drivers' && (
            <Panel
              title="Anonymized Driver Registry & Telemetry Consent"
              subtitle="Personal names are excluded from analytics tables; all telematics link strictly to DRV-01 through DRV-15."
              bodyClassName="p-0"
            >
              <VirtualTable
                rows={filteredDrivers}
                rowKey={(d) => d.driverId}
                columns={driverCols}
                initialSort={{ columnId: 'driverId', dir: 'asc' }}
                rowHeight={52}
                maxHeight={480}
                ariaLabel="Anonymized drivers registry"
              />
            </Panel>
          )}

          {/* TAB 2: Toyota Vios Units */}
          {activeTab === 'units' && (
            <Panel
              title="Toyota Vios Fleet Registry (15 Units)"
              subtitle="Tracks plate numbers, odometer readings, ELM327 Bluetooth OBD-II pairing, and operational availability."
              bodyClassName="p-0"
            >
              <VirtualTable
                rows={filteredUnits}
                rowKey={(v) => v.vehicleId}
                columns={unitCols}
                initialSort={{ columnId: 'unit', dir: 'asc' }}
                rowHeight={56}
                maxHeight={480}
                rowAccent={(v) => (v.status === 'Maintenance' ? 'critical' : !v.obdPaired ? 'caution' : 'none')}
                ariaLabel="Toyota Vios units registry"
              />
            </Panel>
          )}

          {/* TAB 3: Rental Remittances (₱800 Boundary) */}
          {activeTab === 'remittances' && (
            <div className="grid gap-4 xl:grid-cols-12">
              <Panel
                className="xl:col-span-8"
                title="Daily ₱800 Boundary Remittance Log"
                subtitle="Tracks daily fixed boundary collections, partial/unpaid balances, and unrented or shop downtime unit-days."
                bodyClassName="p-0"
                actions={
                  <div className="inline-flex flex-wrap rounded-lg border border-line bg-canvas p-0.5 text-xs font-medium">
                    {(['ALL', 'Paid', 'Partial', 'Unpaid', 'Unrented', 'Downtime'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setRemitFilter(st)}
                        className={`rounded-md px-2 py-1 ${
                          remitFilter === st ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        {st === 'ALL' ? 'All' : st}
                      </button>
                    ))}
                  </div>
                }
              >
                <VirtualTable
                  rows={filteredRemittances}
                  rowKey={(r) => r.remittanceId}
                  columns={remittanceCols}
                  initialSort={{ columnId: 'date', dir: 'desc' }}
                  rowHeight={54}
                  maxHeight={480}
                  rowAccent={(r) =>
                    r.status === 'Unpaid' || r.status === 'Downtime'
                      ? 'critical'
                      : r.status === 'Partial' || r.status === 'Unrented'
                        ? 'caution'
                        : 'none'
                  }
                  ariaLabel="Daily boundary remittances"
                />
              </Panel>

              <div className="xl:col-span-4">
                <BoundaryEntryForm units={vehicles.map((v) => v.vehicleId)} drivers={drivers} onAdd={handleAddRemittance} />
              </div>
            </div>
          )}

          {/* TAB 4: Audit Logs */}
          {activeTab === 'audit' && (
            <Panel
              title="System & Operations Audit Logs"
              subtitle="Tracks post-shift log uploads, maintenance confirmations, boundary entries, and LSTM forecast runs."
              bodyClassName="p-0"
            >
              <VirtualTable
                rows={filteredLogs}
                rowKey={(l) => String(l.logId)}
                columns={auditCols}
                initialSort={{ columnId: 'at', dir: 'desc' }}
                rowHeight={50}
                maxHeight={460}
                ariaLabel="System audit logs"
              />
            </Panel>
          )}
        </div>
      }
    />
  );
}

function BoundaryEntryForm({
  units,
  drivers,
  onAdd,
}: {
  units: UnitId[];
  drivers: Driver[];
  onAdd: (rec: RentalRemittance) => void;
}) {
  const [vehicleId, setVehicleId] = useState<UnitId>(units[0] ?? 'NT-001');
  const [date, setDate] = useState<string>('2026-12-09');
  const [status, setStatus] = useState<RemittanceStatus>('Paid');
  const [amount, setAmount] = useState<string>(String(FLEET.boundaryPhp));
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState<string | null>(null);

  const handleStatusSelect = (next: RemittanceStatus) => {
    setStatus(next);
    if (next === 'Paid') setAmount(String(FLEET.boundaryPhp));
    else if (next === 'Partial') setAmount('500');
    else setAmount('0');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const assignedDriver = drivers.find((d) => d.assignedVehicleId === vehicleId)?.driverId ?? null;
    const due: 800 | 0 = status === 'Unrented' || status === 'Downtime' ? 0 : 800;
    const rec: RentalRemittance = {
      remittanceId: `RR-${date}-${vehicleId}-${Date.now().toString().slice(-3)}`,
      vehicleId,
      driverId: status === 'Unrented' ? null : assignedDriver,
      date,
      boundaryDuePhp: due,
      amountPaidPhp: Math.max(0, Math.min(800, Number(amount) || 0)),
      status,
      notes: notes.trim() || undefined,
    };
    onAdd(rec);
    setNotes('');
    setSaved(`Recorded ${rec.status} (${fmtPhp(rec.amountPaidPhp)}) for ${rec.vehicleId}.`);
    window.setTimeout(() => setSaved(null), 4000);
  };

  return (
    <Panel
      title={
        <span className="inline-flex items-center gap-1.5">
          <PlusCircle size={15} className="text-ink-muted" /> Record Daily ₱800 Boundary
        </span>
      }
      subtitle="Logs shift remittance or marks unrented / shop downtime days."
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Toyota Vios Unit</span>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value as UnitId)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 font-medium text-ink outline-none focus:border-accent"
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block font-medium text-ink-muted">Shift Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 tabular-nums text-ink outline-none focus:border-accent"
              required
            />
          </label>
        </div>

        <div>
          <span className="mb-1 block font-medium text-ink-muted">Remittance Status</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['Paid', 'Partial', 'Unpaid', 'Unrented', 'Downtime'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleStatusSelect(st)}
                className={`rounded-md border px-2 py-1.5 font-medium transition-colors ${
                  status === st
                    ? 'border-accent bg-accent-bg text-accent'
                    : 'border-line bg-canvas text-ink-muted hover:text-ink'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="mb-1 block font-medium text-ink-muted">Amount Remitted (PHP, max ₱800)</span>
          <input
            type="number"
            min={0}
            max={800}
            step={50}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={status === 'Unrented' || status === 'Downtime'}
            className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 tabular-nums text-ink outline-none focus:border-accent disabled:opacity-50"
            required
          />
        </label>

        <label className="block">
          <span className="mb-1 block font-medium text-ink-muted">Notes (optional)</span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Balance ₱300 deferred to next shift"
            className="w-full rounded-md border border-line bg-canvas px-2.5 py-1.5 text-ink outline-none focus:border-accent"
          />
        </label>

        {saved && (
          <div className="flex items-center gap-1.5 rounded-md bg-good-bg px-2.5 py-1.5 text-good">
            <CheckCircle2 size={14} /> {saved}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-md bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-ink/90"
        >
          Save Boundary Entry
        </button>
      </form>
    </Panel>
  );
}
