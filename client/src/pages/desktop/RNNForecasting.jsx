import React, { useState, useMemo } from 'react';
import { 
  ComposedChart, Area, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, Legend, ReferenceLine 
} from 'recharts';
import { Icons } from '@shared';
import { 
  COMPLETED_TRIPS_AUDITOR, 
  FUEL_OPTIMIZATION_SUGGESTIONS, 
  EXPECTED_VS_ACTUAL_FUEL_CHART,
  PAST_7_DAYS_FUEL_AUDIT,
  PAST_30_DAYS_FUEL_AUDIT,
  FUEL_PRICE_PER_LITER
} from '../../mockData/fleetData';

const KNOWN_CHOKE_POINTS = [
  'pansol', 'bukal', 'turbina', 'mayapa', 'los baños', 'los banos', 
  'crossing', 'real st', 'halang', 'calamba real', 'bay junction'
];

const renderHighlightedTrajectory = (trajectoryStr, dominantHotspot = '') => {
  if (!trajectoryStr) return null;
  const segments = trajectoryStr.split(/\s*->\s*/);

  return (
    <span className="traj-highlighted-flow">
      {segments.map((seg, idx) => {
        const lower = seg.toLowerCase();
        const isChoke = KNOWN_CHOKE_POINTS.some(cp => lower.includes(cp)) || 
          (dominantHotspot && dominantHotspot.toLowerCase().includes(lower));

        return (
          <React.Fragment key={idx}>
            {idx > 0 && <span className="traj-arrow-divider">➔</span>}
            <span className={isChoke ? 'choke-point-highlight' : 'normal-segment'} title={isChoke ? 'Traffic Choke Point' : undefined}>
              {seg}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
};

export default function RNNForecasting({ onNavigate, fuelPrice = 88.50, onUpdateFuelPrice }) {
  const [trips, setTrips] = useState(COMPLETED_TRIPS_AUDITOR);
  const [filterExceedingOnly, setFilterExceedingOnly] = useState(false);
  const [selectedDriverFilter, setSelectedDriverFilter] = useState('All');
  const [activeSuggestionCategory, setActiveSuggestionCategory] = useState('All');
  const [selectedTripDetail, setSelectedTripDetail] = useState(null);

  // Scalable Time Horizon & Storytelling Mode States
  const [timeHorizon, setTimeHorizon] = useState('today'); // 'today' | '7days' | '30days'
  const [storyMode, setStoryMode] = useState('envelope'); // 'envelope' | 'idling' | 'cumulative'

  const activeChartData = useMemo(() => {
    if (timeHorizon === '7days') return PAST_7_DAYS_FUEL_AUDIT;
    if (timeHorizon === '30days') return PAST_30_DAYS_FUEL_AUDIT;
    return EXPECTED_VS_ACTUAL_FUEL_CHART;
  }, [timeHorizon]);

  const renderCustomDot = (props) => {
    const { cx, cy, payload } = props;
    if (!cx || !cy) return null;
    const isExceeding = payload.exceeds || (payload.actualLiters > payload.threshold15);
    return (
      <circle
        key={`dot-${payload.trip}`}
        cx={cx}
        cy={cy}
        r={isExceeding ? 5 : 3.5}
        fill={isExceeding ? "#DC2626" : "#1F2937"}
        stroke="#FFFFFF"
        strokeWidth={isExceeding ? 2 : 1.5}
      />
    );
  };

  const exceedingTrips = trips.filter(t => t.exceeds15Pct);

  const filteredTrips = trips.filter(t => {
    if (filterExceedingOnly && !t.exceeds15Pct) return false;
    if (selectedDriverFilter !== 'All' && t.driverCode !== selectedDriverFilter) return false;
    return true;
  });

  const filteredSuggestions = FUEL_OPTIMIZATION_SUGGESTIONS.filter(s => {
    if (activeSuggestionCategory === 'All') return true;
    return s.category === activeSuggestionCategory;
  });

  // Calculate high-level stats
  const totalMeasuredFuel = trips.reduce((acc, t) => acc + t.measuredFuelL, 0);
  const totalExpectedFuel = trips.reduce((acc, t) => acc + t.expectedFuelL, 0);
  const totalWastedFuelL = Math.max(0, totalMeasuredFuel - totalExpectedFuel);
  const totalWastedPhp = totalWastedFuelL * fuelPrice;

  const CustomChartTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const actual = data.actualLiters;
      const expected = data.expectedLiters;
      const delta = expected ? (((actual - expected) / expected) * 100).toFixed(1) : 0;
      const exceeds = data.exceeds || Number(delta) > 15;
      const cost = (actual * fuelPrice).toFixed(2);
      const wastedCost = data.wastedFuelL !== undefined 
        ? (data.wastedFuelL * fuelPrice).toFixed(2) 
        : Math.max(0, (actual - expected) * fuelPrice).toFixed(2);

      return (
        <div className="custom-recharts-tooltip rnn-rich-tooltip">
          <div className="tooltip-title-row">
            <div>
              <strong>{data.period || data.trip || label}</strong>
              {data.unitId && <span className="tooltip-unit-tag">{data.unitId}</span>}
            </div>
            <span className={`tooltip-status-pill ${exceeds ? 'danger' : 'normal'}`}>
              {delta > 0 ? `+${delta}%` : `${delta}%`} {exceeds ? 'ANOMALY' : 'NORMAL'}
            </span>
          </div>

          {data.corridor && (
            <div className="tooltip-corridor-row">
              <span className="corridor-text">{data.corridor}</span>
              {data.driver && <span className="driver-subtext">• Driver: {data.driver}</span>}
            </div>
          )}

          <div className="tooltip-stats-grid">
            <div className="tooltip-stat-cell">
              <span className="s-lbl">Measured OBD-II:</span>
              <strong className="s-val text-brand">{actual.toLocaleString()} L</strong>
            </div>
            <div className="tooltip-stat-cell">
              <span className="s-lbl">LSTM Expected:</span>
              <strong className="s-val">{expected.toLocaleString()} L</strong>
            </div>
            {data.kineticLiters !== undefined && (
              <div className="tooltip-stat-cell">
                <span className="s-lbl">Kinetic Motion:</span>
                <strong>{data.kineticLiters.toLocaleString()} L</strong>
              </div>
            )}
            {data.idleLiters !== undefined && (
              <div className="tooltip-stat-cell">
                <span className="s-lbl">Bottleneck Idling:</span>
                <strong className="text-warning">{data.idleLiters.toLocaleString()} L {data.idleMinutes ? `(${data.idleMinutes}m)` : ''}</strong>
              </div>
            )}
            <div className="tooltip-stat-cell">
              <span className="s-lbl">Total Fuel Cost:</span>
              <strong>₱{Number(cost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </div>
            <div className="tooltip-stat-cell">
              <span className="s-lbl">Cost of Excess:</span>
              <strong className={Number(wastedCost) > 0 ? 'text-danger' : 'text-success'}>
                {Number(wastedCost) > 0 ? `+₱${Number(wastedCost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₱0.00'}
              </strong>
            </div>
          </div>

          {data.dominantDelay && (
            <div className="tooltip-bottleneck-note">
              <span>Traffic Delay:</span> <strong>{data.dominantDelay}</strong>
            </div>
          )}
          {data.notes && (
            <div className="tooltip-bottleneck-note">
              <span>Audit Note:</span> <strong>{data.notes}</strong>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="section-container rnn-forecasting-view">
      {/* Top Header */}
      <div className="section-header-banner">
        <p className="section-desc">
          Deep-learning sequential LSTM-RNN completed-trip fuel estimation, 15% excess threshold anomaly detection, and actionable fuel optimization guidance.
        </p>
        <div className="banner-stats-pill">
          <div className="pill-stat">
            <span className="p-label">Fleet Waste Variance:</span>
            <strong className="p-val warning">+{totalWastedFuelL.toFixed(2)} L (₱{totalWastedPhp.toFixed(0)})</strong>
          </div>
          <div className="pill-stat">
            <span className="p-label">Trips Exceeding &gt;15%:</span>
            <strong className="p-val danger">{exceedingTrips.length} of {trips.length}</strong>
          </div>
        </div>
      </div>

      {/* TOP ROW: Interactive Recharts Chart & Highlight Summary */}
      <div className="rnn-top-grid">
        <div className="chart-card-main">
          <div className="chart-header-row">
            <div>
              <div className="chart-title-with-pill">
                <h3>
                  {storyMode === 'envelope' && 'LSTM Predictive Envelope vs. Ground Truth Combustion'}
                  {storyMode === 'idling' && 'Root-Cause Decomposition: Kinetic Transit vs. Choke-Point Idling'}
                  {storyMode === 'cumulative' && 'Financial Bleed & Cumulative Fuel Inefficiency (₱)'}
                </h3>
                <span className="chart-scale-tag">
                  {timeHorizon === 'today' ? 'Trip Sequential Scale' : timeHorizon === '7days' ? 'Daily Fleet Scale' : 'Monthly Longitudinal Scale'}
                </span>
              </div>
              <span className="chart-subtitle">
                {timeHorizon === 'today' && storyMode === 'envelope' && 'Sequential trips across shift showing where traffic gridlock pierced the +15% anomaly threshold.'}
                {timeHorizon === 'today' && storyMode === 'idling' && 'Separating productive vehicle momentum from engine idling fuel drain at traffic choke points.'}
                {timeHorizon === 'today' && storyMode === 'cumulative' && 'Compounding financial waste across completed trips at customizable fuel price (₱/L).'}
                {timeHorizon === '7days' && '7-day rolling performance: highlighting weekend tourism congestion spikes vs. weekday eco-routing.'}
                {timeHorizon === '30days' && 'Monthly longitudinal progress: measuring fuel waste reduction as drivers adopt congestion bypasses.'}
              </span>
            </div>

            {/* Selectors Toolbar */}
            <div className="chart-toggles-container">
              {/* Timeframe Selector */}
              <div className="chart-toggle-group">
                <span className="toggle-group-label">Horizon:</span>
                <div className="segmented-btn-wrap">
                  <button 
                    type="button" 
                    className={`seg-btn ${timeHorizon === 'today' ? 'active' : ''}`}
                    onClick={() => setTimeHorizon('today')}
                  >
                    Today (8 Trips)
                  </button>
                  <button 
                    type="button" 
                    className={`seg-btn ${timeHorizon === '7days' ? 'active' : ''}`}
                    onClick={() => setTimeHorizon('7days')}
                  >
                    7-Day Rolling
                  </button>
                  <button 
                    type="button" 
                    className={`seg-btn ${timeHorizon === '30days' ? 'active' : ''}`}
                    onClick={() => setTimeHorizon('30days')}
                  >
                    30-Day Audit
                  </button>
                </div>
              </div>

              {/* Story Mode Selector */}
              <div className="chart-toggle-group">
                <span className="toggle-group-label">Analysis:</span>
                <div className="segmented-btn-wrap">
                  <button 
                    type="button" 
                    className={`seg-btn ${storyMode === 'envelope' ? 'active' : ''}`}
                    onClick={() => setStoryMode('envelope')}
                    title="View LSTM expected baseline, +15% anomaly tolerance limit, and measured fuel"
                  >
                    Tolerance Envelope
                  </button>
                  <button 
                    type="button" 
                    className={`seg-btn ${storyMode === 'idling' ? 'active' : ''}`}
                    onClick={() => setStoryMode('idling')}
                    title="Decompose combustion into kinetic motion vs choke-point idling"
                  >
                    Idling vs Kinetic
                  </button>
                  <button 
                    type="button" 
                    className={`seg-btn ${storyMode === 'cumulative' ? 'active' : ''}`}
                    onClick={() => setStoryMode('cumulative')}
                    title="Track cumulative fuel waste and monetary loss (₱)"
                  >
                    Cumulative Waste (₱)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Executive Story Narrative Strip */}
          <div className="rnn-narrative-strip">
            <div className="narrative-pill-item highlight">
              <div className="n-icon-wrap">
                <Icons.AlertCircle size={15} color="#DC2626" />
              </div>
              <div className="n-text">
                <span className="n-title">
                  {timeHorizon === 'today' && "Pansol & Turbina caused 68% of today's excess fuel burn"}
                  {timeHorizon === '7days' && 'Saturday Holiday Rush triggered +46.5 L spike (+19% fleet FCI)'}
                  {timeHorizon === '30days' && 'Eco-Bypass Adoption rose from 24% to 85%, cutting waste by 69%'}
                </span>
                <span className="n-sub">
                  {timeHorizon === 'today' && '34 min stationary idling in TRP-1082 alone accounted for 0.80 L burned while stationary'}
                  {timeHorizon === '7days' && 'Weekend resort strip congestion accounts for 62% of weekly fuel waste'}
                  {timeHorizon === '30days' && 'Weekly excess fuel reduced from 266 L down to 82 L (saving ₱16,284/wk)'}
                </span>
              </div>
            </div>

            <div className="narrative-pill-item">
              <div className="n-icon-wrap">
                <Icons.Activity size={15} color="#2563EB" />
              </div>
              <div className="n-text">
                <span className="n-title">LSTM Model R² = 0.94 Calibration</span>
                <span className="n-sub">
                  {timeHorizon === 'today' && '62.5% of trips operated within ideal ±10% expected combustion envelope'}
                  {timeHorizon === '7days' && 'Weekday predictive baseline calibrated within 3.8% of OBD-II telemetry'}
                  {timeHorizon === '30days' && 'Sequential recurrent model self-calibrated over 4,800+ completed journeys'}
                </span>
              </div>
            </div>

            <div className="narrative-pill-item">
              <div className="n-icon-wrap">
                <Icons.Tool size={15} color="#D97706" />
              </div>
              <div className="n-text">
                <span className="n-title">
                  {timeHorizon === 'today' && `₱${(1.52 * fuelPrice).toFixed(0)} Excess Drain Today`}
                  {timeHorizon === '7days' && `₱${(134 * fuelPrice).toFixed(0)} Weekly Excess Bleed`}
                  {timeHorizon === '30days' && `₱61,418 30-Day Cumulative Drain`}
                </span>
                <span className="n-sub">Evaluated at ₱{fuelPrice.toFixed(2)}/L customizable gas baseline</span>
              </div>
            </div>
          </div>

          <div className="chart-wrapper-inner" style={{ height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              {storyMode === 'envelope' ? (
                <ComposedChart data={activeChartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="envelopeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FEE2E2" stopOpacity={0.6}/>
                      <stop offset="95%" stopColor="#FEE2E2" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                  <XAxis dataKey="trip" tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} unit=" L" />
                  <RechartsTooltip content={<CustomChartTooltip />} />
                  <Legend 
                    verticalAlign="top" 
                    height={32} 
                    iconType="circle"
                    formatter={(val) => <span style={{ fontSize: '11px', color: '#374151', fontWeight: 600 }}>{val}</span>}
                  />
                  {/* Tolerance Envelope Shading */}
                  <Area 
                    type="monotone" 
                    dataKey="threshold15" 
                    name="+15% Anomaly Threshold" 
                    stroke="#F87171" 
                    strokeDasharray="4 4" 
                    strokeWidth={1.5} 
                    fill="url(#envelopeGradient)" 
                  />
                  {/* Expected Baseline Bar */}
                  <Bar 
                    dataKey="expectedLiters" 
                    name="LSTM Expected Baseline" 
                    fill="#9CA3AF" 
                    opacity={0.35} 
                    radius={[4, 4, 0, 0]} 
                    barSize={timeHorizon === 'today' ? 32 : 24}
                  />
                  {/* Measured Fuel Ground Truth */}
                  <Line 
                    type="monotone" 
                    dataKey="actualLiters" 
                    name="Measured OBD-II Ground Truth" 
                    stroke="#ca161a" 
                    strokeWidth={2.5} 
                    dot={renderCustomDot}
                    activeDot={{ r: 7, fill: '#ca161a', stroke: '#fff', strokeWidth: 2 }}
                  />
                </ComposedChart>
              ) : storyMode === 'idling' ? (
                <ComposedChart data={activeChartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                  <XAxis dataKey="trip" tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} unit=" L" />
                  <RechartsTooltip content={<CustomChartTooltip />} />
                  <Legend 
                    verticalAlign="top" 
                    height={32} 
                    iconType="circle"
                    formatter={(val) => <span style={{ fontSize: '11px', color: '#374151', fontWeight: 600 }}>{val}</span>}
                  />
                  <Bar 
                    dataKey="kineticLiters" 
                    stackId="fuel" 
                    name="Productive Kinetic Transit" 
                    fill="#4B5563" 
                    radius={[0, 0, 4, 4]} 
                    barSize={timeHorizon === 'today' ? 34 : 26}
                  />
                  <Bar 
                    dataKey="idleLiters" 
                    stackId="fuel" 
                    name="Bottleneck Stationary Idling" 
                    fill="#D97706" 
                    radius={[4, 4, 0, 0]} 
                    barSize={timeHorizon === 'today' ? 34 : 26}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="expectedLiters" 
                    name="LSTM Expected Baseline" 
                    stroke="#111827" 
                    strokeDasharray="4 4" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#111827' }}
                  />
                </ComposedChart>
              ) : (
                <ComposedChart data={activeChartData} margin={{ top: 15, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wasteCostGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#DC2626" stopOpacity={0.02}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                  <XAxis dataKey="trip" tick={{ fontSize: 11, fill: '#4B5563' }} />
                  <YAxis yAxisId="cost" tick={{ fontSize: 11, fill: '#DC2626' }} unit=" ₱" />
                  <YAxis yAxisId="fci" orientation="right" tick={{ fontSize: 11, fill: '#4B5563' }} domain={[0.8, 1.5]} unit="x" />
                  <RechartsTooltip content={<CustomChartTooltip />} />
                  <Legend 
                    verticalAlign="top" 
                    height={32} 
                    iconType="circle"
                    formatter={(val) => <span style={{ fontSize: '11px', color: '#374151', fontWeight: 600 }}>{val}</span>}
                  />
                  <ReferenceLine yAxisId="fci" y={1.00} stroke="#10B981" strokeDasharray="3 3" label={{ value: '1.00 Baseline FCI', fill: '#10B981', fontSize: 10 }} />
                  <ReferenceLine yAxisId="fci" y={1.15} stroke="#DC2626" strokeDasharray="3 3" label={{ value: '+15% Anomaly Cap', fill: '#DC2626', fontSize: 10 }} />
                  <Area 
                    yAxisId="cost"
                    type="monotone" 
                    dataKey="wastedPhp" 
                    name="Fuel Waste Cost (PHP ₱)" 
                    stroke="#DC2626" 
                    strokeWidth={2} 
                    fill="url(#wasteCostGradient)" 
                  />
                  <Line 
                    yAxisId="fci"
                    type="monotone" 
                    dataKey="fci" 
                    name="Fuel Consumption Index (Actual / Expected)" 
                    stroke="#111827" 
                    strokeWidth={2} 
                    dot={{ r: 4, fill: '#111827' }}
                  />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highlight List for Trips Exceeding Expected Fuel by >15% */}
        <div className="exceeding-trips-card">
          <div className="card-top-alert">
            <Icons.AlertCircle size={20} color="#EB5757" />
            <h3>Exceeded Expected Fuel (&gt;15%)</h3>
          </div>
          <p className="card-subtext">
            Trips flagged by retrospective LSTM auditor as abnormal combustion drains requiring review.
          </p>

          <div className="exceeding-items-scroll">
            {exceedingTrips.map(trip => (
              <div 
                key={trip.tripId} 
                className="exceeding-item"
                onClick={() => setSelectedTripDetail(trip)}
              >
                <div className="exceeding-item-head">
                  <span className="trip-id-tag">{trip.tripId}</span>
                  <span className="unit-id-tag">{trip.vehicleId}</span>
                  <span className="badge-excess">+{trip.fuelDeltaPct}% Excess</span>
                </div>
                <div className="exceeding-item-traj">
                  {renderHighlightedTrajectory(trip.trajectory, trip.dominantHotspot)}
                </div>
                <div className="exceeding-item-metrics">
                  <span>Measured: <strong>{trip.measuredFuelL} L</strong></span>
                  <span>Expected: <strong>{trip.expectedFuelL} L</strong></span>
                  <span>Cost: <strong>₱{(trip.measuredFuelL * fuelPrice).toFixed(2)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MIDDLE: Trip Fuel Performance Auditor Table */}
      <div className="auditor-table-section">
        <div className="table-header-controls">
          <div className="table-header-left-col">
            <h3>Trip Fuel Performance Auditor</h3>
            <div className="table-subtitle-row">
              <span className="subtext">
                Reconstructed Space-Time Path Segment (STPS) journeys, timing boundaries, and fuel cost at ₱{fuelPrice.toFixed(2)}/L.
              </span>
              <div className="table-fuel-price-badge" title="Customizable fleet gasoline baseline (PHP)">
                <span>Fuel Price: ₱</span>
                <input 
                  type="number" 
                  step="0.50" 
                  value={fuelPrice} 
                  onChange={(e) => onUpdateFuelPrice && onUpdateFuelPrice(e.target.value)}
                  className="inline-price-input" 
                />
                <span>/L</span>
              </div>
            </div>
          </div>

          <div className="filter-button-group">
            <button 
              className={`filter-btn ${!filterExceedingOnly ? 'active' : ''}`}
              onClick={() => setFilterExceedingOnly(false)}
            >
              All Completed Trips ({trips.length})
            </button>
            <button 
              className={`filter-btn danger ${filterExceedingOnly ? 'active' : ''}`}
              onClick={() => setFilterExceedingOnly(true)}
            >
              &gt;15% Excess Only ({exceedingTrips.length})
            </button>

            <select 
              className="styled-select"
              value={selectedDriverFilter}
              onChange={(e) => setSelectedDriverFilter(e.target.value)}
            >
              <option value="All">All Drivers</option>
              <option value="DRV-01">DRV-01 (Reynaldo Cruz)</option>
              <option value="DRV-02">DRV-02 (Juan Dela Cruz)</option>
              <option value="DRV-03">DRV-03 (Maria Santos)</option>
              <option value="DRV-04">DRV-04 (Pedro Penduko)</option>
              <option value="DRV-08">DRV-08 (Apolinario Mabini)</option>
              <option value="DRV-12">DRV-12 (Marcelo Del Pilar)</option>
            </select>
          </div>
        </div>

        <div className="table-responsive-wrapper">
          <table className="auditor-table">
            <thead>
              <tr>
                <th>Trip ID</th>
                <th>Unit / Driver</th>
                <th>STPS Reconstructed Trajectory</th>
                <th>Start / End Time</th>
                <th>Distance</th>
                <th>Duration</th>
                <th>Measured Fuel</th>
                <th>LSTM Expected</th>
                <th>Variance (%)</th>
                <th>Est. Fuel Cost</th>
                <th>FCI (Actual/Exp)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.map(trip => (
                <tr key={trip.tripId} className={trip.exceeds15Pct ? 'row-excess-flag' : ''}>
                  <td>
                    <strong className="code-font">{trip.tripId}</strong>
                  </td>
                  <td>
                    <div className="unit-driver-cell">
                      <span className="unit-pill">{trip.vehicleId}</span>
                      <span className="driver-name">{trip.driverName}</span>
                    </div>
                  </td>
                  <td className="traj-cell" title={trip.trajectory}>
                    {(() => {
                      const rawSegments = trip.trajectory ? trip.trajectory.split(/\s*->\s*/) : [];
                      if (rawSegments.length <= 1) {
                        return <span className="traj-simple">{trip.trajectory}</span>;
                      }
                      const origin = rawSegments[0];
                      const dest = rawSegments[rawSegments.length - 1];
                      const viaWaypoints = rawSegments.slice(1, -1);

                      const isOriginChoke = KNOWN_CHOKE_POINTS.some(cp => origin.toLowerCase().includes(cp));
                      const isDestChoke = KNOWN_CHOKE_POINTS.some(cp => dest.toLowerCase().includes(cp));

                      return (
                        <div className="traj-flow-container">
                          <div className="traj-endpoints-row">
                            <span className={`traj-point origin ${isOriginChoke ? 'choke-point-highlight' : ''}`}>{origin}</span>
                            <span className="traj-arrow-symbol">➔</span>
                            <span className={`traj-point dest ${isDestChoke ? 'choke-point-highlight' : ''}`}>{dest}</span>
                          </div>
                          {viaWaypoints.length > 0 && (
                            <div className="traj-via-row">
                              via {viaWaypoints.map((w, wIdx) => {
                                const isWChoke = KNOWN_CHOKE_POINTS.some(cp => w.toLowerCase().includes(cp));
                                return (
                                  <React.Fragment key={wIdx}>
                                    {wIdx > 0 && ' • '}
                                    <span className={isWChoke ? 'choke-point-highlight' : ''}>{w}</span>
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </td>
                  <td>
                    <div className="time-stack">
                      <span>{trip.startTime.split(' ')[1]}</span>
                      <span className="arrow-down">↓</span>
                      <span>{trip.endTime.split(' ')[1]}</span>
                    </div>
                  </td>
                  <td>{trip.distanceKm} km</td>
                  <td>{trip.durationMin} min</td>
                  <td>
                    <strong>{trip.measuredFuelL} L</strong>
                  </td>
                  <td>
                    <span className="text-muted">{trip.expectedFuelL} L</span>
                  </td>
                  <td>
                    <span className={`delta-badge ${trip.exceeds15Pct ? 'danger' : 'normal'}`}>
                      {trip.fuelDeltaPct > 0 ? `+${trip.fuelDeltaPct}%` : `${trip.fuelDeltaPct}%`}
                    </span>
                  </td>
                  <td>
                    <strong>₱{(trip.measuredFuelL * fuelPrice).toFixed(2)}</strong>
                  </td>
                  <td>
                    <span className="fci-ratio">{trip.actualFci} / {trip.expectedFci}</span>
                  </td>
                  <td>
                    <button 
                      className="inspect-btn-sm"
                      onClick={() => setSelectedTripDetail(trip)}
                    >
                      Audit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* BOTTOM: Fuel Optimization Suggestions Cards */}
      <div className="suggestions-section">
        <div className="suggestions-header">
          <div>
            <h3>Fuel Optimization Suggestions</h3>
            <span className="subtext">
              Algorithmic recommendations derived from telemetry spikes, within-trip stationary time, and eco-mode disengagements.
            </span>
          </div>

          <div className="category-pills">
            {['All', 'Driver Behavior', 'Route Optimization', 'Driver Eco-Driving', 'Preventive Maintenance'].map(cat => (
              <button
                key={cat}
                className={`cat-pill-btn ${activeSuggestionCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveSuggestionCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="suggestions-cards-grid">
          {filteredSuggestions.map(sug => (
            <div key={sug.id} className="suggestion-card">
              <div className="sug-card-top">
                <span className={`priority-tag ${sug.priority.toLowerCase()}`}>
                  {sug.priority} Priority
                </span>
                <span className="sug-category">{sug.category}</span>
              </div>
              <h4 className="sug-title">{sug.title}</h4>
              <div className="sug-location">{sug.location}</div>
              <p className="sug-msg">{sug.message}</p>
              <div className="sug-impact-box">
                <Icons.TrendingUp size={16} />
                <span>{sug.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL: Detailed Trip Fuel Audit Modal */}
      {selectedTripDetail && (
        <div className="modal-backdrop" onClick={() => setSelectedTripDetail(null)}>
          <div className="modal-content medium" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Trip Fuel Performance Audit: {selectedTripDetail.tripId}</h3>
                <p className="modal-subtitle">
                  {selectedTripDetail.vehicleId} • {selectedTripDetail.driverName} ({selectedTripDetail.driverCode})
                </p>
              </div>
              <button className="close-btn" onClick={() => setSelectedTripDetail(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="trip-audit-banner">
                <div className="traj-line">
                  <Icons.Route size={18} />
                  <strong>{selectedTripDetail.trajectory}</strong>
                </div>
                <div className="times-line">
                  <span>Departure: {selectedTripDetail.startTime}</span>
                  <span>Arrival: {selectedTripDetail.endTime}</span>
                  <span>Duration: {selectedTripDetail.durationMin} minutes</span>
                </div>
              </div>

              <div className="audit-metrics-comparison-grid">
                <div className="audit-box">
                  <div className="a-label">Measured Fuel Consumed</div>
                  <div className="a-val text-danger">{selectedTripDetail.measuredFuelL} Liters</div>
                  <div className="a-sub">OBD-II 1Hz Ground Truth</div>
                </div>
                <div className="audit-box">
                  <div className="a-label">LSTM Model Expected Fuel</div>
                  <div className="a-val text-brand">{selectedTripDetail.expectedFuelL} Liters</div>
                  <div className="a-sub">Sequential Road-Segment Baseline</div>
                </div>
                <div className="audit-box">
                  <div className="a-label">Variance Ratio</div>
                  <div className={`a-val ${selectedTripDetail.exceeds15Pct ? 'text-danger' : 'text-success'}`}>
                    +{selectedTripDetail.fuelDeltaPct}%
                  </div>
                  <div className="a-sub">{selectedTripDetail.exceeds15Pct ? 'Exceeds 15% Threshold' : 'Within Normal Bounds'}</div>
                </div>
                <div className="audit-box">
                  <div className="a-label">Total Trip Fuel Cost</div>
                  <div className="a-val">₱{(selectedTripDetail.measuredFuelL * fuelPrice).toFixed(2)}</div>
                  <div className="a-sub">At ₱{fuelPrice.toFixed(2)} / liter</div>
                </div>
              </div>

              {(() => {
                const totalSec = (selectedTripDetail.stpsActivities.mobileSec + selectedTripDetail.stpsActivities.stationarySec) || 1;
                const mobileSec = selectedTripDetail.stpsActivities.mobileSec;
                const stationarySec = selectedTripDetail.stpsActivities.stationarySec;
                const mobileMin = Math.round(mobileSec / 60);
                const stationaryMin = Math.round(stationarySec / 60);
                const mobilePct = Math.round((mobileSec / totalSec) * 100);
                const stationaryPct = 100 - mobilePct;

                return (
                  <div className="stps-breakdown-box">
                    <div className="stps-breakdown-header">
                      <h4>Space-Time Path Segments (STPS) Activity Partition</h4>
                      <span className="stps-threshold-tag">Classification: Speed &lt; 2 km/h for &ge; 30s</span>
                    </div>

                    {/* Dedicated Metric Cards (Zero wrapping or squishing inside progress bar) */}
                    <div className="stps-activity-cards-row">
                      <div className="stps-act-card mobile">
                        <div className="act-card-left">
                          <span className="act-dot mobile"></span>
                          <div>
                            <div className="act-title">Mobile Activities (MA)</div>
                            <div className="act-subtitle">Productive Transit Momentum</div>
                          </div>
                        </div>
                        <div className="act-card-right">
                          <strong>{mobileMin} min</strong>
                          <span className="act-pct">({mobilePct}%)</span>
                        </div>
                      </div>

                      <div className="stps-act-card stationary">
                        <div className="act-card-left">
                          <span className="act-dot stationary"></span>
                          <div>
                            <div className="act-title">Stationary Activities (SA)</div>
                            <div className="act-subtitle">Engine Idling Fuel Drain</div>
                          </div>
                        </div>
                        <div className="act-card-right">
                          <strong className="text-warning">{stationaryMin} min</strong>
                          <span className="act-pct">({stationaryPct}%)</span>
                        </div>
                      </div>
                    </div>

                    {/* Clean Proportional Split Progress Bar */}
                    <div className="stps-bar-container">
                      <div 
                        className="stps-bar mobile"
                        style={{ width: `${mobilePct}%` }}
                        title={`Mobile Activities: ${mobileMin} min (${mobilePct}%)`}
                      >
                        {mobilePct >= 20 ? `${mobilePct}%` : ''}
                      </div>
                      <div 
                        className="stps-bar stationary"
                        style={{ width: `${stationaryPct}%` }}
                        title={`Stationary Activities: ${stationaryMin} min (${stationaryPct}%)`}
                      >
                        {stationaryPct >= 20 ? `${stationaryPct}%` : ''}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="hotspot-attribution-box">
                <strong>Route Choke Point:</strong> <span className="choke-point-highlight">{selectedTripDetail.dominantHotspot}</span>
              </div>
            </div>

            <div className="modal-footer single-action">
              <button 
                className="btn-primary"
                onClick={() => {
                  const trip = selectedTripDetail;
                  setSelectedTripDetail(null);
                  if (onNavigate) {
                    const rawSegments = trip.trajectory ? trip.trajectory.split(/\s*->\s*/) : [];
                    const originStr = rawSegments[0] || 'SM Calamba';
                    const destStr = rawSegments[rawSegments.length - 1] || 'Southwoods Mall';

                    onNavigate('routes', {
                      originId: trip.originId || (originStr.toLowerCase().includes('calamba') ? 'sm-calamba' : undefined),
                      destId: trip.destId || (destStr.toLowerCase().includes('banos') || destStr.toLowerCase().includes('baños') ? 'uplb-gate' : undefined),
                      originName: originStr,
                      destName: destStr,
                      focusBottleneckId: trip.focusBottleneckId,
                      dominantHotspot: trip.dominantHotspot,
                      trajectory: trip.trajectory,
                      tripId: trip.tripId
                    });
                  }
                }}
              >
                View Trip Route on Traffic Map
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
