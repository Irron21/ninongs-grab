import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Icons } from '@shared';
import { INITIAL_FLEET, UNIT_TRAVEL_PATHS, LOCATIONS } from '../../mockData/fleetData';

// Leaflet marker fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapFlyTo({ targetCoords, zoom = 14 }) {
  const map = useMap();
  useEffect(() => {
    if (targetCoords) {
      map.flyTo(targetCoords, zoom, { duration: 1.2 });
    }
  }, [targetCoords, zoom, map]);
  return null;
}

export default function FleetMappingMonitoring({ onNavigate, navPayload }) {
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [selectedUnitId, setSelectedUnitId] = useState('NT-001');
  const [viewMode, setViewMode] = useState('focus'); // 'focus' (Single Unit) or 'eagleEye' (All Units Last Ping)
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPath, setShowPath] = useState(true);
  const [selectedDetailUnit, setSelectedDetailUnit] = useState(null);
  const [selectedDate, setSelectedDate] = useState('2026-11-04');

  // React to cross-module navigation payload (e.g. from Geospatial Bottlenecks)
  useEffect(() => {
    if (navPayload?.selectedUnitId) {
      setSelectedUnitId(navPayload.selectedUnitId);
      setViewMode('focus');
    }
  }, [navPayload]);

  const filteredFleet = fleet.filter(unit => {
    const matchesStatus = statusFilter === 'All' || unit.status === statusFilter;
    const matchesSearch = 
      unit.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.locationName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const selectedUnit = fleet.find(u => u.id === selectedUnitId) || fleet[0];

  // Active / Idle / Maintenance fleet tallies
  const activeCount = fleet.filter(u => u.status === 'Active').length;
  const idleCount = fleet.filter(u => u.status === 'Idle').length;
  const maintCount = fleet.filter(u => u.status === 'Under Maintenance').length;

  const handleSelectUnit = (unitId) => {
    setSelectedUnitId(unitId);
    setViewMode('focus'); // Switch directly to focused single-unit view
  };

  // Custom DivIcon for Map Markers
  const createTaxiDivIcon = (unit, isSelected, isEagleEye) => {
    let color = '#27AE60'; // Active
    if (unit.status === 'Idle') color = '#F2994A';
    if (unit.status === 'Under Maintenance') color = '#EB5757';

    const shortId = unit.id.replace('NT-', '');

    if (isEagleEye) {
      // Compact Eagle-Eye Ping Marker
      return L.divIcon({
        className: 'custom-taxi-marker-pin',
        html: `
          <div style="
            position: relative;
            width: 26px;
            height: 26px;
            border-radius: 50%;
            background: ${color};
            border: 2px solid #FFFFFF;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 800;
            font-size: 10px;
            cursor: pointer;
            transition: transform 0.2s ease;
          ">
            ${shortId}
            <div style="
              position: absolute;
              bottom: -4px;
              width: 6px;
              height: 6px;
              background: ${color};
              transform: rotate(45deg);
              z-index: -1;
            "></div>
          </div>
        `,
        iconSize: [26, 26],
        iconAnchor: [13, 23]
      });
    }

    // Prominent Focused Single-Unit Marker
    return L.divIcon({
      className: 'custom-taxi-marker-pin',
      html: `
        <div style="
          position: relative;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: ${color};
          border: 3px solid #FFFFFF;
          box-shadow: 0 4px 14px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 14px;
          animation: pulseMarker 2s infinite ease-in-out;
        ">
          🚕
          <div style="
            position: absolute;
            bottom: -6px;
            width: 9px;
            height: 9px;
            background: ${color};
            transform: rotate(45deg);
            z-index: -1;
          "></div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 32]
    });
  };

  return (
    <div className="section-container fleet-mapping-view">
      {/* Top Section Summary Banner */}
      <div className="section-header-banner">
        <p className="section-desc">
          Post-shift unit locations, reconstructed Space-Time Path Segments (STPS), and telemetry status for Ninong’s Calamba Grab 15-unit Toyota Vios fleet.
        </p>
        <div className="banner-controls">
          <div className="date-picker-wrap">
            <span className="control-label"><Icons.Calendar size={16} /> Date:</span>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)} 
              className="styled-date-input"
            />
          </div>
          <button 
            className="action-pill-btn secondary"
            onClick={() => setFleet([...INITIAL_FLEET])}
          >
            <Icons.Refresh size={16} /> Refresh State
          </button>
        </div>
      </div>

      <div className="fleet-grid-layout">
        {/* LEFT / CENTER: Interactive Map View */}
        <div className="fleet-map-container">
          <div className="map-toolbar">
            {/* View Mode Toggle: Single Unit Focus vs. Eagle-Eye Overview */}
            <div className="view-mode-toggle">
              <button
                className={`view-mode-btn ${viewMode === 'focus' ? 'active' : ''}`}
                onClick={() => setViewMode('focus')}
                title="Only view selected taxi on the map"
              >
                Focused Unit: <strong>{selectedUnit.id}</strong>
              </button>
              <button
                className={`view-mode-btn ${viewMode === 'eagleEye' ? 'active' : ''}`}
                onClick={() => setViewMode('eagleEye')}
                title="View last known pings of all active fleet units across CALABARZON"
              >
                All Last Pings
              </button>
            </div>

            {/* Quick Hotspot Focus Shortcuts */}
            <div className="quick-locations">
              <span className="location-pill-label">Hotspots:</span>
              <button 
                className="location-pill"
                onClick={() => handleSelectUnit('NT-001')}
              >
                SM Calamba
              </button>
              <button 
                className="location-pill"
                onClick={() => handleSelectUnit('NT-003')}
              >
                Southwoods Mall
              </button>
              <button 
                className="location-pill"
                onClick={() => handleSelectUnit('NT-005')}
              >
                Turbina Hub
              </button>
              <button 
                className="location-pill"
                onClick={() => handleSelectUnit('NT-004')}
              >
                Pansol Corridor
              </button>
              <button 
                className="location-pill"
                onClick={() => handleSelectUnit('NT-006')}
              >
                Los Baños
              </button>
            </div>

            {/* Path Toggle (Active in Focus Mode) */}
            {viewMode === 'focus' && (
              <div className="map-toggle-options">
                <label className="toggle-checkbox">
                  <input 
                    type="checkbox" 
                    checked={showPath} 
                    onChange={(e) => setShowPath(e.target.checked)} 
                  />
                  Show Reconstructed Path
                </label>
              </div>
            )}
          </div>

          <div className="leaflet-map-wrapper">
            <MapContainer 
              center={viewMode === 'focus' && selectedUnit ? selectedUnit.coords : [14.225, 121.15]} 
              zoom={viewMode === 'focus' ? 14 : 12} 
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                maxZoom={19}
              />

              {/* Fly to target coords */}
              <MapFlyTo 
                targetCoords={viewMode === 'focus' && selectedUnit ? selectedUnit.coords : [14.225, 121.15]} 
                zoom={viewMode === 'focus' ? 14 : 12}
              />

              {/* Key Terminal Pins */}
              <CircleMarker center={LOCATIONS.smCalamba.coords} radius={12} pathOptions={{ color: '#ca161a', fillColor: '#ca161a', fillOpacity: 0.2 }}>
                <Popup>
                  <strong>{LOCATIONS.smCalamba.name}</strong><br/>
                  Primary Terminal & Queuing Bay (Calamba City)
                </Popup>
              </CircleMarker>
              <CircleMarker center={LOCATIONS.southwoods.coords} radius={12} pathOptions={{ color: '#2c7be5', fillColor: '#2c7be5', fillOpacity: 0.2 }}>
                <Popup>
                  <strong>{LOCATIONS.southwoods.name}</strong><br/>
                  Secondary Terminal (Biñan, Laguna)
                </Popup>
              </CircleMarker>

              {/* ============================================================ */}
              {/* MODE 1: SINGLE UNIT FOCUS (ONLY CHOSEN TAXI IS ON THE MAP)  */}
              {/* ============================================================ */}
              {viewMode === 'focus' && selectedUnit && (
                <>
                  <Marker
                    key={selectedUnit.id}
                    position={selectedUnit.coords}
                    icon={createTaxiDivIcon(selectedUnit, true, false)}
                  >
                    <Popup autoPan={false}>
                      <div className="map-popup-card">
                        <div className="popup-badge-row">
                          <span className="popup-unit-id">{selectedUnit.id}</span>
                          <span className={`status-badge ${selectedUnit.status.toLowerCase().replace(/\s+/g, '-')}`}>
                            {selectedUnit.status}
                          </span>
                        </div>
                        <div className="popup-title">{selectedUnit.plateNumber} • {selectedUnit.model}</div>
                        <div className="popup-driver">Driver: <strong>{selectedUnit.driverName}</strong></div>
                        <div className="popup-location">{selectedUnit.locationName}</div>
                        <div className="popup-metric-grid">
                          <div><span className="muted">Distance:</span> {selectedUnit.dailyDistanceKm} km</div>
                          <div><span className="muted">Operating:</span> {selectedUnit.operatingHours} hrs</div>
                          <div><span className="muted">Idle Time:</span> {selectedUnit.idleDurationMin} mins</div>
                          <div><span className="muted">Fuel:</span> {selectedUnit.fuelLevel}%</div>
                        </div>
                        <button 
                          className="popup-inspect-btn"
                          onClick={() => setSelectedDetailUnit(selectedUnit)}
                        >
                          View Full Telemetry Breakdown
                        </button>
                      </div>
                    </Popup>
                  </Marker>

                  {/* Reconstructed Path Polyline exclusively for the focused unit */}
                  {showPath && UNIT_TRAVEL_PATHS[selectedUnit.id] && (
                    <Polyline
                      positions={UNIT_TRAVEL_PATHS[selectedUnit.id]}
                      color="#ca161a"
                      weight={4}
                      dashArray="8, 6"
                      opacity={0.85}
                    />
                  )}
                </>
              )}

              {/* ============================================================ */}
              {/* MODE 2: EAGLE-EYE OVERVIEW (ALL LAST PINGS OF ACTIVE TAXIS)  */}
              {/* ============================================================ */}
              {viewMode === 'eagleEye' && filteredFleet.map(unit => {
                const isSelected = unit.id === selectedUnitId;
                return (
                  <Marker
                    key={unit.id}
                    position={unit.coords}
                    icon={createTaxiDivIcon(unit, isSelected, true)}
                    eventHandlers={{
                      click: () => setSelectedUnitId(unit.id)
                    }}
                  >
                    <Popup>
                      <div className="map-popup-card">
                        <div className="popup-badge-row">
                          <span className="popup-unit-id">{unit.id} (Last Ping)</span>
                          <span className={`status-badge ${unit.status.toLowerCase().replace(/\s+/g, '-')}`}>
                            {unit.status}
                          </span>
                        </div>
                        <div className="popup-title">{unit.plateNumber} • {unit.driverName}</div>
                        <div className="popup-location">{unit.locationName}</div>
                        <div className="popup-metric-grid">
                          <div><span className="muted">Speed:</span> {unit.speed} km/h</div>
                          <div><span className="muted">Fuel:</span> {unit.fuelLevel}%</div>
                          <div><span className="muted">Distance:</span> {unit.dailyDistanceKm} km</div>
                          <div><span className="muted">Idle:</span> {unit.idleDurationMin} min</div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                          <button 
                            className="popup-inspect-btn"
                            style={{ flex: 1, background: '#111827' }}
                            onClick={() => {
                              setSelectedUnitId(unit.id);
                              setViewMode('focus');
                            }}
                          >
                            Focus on {unit.id}
                          </button>
                          <button 
                            className="popup-inspect-btn"
                            style={{ flex: 1 }}
                            onClick={() => setSelectedDetailUnit(unit)}
                          >
                            Telemetry
                          </button>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* Floating Quick Legend & Mode Status */}
            <div className="map-floating-legend">
              <div className="legend-header">
                {viewMode === 'focus' ? `Focused: ${selectedUnit.id}` : 'Fleet View'}
              </div>
              <div className="legend-row">
                <span className="legend-dot active"></span> Active ({activeCount})
              </div>
              <div className="legend-row">
                <span className="legend-dot idle"></span> Idle ({idleCount})
              </div>
              <div className="legend-row">
                <span className="legend-dot maintenance"></span> Maintenance ({maintCount})
              </div>
              {viewMode === 'focus' && (
                <>
                  <div className="legend-divider"></div>
                  <div className="legend-row">
                    <span className="legend-line"></span> {selectedUnit.id} STPS Trajectory
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Fleet Summary Table & Controls */}
        <div className="fleet-sidebar-panel">
          <div className="panel-card">
            <div className="panel-header-row">
              <h3>Fleet Units Roster ({filteredFleet.length} of {fleet.length})</h3>
              
              {/* Status Filter */}
              <div className="status-pill-filter">
                {['All', 'Active', 'Idle', 'Under Maintenance'].map(st => (
                  <button 
                    key={st}
                    className={`filter-pill-btn ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'Under Maintenance' ? 'Maintenance' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="search-bar-wrap">
              <Icons.Search size={16} />
              <input 
                type="text" 
                placeholder="Search unit, plate, driver, location..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            {/* Eagle-Eye Overview Button in Roster */}
            <div 
              className={`eagle-eye-roster-banner ${viewMode === 'eagleEye' ? 'active' : ''}`}
              onClick={() => setViewMode('eagleEye')}
            >
              <div className="banner-text">
                <strong>Fleet Overview</strong>
                <span>Display all {filteredFleet.length} last ping locations simultaneously</span>
              </div>
              <span className="banner-indicator">{viewMode === 'eagleEye' ? 'ACTIVE' : 'VIEW'}</span>
            </div>

            {/* Fleet Units List / Table */}
            <div className="fleet-unit-cards-scroll">
              {filteredFleet.map(unit => {
                const isSelected = unit.id === selectedUnitId && viewMode === 'focus';
                return (
                  <div 
                    key={unit.id}
                    className={`unit-item-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectUnit(unit.id)}
                  >
                    {/* Top Row: Unit ID, Plate, Driver & Status Badge */}
                    <div className="unit-card-header">
                      <div className="unit-card-identity">
                        <span className="unit-code-badge">{unit.id}</span>
                        <span className="unit-plate">{unit.plateNumber}</span>
                        <span className="unit-driver-inline" title={`Driver: ${unit.driverName}`}>
                          • {unit.driverName}
                        </span>
                      </div>
                      <span className={`status-badge ${unit.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        ● {unit.status}
                      </span>
                    </div>

                    {/* Middle Row: Location & Live Speed Indicator */}
                    <div className="unit-card-middle">
                      <div className="unit-location-wrap" title={unit.locationName}>
                        <Icons.Pin size={12} className="pin-icon" />
                        <span className="unit-location-text">{unit.locationName}</span>
                      </div>
                      {unit.speed > 0 ? (
                        <span className="unit-speed-pill moving">{unit.speed} km/h</span>
                      ) : (
                        <span className="unit-speed-pill stopped">0 km/h</span>
                      )}
                    </div>

                    {/* Bottom Row: Compact Metrics Strip + Inspect Button */}
                    <div className="unit-card-footer">
                      <div className="unit-metrics-strip">
                        <span className="metric-chip" title="Daily Traveled Distance">
                          <span className="m-lbl">Dist:</span> <strong>{unit.dailyDistanceKm}</strong>km
                        </span>
                        <span className="metric-chip" title="Operating Hours Today">
                          <span className="m-lbl">Time:</span> <strong>{unit.operatingHours}</strong>h
                        </span>
                        <span className={`metric-chip ${unit.idleDurationMin > 60 ? 'warning' : ''}`} title="Idle Wait Duration">
                          <span className="m-lbl">Idle:</span> <strong>{unit.idleDurationMin}</strong>m
                        </span>
                      </div>

                      <button 
                        className="btn-inspect-mini"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDetailUnit(unit);
                        }}
                        title="Inspect ECU telemetry & diagnostic profile"
                      >
                        Inspect <Icons.ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Full Telemetry Breakdown Drawer */}
      {selectedDetailUnit && (
        <div className="modal-backdrop" onClick={() => setSelectedDetailUnit(null)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Unit Telemetry & Operational Profile: {selectedDetailUnit.id}</h3>
                <p className="modal-subtitle">
                  {selectedDetailUnit.plateNumber} • {selectedDetailUnit.model} • Driver: {selectedDetailUnit.driverName}
                </p>
              </div>
              <button className="close-btn" onClick={() => setSelectedDetailUnit(null)}>×</button>
            </div>

            <div className="modal-body">
              {/* Top Overview Cards */}
              <div className="detail-stat-row">
                <div className="detail-stat-box">
                  <div className="stat-label">Car Condition Score (CCS)</div>
                  <div className="stat-num">{selectedDetailUnit.ccsScore}/100</div>
                  <span className={`badge ${selectedDetailUnit.ccsBadge.toLowerCase().replace(/\s+/g, '-')}`}>
                    {selectedDetailUnit.ccsBadge}
                  </span>
                </div>
                <div className="detail-stat-box">
                  <div className="stat-label">Daily Fuel Economy (FCI)</div>
                  <div className="stat-num">{selectedDetailUnit.fciToday}</div>
                  <span className="stat-sub">vs vehicle baseline 1.00</span>
                </div>
                <div className="detail-stat-box">
                  <div className="stat-label">Distance to Next PMS</div>
                  <div className="stat-num">{(selectedDetailUnit.pmsIntervalKm - selectedDetailUnit.distanceSincePmsKm).toLocaleString()} km</div>
                  <span className="stat-sub">Interval: 10,000 km</span>
                </div>
                <div className="detail-stat-box">
                  <div className="stat-label">Operational Index (OOI)</div>
                  <div className="stat-num">{selectedDetailUnit.ooiScore}</div>
                  <span className="stat-sub">Fleet Target: ≥ 80.0</span>
                </div>
              </div>

              {/* 1Hz OBD-II Mechanical Parameters */}
              <div className="telemetry-section-block">
                <h4>Synchronized OBD-II Parameter IDs (1Hz ELM327 Stream)</h4>
                <div className="telemetry-pill-grid">
                  <div className="telemetry-pill-card">
                    <div className="param-name">Engine RPM</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.rpm.toLocaleString()} <span className="param-unit">rev/min</span></div>
                    <div className="param-hint">Idle standard: 700-800 RPM</div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Throttle Position</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.throttlePct}%</div>
                    <div className="param-hint">Eco threshold: &lt; 50%</div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Mass Air Flow (MAF)</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.mafGps} <span className="param-unit">g/s</span></div>
                    <div className="param-hint">Direct ECU combustion flow</div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Instantaneous Fuel Flow</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.fuelFlowLph} <span className="param-unit">L/hr</span></div>
                    <div className="param-hint">Torque Pro calibrated flow</div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Coolant Temperature</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.coolantTempC} <span className="param-unit">°C</span></div>
                    <div className={`param-hint ${selectedDetailUnit.telemetry.coolantTempC > 105 ? 'text-danger' : 'text-success'}`}>
                      Normal Band: 80°C - 105°C
                    </div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Short-Term Fuel Trim</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.shortTermTrimPct}%</div>
                    <div className="param-hint">Target: within ±10%</div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Long-Term Fuel Trim</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.longTermTrimPct}%</div>
                    <div className={`param-hint ${Math.abs(selectedDetailUnit.telemetry.longTermTrimPct) > 10 ? 'text-danger' : 'text-success'}`}>
                      Persistent correction: ±10%
                    </div>
                  </div>
                  <div className="telemetry-pill-card">
                    <div className="param-name">Battery Voltage</div>
                    <div className="param-value">{selectedDetailUnit.telemetry.batteryVoltage} <span className="param-unit">V</span></div>
                    <div className="param-hint">Charging target: 13.2 - 14.8V</div>
                  </div>
                </div>
              </div>

              {/* Diagnostic Trouble Codes */}
              <div className="dtc-section-block">
                <h4>Stored Diagnostic Trouble Codes (DTC Scan)</h4>
                {selectedDetailUnit.telemetry.dtcs.length === 0 ? (
                  <div className="clean-dtc-box">
                    <Icons.CheckCircle size={20} color="#27AE60" />
                    <span>No stored diagnostic trouble codes found. ECU reports clean emissions & mechanical sensors.</span>
                  </div>
                ) : (
                  <div className="warning-dtc-box">
                    <Icons.AlertCircle size={20} color="#EB5757" />
                    <div>
                      <strong>Active Fault Codes Detected:</strong>
                      <div className="dtc-tags">
                        {selectedDetailUnit.telemetry.dtcs.map(code => (
                          <span key={code} className="dtc-pill">{code}</span>
                        ))}
                      </div>
                      <p className="dtc-note">Unit flagged for immediate mechanic review by Operations Manager.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedDetailUnit(null)}>Close</button>
              <button 
                className="btn-primary" 
                onClick={() => {
                  setSelectedDetailUnit(null);
                  if (onNavigate) onNavigate('maintenance', { unitId: selectedDetailUnit.id });
                }}
              >
                Go to Preventive Maintenance Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
