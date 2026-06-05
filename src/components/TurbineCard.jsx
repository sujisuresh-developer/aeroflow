// src/components/TurbineCard.jsx
import React, { memo } from 'react';
import { useGridStore } from '../store/gridStore';
import { TURBINE_STATUS } from '../engine/GridEngine';

const STATUS_COLORS = {
  [TURBINE_STATUS.OPTIMAL]: { bg: '#0a2a1a', border: '#00ff88', glow: '0 0 16px #00ff8866', label: 'OPTIMAL', dot: '#00ff88' },
  [TURBINE_STATUS.WARNING]: { bg: '#2a1f00', border: '#ffaa00', glow: '0 0 16px #ffaa0066', label: 'WARNING', dot: '#ffaa00' },
  [TURBINE_STATUS.CRITICAL]: { bg: '#2a0a0a', border: '#ff3b3b', glow: '0 0 20px #ff3b3b88', label: 'CRITICAL', dot: '#ff3b3b' },
  [TURBINE_STATUS.OFFLINE]: { bg: '#111', border: '#444', glow: 'none', label: 'OFFLINE', dot: '#555' },
};

function StressBar({ stress, status }) {
  const color = status === TURBINE_STATUS.OPTIMAL ? '#00ff88'
    : status === TURBINE_STATUS.WARNING ? '#ffaa00'
    : status === TURBINE_STATUS.CRITICAL ? '#ff3b3b'
    : '#333';

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#888', marginBottom: 4 }}>
        <span>MECH STRESS</span>
        <span style={{ color }}>{Math.round(stress)}%</span>
      </div>
      <div style={{ background: '#1a1a1a', borderRadius: 3, height: 5, overflow: 'hidden' }}>
        <div style={{
          width: `${stress}%`,
          height: '100%',
          background: color,
          borderRadius: 3,
          transition: 'width 0.4s ease',
          boxShadow: `0 0 6px ${color}88`,
        }} />
      </div>
    </div>
  );
}

function TurbineIcon({ status, power, maxPower }) {
  const isActive = status !== TURBINE_STATUS.OFFLINE;
  const speedClass = isActive ? Math.floor((power / maxPower) * 3) : 0;
  const durations = ['3s', '1.8s', '1s', '0.6s'];
  const duration = durations[speedClass] || '2s';
  const color = STATUS_COLORS[status]?.dot || '#555';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      {/* Rotor blades */}
      <div style={{
        width: 40, height: 40,
        position: 'relative',
        animation: isActive ? `spin ${duration} linear infinite` : 'none',
        opacity: isActive ? 1 : 0.3,
      }}>
        {[0, 120, 240].map(deg => (
          <div key={deg} style={{
            position: 'absolute',
            left: '50%', top: '50%',
            width: 3, height: 20,
            background: color,
            borderRadius: 2,
            transformOrigin: '50% 100%',
            transform: `translateX(-50%) rotate(${deg}deg)`,
            boxShadow: `0 0 4px ${color}`,
          }} />
        ))}
        <div style={{
          position: 'absolute', left: '50%', top: '50%',
          transform: 'translate(-50%,-50%)',
          width: 7, height: 7, borderRadius: '50%',
          background: color,
          boxShadow: `0 0 8px ${color}`,
        }} />
      </div>
      {/* Tower */}
      <div style={{
        width: 3, height: 22,
        background: `linear-gradient(to bottom, ${color}aa, #333)`,
        borderRadius: 2,
      }} />
    </div>
  );
}

const TurbineCard = memo(function TurbineCard({ turbineId }) {
  const turbine = useGridStore(s => s.turbines[turbineId]);
  const maxPossibleMW = useGridStore(s => s.maxPossibleMW);
  const toggleTurbineOffline = useGridStore(s => s.toggleTurbineOffline);
  const toggleTurbineMaintenance = useGridStore(s => s.toggleTurbineMaintenance);
  const restartTurbine = useGridStore(s => s.restartTurbine);

  const maxPerTurbine = maxPossibleMW / 6;
  const colors = STATUS_COLORS[turbine.status];
  const isTripped = turbine.manuallyOffline && turbine.stress >= 95;

  return (
    <div style={{
      background: colors.bg,
      border: `1px solid ${colors.border}`,
      borderRadius: 10,
      padding: '14px 16px',
      boxShadow: colors.glow,
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Energy flow pulse */}
      {turbine.status === TURBINE_STATUS.OPTIMAL && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'radial-gradient(circle at 50% 120%, #00ff8811, transparent 70%)',
          animation: 'pulse 2s ease-in-out infinite',
          pointerEvents: 'none',
        }} />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: '#666', letterSpacing: 2, fontFamily: 'monospace' }}>TURBINE</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#eee', fontFamily: 'monospace', lineHeight: 1.2 }}>
            {turbine.name}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: colors.dot, boxShadow: `0 0 6px ${colors.dot}`, animation: turbine.status === TURBINE_STATUS.CRITICAL ? 'blink 0.6s step-end infinite' : 'none' }} />
          <span style={{ fontSize: 10, color: colors.dot, letterSpacing: 1.5, fontFamily: 'monospace' }}>{colors.label}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 10 }}>
        <TurbineIcon status={turbine.status} power={turbine.power} maxPower={maxPerTurbine} />
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: colors.dot, fontFamily: 'monospace', lineHeight: 1 }}>
            {turbine.power.toFixed(2)}
          </div>
          <div style={{ fontSize: 10, color: '#666', letterSpacing: 1 }}>MW OUTPUT</div>
        </div>
      </div>

      <StressBar stress={turbine.stress} status={turbine.status} />

      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        {turbine.manuallyOffline ? (
          <button onClick={() => restartTurbine(turbine.id)} style={btnStyle('#1a2a1a', '#00ff88', '#00ff8833')}>
            ▶ RESTART
          </button>
        ) : (
          <button onClick={() => toggleTurbineOffline(turbine.id)} style={btnStyle('#2a1010', '#ff3b3b', '#ff3b3b22')}>
            ⏹ SHUT DOWN
          </button>
        )}
        <button
          onClick={() => toggleTurbineMaintenance(turbine.id)}
          style={btnStyle(turbine.maintenanceMode ? '#1a1f2a' : '#0a0a0a', turbine.maintenanceMode ? '#6699ff' : '#555', turbine.maintenanceMode ? '#6699ff22' : 'transparent')}
        >
          🔧 {turbine.maintenanceMode ? 'MAINT ON' : 'MAINT'}
        </button>
      </div>
    </div>
  );
});

function btnStyle(bg, border, hoverBg) {
  return {
    flex: 1,
    padding: '5px 4px',
    background: bg,
    border: `1px solid ${border}`,
    borderRadius: 5,
    color: border,
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1,
    cursor: 'pointer',
    transition: 'all 0.2s',
  };
}

export default TurbineCard;
