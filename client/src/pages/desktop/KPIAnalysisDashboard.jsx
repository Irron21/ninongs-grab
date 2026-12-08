import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line, ReferenceLine, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Icons } from '@shared';
import { 
  EXECUTIVE_SUMMARY_KPIS, 
  OOI_BY_UNIT_CHART, 
  PAST_7_DAYS_FCI_TREND, 
  ROUTE_EFFICIENCY_STRATIFICATION, 
  DRIVER_ECO_SCORECARD 
} from '../../mockData/fleetData';

export default function KPIAnalysisDashboard() {
  const [selectedDriverRow, setSelectedDriverRow] = useState(null);
  const [activeScorecardTab, setActiveScorecardTab] = useState('table'); // table or chart

  // Custom Tooltip for OOI Chart
  const OoiTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-recharts-tooltip">
          <div className="tooltip-title">Unit {label} - OOI: {data.ooi}/100</div>
          <div className="tooltip-row">Fuel Efficiency: <strong>{data.fuelEfficiency}%</strong></div>
          <div className="tooltip-row">Car Condition: <strong>{data.carCondition}%</strong></div>
          <div className="tooltip-row">Utilization: <strong>{data.utilization}%</strong></div>
          <div className="tooltip-row">Rental Return: <strong>{data.rentalReturn}%</strong></div>
        </div>
      );
    }
    return null;
  };

  const FciTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const val = payload[0].value;
      return (
        <div className="custom-recharts-tooltip">
          <div className="tooltip-title">{label}</div>
          <div className="tooltip-row">
            <span>Fleet FCI:</span> <strong>{val}</strong>
          </div>
          <div className="tooltip-row text-muted">
            <span>Benchmark:</span> <strong>1.00</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="section-container kpi-dashboard-view">
      {/* Top Banner */}
      <div className="section-header-banner">
        <p className="section-desc">
          Executive operational performance indicators, 4-component OOI formulation, rolling FCI baselines, and Driver Eco-Driving scorecards.
        </p>
        <div className="banner-stats-pill">
          <span className="badge-target">ISO/IEC 25010 Evaluated Framework</span>
        </div>
      </div>

      {/* 9 Executive Aggregate KPI Indicator Cards */}
      <div className="kpi-indicator-cards-grid">
        {EXECUTIVE_SUMMARY_KPIS.map(kpi => (
          <div key={kpi.id} className="kpi-hero-indicator-card">
            <div className="kpi-card-header-line">
              <span className="kpi-title-text">{kpi.title}</span>
            </div>
            <div className="kpi-value-block">
              <span className="kpi-main-number">{kpi.value}</span>
              {kpi.unit && <span className="kpi-number-unit">{kpi.unit}</span>}
            </div>
            <div className="kpi-variance-line">
              <span className={`kpi-badge-variance ${kpi.isPositive ? 'positive' : 'negative'}`}>
                {kpi.variance}
              </span>
              <span className="kpi-variance-note">{kpi.varianceLabel}</span>
            </div>
            <p className="kpi-desc-caption">{kpi.description}</p>
          </div>
        ))}
      </div>

      {/* MIDDLE CHARTS GRID */}
      <div className="kpi-charts-layout-grid">
        {/* CHART 1: OOI by Unit (NT-001 to NT-015) */}
        <div className="kpi-chart-card wide">
          <div className="chart-header-row">
            <div>
              <h3>Operational Optimization Index (OOI) by Fleet Unit</h3>
              <p className="chart-subtext">
                Formula: OOI = 100 × (0.25 s_F + 0.25 s_C + 0.25 s_U + 0.25 s_R) combining fuel efficiency, car condition, utilization, and rental return.
              </p>
            </div>
            <div className="ooi-legend">
              <span className="dot-ooi-high"></span> ≥80 Optimal
              <span className="dot-ooi-mid"></span> 70-79 Moderate
              <span className="dot-ooi-low"></span> &lt;70 Action Required
            </div>
          </div>

          <div className="chart-body-container" style={{ height: '270px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={OOI_BY_UNIT_CHART} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                <XAxis dataKey="unit" tick={{ fontSize: 11, fill: '#555' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#555' }} unit="" />
                <RechartsTooltip content={<OoiTooltip />} />
                <ReferenceLine y={80} stroke="#27AE60" strokeDasharray="3 3" label={{ value: 'Target 80', fill: '#27AE60', fontSize: 11 }} />
                <Bar 
                  dataKey="ooi" 
                  radius={[4, 4, 0, 0]}
                  fill="#ca161a"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: FCI by Day (Past 7 Days) */}
        <div className="kpi-chart-card">
          <div className="chart-header-row">
            <div>
              <h3>FCI by Day (Past 7 Days)</h3>
              <p className="chart-subtext">
                Fleet median fuel consumption index vs vehicle baseline Bv(t) = 1.00.
              </p>
            </div>
          </div>

          <div className="chart-body-container" style={{ height: '270px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PAST_7_DAYS_FCI_TREND} margin={{ top: 20, right: 15, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBEBEB" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#555' }} />
                <YAxis domain={[0.8, 1.3]} tick={{ fontSize: 11, fill: '#555' }} />
                <RechartsTooltip content={<FciTooltip />} />
                <ReferenceLine y={1.00} stroke="#27AE60" strokeWidth={2} label={{ value: '1.00 Baseline', fill: '#27AE60', fontSize: 11 }} />
                <Bar dataKey="fci" fill="#c43335" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* LOWER GRID: Route Efficiency Stratification & Driver Eco-Driving Scorecard */}
      <div className="kpi-lower-grid">
        {/* Route Efficiency Congestion Stratification */}
        <div className="kpi-chart-card">
          <div className="chart-header-row">
            <div>
              <h3>Route Efficiency & Congestion Stratification</h3>
              <p className="chart-subtext">
                Fuel Consumption Index (FCI) categorized across regional road zones.
              </p>
            </div>
          </div>

          <div className="stratification-bars-list">
            {ROUTE_EFFICIENCY_STRATIFICATION.map(item => {
              const isHighBurn = item.avgFci > 1.25;
              const isModerate = item.avgFci >= 1.05 && item.avgFci <= 1.25;
              return (
                <div key={item.zone} className="strat-item-row">
                  <div className="strat-name-col">
                    <strong>{item.zone}</strong>
                    <span className="strat-meta">Avg Speed: {item.avgSpeed} km/h • {item.sharePct}% trip share</span>
                  </div>
                  <div className="strat-bar-col">
                    <div className="strat-bar-track">
                      <div 
                        className={`strat-bar-fill ${isHighBurn ? 'danger' : isModerate ? 'warning' : 'success'}`}
                        style={{ width: `${Math.min(100, (item.avgFci / 1.5) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="strat-fci-col">
                    <span className={`fci-badge ${isHighBurn ? 'danger' : isModerate ? 'warning' : 'success'}`}>
                      FCI {item.avgFci}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Driver Eco-Driving Scorecard Table */}
        <div className="kpi-chart-card scorecard-card">
          <div className="chart-header-row">
            <div>
              <h3>Driver Eco-Driving Scorecard</h3>
              <p className="chart-subtext">
                Aggregated from 1Hz OBD-II RPM, vehicular jerk intensity (m/s³), and Eco-mode disengagement events.
              </p>
            </div>
            <div className="scorecard-counter">
              <span>{DRIVER_ECO_SCORECARD.length} Active Drivers</span>
            </div>
          </div>

          <div className="table-responsive-wrapper scorecard-scroll">
            <table className="scorecard-table">
              <thead>
                <tr>
                  <th>Driver Name</th>
                  <th>Unit</th>
                  <th>Avg RPM</th>
                  <th>Eco Disengagements / 100km</th>
                  <th>Vehicular Jerk</th>
                  <th>Idle / Shift</th>
                  <th>Eco Grade</th>
                </tr>
              </thead>
              <tbody>
                {DRIVER_ECO_SCORECARD.map(driver => (
                  <tr 
                    key={driver.driverCode}
                    onClick={() => setSelectedDriverRow(driver)}
                    className={selectedDriverRow?.driverCode === driver.driverCode ? 'selected-row' : ''}
                  >
                    <td>
                      <div className="driver-identity">
                        <strong>{driver.name}</strong>
                        <span className="driver-code">{driver.driverCode}</span>
                      </div>
                    </td>
                    <td>
                      <span className="unit-pill">{driver.unitId}</span>
                    </td>
                    <td>
                      <strong className={driver.avgRpm > 2000 ? 'text-danger' : 'text-primary'}>
                        {driver.avgRpm}
                      </strong> <span className="unit-sub">RPM</span>
                    </td>
                    <td>
                      <span className={`disengagement-badge ${driver.ecoDisengagementsPer100Km > 10 ? 'high' : 'low'}`}>
                        {driver.ecoDisengagementsPer100Km} / 100km
                      </span>
                    </td>
                    <td>
                      <strong>{driver.avgJerkIntensity}</strong> <span className="unit-sub">m/s³</span>
                    </td>
                    <td>
                      <span className="idle-time-text">{driver.idleDurationMin} mins</span>
                    </td>
                    <td>
                      <span className={`grade-badge grade-${driver.ecoGrade.toLowerCase().replace('+', '-plus')}`}>
                        {driver.ecoGrade} ({driver.scorePct}%)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
