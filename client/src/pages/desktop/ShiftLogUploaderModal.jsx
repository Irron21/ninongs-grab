import React, { useState } from 'react';
import { Icons } from '@shared';
import { FUEL_PRICE_PER_LITER } from '../../mockData/fleetData';

export default function ShiftLogUploaderModal({ isOpen, onClose, onUploadComplete }) {
  const [selectedUnit, setSelectedUnit] = useState('NT-001');
  const [selectedSample, setSelectedSample] = useState('sample-1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);
  const [processedResult, setProcessedResult] = useState(null);

  if (!isOpen) return null;

  const sampleLogs = [
    {
      id: 'sample-1',
      title: 'NT-001 Shift Log: SM Calamba ⇄ Southwoods Mall (25.4 km)',
      driver: 'DRV-01 (Reynaldo Cruz)',
      recordsCount: 3000,
      dominantZone: 'SLEX Free-flow Corridor'
    },
    {
      id: 'sample-2',
      title: 'NT-004 Shift Log: Calamba ⇄ Pansol ⇄ Los Baños (16.2 km)',
      driver: 'DRV-04 (Pedro Penduko)',
      recordsCount: 3900,
      dominantZone: 'Pansol Resort Choke Point (+28% delay)'
    },
    {
      id: 'sample-3',
      title: 'NT-008 Shift Log: Turbina Terminal Loop (14.5 km)',
      driver: 'DRV-08 (Apolinario Mabini)',
      recordsCount: 2700,
      dominantZone: 'Turbina Transit Interchange'
    }
  ];

  const handleStartProcessing = () => {
    setIsProcessing(true);
    setProcessStep(1);
    setProcessedResult(null);

    // Step 1: 1Hz Sync & Rolling Median (800ms)
    setTimeout(() => {
      setProcessStep(2);
      // Step 2: STPS & Spatial Drift Filter (800ms)
      setTimeout(() => {
        setProcessStep(3);
        // Step 3: OSMnx Map-Matching & Gradient (800ms)
        setTimeout(() => {
          setProcessStep(4);
          // Step 4: TensorFlow LSTM-RNN Inference (800ms)
          setTimeout(() => {
            setProcessStep(5);
            // Completed!
            const isHighBurn = selectedSample === 'sample-2';
            const res = {
              tripId: `TRP-${Math.floor(1000 + Math.random() * 9000)}`,
              unitId: selectedUnit,
              recordsProcessed: selectedSample === 'sample-2' ? 3900 : 3000,
              distanceKm: isHighBurn ? 16.2 : 25.4,
              measuredFuelL: isHighBurn ? 1.95 : 2.12,
              expectedFuelL: isHighBurn ? 1.52 : 2.08,
              actualFci: isHighBurn ? 1.38 : 0.99,
              expectedFci: isHighBurn ? 1.08 : 0.98,
              variancePct: isHighBurn ? 28.3 : 1.9,
              fuelCostPhp: (isHighBurn ? 1.95 : 2.12) * FUEL_PRICE_PER_LITER,
              exceeds15Pct: isHighBurn,
              mobileMin: isHighBurn ? 31 : 42,
              stationaryMin: isHighBurn ? 34 : 8,
              ccsImpact: isHighBurn ? -2 : +1
            };
            setProcessedResult(res);
            setIsProcessing(false);
            if (onUploadComplete) onUploadComplete(res);
          }, 700);
        }, 700);
      }, 700);
    }, 700);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content medium" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Upload Post-Shift Torque Pro CSV Log</h3>
            <p className="modal-subtitle">
              Synchronize 1Hz ELM327 OBD-II + Smartphone GPS data for STPS reconstruction and LSTM-RNN fuel inference.
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {!processedResult && (
            <>
              <div className="form-group">
                <label className="input-label">Select Taxi Unit</label>
                <select 
                  className="form-select"
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value)}
                  disabled={isProcessing}
                >
                  <option value="NT-001">NT-001 - NAI 1042 (Reynaldo Cruz)</option>
                  <option value="NT-002">NT-002 - NAI 1043 (Juan Dela Cruz)</option>
                  <option value="NT-003">NT-003 - NAI 1044 (Maria Santos)</option>
                  <option value="NT-004">NT-004 - NAI 1045 (Pedro Penduko)</option>
                  <option value="NT-008">NT-008 - NAI 1049 (Apolinario Mabini)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="input-label">Select Shift Log Source File</label>
                <div className="sample-log-options">
                  {sampleLogs.map(s => (
                    <label 
                      key={s.id} 
                      className={`sample-option-card ${selectedSample === s.id ? 'active' : ''}`}
                    >
                      <input 
                        type="radio" 
                        name="sampleLog" 
                        value={s.id}
                        checked={selectedSample === s.id}
                        onChange={() => setSelectedSample(s.id)}
                        disabled={isProcessing}
                      />
                      <div className="sample-info">
                        <strong>{s.title}</strong>
                        <div className="sample-sub">{s.driver} • {s.recordsCount} 1Hz rows • {s.dominantZone}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Processing Progress Indicator */}
              {isProcessing && (
                <div className="processing-stepper-box">
                  <div className="stepper-title">
                    <Icons.Refresh size={18} className="spin-icon" /> Executing 5-Phase Telemetry Pipeline...
                  </div>

                  <div className="steps-list">
                    <div className={`step-item ${processStep >= 1 ? 'completed' : ''}`}>
                      <span className="step-num">{processStep > 1 ? '✓' : '1'}</span>
                      <span>Phase 1: 1Hz Timestamp Synchronization & Rolling Median Noise Filter</span>
                    </div>
                    <div className={`step-item ${processStep >= 2 ? 'completed' : ''}`}>
                      <span className="step-num">{processStep > 2 ? '✓' : '2'}</span>
                      <span>Phase 2: Space-Time Path Segment (STPS) & GPS Drift Filtering</span>
                    </div>
                    <div className={`step-item ${processStep >= 3 ? 'completed' : ''}`}>
                      <span className="step-num">{processStep > 3 ? '✓' : '3'}</span>
                      <span>Phase 2: OSMnx Map-Matching, Road Gradient & Congestion Buffers</span>
                    </div>
                    <div className={`step-item ${processStep >= 4 ? 'completed' : ''}`}>
                      <span className="step-num">{processStep > 4 ? '✓' : '4'}</span>
                      <span>Phase 3: Python FastAPI LSTM-RNN Sequential Fuel Inference</span>
                    </div>
                    <div className={`step-item ${processStep >= 5 ? 'completed' : ''}`}>
                      <span className="step-num">{processStep >= 5 ? '✓' : '5'}</span>
                      <span>Phase 4: Car Condition Score (CCS) & OOI Metric Reconciliation</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Processed Results Summary */}
          {processedResult && (
            <div className="processed-results-card">
              <div className="results-badge-top">
                <Icons.CheckCircle size={22} color="#27AE60" />
                <h3>Shift Log Successfully Ingested & Analyzed!</h3>
              </div>

              <div className="results-grid">
                <div className="res-stat-box">
                  <div className="res-label">Assigned Trip ID</div>
                  <div className="res-val code-font">{processedResult.tripId}</div>
                  <div className="res-sub">{processedResult.unitId} • {processedResult.recordsProcessed.toLocaleString()} 1Hz seconds</div>
                </div>
                <div className="res-stat-box">
                  <div className="res-label">Measured Fuel</div>
                  <div className="res-val">{processedResult.measuredFuelL} L</div>
                  <div className="res-sub">₱{processedResult.fuelCostPhp.toFixed(2)} at ₱{FUEL_PRICE_PER_LITER.toFixed(2)}/L</div>
                </div>
                <div className="res-stat-box">
                  <div className="res-label">LSTM Expected Fuel</div>
                  <div className="res-val">{processedResult.expectedFuelL} L</div>
                  <div className="res-sub">Trip Expected FCI: {processedResult.expectedFci}</div>
                </div>
                <div className="res-stat-box">
                  <div className="res-label">Fuel Variance</div>
                  <div className={`res-val ${processedResult.exceeds15Pct ? 'text-danger' : 'text-success'}`}>
                    +{processedResult.variancePct}%
                  </div>
                  <div className="res-sub">{processedResult.exceeds15Pct ? '🚨 Flagged: Exceeds 15% Threshold' : 'Within Normal Bounds'}</div>
                </div>
              </div>

              <div className="stps-breakdown-sub">
                <strong>STPS Activity:</strong> {processedResult.mobileMin} mins mobile transit vs {processedResult.stationaryMin} mins stationary idling.
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose} disabled={isProcessing}>
            {processedResult ? 'Close' : 'Cancel'}
          </button>
          {!processedResult && (
            <button 
              className="btn-primary" 
              onClick={handleStartProcessing} 
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing Telemetry...' : 'Process Shift Log File'}
            </button>
          )}
          {processedResult && (
            <button 
              className="btn-primary" 
              onClick={() => {
                setProcessedResult(null);
                onClose();
              }}
            >
              Done & Return to Dashboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
