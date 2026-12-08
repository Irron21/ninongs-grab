import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Circle, CircleMarker, Popup, Polyline, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Icons } from '@shared';
import { 
  DYNAMIC_BOTTLENECK_CATALOG,
  getDynamicallyDetectedBottlenecks,
  TIME_OF_DAY_PRESETS,
  GOOGLE_MAPS_LOCATIONS,
  calculateFreeTurnByTurnRoutes,
  getDistanceKm,
  resolveLocation,
  resolveBottleneck
} from '../../mockData/fleetData';

// Fix default leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Origin / Destination Pin Icons for Google Maps styling
const createPinIcon = (letter, color) => {
  return L.divIcon({
    className: 'custom-route-pin',
    html: `<div style="background-color: ${color}; color: white; width: 26px; height: 26px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 5px rgba(0,0,0,0.3); border: 2px solid #FFFFFF;">
      <span style="transform: rotate(45deg); font-size: 11px; font-weight: 800;">${letter}</span>
    </div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26]
  });
};

const originIcon = createPinIcon('A', '#10B981');
const destIcon = createPinIcon('B', '#CA161A');

function MapBoundsController({ routePolyline, focusCoords }) {
  const map = useMap();

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 14, { duration: 0.8 });
    } else if (routePolyline && routePolyline.length > 1) {
      const bounds = L.latLngBounds(routePolyline);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [routePolyline, focusCoords, map]);

  return null;
}

// Map Click Listener for "Set on Map" Mode
function MapClickSetter({ isPickingMode, onLocationPicked }) {
  useMapEvents({
    click(e) {
      if (isPickingMode) {
        onLocationPicked([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]);
      }
    }
  });
  return null;
}

export default function GeospatialRouteProfiling({ onNavigate, navPayload, fuelPrice = 88.50, onUpdateFuelPrice }) {
  // Customizable Time Controls (Non-predetermined, arbitrary time input)
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('20:30');
  const [activePreset, setActivePreset] = useState('all-day');

  // Unified Kinematic & Detection Sliders
  const [bufferRadius, setBufferRadius] = useState(450); // meters
  const [speedThreshold, setSpeedThreshold] = useState(20); // km/h
  const [minDwellTime, setMinDwellTime] = useState(30); // seconds

  // Dual Source Layer Visibility (Togglable & Visually Distinct)
  const [showFleetStps, setShowFleetStps] = useState(true);
  const [showTrafficApi, setShowTrafficApi] = useState(true);

  // Severity Quick Filter
  const [severityFilter, setSeverityFilter] = useState('all');

  // Inspection Focus & Manual Toggles
  const [selectedDate, setSelectedDate] = useState('2026-11-04');
  const [selectedBottleneck, setSelectedBottleneck] = useState(() => {
    if (navPayload?.focusBottleneckId || navPayload?.dominantHotspot) {
      return resolveBottleneck(navPayload.focusBottleneckId, navPayload.dominantHotspot);
    }
    return null;
  });
  const [hiddenBottleneckIds, setHiddenBottleneckIds] = useState({});
  const [isScanning, setIsScanning] = useState(false);

  // GOOGLE MAPS STYLE CUSTOMIZABLE ORIGIN & DESTINATION ROUTE ANALYSIS
  const [originLocation, setOriginLocation] = useState(() => {
    if (navPayload?.originId || navPayload?.originName) {
      return resolveLocation(navPayload.originId, navPayload.originName) || GOOGLE_MAPS_LOCATIONS[0];
    }
    return GOOGLE_MAPS_LOCATIONS[0]; // SM City Calamba
  });

  const [destLocation, setDestLocation] = useState(() => {
    if (navPayload?.destId || navPayload?.destName) {
      return resolveLocation(navPayload.destId, navPayload.destName) || GOOGLE_MAPS_LOCATIONS[4];
    }
    return GOOGLE_MAPS_LOCATIONS[4]; // Southwoods Mall (Biñan)
  });
  const [customRoutes, setCustomRoutes] = useState([]);
  const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);
  const [isRoutingLoading, setIsRoutingLoading] = useState(false);

  // Pick on Map State
  const [pickingTarget, setPickingTarget] = useState(null); // 'origin' | 'dest' | null

  // Calculate Routes whenever Origin or Destination changes
  const fetchOrCalculateRoutes = useCallback(async (origin, dest) => {
    if (!origin?.coords || !dest?.coords) return;
    setIsRoutingLoading(true);
    try {
      const routes = await calculateFreeTurnByTurnRoutes(
        origin.coords,
        dest.coords,
        origin.name,
        dest.name
      );
      setCustomRoutes(routes);
      setSelectedRouteIdx(0);
      setSelectedBottleneck(null);
    } finally {
      setIsRoutingLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrCalculateRoutes(originLocation, destLocation);
  }, [originLocation, destLocation, fetchOrCalculateRoutes]);

  // Synchronize with external navigation (e.g. Inspect Route from RNN Trip Auditor)
  useEffect(() => {
    if (navPayload) {
      const foundOrigin = resolveLocation(navPayload.originId, navPayload.originName);
      const foundDest = resolveLocation(navPayload.destId, navPayload.destName);
      const foundBn = resolveBottleneck(navPayload.focusBottleneckId, navPayload.dominantHotspot);

      if (foundOrigin) setOriginLocation(foundOrigin);
      if (foundDest) setDestLocation(foundDest);
      if (foundBn) handleSelectBottleneck(foundBn);
    }
  }, [navPayload]);

  // Handle Preset Clicks (Populates custom start/end time while remaining fully editable)
  const handleApplyPreset = (preset) => {
    setActivePreset(preset.id);
    setStartTime(preset.startTime);
    setEndTime(preset.endTime);
  };

  // Trigger dynamic clustering computation
  const detectedBottlenecks = useMemo(() => {
    return getDynamicallyDetectedBottlenecks({
      startTime: startTime,
      endTime: endTime,
      speedThresholdKmh: speedThreshold,
      minDwellSec: minDwellTime,
      severityFilter: severityFilter,
      includeFleet: showFleetStps,
      includeApi: showTrafficApi
    });
  }, [startTime, endTime, speedThreshold, minDwellTime, severityFilter, showFleetStps, showTrafficApi]);

  // Compute visible bottlenecks after manual item toggling
  const visibleBottlenecks = useMemo(() => {
    return detectedBottlenecks.filter(b => !hiddenBottleneckIds[b.id]);
  }, [detectedBottlenecks, hiddenBottleneckIds]);

  // Bottlenecks pagination (6 items per page for scalable display without nested scrolling)
  const [bottleneckPage, setBottleneckPage] = useState(1);
  const BOTTLENECKS_PER_PAGE = 6;
  const totalBottleneckPages = Math.max(1, Math.ceil(detectedBottlenecks.length / BOTTLENECKS_PER_PAGE));

  // Reset or adjust page when detected list changes
  useEffect(() => {
    if (bottleneckPage > totalBottleneckPages) {
      setBottleneckPage(1);
    }
  }, [totalBottleneckPages, bottleneckPage]);

  const paginatedBottlenecks = useMemo(() => {
    const startIdx = (bottleneckPage - 1) * BOTTLENECKS_PER_PAGE;
    return detectedBottlenecks.slice(startIdx, startIdx + BOTTLENECKS_PER_PAGE);
  }, [detectedBottlenecks, bottleneckPage]);

  const handleSelectBottleneck = (bn) => {
    setSelectedBottleneck(bn);
    if (bn) {
      const idx = detectedBottlenecks.findIndex(b => b.id === bn.id);
      if (idx !== -1) {
        setBottleneckPage(Math.floor(idx / BOTTLENECKS_PER_PAGE) + 1);
      }
    }
  };

  // Dynamic aggregate metrics
  const avgRouteVariance = useMemo(() => {
    if (visibleBottlenecks.length === 0) return 0;
    const sum = visibleBottlenecks.reduce((acc, b) => acc + b.avgRouteVariancePct, 0);
    return Math.round(sum / visibleBottlenecks.length);
  }, [visibleBottlenecks]);

  const peakBottleneck = useMemo(() => {
    if (visibleBottlenecks.length === 0) return null;
    return [...visibleBottlenecks].sort((a, b) => b.avgRouteVariancePct - a.avgRouteVariancePct)[0];
  }, [visibleBottlenecks]);

  const avgSpeed = useMemo(() => {
    if (visibleBottlenecks.length === 0) return 0;
    const sum = visibleBottlenecks.reduce((acc, b) => acc + b.avgSpeedKmh, 0);
    return (sum / visibleBottlenecks.length).toFixed(1);
  }, [visibleBottlenecks]);

  const handleToggleBottleneck = (id) => {
    setHiddenBottleneckIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleRunDetectionScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 600);
  };

  const handleSwapOriginDest = () => {
    const temp = originLocation;
    setOriginLocation(destLocation);
    setDestLocation(temp);
  };

  const handleLocationPickedOnMap = (coords) => {
    const customLoc = {
      id: `custom-map-loc-${Date.now()}`,
      name: `Custom Map Pin (${coords[0]}, ${coords[1]})`,
      address: `Selected via Map Coordinates`,
      coords: coords,
      category: 'Map Pick'
    };

    if (pickingTarget === 'origin') {
      setOriginLocation(customLoc);
    } else if (pickingTarget === 'dest') {
      setDestLocation(customLoc);
    }
    setPickingTarget(null);
  };

  const getSeverityColor = (intensity) => {
    if (intensity === 'critical') return '#CA161A';
    if (intensity === 'high') return '#E65100';
    if (intensity === 'moderate') return '#F59E0B';
    return '#10B981';
  };

  const activeRoute = customRoutes[selectedRouteIdx] || customRoutes[0];

  return (
    <div className="section-container geospatial-profiling-view">
      {/* Top Banner */}
      <div className="section-header-banner">
        <p className="section-desc">
          Dynamic bottleneck detection & congestion profiling across Ninong’s Calamba & CALABARZON operating zone.
          Spatial clusters are dynamically identified from kinematic fleet telemetry (STPS dwell times & speed drops) alongside connected traffic feeds.
        </p>
        <div className="banner-controls">
          <div className="date-picker-wrap">
            <span className="control-label"><Icons.Calendar size={15} /> Analysis Date:</span>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)} 
              className="styled-date-input"
            />
          </div>

          <button 
            className={`action-pill-btn primary ${isScanning ? 'scanning' : ''}`}
            onClick={handleRunDetectionScan}
            title="Scan telemetry logs and recalculate dynamic clusters"
          >
            <Icons.Refresh size={14} className={isScanning ? 'spin-icon' : ''} />
            {isScanning ? 'Clustering Telemetry...' : 'Run Detection Scan'}
          </button>
        </div>
      </div>

      <div className="geo-main-grid">
        {/* LEFT: Unified Controls Bar + Map Area */}
        <div className="geo-map-area">
          {/* UNIFIED TUNING TOOLBAR ABOVE THE MAP (Sliders, Custom Time, Dual Source) */}
          <div className="unified-detection-toolbar">
            {/* Row 1: Customizable Time Range, Dual Source Toggles & Severity Filter */}
            <div className="toolbar-row-primary">
              {/* Customizable Time Range */}
              <div className="toolbar-section time-customizer-section">
                <span className="tb-section-label">
                  <Icons.Clock size={13} /> Time Range:
                </span>
                <div className="time-range-inputs">
                  <input 
                    type="time" 
                    value={startTime} 
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      setActivePreset('custom');
                    }}
                    className="time-stepper-input"
                    title="Custom Start Time"
                  />
                  <span className="time-sep">to</span>
                  <input 
                    type="time" 
                    value={endTime} 
                    onChange={(e) => {
                      setEndTime(e.target.value);
                      setActivePreset('custom');
                    }}
                    className="time-stepper-input"
                    title="Custom End Time"
                  />
                </div>

                {/* Quick Preset Chips */}
                <div className="quick-presets-chips">
                  {TIME_OF_DAY_PRESETS.map(preset => (
                    <button
                      key={preset.id}
                      className={`preset-chip-btn ${activePreset === preset.id ? 'active' : ''}`}
                      onClick={() => handleApplyPreset(preset)}
                      title={preset.description}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dual Source Layer Toggles (Distinct & Togglable - Zero Emojis / No SVGs) */}
              <div className="toolbar-section dual-source-section">
                <span className="tb-section-label">
                  <Icons.Layers size={13} /> Source Layers:
                </span>
                <div className="source-checkbox-group">
                  <label className={`source-toggle-label fleet-source ${showFleetStps ? 'checked' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={showFleetStps}
                      onChange={(e) => setShowFleetStps(e.target.checked)}
                    />
                    <span className="source-tag-chip fleet">FLEET</span>
                    <span className="source-name">STPS Dwell Logs</span>
                  </label>

                  <label className={`source-toggle-label api-source ${showTrafficApi ? 'checked' : ''}`}>
                    <input 
                      type="checkbox"
                      checked={showTrafficApi}
                      onChange={(e) => setShowTrafficApi(e.target.checked)}
                    />
                    <span className="source-tag-chip api">API</span>
                    <span className="source-name">Traffic Ingestion</span>
                  </label>
                </div>
              </div>

              {/* Severity Quick Filter */}
              <div className="toolbar-section severity-section">
                <span className="tb-section-label">Severity:</span>
                <div className="sev-pills-wrap">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'critical', label: 'Critical' },
                    { id: 'high', label: 'High' },
                    { id: 'moderate', label: 'Moderate' }
                  ].map(sev => (
                    <button
                      key={sev.id}
                      className={`sev-compact-btn ${severityFilter === sev.id ? 'active' : ''}`}
                      onClick={() => setSeverityFilter(sev.id)}
                    >
                      {sev.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: All Sliders in the Same Unified Section Above the Map for Uniformity */}
            <div className="toolbar-row-sliders">
              {/* Slider 1: Cluster Radius */}
              <div className="uniform-slider-col">
                <div className="slider-label-row">
                  <span className="slider-title">Cluster Buffer Radius</span>
                  <span className="slider-badge">{bufferRadius}m</span>
                </div>
                <input 
                  type="range"
                  min="200"
                  max="750"
                  step="25"
                  value={bufferRadius}
                  onChange={(e) => setBufferRadius(Number(e.target.value))}
                  className="uniform-range-input"
                />
                <div className="slider-minmax">
                  <span>200m</span>
                  <span>750m</span>
                </div>
              </div>

              {/* Slider 2: Speed Drop Threshold */}
              <div className="uniform-slider-col">
                <div className="slider-label-row">
                  <span className="slider-title">Speed Drop Threshold</span>
                  <span className="slider-badge">≤ {speedThreshold} km/h</span>
                </div>
                <input 
                  type="range"
                  min="8"
                  max="30"
                  step="1"
                  value={speedThreshold}
                  onChange={(e) => setSpeedThreshold(Number(e.target.value))}
                  className="uniform-range-input"
                />
                <div className="slider-minmax">
                  <span>8 km/h (Dead Stop)</span>
                  <span>30 km/h (Slow)</span>
                </div>
              </div>

              {/* Slider 3: Min Stationary Dwell Time */}
              <div className="uniform-slider-col">
                <div className="slider-label-row">
                  <span className="slider-title">Min Stationary Dwell</span>
                  <span className="slider-badge">≥ {minDwellTime}s</span>
                </div>
                <input 
                  type="range"
                  min="20"
                  max="180"
                  step="10"
                  value={minDwellTime}
                  onChange={(e) => setMinDwellTime(Number(e.target.value))}
                  className="uniform-range-input"
                />
                <div className="slider-minmax">
                  <span>20s (Brief Pause)</span>
                  <span>180s (Long Queue)</span>
                </div>
              </div>

              {/* Cluster Count Quick Badge */}
              <div className="slider-summary-col">
                <div className="summary-badge-card">
                  <div className="sb-count">{visibleBottlenecks.length}</div>
                  <div className="sb-label">Bottlenecks Active</div>
                </div>
              </div>
            </div>
          </div>

          {/* Leaflet Map Area */}
          <div className="geo-leaflet-container">
            {pickingTarget && (
              <div className="map-picking-banner">
                <Icons.Target size={14} />
                <span>Click anywhere on the map to set <strong>{pickingTarget === 'origin' ? 'Origin (Point A)' : 'Destination (Point B)'}</strong></span>
                <button className="btn-cancel-pick" onClick={() => setPickingTarget(null)}>Cancel</button>
              </div>
            )}

            <MapContainer 
              center={[14.2104, 121.1552]} 
              zoom={12} 
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                maxZoom={19}
              />

              <MapBoundsController 
                routePolyline={activeRoute?.polyline} 
                focusCoords={selectedBottleneck?.coords} 
              />

              <MapClickSetter 
                isPickingMode={Boolean(pickingTarget)} 
                onLocationPicked={handleLocationPickedOnMap} 
              />

              {/* Origin Marker (Point A) */}
              {originLocation?.coords && (
                <Marker position={originLocation.coords} icon={originIcon}>
                  <Popup>
                    <div className="pin-popup-card">
                      <strong>Point A: Origin</strong>
                      <div>{originLocation.name}</div>
                      <div className="pin-coords">{originLocation.coords[0]}, {originLocation.coords[1]}</div>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Destination Marker (Point B) */}
              {destLocation?.coords && (
                <Marker position={destLocation.coords} icon={destIcon}>
                  <Popup>
                    <div className="pin-popup-card">
                      <strong>Point B: Destination</strong>
                      <div>{destLocation.name}</div>
                      <div className="pin-coords">{destLocation.coords[0]}, {destLocation.coords[1]}</div>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Road-Following Selected Route Polylines (Exact Road Curves, No Mismatches) */}
              {customRoutes.map((route, idx) => {
                const isSelected = idx === selectedRouteIdx;
                if (!route.polyline || route.polyline.length < 2) return null;

                return (
                  <Polyline 
                    key={route.id}
                    positions={route.polyline}
                    color={isSelected ? '#CA161A' : '#9CA3AF'}
                    weight={isSelected ? 5 : 3}
                    opacity={isSelected ? 0.9 : 0.45}
                    dashArray={idx === 1 && !isSelected ? '4, 4' : undefined}
                    eventHandlers={{
                      click: () => setSelectedRouteIdx(idx)
                    }}
                  />
                );
              })}

              {/* Dynamically Detected Bottlenecks with Distinct Visual Representation */}
              {visibleBottlenecks.map(bottleneck => {
                const isSelected = selectedBottleneck?.id === bottleneck.id;
                const isFleet = bottleneck.sourceType === 'fleet-stps';
                const color = getSeverityColor(bottleneck.intensity);

                return (
                  <React.Fragment key={bottleneck.id}>
                    {/* Outer Buffer Zone (Solid for Fleet, Dashed for Traffic API) */}
                    <Circle
                      center={bottleneck.coords}
                      radius={bufferRadius}
                      pathOptions={{
                        color: color,
                        fillColor: color,
                        fillOpacity: bottleneck.intensity === 'critical' ? 0.20 : 0.14,
                        weight: isSelected ? 3 : 1.5,
                        dashArray: isFleet ? undefined : '5, 5'
                      }}
                    />

                    {/* Concentric Heat Ring */}
                    <Circle
                      center={bottleneck.coords}
                      radius={bufferRadius * 0.55}
                      pathOptions={{
                        stroke: false,
                        fillColor: color,
                        fillOpacity: bottleneck.intensity === 'critical' ? 0.40 : 0.26
                      }}
                    />

                    {/* Central Marker: Solid circle for Fleet STPS, double-border radar for Traffic API */}
                    <CircleMarker
                      center={bottleneck.coords}
                      radius={isSelected ? 10 : 8}
                      pathOptions={{
                        color: isFleet ? '#FFFFFF' : '#111827',
                        fillColor: color,
                        fillOpacity: 1,
                        weight: isFleet ? 2.5 : 3
                      }}
                      eventHandlers={{
                        click: () => handleSelectBottleneck(bottleneck)
                      }}
                    >
                      <Popup>
                        <div className="hotspot-popup-card">
                          <div className="hotspot-popup-title">
                            {bottleneck.label}
                          </div>
                          
                          <div className="popup-badge-row">
                            <span 
                              className="hotspot-severity-badge" 
                              style={{ backgroundColor: color, color: 'white' }}
                            >
                              {bottleneck.intensity.toUpperCase()}
                            </span>
                            <span className={`source-badge ${isFleet ? 'fleet' : 'api'}`}>
                              {isFleet ? 'Fleet STPS Kinematic' : 'Traffic Ingestion API'}
                            </span>
                          </div>

                          <p className="hotspot-desc">{bottleneck.description}</p>
                          
                          <div className="hotspot-metrics">
                            <div><strong>Route Delay Variance:</strong> +{bottleneck.avgRouteVariancePct}%</div>
                            <div><strong>Avg Crawl Speed:</strong> {bottleneck.avgSpeedKmh} km/h</div>
                            <div><strong>Mean Dwell Time:</strong> {bottleneck.avgDwellSec}s per pass</div>
                            <div><strong>Idle Fuel Burn:</strong> ~{bottleneck.idleFuelBurnLph} L/hr</div>
                            <div><strong>Cluster Sample Density:</strong> {bottleneck.clusterDensityPings} pings</div>
                          </div>

                          {isFleet && bottleneck.affectedUnits && (
                            <div className="affected-units-row">
                              <span className="affected-label">Delayed Units (Click to view in Fleet Map):</span>
                              <div className="units-pill-wrap">
                                {bottleneck.affectedUnits.map(unitId => (
                                  <button 
                                    key={unitId} 
                                    type="button"
                                    className="unit-nav-pill-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (onNavigate) onNavigate('fleet', { selectedUnitId: unitId });
                                    }}
                                    title={`View ${unitId} in Fleet Mapping & Monitoring`}
                                  >
                                    {unitId}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                );
              })}
            </MapContainer>

            {/* Custom Map Floating Info Stat Card */}
            <div className="geo-floating-stat-box">
              <div className="stat-pill-label">AVG ROUTE VARIANCE</div>
              <div className="stat-pill-val">+{avgRouteVariance}%</div>
              <div className="stat-pill-sub">
                Congestion delay across {visibleBottlenecks.length} active dynamic bottlenecks
              </div>
              
              <div className="stat-pill-mini-row">
                <div className="mini-stat">
                  <span className="ms-label">Avg Crawl Speed:</span>
                  <span className="ms-val">{avgSpeed} km/h</span>
                </div>
                <div className="mini-stat">
                  <span className="ms-label">Peak Delay Choke:</span>
                  <span className="ms-val danger">{peakBottleneck ? `${peakBottleneck.name} (+${peakBottleneck.avgRouteVariancePct}%)` : 'None'}</span>
                </div>
              </div>
            </div>

            {/* Map Legend (Explaining Distinct Dual Sources & Colors - Zero Emojis / No SVGs) */}
            <div className="geo-map-legend">
              <div className="legend-title">Map Layer Guide</div>
              <div className="legend-row">
                <span className="source-tag-chip fleet">FLEET</span>
                <span>Fleet STPS (OBD-II Dwell)</span>
              </div>
              <div className="legend-row">
                <span className="source-tag-chip api">API</span>
                <span>External Traffic API Feed</span>
              </div>
              <div className="legend-divider"></div>
              <div className="legend-row">
                <span className="legend-dot critical"></span>
                <span>Critical (≥30% Delay)</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot high"></span>
                <span>High (25-29% Delay)</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot moderate"></span>
                <span>Moderate (&lt;25% Delay)</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Detected Clusters Sidebar & Comparative Corridor Analysis */}
        <div className="geo-controls-area">
          {/* Section 1: Detected Clusters List (Clean, non-repetitive) */}
          <div className="control-card detected-clusters-card">
            <div className="card-title-row">
              <h3><Icons.Activity size={17} /> Detected Bottlenecks ({detectedBottlenecks.length})</h3>
              <button 
                className="btn-text-link"
                onClick={() => setHiddenBottleneckIds({})}
              >
                Reset Toggles
              </button>
            </div>
            <p className="card-caption">
              Active spatial bottlenecks meeting your custom time window ({startTime}–{endTime}), speed (≤{speedThreshold} km/h), and dwell time (≥{minDwellTime}s).
            </p>

            <div className="detected-bottlenecks-list">
              {detectedBottlenecks.length === 0 ? (
                <div className="empty-clusters-hint">
                  No congestion bottlenecks meet the specified time window ({startTime}–{endTime}) and kinematic thresholds.
                </div>
              ) : (
                paginatedBottlenecks.map(bn => {
                  const isVisible = !hiddenBottleneckIds[bn.id];
                  const isSelected = selectedBottleneck?.id === bn.id;
                  const isFleet = bn.sourceType === 'fleet-stps';
                  const sevColor = getSeverityColor(bn.intensity);

                  return (
                    <div 
                      key={bn.id} 
                      className={`detected-bn-card ${isSelected ? 'selected' : ''} ${!isVisible ? 'muted' : ''}`}
                      onClick={() => handleSelectBottleneck(bn)}
                      style={{ cursor: 'pointer' }}
                      title="Click to view bottleneck on map"
                    >
                      <div className="bn-card-header">
                        <label className="bn-checkbox-wrap" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            checked={isVisible}
                            onChange={() => handleToggleBottleneck(bn.id)}
                          />
                          <span className={`source-tag-chip ${isFleet ? 'fleet' : 'api'}`}>
                            {isFleet ? 'FLEET' : 'API'}
                          </span>
                          <span className="bn-name-text" title={bn.name}>{bn.name}</span>
                        </label>

                        <span 
                          className="bn-badge" 
                          style={{ backgroundColor: sevColor, color: 'white' }}
                        >
                          +{bn.avgRouteVariancePct}%
                        </span>
                      </div>

                      <div className="bn-card-meta">
                        <span>{bn.corridorZone}</span>
                        <span>•</span>
                        <span>{bn.avgSpeedKmh} km/h</span>
                        <span>•</span>
                        <span>{bn.avgDwellSec}s dwell</span>
                      </div>

                      {/* Specific units delayed linking to Fleet Mapping & Monitoring (Removed generic count & Focus button) */}
                      {isFleet && bn.affectedUnits && bn.affectedUnits.length > 0 ? (
                        <div className="bn-delayed-row" onClick={(e) => e.stopPropagation()}>
                          <span className="delayed-label">Delayed:</span>
                          <div className="delayed-units-flex">
                            {bn.affectedUnits.map(unitId => (
                              <button
                                key={unitId}
                                type="button"
                                className="unit-nav-pill-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onNavigate) {
                                    onNavigate('fleet', { selectedUnitId: unitId });
                                  }
                                }}
                                title={`View ${unitId} live in Fleet Mapping & Monitoring`}
                              >
                                {unitId}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="bn-delayed-row">
                          <span className="api-feed-source-text">External Traffic Ingestion</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="bottlenecks-pagination">
              <span className="pagination-info">
                {detectedBottlenecks.length === 0
                  ? '0 bottlenecks detected'
                  : `Showing ${(bottleneckPage - 1) * BOTTLENECKS_PER_PAGE + 1}–${Math.min(bottleneckPage * BOTTLENECKS_PER_PAGE, detectedBottlenecks.length)} of ${detectedBottlenecks.length}`
                }
              </span>
              <div className="pagination-controls">
                <button 
                  type="button"
                  className="pagination-btn"
                  disabled={bottleneckPage === 1 || totalBottleneckPages <= 1}
                  onClick={() => setBottleneckPage(prev => Math.max(1, prev - 1))}
                  title="Previous page"
                >
                  <Icons.ChevronLeft size={13} /> Prev
                </button>
                <span className="pagination-page-indicator">
                  {bottleneckPage} / {totalBottleneckPages}
                </span>
                <button 
                  type="button"
                  className="pagination-btn"
                  disabled={bottleneckPage === totalBottleneckPages || totalBottleneckPages <= 1}
                  onClick={() => setBottleneckPage(prev => Math.min(totalBottleneckPages, prev + 1))}
                  title="Next page"
                >
                  Next <Icons.ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Google Maps-Style Customizable Origin & Destination Comparative Routing */}
          <div className="control-card comparative-routes-card">
            <div className="card-title-row">
              <h3><Icons.Route size={17} /> Comparative Route Analysis</h3>
              <span className="badge-light">Turn-by-Turn Road Graph</span>
            </div>
            <p className="card-caption">
              Customizable origin and destination route modeling following exact road geometry with zero terrain mismatch.
            </p>

            {/* Google Maps Style Route Planner Form */}
            <div className="google-route-planner-box">
              {/* Origin Selection */}
              <div className="planner-field-row">
                <div className="pin-indicator origin">A</div>
                <div className="planner-field-content">
                  <label className="field-tiny-label">Origin (Point A)</label>
                  <select 
                    value={originLocation?.id} 
                    onChange={(e) => {
                      const found = GOOGLE_MAPS_LOCATIONS.find(l => l.id === e.target.value);
                      if (found) setOriginLocation(found);
                    }}
                    className="gmaps-location-select"
                  >
                    {GOOGLE_MAPS_LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.category})
                      </option>
                    ))}
                  </select>
                </div>
                <button 
                  className={`btn-pick-map ${pickingTarget === 'origin' ? 'active' : ''}`}
                  onClick={() => setPickingTarget(pickingTarget === 'origin' ? null : 'origin')}
                  title="Click to choose Point A directly on the map"
                >
                  <Icons.MapPin size={14} />
                </button>
              </div>

              {/* Swap Origin / Destination Button */}
              <div className="planner-swap-row">
                <button 
                  className="btn-swap-locations"
                  onClick={handleSwapOriginDest}
                  title="Reverse origin and destination"
                >
                  <Icons.ArrowUpDown size={14} />
                  <span>Swap Direction</span>
                </button>
              </div>

              {/* Destination Selection */}
              <div className="planner-field-row">
                <div className="pin-indicator dest">B</div>
                <div className="planner-field-content">
                  <label className="field-tiny-label">Destination (Point B)</label>
                  <select 
                    value={destLocation?.id} 
                    onChange={(e) => {
                      const found = GOOGLE_MAPS_LOCATIONS.find(l => l.id === e.target.value);
                      if (found) setDestLocation(found);
                    }}
                    className="gmaps-location-select"
                  >
                    {GOOGLE_MAPS_LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.category})
                      </option>
                    ))}
                  </select>
                </div>
                <button 
                  className={`btn-pick-map ${pickingTarget === 'dest' ? 'active' : ''}`}
                  onClick={() => setPickingTarget(pickingTarget === 'dest' ? null : 'dest')}
                  title="Click to choose Point B directly on the map"
                >
                  <Icons.MapPin size={14} />
                </button>
              </div>
            </div>

            {/* Alternative Routes for Selected Origin & Destination */}
            <div className="route-alternatives-header">
              <span className="group-label">Alternative Road Paths ({customRoutes.length})</span>
              {isRoutingLoading && <span className="routing-loading-badge">Calculating road geometry...</span>}
            </div>

            <div className="route-select-tabs">
              {customRoutes.map((route, idx) => (
                <button
                  key={route.id}
                  className={`route-tab-btn ${selectedRouteIdx === idx ? 'active' : ''}`}
                  onClick={() => setSelectedRouteIdx(idx)}
                >
                  <div className="tab-corridor-name">{route.via}</div>
                  <div className="tab-metric-brief">
                    {route.distanceKm} km • {route.avgTravelTimeMin} min • ₱{(route.measuredFuelLiters * fuelPrice).toFixed(2)} Fuel • {route.tollCostPhp > 0 ? `₱${route.tollCostPhp.toFixed(2)} Toll` : 'No Toll'}
                  </div>
                </button>
              ))}
            </div>

            {/* Selected Route Spotlight Detail */}
            {activeRoute && (
              <div className="route-detail-spotlight">
                <div className="spotlight-header">
                  <h4>{activeRoute.via}</h4>
                  <span className={`efficiency-badge ${activeRoute.routeFci > 1.2 ? 'poor' : activeRoute.routeFci > 1.05 ? 'moderate' : 'good'}`}>
                    {activeRoute.efficiencyRating} (FCI: {activeRoute.routeFci})
                  </span>
                </div>

                {/* Traversed Bottlenecks (Clean Native Panel, No AI Alert Box) */}
                <div className="corridor-traversal-panel">
                  <div className="traversal-status-row">
                    <span className="traversal-label">Route Traversal Status</span>
                    {activeRoute.intersectingBottlenecks && activeRoute.intersectingBottlenecks.length > 0 ? (
                      <span className="traversal-flag warning">
                        Traverses {activeRoute.intersectingBottlenecks.length} Choke Point{activeRoute.intersectingBottlenecks.length > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span className="traversal-flag clear">
                        Clear Traffic Route
                      </span>
                    )}
                  </div>

                  {activeRoute.intersectingBottlenecks && activeRoute.intersectingBottlenecks.length > 0 && (
                    <div className="choke-tags-list">
                      {activeRoute.intersectingBottlenecks.map(bnId => {
                        const foundBn = DYNAMIC_BOTTLENECK_CATALOG.find(b => b.id === bnId);
                        return foundBn ? (
                          <button
                            key={bnId}
                            type="button"
                            className="choke-tag-item"
                            onClick={() => handleSelectBottleneck(foundBn)}
                            title="Locate bottleneck on map"
                          >
                            <span className="choke-name">{foundBn.name}</span>
                            <span className="choke-variance">+{foundBn.avgRouteVariancePct}% delay</span>
                          </button>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>

                <div className="comparison-metric-grid">
                  <div className="metric-box">
                    <span className="m-label">Road Distance</span>
                    <strong className="m-val">{activeRoute.distanceKm} km</strong>
                  </div>
                  <div className="metric-box">
                    <span className="m-label">Est. Travel Time</span>
                    <strong className="m-val">{activeRoute.avgTravelTimeMin} min</strong>
                  </div>
                  <div className="metric-box">
                    <span className="m-label">Idling Delay</span>
                    <strong className="m-val warning">{activeRoute.stationaryTimeMin} min</strong>
                  </div>
                  <div className="metric-box">
                    <span className="m-label">Measured Fuel</span>
                    <strong className="m-val">{activeRoute.measuredFuelLiters} L</strong>
                  </div>
                  <div className="metric-box">
                    <span className="m-label">Expected (LSTM)</span>
                    <strong className="m-val">{activeRoute.expectedFuelLiters} L</strong>
                  </div>
                  <div className="metric-box">
                    <span className="m-label">Est. Fuel Cost</span>
                    <strong className="m-val text-brand">₱{(activeRoute.measuredFuelLiters * fuelPrice).toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
