// src/components/ControlPanel.jsx
import React, { memo } from 'react';
import { useGridStore, PRESETS } from '../store/gridStore';

const SliderControl = memo(function SliderControl({ label, value, min, max, unit, onChange, color = '#00ff88' }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 10, color: '#888', letterSpacing: 2, fontFamily: 'monospace' }}>{label}</span>
        <span style={{ fontSize: 16, color, fontFamily: 'monospace', fontWeight: 700 }}>
          {value}<span style={{ fontSize: 11, color: '#666' }}> {unit}</span>
        </span>
      </div>
      <div style={{ position: 'relative', height: 6, background: '#1a1a1a', borderRadius: 3 }}>
        <div style={{
          position: 'absolute', left: 0, width: `${pct}%`,
          height: '100%', background: `linear-gradient(to right, ${color}66, ${color})`,
          borderRadius: 3, boxShadow: `0 0 8px ${color}66`,
          transition: 'width 0.1s',
        }} />
      </div>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{
          width: '100%', marginTop: -6, opacity: 0,
          height: 20, cursor: 'pointer', position: 'relative', zIndex: 2,
        }}
      />
    </div>
  );
});

function PresetButton({ label, icon, onClick, color }) {
  return (
    <button onClick={onClick} style={{
      flex: 1,
      padding: '10px 6px',
      background: '#0a0a0a',
      border: `1px solid ${color}`,
      borderRadius: 7,
      color,
      fontSize: 10,
      fontFamily: 'monospace',
      letterSpacing: 1,
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 4,
      transition: 'all 0.2s',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = color + '22'; }}
    onMouseLeave={e => { e.currentTarget.style.background = '#0a0a0a'; }}
    >
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

const ControlPanel = memo(function ControlPanel() {
  const windSpeed = useGridStore(s => s.globalInputs.windSpeed);
  const bladeAngle = useGridStore(s => s.globalInputs.bladeAngle);
  const isRunning = useGridStore(s => s.isRunning);
  const setWindSpeed = useGridStore(s => s.setWindSpeed);
  const setBladeAngle = useGridStore(s => s.setBladeAngle);
  const applyPreset = useGridStore(s => s.applyPreset);
  const toggleSimulation = useGridStore(s => s.toggleSimulation);
  const resetGrid = useGridStore(s => s.resetGrid);
  const tick = useGridStore(s => s.tick);

  // Optimal angle hint
  const optimalAngle = Math.round(Math.min(windSpeed * 1.8, 90));
  const angleDiff = Math.abs(bladeAngle - optimalAngle);
  const alignmentColor = angleDiff < 10 ? '#00ff88' : angleDiff < 25 ? '#ffaa00' : '#ff3b3b';

  return (
    <div style={{
      background: '#0d0d0d',
      border: '1px solid #1f1f1f',
      borderRadius: 12,
      padding: 20,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace' }}>CONTROL PANEL</div>
          <div style={{ fontSize: 13, color: '#444', fontFamily: 'monospace' }}>
            TICK <span style={{ color: '#00ff8866' }}>#{String(tick).padStart(5, '0')}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={toggleSimulation} style={{
            padding: '6px 14px',
            background: isRunning ? '#1a1000' : '#001a0a',
            border: `1px solid ${isRunning ? '#ffaa00' : '#00ff88'}`,
            borderRadius: 6,
            color: isRunning ? '#ffaa00' : '#00ff88',
            fontSize: 10,
            fontFamily: 'monospace',
            cursor: 'pointer',
            letterSpacing: 1,
          }}>
            {isRunning ? '⏸ PAUSE' : '▶ RESUME'}
          </button>
          <button onClick={resetGrid} style={{
            padding: '6px 10px',
            background: '#1a0a0a',
            border: '1px solid #ff3b3b',
            borderRadius: 6,
            color: '#ff3b3b',
            fontSize: 10,
            fontFamily: 'monospace',
            cursor: 'pointer',
          }}>
            ↺
          </button>
        </div>
      </div>

      {/* Environmental Presets */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace', marginBottom: 10 }}>
          ENV PRESETS
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <PresetButton label="CALM DAY" icon="🌤" onClick={() => applyPreset(PRESETS.calm)} color="#6699ff" />
          <PresetButton label="STORM" icon="⛈" onClick={() => applyPreset(PRESETS.storm)} color="#ff3b3b" />
          <PresetButton label="GRID PEAK" icon="⚡" onClick={() => applyPreset(PRESETS.peak)} color="#ffaa00" />
        </div>
      </div>

      <SliderControl
        label="WIND SPEED"
        value={windSpeed}
        min={0} max={35}
        unit="m/s"
        onChange={setWindSpeed}
        color="#6699ff"
      />

      <SliderControl
        label="BLADE ANGLE"
        value={bladeAngle}
        min={0} max={90}
        unit="°"
        onChange={setBladeAngle}
        color="#ffaa00"
      />

      {/* Alignment hint */}
      <div style={{
        background: '#0a0a0a',
        border: `1px solid ${alignmentColor}33`,
        borderRadius: 7,
        padding: '10px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ fontSize: 10, color: '#666', fontFamily: 'monospace' }}>
          OPTIMAL ANGLE FOR {windSpeed} m/s
        </div>
        <div style={{ fontSize: 14, color: alignmentColor, fontFamily: 'monospace', fontWeight: 700 }}>
          {optimalAngle}° <span style={{ fontSize: 10 }}>{angleDiff < 5 ? '✓ ALIGNED' : `Δ${angleDiff}°`}</span>
        </div>
      </div>
    </div>
  );
});

export default ControlPanel;
