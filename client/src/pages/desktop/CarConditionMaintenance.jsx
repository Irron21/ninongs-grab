import React, { useState } from 'react';
import { Icons } from '@shared';
import { INITIAL_FLEET } from '../../mockData/fleetData';

export default function CarConditionMaintenance({ navPayload }) {
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnitForSchedule, setSelectedUnitForSchedule] = useState(null);
  const [selectedUnitForTelemetry, setSelectedUnitForTelemetry] = useState(null);
  const [serviceActionNotes, setServiceActionNotes] = useState('');
  const [serviceType, setServiceType] = useState('Oil Change + Inspection (10k km PMS)');
  const [serviceFeedbackSuccess, setServiceFeedbackSuccess] = useState('');

  const filteredFleet = fleet.filter(unit => {
    if (statusFilter !== 'All' && unit.ccsBadge !== statusFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        unit.id.toLowerCase().includes(q) ||
        unit.plateNumber.toLowerCase().includes(q) ||
        unit.driverName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const criticalCount = fleet.filter(u => u.ccsBadge === 'Critical').length;
  const attentionCount = fleet.filter(u => u.ccsBadge === 'Needs Attention').length;
  const goodCount = fleet.filter(u => u.ccsBadge === 'Good').length;

  const handleCompleteService = (unitId) => {
    setFleet(prev => prev.map(unit => {
      if (unit.id === unitId) {
        return {
          ...unit,
          distanceSincePmsKm: 0,
          status: 'Active',
          ccsScore: 92,
          ccsBadge: 'Good',
          telemetry: {
            ...unit.telemetry,
            coolantTempC: 88,
            shortTermTrimPct: 1.5,
            longTermTrimPct: 2.1,
            dtcs: []
          }
        };
      }
      return unit;
    }));

    setServiceFeedbackSuccess(`PMS recorded successfully for unit ${unitId}! Odometer service counter reset to 0 km.`);
    setSelectedUnitForSchedule(null);
    setServiceActionNotes('');
    setTimeout(() => setServiceFeedbackSuccess(''), 5000);
  };

  const calculateDaysRemaining = (unit) => {
    const kmRemaining = Math.max(0, unit.pmsIntervalKm - unit.distanceSincePmsKm);
    const avgDailyKm = unit.dailyDistanceKm > 0 ? unit.dailyDistanceKm : 120;
    const days = Math.round(kmRemaining / avgDailyKm);
    return { kmRemaining, days };
  };

  return (
    <div className="section-container car-condition-view">
      {/* Header Banner */}
      <div className="section-header-banner">
        <p className="section-desc">
          Multi-attribute Car Condition Score (CCS), 10,000–15,000 km PMS tracker, and ECU telemetry diagnostics managed by the Operations Manager.
        </p>

        <div className="banner-stats-pill">
          <div className="pill-stat">
            <span className="p-label">Fleet Health:</span>
            <strong className="p-val success">{goodCount} Good</strong>
            <span className="divider">•</span>
            <strong className="p-val warning">{attentionCount} Attention</strong>
            <span className="divider">•</span>
            <strong className="p-val danger">{criticalCount} Critical</strong>
          </div>
        </div>
      </div>

      {serviceFeedbackSuccess && (
        <div className="alert-banner-success">
          <Icons.CheckCircle size={20} color="#27AE60" />
          <span>{serviceFeedbackSuccess}</span>
        </div>
      )}

      {/* Control Filter Bar */}
      <div className="condition-filter-bar">
        <div className="filter-pill-group">
          {['All', 'Good', 'Needs Attention', 'Critical'].map(st => (
            <button
              key={st}
              className={`filter-pill-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st} {st === 'All' ? `(${fleet.length})` : st === 'Good' ? `(${goodCount})` : st === 'Needs Attention' ? `(${attentionCount})` : `(${criticalCount})`}
            </button>
          ))}
        </div>

        <div className="search-input-wrap">
          <Icons.Search size={16} />
          <input 
            type="text" 
            placeholder="Search by Unit ID, Plate, Driver..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="styled-search-input"
          />
        </div>
      </div>

      {/* Main Grid: Unit Condition Cards */}
      <div className="unit-condition-cards-grid">
        {filteredFleet.map(unit => {
          const { kmRemaining, days } = calculateDaysRemaining(unit);
          const pmsProgressPct = Math.min(100, Math.round((unit.distanceSincePmsKm / unit.pmsIntervalKm) * 100));
          const isOverdue = unit.distanceSincePmsKm >= unit.pmsIntervalKm;
          const isUrgent = !isOverdue && (kmRemaining <= 500 || days <= 3);

          return (
            <div key={unit.id} className={`condition-unit-card badge-${unit.ccsBadge.toLowerCase().replace(/\s+/g, '-')}`}>
              {/* Card Header */}
              <div className="condition-card-header">
                <div className="card-identity">
                  <span className="unit-badge-large">{unit.id}</span>
                  <div>
                    <h3 className="card-unit-title">{unit.plateNumber}</h3>
                    <div className="card-unit-sub">{unit.model}</div>
                  </div>
                </div>

                <div className="ccs-score-circle">
                  <div className="score-number">{unit.ccsScore}</div>
                  <div className="score-label">CCS / 100</div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="badge-row">
                <span className={`status-pill ${unit.ccsBadge.toLowerCase().replace(/\s+/g, '-')}`}>
                  ● {unit.ccsBadge}
                </span>
                <span className="driver-assigned">
                  Driver: <strong>{unit.driverName}</strong>
                </span>
              </div>

              {/* Preventive Maintenance Tracker */}
              <div className="pms-tracker-box">
                <div className="pms-tracker-header">
                  <span className="tracker-title">
                    <Icons.Tool size={16} /> PMS Schedule Tracker (10,000 km Interval)
                  </span>
                  <span className={`tracker-countdown ${isOverdue ? 'overdue' : isUrgent ? 'urgent' : ''}`}>
                    {isOverdue ? '⚠️ SERVICE PAST DUE' : `~${days} Days Remaining (${kmRemaining} km)`}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="pms-progress-bar-bg">
                  <div 
                    className={`pms-progress-bar-fill ${isOverdue ? 'overdue' : isUrgent ? 'urgent' : ''}`}
                    style={{ width: `${pmsProgressPct}%` }}
                  ></div>
                </div>

                <div className="pms-odometer-meta">
                  <span>Current: <strong>{unit.odometerKm.toLocaleString()} km</strong></span>
                  <span>Since Last Oil Change: <strong>{unit.distanceSincePmsKm.toLocaleString()} / 10,000 km</strong></span>
                </div>
              </div>

              {/* Telemetry Indicator Breakdown */}
              <div className="telemetry-summary-rows">
                <div className="telemetry-mini-row">
                  <span className="t-name">Coolant Temp (80-105°C):</span>
                  <strong className={`t-val ${unit.telemetry.coolantTempC > 105 ? 'danger' : 'success'}`}>
                    {unit.telemetry.coolantTempC}°C
                  </strong>
                </div>
                <div className="telemetry-mini-row">
                  <span className="t-name">Fuel Trim (ST / LT ±10%):</span>
                  <strong className={`t-val ${Math.abs(unit.telemetry.longTermTrimPct) > 10 ? 'danger' : 'success'}`}>
                    {unit.telemetry.shortTermTrimPct}% / {unit.telemetry.longTermTrimPct}%
                  </strong>
                </div>
                <div className="telemetry-mini-row">
                  <span className="t-name">Battery Voltage (13.2-14.8V):</span>
                  <strong className={`t-val ${unit.telemetry.batteryVoltage < 13.2 ? 'warning' : 'success'}`}>
                    {unit.telemetry.batteryVoltage} V
                  </strong>
                </div>
                <div className="telemetry-mini-row">
                  <span className="t-name">Stored ECU Fault Codes:</span>
                  <strong className={`t-val ${unit.telemetry.dtcs.length > 0 ? 'danger' : 'success'}`}>
                    {unit.telemetry.dtcs.length === 0 ? '0 DTCs (Clean)' : `${unit.telemetry.dtcs.join(', ')}`}
                  </strong>
                </div>
              </div>

              {/* Card Actions */}
              <div className="card-actions-row">
                <button 
                  className="btn-card-secondary"
                  onClick={() => setSelectedUnitForTelemetry(unit)}
                >
                  <Icons.Info size={14} /> Condition Breakdown
                </button>
                <button 
                  className="btn-card-primary"
                  onClick={() => {
                    setSelectedUnitForSchedule(unit);
                    setServiceActionNotes('');
                  }}
                >
                  <Icons.Tool size={14} /> Schedule Service
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: Schedule Service & PMS Reset Modal */}
      {selectedUnitForSchedule && (
        <div className="modal-backdrop" onClick={() => setSelectedUnitForSchedule(null)}>
          <div className="modal-content medium" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Schedule Preventive Maintenance (PMS): {selectedUnitForSchedule.id}</h3>
                <p className="modal-subtitle">
                  {selectedUnitForSchedule.plateNumber} • Odometer: {selectedUnitForSchedule.odometerKm.toLocaleString()} km
                </p>
              </div>
              <button className="close-btn" onClick={() => setSelectedUnitForSchedule(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="pms-alert-callout">
                <Icons.Tool size={22} color="#ca161a" />
                <div>
                  <strong>Operations Manager Maintenance Protocol:</strong>
                  <p>
                    Routine servicing performed every 10,000–15,000 km by the Operations Manager includes engine oil change, oil filter replacement, spark plug cleaning/inspection, and air intake filter replacement.
                  </p>
                </div>
              </div>

              <div className="form-group">
                <label className="input-label">Select Service Package</label>
                <select 
                  className="form-select"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="Oil Change + Inspection (10k km PMS)">Standard 10,000 km PMS (Engine Oil, Filter, Plugs)</option>
                  <option value="Spark Plug & Air Filter Replacement">Intake & Spark Plug Service (Resolve Fuel Trim Lean P0171)</option>
                  <option value="Cooling System & Thermostat Service">Cooling System Flush & Thermostat Replacement (Resolve P0128)</option>
                  <option value="Brake & General Safety Inspection">Brakes, Suspension & Battery Inspection</option>
                </select>
              </div>

              <div className="form-group">
                <label className="input-label">Mechanic / Inspection Notes</label>
                <textarea 
                  className="form-textarea"
                  rows="3"
                  placeholder="Record parts replaced, oil brand used, observed mechanical issues..."
                  value={serviceActionNotes}
                  onChange={(e) => setServiceActionNotes(e.target.value)}
                />
              </div>

              <div className="pms-projection-note">
                <strong>Reset Action:</strong> Completing this service entry will reset unit <strong>{selectedUnitForSchedule.id}</strong>'s distance-since-last-PMS to <strong>0 km</strong>, clear resolved DTC codes, and restore Car Condition Score to <strong>Good (92/100)</strong>.
              </div>
            </div>

            <div className="modal-footer single-action">
              <button 
                className="btn-primary"
                onClick={() => handleCompleteService(selectedUnitForSchedule.id)}
              >
                Confirm & Log Completed PMS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: 7 Subscores Mathematical Breakdown Modal */}
      {selectedUnitForTelemetry && (
        <div className="modal-backdrop" onClick={() => setSelectedUnitForTelemetry(null)}>
          <div className="modal-content medium" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Car Condition Breakdown: {selectedUnitForTelemetry.id}</h3>
                <p className="modal-subtitle">
                  {selectedUnitForTelemetry.plateNumber} • {selectedUnitForTelemetry.model} • Current Odometer: {selectedUnitForTelemetry.odometerKm.toLocaleString()} km
                </p>
              </div>
              <button className="close-btn" onClick={() => setSelectedUnitForTelemetry(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="subscores-table-wrap">
                <table className="subscores-table">
                  <thead>
                    <tr>
                      <th>Telemetry Parameter</th>
                      <th>Normal Operating Range</th>
                      <th>Current Reading</th>
                      <th>Condition Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Engine Coolant Temp</strong></td>
                      <td>80°C – 105°C</td>
                      <td>{selectedUnitForTelemetry.telemetry.coolantTempC}°C</td>
                      <td>
                        <span className={`badge-score ${selectedUnitForTelemetry.telemetry.coolantTempC > 105 ? 'danger' : ''}`}>
                          {selectedUnitForTelemetry.telemetry.coolantTempC <= 105 ? 'Normal (1.00)' : 'High Temp (0.40)'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Fuel Trim Balance</strong></td>
                      <td>Within ±10% STFT / LTFT</td>
                      <td>{selectedUnitForTelemetry.telemetry.shortTermTrimPct}% STFT / {selectedUnitForTelemetry.telemetry.longTermTrimPct}% LTFT</td>
                      <td>
                        <span className={`badge-score ${Math.abs(selectedUnitForTelemetry.telemetry.longTermTrimPct) > 10 ? 'danger' : ''}`}>
                          {Math.abs(selectedUnitForTelemetry.telemetry.longTermTrimPct) <= 10 ? 'Optimal (0.90)' : 'Out of Spec (0.45)'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Battery & Charging Voltage</strong></td>
                      <td>13.2V – 14.8V</td>
                      <td>{selectedUnitForTelemetry.telemetry.batteryVoltage} V</td>
                      <td>
                        <span className={`badge-score ${selectedUnitForTelemetry.telemetry.batteryVoltage < 13.2 ? 'warning' : ''}`}>
                          {selectedUnitForTelemetry.telemetry.batteryVoltage >= 13.2 ? 'Healthy (0.95)' : 'Low Voltage (0.60)'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>ECU Diagnostic Faults</strong></td>
                      <td>0 active trouble codes</td>
                      <td>{selectedUnitForTelemetry.telemetry.dtcs.length === 0 ? '0 Codes (Clean)' : selectedUnitForTelemetry.telemetry.dtcs.join(', ')}</td>
                      <td>
                        <span className={`badge-score ${selectedUnitForTelemetry.telemetry.dtcs.length > 0 ? 'danger' : ''}`}>
                          {selectedUnitForTelemetry.telemetry.dtcs.length === 0 ? 'Clean (1.00)' : 'DTC Fault (0.00)'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Idle Engine Load</strong></td>
                      <td>Baseline idle stability</td>
                      <td>{selectedUnitForTelemetry.telemetry.engineLoadPct}% load</td>
                      <td>
                        <span className="badge-score">Stable (0.85)</span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Fuel Consumption Variance</strong></td>
                      <td>Within expected fuel rate</td>
                      <td>{selectedUnitForTelemetry.fciToday}x baseline</td>
                      <td>
                        <span className={`badge-score ${selectedUnitForTelemetry.fciToday > 1.05 ? 'warning' : ''}`}>
                          {selectedUnitForTelemetry.fciToday <= 1.05 ? 'Normal (0.92)' : 'Elevated (0.65)'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Preventive Service Interval (PMS)</strong></td>
                      <td>Service due every 10,000 km</td>
                      <td>{selectedUnitForTelemetry.distanceSincePmsKm.toLocaleString()} / 10,000 km</td>
                      <td>
                        <span className={`badge-score ${selectedUnitForTelemetry.distanceSincePmsKm >= 10000 ? 'danger' : ''}`}>
                          {selectedUnitForTelemetry.distanceSincePmsKm < 10000 ? 'On Schedule' : 'Overdue'} ({Math.max(0, 1 - selectedUnitForTelemetry.distanceSincePmsKm / 10000).toFixed(2)})
                        </span>
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="2"><strong>Total Car Condition Score (CCS):</strong></td>
                      <td colSpan="2">
                        <strong className="total-ccs-highlight">
                          {selectedUnitForTelemetry.ccsScore} / 100 ({selectedUnitForTelemetry.ccsBadge})
                        </strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
