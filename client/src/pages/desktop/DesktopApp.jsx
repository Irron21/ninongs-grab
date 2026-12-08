import React, { useState, useEffect, useRef, useCallback } from 'react';
import logoPng from '@assets/ninongs-icon.jpg';
import { Icons } from '@shared';
import api from '@utils/api';
import '@styles/pages/desktop-app.css';

// 6 Dashboard Sections
import FleetMappingMonitoring from './FleetMappingMonitoring';
import GeospatialRouteProfiling from './GeospatialRouteProfiling';
import RNNForecasting from './RNNForecasting';
import CarConditionMaintenance from './CarConditionMaintenance';
import RentalReturns from './RentalReturns';
import KPIAnalysisDashboard from './KPIAnalysisDashboard';

// Shift Log Ingestion Modal
import ShiftLogUploaderModal from './ShiftLogUploaderModal';

const IDLE_TIMEOUT_MS = 60 * 60 * 1000;

function DesktopApp({ user, token, onLogout }) {
  // Navigation View State: 'fleet', 'routes', 'rnn', 'maintenance', 'rentals', 'kpi'
  const [view, setView] = useState('fleet');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showProfile, setShowProfile] = useState(false);
  const [navPayload, setNavPayload] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Customizable Global Fuel Price (Grounds all fuel cost projections across platform)
  const [fuelPricePerLiter, setFuelPricePerLiter] = useState(() => {
    const saved = localStorage.getItem('ninongs_fuel_price_php');
    return saved ? parseFloat(saved) : 88.50;
  });

  const handleUpdateFuelPrice = (newPrice) => {
    const val = Math.max(10, Math.min(250, Number(newPrice) || 88.50));
    setFuelPricePerLiter(val);
    localStorage.setItem('ninongs_fuel_price_php', val.toString());
  };

  const lastActivityRef = useRef(Date.now());
  const timerIdRef = useRef(null);

  const handleNavigate = (targetView, payload = null) => {
    setView(targetView);
    setNavPayload(payload);
  };

  const handleLogoutClick = useCallback(async (reason = 'USER_INITIATED') => {
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await api.post('/logout', {}, config).catch(() => {});
    } catch {
      void 0;
    } finally {
      onLogout();
    }
  }, [token, onLogout]);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    const resetTimer = () => { lastActivityRef.current = Date.now(); };
    const checkForInactivity = () => {
      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
        handleLogoutClick('IDLE_TIMEOUT');
      }
    };

    events.forEach(event => window.addEventListener(event, resetTimer));
    timerIdRef.current = setInterval(checkForInactivity, 60000);
    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer));
      if (timerIdRef.current) clearInterval(timerIdRef.current);
    };
  }, [handleLogoutClick]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const closeMenu = () => setShowProfile(false);
    if (showProfile) window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, [showProfile]);

  const getHeaderTitle = () => {
    switch (view) {
      case 'fleet': return 'Fleet Mapping & Monitoring';
      case 'routes': return 'Route & Congestion Analysis';
      case 'rnn': return 'RNN Fuel Forecasting & Auditor';
      case 'maintenance': return 'Car Condition & Preventive Maintenance';
      case 'rentals': return 'Rental Returns & Boundary Remittances';
      case 'kpi': return 'KPI & Operational Optimization Index (OOI)';
      default: return 'Ninong’s Calamba Grab Management Dashboard';
    }
  };

  return (
    <div className="desktop-layout">
      {/* SIDEBAR RAIL */}
      <aside className="sidebar-rail">
        <div className="rail-logo">
          <img src={logoPng} alt="Ninong's Taxi Logo" className="ninongs-sidebar-logo" />
        </div>

        <nav className="rail-menu">
          {/* 1. Fleet Mapping & Monitoring */}
          <button 
            className={`rail-btn ${view === 'fleet' ? 'active' : ''}`} 
            onClick={() => handleNavigate('fleet')}
            title="1. Fleet Mapping & Monitoring"
          >
            <Icons.Truck size={28} />
            <span className="rail-btn-label">Fleet</span>
          </button>

          {/* 2. Route & Congestion Analysis */}
          <button 
            className={`rail-btn ${view === 'routes' ? 'active' : ''}`} 
            onClick={() => handleNavigate('routes')}
            title="2. Route & Congestion Analysis"
          >
            <Icons.Route size={28} />
            <span className="rail-btn-label">Routes</span>
          </button>

          {/* 3. RNN Forecasting */}
          <button 
            className={`rail-btn ${view === 'rnn' ? 'active' : ''}`} 
            onClick={() => handleNavigate('rnn')}
            title="3. RNN Fuel Forecasting"
          >
            <Icons.Zap size={28} />
            <span className="rail-btn-label">RNN Fuel</span>
          </button>

          {/* 4. Car Condition & Preventive Maintenance */}
          <button 
            className={`rail-btn ${view === 'maintenance' ? 'active' : ''}`} 
            onClick={() => handleNavigate('maintenance')}
            title="4. Car Condition & PMS Tracker"
          >
            <Icons.Tool size={28} />
            <span className="rail-btn-label">Condition</span>
          </button>

          {/* 5. Rental Returns */}
          <button 
            className={`rail-btn ${view === 'rentals' ? 'active' : ''}`} 
            onClick={() => handleNavigate('rentals')}
            title="5. Rental Returns (₱800 Boundary)"
          >
            <Icons.Wallet size={28} />
            <span className="rail-btn-label">Rentals</span>
          </button>

          {/* 6. KPI & OOI Analysis */}
          <button 
            className={`rail-btn ${view === 'kpi' ? 'active' : ''}`} 
            onClick={() => handleNavigate('kpi')}
            title="6. KPI & Operational Index (OOI)"
          >
            <Icons.Analytics size={28} />
            <span className="rail-btn-label">KPI & OOI</span>
          </button>
        </nav>

        {/* User profile & quick shift upload button */}
        <div className="rail-footer">
          <button 
            className="rail-upload-btn"
            title="Upload Post-Shift Log"
            onClick={() => setIsUploadModalOpen(true)}
          >
            <Icons.Upload size={20} />
            <span className="upload-btn-label">Upload</span>
          </button>

          <div
            className={`rail-profile ${showProfile ? 'active' : ''}`}
            onClick={(e) => { e.stopPropagation(); setShowProfile(!showProfile); }}
            title="User Profile"
          >
            <Icons.Profile />
          </div>

          {showProfile && (
            <div className="profile-popup-menu" onClick={(e) => e.stopPropagation()}>
              <div className="menu-header">
                <div className="menu-avatar"><Icons.Profile /></div>
                <div className="menu-info">
                  <span className="menu-name">{user?.fullName || user?.firstName || 'Christian (Operations Manager)'}</span>
                  <span className="menu-role-sub">{user?.role || 'Operations Manager'}</span>
                </div>
              </div>
              <div className="menu-divider"></div>
              <div className="menu-details-row">
                <small>Locale: Ninong's Calamba Grab</small>
                <small>Fleet: 15 Toyota Vios Units</small>
              </div>
              <button className="menu-logout-btn" onClick={() => handleLogoutClick('USER_INITIATED')}>
                Log Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <div className="header-left">
            <div className="header-titles">
              <span className="header-pretitle">Ninong’s Calamba Grab • Operations Management Platform</span>
              <h1>{getHeaderTitle()}</h1>
            </div>
          </div>

          <div className="header-right">
            {/* Global Fuel Price Customizer Widget */}
            <div className="header-fuel-price-pill" title="Configurable fleet gasoline baseline (grounds all cost calculations across platform)">
              <span className="hfp-label">Gasoline:</span>
              <span className="hfp-currency">₱</span>
              <input 
                type="number"
                step="0.50"
                min="30"
                max="200"
                value={fuelPricePerLiter}
                onChange={(e) => handleUpdateFuelPrice(e.target.value)}
                className="hfp-input"
                title="Change fleet fuel price per liter"
              />
              <span className="hfp-unit">/L</span>
            </div>

            <button 
              className="header-upload-action-btn"
              onClick={() => setIsUploadModalOpen(true)}
            >
              <Icons.Upload size={16} /> Upload Shift Log
            </button>

            <div className="welcome-box">
              <div className="welcome-text">{user?.role || 'Operations Manager'}</div>
              <div className="date-text">
                {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} • {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>
          </div>
        </header>

        {/* Content Body Rendering Current View */}
        <div className="content-body">
          {view === 'fleet' && <FleetMappingMonitoring onNavigate={handleNavigate} navPayload={navPayload} />}
          {view === 'routes' && (
            <GeospatialRouteProfiling 
              navPayload={navPayload} 
              onNavigate={handleNavigate} 
              fuelPrice={fuelPricePerLiter}
              onUpdateFuelPrice={handleUpdateFuelPrice}
            />
          )}
          {view === 'rnn' && (
            <RNNForecasting 
              onNavigate={handleNavigate} 
              fuelPrice={fuelPricePerLiter}
              onUpdateFuelPrice={handleUpdateFuelPrice}
            />
          )}
          {view === 'maintenance' && <CarConditionMaintenance navPayload={navPayload} />}
          {view === 'rentals' && <RentalReturns />}
          {view === 'kpi' && <KPIAnalysisDashboard fuelPrice={fuelPricePerLiter} />}
        </div>
      </main>

      {/* Shift Log Uploader Modal */}
      <ShiftLogUploaderModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)}
        onUploadComplete={(result) => {
          // Switch to RNN view to see results
          handleNavigate('rnn');
        }}
      />
    </div>
  );
}

export default DesktopApp;
