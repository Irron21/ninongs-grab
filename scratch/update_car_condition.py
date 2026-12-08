import re

jsx_path = 'client/src/pages/desktop/CarConditionMaintenance.jsx'

with open(jsx_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update card button label
content = content.replace(
    '<Icons.Info size={14} /> Full 7 Subscores',
    '<Icons.Info size={14} /> Condition Breakdown'
)

# 2. Remove Cancel button in Schedule Service modal
old_schedule_footer = """            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedUnitForSchedule(null)}>Cancel</button>
              <button 
                className="btn-primary"
                onClick={() => handleCompleteService(selectedUnitForSchedule.id)}
              >
                Confirm & Log Completed PMS
              </button>
            </div>"""

new_schedule_footer = """            <div className="modal-footer single-action">
              <button 
                className="btn-primary"
                onClick={() => handleCompleteService(selectedUnitForSchedule.id)}
              >
                Confirm & Log Completed PMS
              </button>
            </div>"""

content = content.replace(old_schedule_footer, new_schedule_footer)

# 3. Clean up Modal 2 (Subscores Breakdown)
old_modal_content = """            <div className="modal-header">
              <div>
                <h3>Car Condition Score (CCS) Subscores: {selectedUnitForTelemetry.id}</h3>
                <p className="modal-subtitle">
                  Formula: CCS = 100 × Σ (wⱼ × sⱼ) with equal weights wⱼ = 1/7
                </p>
              </div>
              <button className="close-btn" onClick={() => setSelectedUnitForTelemetry(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="subscores-table-wrap">
                <table className="subscores-table">
                  <thead>
                    <tr>
                      <th>Subscore (sⱼ)</th>
                      <th>Telemetry Parameter & Criteria</th>
                      <th>Measured Value</th>
                      <th>Computed sⱼ</th>
                      <th>Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>s₁ (Coolant Temp)</strong></td>
                      <td>Normal operating band 80°C - 105°C</td>
                      <td>{selectedUnitForTelemetry.telemetry.coolantTempC}°C</td>
                      <td><span className="badge-score">{selectedUnitForTelemetry.telemetry.coolantTempC <= 105 ? '1.00' : '0.40'}</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₂ (Fuel Trim)</strong></td>
                      <td>Short & Long term fuel trim within ±10%</td>
                      <td>{selectedUnitForTelemetry.telemetry.longTermTrimPct}% LTFT</td>
                      <td><span className="badge-score">{Math.abs(selectedUnitForTelemetry.telemetry.longTermTrimPct) <= 10 ? '0.90' : '0.45'}</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₃ (Charging Voltage)</strong></td>
                      <td>Control module voltage 13.2V - 14.8V</td>
                      <td>{selectedUnitForTelemetry.telemetry.batteryVoltage} V</td>
                      <td><span className="badge-score">{selectedUnitForTelemetry.telemetry.batteryVoltage >= 13.2 ? '0.95' : '0.60'}</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₄ (DTC Scan)</strong></td>
                      <td>Diagnostic Trouble Codes (1 if 0 DTC, 0 if present)</td>
                      <td>{selectedUnitForTelemetry.telemetry.dtcs.length === 0 ? '0 DTCs' : `${selectedUnitForTelemetry.telemetry.dtcs.length} Code(s)`}</td>
                      <td><span className="badge-score">{selectedUnitForTelemetry.telemetry.dtcs.length === 0 ? '1.00' : '0.00'}</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₅ (Idle Engine Load)</strong></td>
                      <td>Stationary engine load drift relative to baseline</td>
                      <td>{selectedUnitForTelemetry.telemetry.engineLoadPct}% load</td>
                      <td><span className="badge-score">0.85</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₆ (Fuel Deviation)</strong></td>
                      <td>7-day ratio of measured fuel to LSTM expected</td>
                      <td>{selectedUnitForTelemetry.fciToday}x expected</td>
                      <td><span className="badge-score">{selectedUnitForTelemetry.fciToday <= 1.05 ? '0.92' : '0.65'}</span></td>
                      <td>14.3%</td>
                    </tr>
                    <tr>
                      <td><strong>s₇ (Service Interval)</strong></td>
                      <td>max(0, 1 - dᵥ / 10,000 km)</td>
                      <td>{selectedUnitForTelemetry.distanceSincePmsKm.toLocaleString()} km</td>
                      <td><span className="badge-score">{Math.max(0, 1 - selectedUnitForTelemetry.distanceSincePmsKm / 10000).toFixed(2)}</span></td>
                      <td>14.3%</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3"><strong>Total Weighted Car Condition Score (CCS):</strong></td>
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

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedUnitForTelemetry(null)}>Close</button>
            </div>"""

new_modal_content = """            <div className="modal-header">
              <div>
                <h3>Car Condition Breakdown: {selectedUnitForTelemetry.id}</h3>
                <p className="modal-subtitle">
                  Formula: CCS = 100 × Σ (wⱼ × sⱼ)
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
            </div>"""

if old_modal_content in content:
    content = content.replace(old_modal_content, new_modal_content)
    print("Replaced modal 2 content directly")
else:
    print("Old modal content not matched directly, normalizing newlines...")
    content_norm = content.replace('\r\n', '\n')
    old_norm = old_modal_content.replace('\r\n', '\n')
    if old_norm in content_norm:
        content_norm = content_norm.replace(old_norm, new_modal_content.replace('\r\n', '\n'))
        content = content_norm.replace('\n', '\r\n')
        print("Replaced modal 2 content with normalized newlines")
    else:
        print("Still not matched modal 2 content")

with open(jsx_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Done updating CarConditionMaintenance.jsx")
