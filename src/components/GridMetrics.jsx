// src/components/GridMetrics.jsx
import React, { memo } from 'react';
import { useGridStore } from '../store/gridStore';
import { TURBINE_STATUS } from '../engine/GridEngine';

const MetricBox = memo(function MetricBox({ label, value, unit, color, subtext }) {
  return (
    <div style={{
      background: '#0d0d0d',
      border: `1px solid #1f1f1f`,
      borderRadius: 10,
      padding: '14px 18px',
      flex: 1,
      minWidth: 120,
      borderBottom: `2px solid ${color}`,
    }}>
      <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color, fontFamily: 'monospace', lineHeight: 1 }}>
        {value}
        <span style={{ fontSize: 13, color: color + '99', marginLeft: 4 }}>{unit}</span>
      </div>
      {subtext && <div style={{ fontSize: 10, color: '#555', fontFamily: 'monospace', marginTop: 4 }}>{subtext}</div>}
    </div>
  );
});

function StabilityRing({ stability }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const filled = (stability / 100) * circ;
  const color = stability > 70 ? '#00ff88' : stability > 40 ? '#ffaa00' : '#ff3b3b';

  return (
    <div style={{
      background: '#0d0d0d',
      border: '1px solid #1f1f1f',
      borderRadius: 10,
      padding: '14px 18px',
      flex: 1,
      minWidth: 140,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      borderBottom: `2px solid ${color}`,
    }}>
      <svg width={70} height={70} viewBox="0 0 70 70">
        <circle cx={35} cy={35} r={r} fill="none" stroke="#1a1a1a" strokeWidth={6} />
        <circle cx={35} cy={35} r={r} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 35 35)"
          style={{ transition: 'stroke-dasharray 0.4s ease', filter: `drop-shadow(0 0 4px ${color})` }}
        />
        <text x={35} y={39} textAnchor="middle" fill={color} fontSize={13} fontFamily="monospace" fontWeight={700}>
          {Math.round(stability)}%
        </text>
      </svg>
      <div>
        <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace' }}>GRID</div>
        <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace' }}>STABILITY</div>
        <div style={{ fontSize: 12, color, fontFamily: 'monospace', marginTop: 4 }}>
          {stability > 70 ? 'NOMINAL' : stability > 40 ? 'DEGRADED' : 'CRITICAL'}
        </div>
      </div>
    </div>
  );
}

const GridMetrics = memo(function GridMetrics() {
  const totalMW = useGridStore(s => s.totalMW);
  const gridStability = useGridStore(s => s.gridStability);
  const maxPossibleMW = useGridStore(s => s.maxPossibleMW);
  const turbines = useGridStore(s => s.turbines);

  const activeTurbines = turbines.filter(t => t.status !== TURBINE_STATUS.OFFLINE).length;
  const criticalCount = turbines.filter(t => t.status === TURBINE_STATUS.CRITICAL).length;
  const efficiency = maxPossibleMW > 0 ? ((totalMW / (6 * 5)) * 100).toFixed(1) : '0.0';

  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <MetricBox
        label="TOTAL OUTPUT"
        value={totalMW.toFixed(2)}
        unit="MW"
        color="#00ff88"
        subtext={`${efficiency}% of max capacity`}
      />
      <MetricBox
        label="ACTIVE TURBINES"
        value={activeTurbines}
        unit="/ 6"
        color={activeTurbines >= 5 ? '#00ff88' : activeTurbines >= 3 ? '#ffaa00' : '#ff3b3b'}
        subtext={criticalCount > 0 ? `${criticalCount} critical` : 'all nominal'}
      />
      <MetricBox
        label="GRID LOAD"
        value={maxPossibleMW.toFixed(1)}
        unit="MW cap"
        color="#6699ff"
        subtext={`${activeTurbines * 5} MW available`}
      />
      <StabilityRing stability={gridStability} />
    </div>
  );
});

export default GridMetrics;
