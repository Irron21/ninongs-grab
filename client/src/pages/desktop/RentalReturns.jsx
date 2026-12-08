import React, { useState } from 'react';
import { Icons } from '@shared';
import { 
  RENTAL_REMITTANCE_LOGS, 
  DAILY_BOUNDARY_PHP, 
  INITIAL_FLEET 
} from '../../mockData/fleetData';

export default function RentalReturns() {
  const [remittanceLogs, setRemittanceLogs] = useState(RENTAL_REMITTANCE_LOGS);
  const [selectedDate, setSelectedDate] = useState('2026-11-04');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  
  // New Remittance Entry Form State
  const [entryUnitId, setEntryUnitId] = useState('NT-001');
  const [entryAmount, setEntryAmount] = useState(DAILY_BOUNDARY_PHP);
  const [entryStatus, setEntryStatus] = useState('Paid');
  const [entryNotes, setEntryNotes] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const filteredLogs = remittanceLogs.filter(log => {
    if (statusFilter !== 'All' && log.status !== statusFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        log.unitId.toLowerCase().includes(q) ||
        log.driverName.toLowerCase().includes(q) ||
        log.driverCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate summary metrics
  const totalCollectedPhp = remittanceLogs.reduce((acc, log) => acc + log.amountPaid, 0);
  // Expected: ₱800 for every active rented unit (excluding maintenance waivers)
  const totalExpectedPhp = remittanceLogs.filter(l => l.status !== 'Maintenance Waiver').length * DAILY_BOUNDARY_PHP;
  const collectionRatePct = totalExpectedPhp > 0 ? ((totalCollectedPhp / totalExpectedPhp) * 100).toFixed(1) : '100.0';

  const totalDistanceKm = remittanceLogs.reduce((acc, log) => acc + log.distanceKm, 0);
  const totalActiveHours = remittanceLogs.reduce((acc, log) => acc + log.activeHours, 0);

  const avgRemittancePerKm = totalDistanceKm > 0 ? (totalCollectedPhp / totalDistanceKm).toFixed(2) : '0.00';
  const avgRemittancePerHour = totalActiveHours > 0 ? (totalCollectedPhp / totalActiveHours).toFixed(2) : '0.00';

  const handleRecordSubmit = (e) => {
    e.preventDefault();
    const assignedUnit = INITIAL_FLEET.find(u => u.id === entryUnitId);
    const newLog = {
      id: `rem-${Date.now()}`,
      date: selectedDate,
      unitId: entryUnitId,
      driverCode: assignedUnit?.driverCode || 'DRV-01',
      driverName: assignedUnit?.driverName || 'Driver',
      amountPaid: Number(entryAmount),
      expectedAmount: entryStatus === 'Maintenance Waiver' ? 0 : DAILY_BOUNDARY_PHP,
      status: entryStatus,
      distanceKm: assignedUnit?.dailyDistanceKm || 120,
      activeHours: assignedUnit?.operatingHours || 8,
      remittancePerKm: (Number(entryAmount) / (assignedUnit?.dailyDistanceKm || 120)).toFixed(2),
      remittancePerHour: (Number(entryAmount) / (assignedUnit?.operatingHours || 8)).toFixed(2),
      notes: entryNotes || 'Manually recorded boundary remittance'
    };

    setRemittanceLogs(prev => [newLog, ...prev.filter(l => l.unitId !== entryUnitId)]);
    setIsRecordModalOpen(false);
    setEntryNotes('');
    setFeedbackMsg(`₱${entryAmount} boundary logged for ${entryUnitId} (${newLog.driverName})!`);
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  return (
    <div className="section-container rental-returns-view">
      {/* Top Banner */}
      <div className="section-header-banner">
        <p className="section-desc">
          Daily fixed ₱800 boundary collection tracking, fleet revenue reconciliation, unrented/maintenance days, and return-per-kilometer indicators.
        </p>

        <div className="banner-controls">
          <div className="date-picker-wrap">
            <span className="control-label"><Icons.Calendar size={16} /> Remittance Date:</span>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)} 
              className="styled-date-input"
            />
          </div>
          <button 
            className="action-pill-btn primary"
            onClick={() => setIsRecordModalOpen(true)}
          >
            <Icons.Check size={16} /> Record Remittance
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="alert-banner-success">
          <Icons.CheckCircle size={20} color="#27AE60" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Summary Metrics Cards */}
      <div className="rental-summary-grid">
        <div className="rental-metric-card highlight">
          <div className="card-top-title">Total Remittance Collected</div>
          <div className="card-big-value">₱{totalCollectedPhp.toLocaleString()}</div>
          <div className="card-sub-info">
            Expected: <strong>₱{totalExpectedPhp.toLocaleString()}</strong> ({collectionRatePct}% Collection Rate)
          </div>
        </div>

        <div className="rental-metric-card">
          <div className="card-top-title">Remittance Per Kilometer</div>
          <div className="card-big-value">₱{avgRemittancePerKm} <span className="val-unit">/ km</span></div>
          <div className="card-sub-info">
            Total Logged Distance: <strong>{totalDistanceKm.toFixed(1)} km</strong>
          </div>
        </div>

        <div className="rental-metric-card">
          <div className="card-top-title">Remittance Per Active Hour</div>
          <div className="card-big-value">₱{avgRemittancePerHour} <span className="val-unit">/ hr</span></div>
          <div className="card-sub-info">
            Total Operating: <strong>{totalActiveHours.toFixed(1)} shift hours</strong>
          </div>
        </div>

        <div className="rental-metric-card">
          <div className="card-top-title">Unit Fleet Allocation</div>
          <div className="card-big-value">13 / 15 <span className="val-unit">Rented</span></div>
          <div className="card-sub-info">
            <span className="text-danger">2 Workshop PMS Waivers (₱0)</span>
          </div>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="rental-table-card">
        <div className="table-filter-toolbar">
          <div className="filter-pills">
            {['All', 'Paid', 'Partial', 'Unrented', 'Maintenance Waiver'].map(st => (
              <button
                key={st}
                className={`filter-pill-btn ${statusFilter === st ? 'active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Icons.Search size={16} />
            <input 
              type="text" 
              placeholder="Filter by Unit ID, Driver..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="styled-search-input"
            />
          </div>
        </div>

        <div className="table-responsive-wrapper">
          <table className="remittance-table">
            <thead>
              <tr>
                <th>Unit ID</th>
                <th>Driver Name</th>
                <th>Boundary Expected</th>
                <th>Remitted Amount</th>
                <th>Status</th>
                <th>Daily Distance</th>
                <th>Active Hours</th>
                <th>Remittance / km</th>
                <th>Remittance / hr</th>
                <th>Notes / Exceptions</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => {
                const isPaid = log.status === 'Paid';
                const isWaiver = log.status === 'Maintenance Waiver';
                const isPartial = log.status === 'Partial';

                return (
                  <tr key={log.id} className={isWaiver ? 'row-waiver' : ''}>
                    <td>
                      <strong className="unit-tag">{log.unitId}</strong>
                    </td>
                    <td>
                      <div className="driver-name-cell">
                        <strong>{log.driverName}</strong>
                        <span className="driver-code-sub">{log.driverCode}</span>
                      </div>
                    </td>
                    <td>₱{log.expectedAmount}</td>
                    <td>
                      <strong className={isPaid ? 'text-success' : isWaiver ? 'text-muted' : 'text-danger'}>
                        ₱{log.amountPaid}
                      </strong>
                    </td>
                    <td>
                      <span className={`status-badge-rem ${log.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {log.status}
                      </span>
                    </td>
                    <td>{log.distanceKm} km</td>
                    <td>{log.activeHours} hrs</td>
                    <td>
                      <strong>₱{log.remittancePerKm}</strong>/km
                    </td>
                    <td>
                      <strong>₱{log.remittancePerHour}</strong>/hr
                    </td>
                    <td className="notes-cell">
                      {log.notes}
                    </td>
                    <td>
                      <button 
                        className="btn-edit-rem"
                        onClick={() => {
                          setEntryUnitId(log.unitId);
                          setEntryAmount(log.amountPaid);
                          setEntryStatus(log.status);
                          setEntryNotes(log.notes);
                          setIsRecordModalOpen(true);
                        }}
                      >
                        <Icons.Edit size={14} /> Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Remittance Modal */}
      {isRecordModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsRecordModalOpen(false)}>
          <div className="modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Record Boundary Remittance</h3>
                <p className="modal-subtitle">Fixed ₱800 Daily Standard under Ninong’s Boundary Policy</p>
              </div>
              <button className="close-btn" onClick={() => setIsRecordModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleRecordSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="input-label">Select Taxi Unit</label>
                  <select 
                    className="form-select"
                    value={entryUnitId}
                    onChange={(e) => setEntryUnitId(e.target.value)}
                  >
                    {INITIAL_FLEET.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.id} - {u.plateNumber} ({u.driverName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="input-label">Payment Status</label>
                  <select 
                    className="form-select"
                    value={entryStatus}
                    onChange={(e) => {
                      const st = e.target.value;
                      setEntryStatus(st);
                      if (st === 'Paid') setEntryAmount(DAILY_BOUNDARY_PHP);
                      if (st === 'Maintenance Waiver' || st === 'Unrented') setEntryAmount(0);
                    }}
                  >
                    <option value="Paid">Paid Full Boundary (₱800)</option>
                    <option value="Partial">Partial / Short Remittance</option>
                    <option value="Unrented">Unrented Day (No Driver - ₱0)</option>
                    <option value="Maintenance Waiver">Maintenance Day - Waived (₱0)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="input-label">Remitted Amount (PHP)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(e.target.value)}
                    min="0"
                    max="800"
                    step="50"
                  />
                </div>

                <div className="form-group">
                  <label className="input-label">Remittance Notes</label>
                  <textarea 
                    className="form-textarea"
                    rows="2"
                    placeholder="e.g. Paid in full via cash at main office..."
                    value={entryNotes}
                    onChange={(e) => setEntryNotes(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsRecordModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Remittance</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
