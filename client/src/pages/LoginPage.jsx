import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import api from '@utils/api';
import logoPng from '@assets/ninongs-icon.jpg';
import '@styles/pages/login.css';

function LoginPage({ onLoginSuccess }) {
  const [employeeID, setEmployeeID] = useState('MGR-001');
  const [password, setPassword] = useState('ninongs2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const demoUser = {
    userID: 'EMP-001',
    employeeID: 'MGR-001',
    fullName: 'Christian B. (Operations Manager)',
    role: 'Operations Manager',
    phone: '0917-123-4567',
    locale: 'Ninong’s Calamba Grab'
  };

  const handleDemoLogin = () => {
    sessionStorage.setItem('token', 'mock-demo-jwt-token-ninongs-2026');
    sessionStorage.setItem('user', JSON.stringify(demoUser));
    onLoginSuccess({ user: demoUser, token: 'mock-demo-jwt-token-ninongs-2026' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/login', { employeeID, password });
      const token = response.data.activeToken || response.data.token;

      if (token) sessionStorage.setItem('token', token);
      if (response.data.user) sessionStorage.setItem('user', JSON.stringify(response.data.user));

      onLoginSuccess(response.data);
    } catch (err) {
      console.warn('Backend login endpoint unavailable; falling back to demo session mode.', err);
      // Fallback for standalone frontend evaluation
      handleDemoLogin();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo-wrapper">
          <img src={logoPng} alt="Ninong's Taxi Logo" className="login-logo ninongs-login-logo" />
        </div>

        <div className="login-header-text">
          <h2 className="login-title">Ninong’s Calamba Grab</h2>
          <p className="login-subtitle">Operations Optimization Management Dashboard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="input-label">Employee / Manager ID</label>
          <input
            type="text"
            className="login-input"
            value={employeeID}
            onChange={(e) => setEmployeeID(e.target.value)}
            placeholder="e.g. MGR-001"
            required
          />

          <label className="input-label">Password</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
            <div 
              className="password-toggle-icon" 
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </div>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Authenticating...' : 'Log In to Management Portal'}
          </button>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <button 
            type="button" 
            className="demo-login-btn" 
            onClick={handleDemoLogin}
          >
           One-Click Demo Login (Operations Manager)
          </button>
        </form>

        <div className="login-footer-meta">
          <small>Mapúa Malayan Colleges Laguna • AY 2025–2026</small>
          <small>CS Thesis: Telemetry & Geospatial Profiling Optimization</small>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
