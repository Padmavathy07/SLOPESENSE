import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Activity, Cpu, Satellite, Network, Sliders, 
  Bot, Bell, Users, HeartPulse, Menu, X, ChevronRight,
  Sun, Moon, MapPin, Compass, ArrowLeft, RefreshCw
} from 'lucide-react';

import LandingPage from './views/LandingPage';
import StateSelectionView from './views/StateSelectionView';
import CommandCentreView from './views/CommandCentreView';
import AIRiskAnalysisView from './views/AIRiskAnalysisView';
import SatelliteIntelligenceView from './views/SatelliteIntelligenceView';
import ImpactAssessmentView from './views/ImpactAssessmentView';
import DigitalTwinSimulatorView from './views/DigitalTwinSimulatorView';
import DisasterCopilotView from './views/DisasterCopilotView';
import AlertsManagementView from './views/AlertsManagementView';
import CitizenReportingView from './views/CitizenReportingView';
import ModelHealthView from './views/ModelHealthView';

import CustomCursor from './components/CustomCursor';
import GeospatialAtmosphere from './components/GeospatialAtmosphere';

import { NORTHEAST_STATES, getStateById, DEFAULT_STATE_ID } from './data/statesConfig';

export default function App() {
  // Navigation mode: 'landing', 'state-select', 'dashboard'
  const [appMode, setAppMode] = useState(() => {
    return sessionStorage.getItem('slopesense-app-mode') || 'landing';
  });

  // Selected state ID from localStorage
  const [selectedStateId, setSelectedStateId] = useState(() => {
    return localStorage.getItem('slopesense-selected-state') || DEFAULT_STATE_ID;
  });

  const [activeTab, setActiveTab] = useState('command');
  const [selectedSlopeId, setSelectedSlopeId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('slopesense-theme') || 'dark';
  });

  const activeState = getStateById(selectedStateId);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('slopesense-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleSelectState = (stateId) => {
    setSelectedStateId(stateId);
    localStorage.setItem('slopesense-selected-state', stateId);
  };

  const handleContinueToDashboard = (stateId) => {
    if (stateId) {
      handleSelectState(stateId);
    }
    setAppMode('dashboard');
    sessionStorage.setItem('slopesense-app-mode', 'dashboard');
    setMobileMenuOpen(false);
  };

  const handleBackToLanding = () => {
    setAppMode('landing');
    sessionStorage.setItem('slopesense-app-mode', 'landing');
    setMobileMenuOpen(false);
  };

  const handleOpenStateSelect = () => {
    setAppMode('state-select');
    sessionStorage.setItem('slopesense-app-mode', 'state-select');
    setMobileMenuOpen(false);
  };

  const handleNavigateToSlope = (slopeId) => {
    setSelectedSlopeId(slopeId);
    setActiveTab('simulator');
    setMobileMenuOpen(false);
  };

  // Global Interactive Spotlight Tracker for Cards & Panels
  useEffect(() => {
    const handlePointerMove = (e) => {
      const card = e.target.closest('.glass-panel, .stat-card, .landing-metric-card, .ne-map-card, .card');
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      }
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  // 3. Main Dashboard Navigation Items (All 9 existing operational sections preserved)
  const navItems = [
    { id: 'command', label: 'Command Centre', icon: Activity },
    { id: 'risk', label: 'AI Risk Analysis', icon: Cpu },
    { id: 'satellite', label: 'Satellite Intelligence', icon: Satellite },
    { id: 'impact', label: 'Impact Assessment', icon: Network },
    { id: 'simulator', label: 'Digital Twin & Simulator', icon: Sliders },
    { id: 'copilot', label: 'AI Disaster Copilot', icon: Bot },
    { id: 'alerts', label: 'Alerts & Early Warning', icon: Bell },
    { id: 'citizen', label: 'Citizen Reports & Verification', icon: Users },
    { id: 'health', label: 'Model Evaluation & Health', icon: HeartPulse }
  ];

  return (
    <>
      {/* 1. Global Futuristic Custom Glowing Cursor */}
      <CustomCursor />

      {/* 2. Global Atmospheric Telemetry Background */}
      <GeospatialAtmosphere />

      {/* 1. Landing View Mode */}
      {appMode === 'landing' && (
        <LandingPage onExplore={handleOpenStateSelect} />
      )}

      {/* 2. State Selection View Mode */}
      {appMode === 'state-select' && (
        <StateSelectionView 
          selectedStateId={selectedStateId}
          onSelectState={handleSelectState}
          onBackToLanding={handleBackToLanding}
          onContinueToDashboard={handleContinueToDashboard}
        />
      )}

      {/* 3. Main Dashboard Mode (All 9 existing operational sections preserved) */}
      {appMode === 'dashboard' && (
        <div className="app-container">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`app-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="logo-badge" onClick={handleBackToLanding} style={{ cursor: 'pointer' }} title="Return to Landing Page">
              <ShieldAlert size={22} color="#fff" />
            </div>
            <div>
              <div 
                style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)', letterSpacing: '-0.02em', cursor: 'pointer' }}
                onClick={handleBackToLanding}
              >
                SlopeSense
              </div>
              <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 600 }}>
                Northeast Regional Arc
              </div>
            </div>
          </div>

          <button 
            className="mobile-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close Navigation Menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Region Switcher Box in Sidebar */}
        <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
            Selected Territory
          </div>
          <div 
            onClick={handleOpenStateSelect}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderRadius: '8px',
              padding: '8px 10px',
              cursor: 'pointer',
              transition: 'border 0.2s ease'
            }}
            title="Click to select another Northeastern State"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color="#00e5ff" />
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {activeState.name}
                </div>
                <div style={{ fontSize: '0.68rem', color: activeState.statusBadge.color }}>
                  {activeState.statusBadge.label}
                </div>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600 }}>Change</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-dim)', padding: '6px 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Operational Modules
          </div>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div 
                key={item.id}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: activeState.statusBadge.color, boxShadow: `0 0 8px ${activeState.statusBadge.color}` }} />
            <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.75rem' }}>Region: {activeState.name}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.7rem', padding: '4px 8px', width: '48%' }}
              onClick={handleOpenStateSelect}
            >
              States Arc
            </button>
            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.7rem', padding: '4px 8px', width: '48%' }}
              onClick={handleBackToLanding}
            >
              Home Page
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-wrapper">
        {/* Top Header */}
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button 
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label="Open Navigation Menu"
            >
              <Menu size={20} />
            </button>

            {/* Prominent Region Switcher Dropdown in Top Header */}
            <div 
              className="region-indicator-pill"
              onClick={handleOpenStateSelect}
              title="Click to change state / territory"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-card)',
                borderRadius: '8px',
                padding: '5px 12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <MapPin size={15} color="#00e5ff" />
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Region: <strong style={{ color: 'var(--text-main)' }}>{activeState.name}</strong>
              </span>
              <span 
                className="status-pill"
                style={{
                  background: activeState.statusBadge.bg,
                  color: activeState.statusBadge.color,
                  borderColor: activeState.statusBadge.border,
                  fontSize: '0.68rem',
                  padding: '2px 8px'
                }}
              >
                {activeState.statusBadge.label}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 600, marginLeft: 4 }}>
                Switch
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Theme Toggle Button */}
            <button 
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <div className="theme-toggle-icon">
                {theme === 'dark' ? (
                  <Sun size={15} color="#f59e0b" />
                ) : (
                  <Moon size={15} color="#6366f1" />
                )}
              </div>
              <span className="theme-toggle-label">
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </button>

            <button 
              className="btn btn-secondary" 
              style={{ fontSize: '0.78rem', padding: '6px 12px' }}
              onClick={() => setActiveTab('copilot')}
            >
              <Bot size={14} color="#10b981" /> Copilot Query
            </button>
            <button 
              className="btn btn-primary" 
              style={{ fontSize: '0.78rem', padding: '6px 14px' }}
              onClick={() => setActiveTab('alerts')}
            >
              <Bell size={14} /> Alerts Active
            </button>
          </div>
        </header>

        {/* View Router */}
        <main className="content-body">
          {activeTab === 'command' && (
            <CommandCentreView 
              onNavigateToSlope={handleNavigateToSlope} 
              onNavigateTab={(tab) => setActiveTab(tab)}
              selectedState={activeState}
              onChangeRegion={handleOpenStateSelect}
            />
          )}
          {activeTab === 'risk' && (
            <AIRiskAnalysisView 
              selectedSlopeId={selectedSlopeId} 
              onSelectSlope={setSelectedSlopeId}
              selectedState={activeState}
              onChangeRegion={handleOpenStateSelect}
            />
          )}
          {activeTab === 'satellite' && (
            <SatelliteIntelligenceView 
              selectedState={activeState}
            />
          )}
          {activeTab === 'impact' && (
            <ImpactAssessmentView 
              selectedSlopeId={selectedSlopeId} 
              selectedState={activeState}
            />
          )}
          {activeTab === 'simulator' && (
            <DigitalTwinSimulatorView 
              selectedSlopeId={selectedSlopeId} 
              selectedState={activeState}
            />
          )}
          {activeTab === 'copilot' && (
            <DisasterCopilotView 
              selectedState={activeState}
            />
          )}
          {activeTab === 'alerts' && (
            <AlertsManagementView 
              onNavigateToSlope={handleNavigateToSlope} 
              selectedState={activeState}
            />
          )}
          {activeTab === 'citizen' && (
            <CitizenReportingView 
              selectedState={activeState}
            />
          )}
          {activeTab === 'health' && (
            <ModelHealthView 
              selectedState={activeState}
            />
          )}
        </main>
      </div>
    </div>
  )}
</>
);
}
