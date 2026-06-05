import React, { useEffect } from 'react';
import { useSimulationLoop } from './hooks/useSimulationLoop';
import GridMetrics from './components/GridMetrics';
import ControlPanel from './components/ControlPanel';
import TurbineCard from './components/TurbineCard';
import TelemetryChart from './components/TelemetryChart';
import GridView from './components/GridView';

const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    background: #080808;
    color: #ccc;
    font-family: 'Rajdhani', sans-serif;
    min-height: 100vh;
  }
  input[type=range] {
    -webkit-appearance: none;
    appearance: none;
    background: transparent;
    cursor: pointer;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 14px; height: 14px;
    border-radius: 50%;
    background: #00ff88;
    border: 2px solid #080808;
    box-shadow: 0 0 6px #00ff88;
    margin-top: -4px;
  }
  input[type=range]::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 3px;
    background: transparent;
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #0d0d0d; }
  ::-webkit-scrollbar-thumb { background: #222; border-radius: 3px; }
`;

function SimulationDriver() {
  useSimulationLoop();
  return null;
}

export default function App() {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = globalStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return (
    <>
      <SimulationDriver />
      <div style={{
        minHeight: '100vh',
        background: '#080808',
        padding: '16px',
        maxWidth: 1400,
        margin: '0 auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: '1px solid #1a1a1a',
        }}>
          <div>
            <div style={{ fontSize: 10, color: '#00ff8888', letterSpacing: 4, fontFamily: 'monospace' }}>
              REVIN TECHNO SOLUTIONS
            </div>
            <h1 style={{
              margin: 0,
              fontSize: 28,
              fontWeight: 700,
              color: '#eee',
              fontFamily: 'Rajdhani, sans-serif',
              letterSpacing: 2,
            }}>
              AEROFLOW <span style={{ color: '#00ff88' }}>GRID COMMAND CENTER</span>
            </h1>
          </div>
          <div style={{
            padding: '8px 16px',
            background: '#0a1a0a',
            border: '1px solid #00ff8844',
            borderRadius: 8,
            fontFamily: 'monospace',
            fontSize: 11,
            color: '#00ff88',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00ff88', animation: 'pulse 1s ease-in-out infinite' }} />
            SIMULATION LIVE
          </div>
        </div>

        {/* Top Metrics */}
        <div style={{ marginBottom: 16 }}>
          <GridMetrics />
        </div>

        {/* Main Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16, marginBottom: 16 }}>
          {/* Left: Control Panel */}
          <ControlPanel />

          {/* Right: Grid View + Telemetry */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <GridView />
            <TelemetryChart />
          </div>
        </div>

        {/* Turbine Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
          gap: 12,
        }}>
          {[0, 1, 2, 3, 4, 5].map(id => (
            <TurbineCard key={id} turbineId={id} />
          ))}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 20,
          paddingTop: 12,
          borderTop: '1px solid #1a1a1a',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 10,
          color: '#333',
          fontFamily: 'monospace',
          letterSpacing: 1,
        }}>
          <span>AEROFLOW DYNAMICS v1.0 — GRID SIMULATION ENGINE</span>
          <span>500ms TIME-STEP · ZUSTAND STATE · REACT 18</span>
        </div>
      </div>
    </>
  );
}
