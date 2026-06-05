// src/components/GridView.jsx
import React, { memo } from 'react';
import { useGridStore } from '../store/gridStore';
import { TURBINE_STATUS } from '../engine/GridEngine';

const STATUS_DOT = {
  [TURBINE_STATUS.OPTIMAL]: '#00ff88',
  [TURBINE_STATUS.WARNING]: '#ffaa00',
  [TURBINE_STATUS.CRITICAL]: '#ff3b3b',
  [TURBINE_STATUS.OFFLINE]: '#333',
};

const GridView = memo(function GridView() {
  const turbines = useGridStore(s => s.turbines);
  const totalMW = useGridStore(s => s.totalMW);
  const gridStability = useGridStore(s => s.gridStability);

  const gridColor = gridStability > 70 ? '#00ff88' : gridStability > 40 ? '#ffaa00' : '#ff3b3b';

  // Layout: 3 left, central hub, 3 right
  const leftTurbines = turbines.slice(0, 3);
  const rightTurbines = turbines.slice(3, 6);

  return (
    <div style={{
      background: '#0d0d0d',
      border: '1px solid #1f1f1f',
      borderRadius: 12,
      padding: '16px',
      overflow: 'hidden',
      position: 'relative',
    }}>
      <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace', marginBottom: 12 }}>
        LIVE GRID VIEW
      </div>

      {/* Grid background dots */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, #1a1a1a 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        opacity: 0.5,
        pointerEvents: 'none',
      }} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        position: 'relative',
        minHeight: 200,
      }}>
        {/* Left turbines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
          {leftTurbines.map(t => (
            <TurbineNode key={t.id} turbine={t} side="left" />
          ))}
        </div>

        {/* Energy flow lines + central hub */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 2 }}>
          {/* Flow lines from left turbines */}
          <svg style={{ position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', overflow: 'visible' }}>
            {leftTurbines.map((t, i) => {
              const y = (i / 2) * 80 + 40;
              const isActive = t.status !== TURBINE_STATUS.OFFLINE;
              const color = STATUS_DOT[t.status];
              return (
                <g key={t.id}>
                  <line x1="0%" y1={y} x2="100%" y2="50%"
                    stroke={color} strokeWidth={isActive ? 1.5 : 0.5}
                    strokeDasharray={isActive ? "none" : "4 4"}
                    style={{ transition: 'all 0.4s' }}
                    opacity={isActive ? 0.7 : 0.2}
                  />
                  {isActive && (
                    <circle r={3} fill={color} opacity={0.9}>
                      <animateMotion dur={`${1.5 - t.power / 10}s`} repeatCount="indefinite">
                        <mpath>
                          <path d={`M 0 ${y} L 100% 50%`} />
                        </mpath>
                      </animateMotion>
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Central Hub */}
          <div style={{
            width: 80, height: 80,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${gridColor}22, #0a0a0a)`,
            border: `2px solid ${gridColor}`,
            boxShadow: `0 0 20px ${gridColor}55, inset 0 0 20px ${gridColor}11`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1,
            position: 'relative',
            transition: 'all 0.4s',
            animation: 'pulse 2s ease-in-out infinite',
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: gridColor, fontFamily: 'monospace', lineHeight: 1 }}>
              {totalMW.toFixed(1)}
            </div>
            <div style={{ fontSize: 8, color: gridColor + '99', fontFamily: 'monospace', letterSpacing: 1 }}>MW</div>
            <div style={{ fontSize: 8, color: '#555', fontFamily: 'monospace', letterSpacing: 1 }}>GRID</div>
          </div>

          {/* Flow lines to right turbines */}
          <svg style={{ position: 'absolute', right: 0, top: 0, width: '50%', height: '100%', overflow: 'visible' }}>
            {rightTurbines.map((t, i) => {
              const y = (i / 2) * 80 + 40;
              const isActive = t.status !== TURBINE_STATUS.OFFLINE;
              const color = STATUS_DOT[t.status];
              return (
                <g key={t.id}>
                  <line x1="0%" y1="50%" x2="100%" y2={y}
                    stroke={color} strokeWidth={isActive ? 1.5 : 0.5}
                    strokeDasharray={isActive ? "none" : "4 4"}
                    opacity={isActive ? 0.7 : 0.2}
                    style={{ transition: 'all 0.4s' }}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right turbines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, alignItems: 'flex-end' }}>
          {rightTurbines.map(t => (
            <TurbineNode key={t.id} turbine={t} side="right" />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginTop: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {Object.entries(TURBINE_STATUS).map(([key, val]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_DOT[val] }} />
            <span style={{ fontSize: 9, color: '#555', fontFamily: 'monospace', letterSpacing: 1 }}>{key}</span>
          </div>
        ))}
      </div>
    </div>
  );
});

function TurbineNode({ turbine, side }) {
  const color = STATUS_DOT[turbine.status];
  const isActive = turbine.status !== TURBINE_STATUS.OFFLINE;

  return (
    <div style={{
      display: 'flex',
      flexDirection: side === 'right' ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
    }}>
      <div style={{
        width: 36, height: 36,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color}22, #0a0a0a)`,
        border: `1.5px solid ${color}`,
        boxShadow: isActive ? `0 0 10px ${color}55` : 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 8,
        fontFamily: 'monospace',
        color,
        transition: 'all 0.4s',
        flexShrink: 0,
      }}>
        {turbine.name}
      </div>
      <div style={{ textAlign: side === 'right' ? 'right' : 'left' }}>
        <div style={{ fontSize: 11, color, fontFamily: 'monospace', fontWeight: 700 }}>
          {turbine.power.toFixed(1)} MW
        </div>
        <div style={{ fontSize: 9, color: '#444', fontFamily: 'monospace' }}>
          S: {Math.round(turbine.stress)}%
        </div>
      </div>
    </div>
  );
}

export default GridView;
