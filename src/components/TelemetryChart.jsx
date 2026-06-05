// src/components/TelemetryChart.jsx
import React, { memo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { useGridStore } from '../store/gridStore';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0d0d0d', border: '1px solid #333', borderRadius: 6, padding: '8px 12px', fontFamily: 'monospace', fontSize: 11 }}>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{parseFloat(p.value).toFixed(2)}</strong>
          {p.name === 'POWER' ? ' MW' : '%'}
        </div>
      ))}
    </div>
  );
};

const TelemetryChart = memo(function TelemetryChart() {
  const powerHistory = useGridStore(s => s.powerHistory);
  const stabilityHistory = useGridStore(s => s.stabilityHistory);

  // Merge for dual-axis recharts
  const chartData = powerHistory.map((p, i) => ({
    tick: p.tick,
    power: p.value,
    stability: stabilityHistory[i]?.value ?? 0,
  }));

  return (
    <div style={{
      background: '#0d0d0d',
      border: '1px solid #1f1f1f',
      borderRadius: 12,
      padding: '18px 16px 10px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 10, color: '#555', letterSpacing: 2, fontFamily: 'monospace' }}>TELEMETRY</div>
          <div style={{ fontSize: 13, color: '#888', fontFamily: 'monospace' }}>Power Output & Grid Stability — Last 60s</div>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 16, height: 2, background: '#00ff88' }} />
            <span style={{ fontSize: 10, color: '#555', fontFamily: 'monospace' }}>POWER (MW)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 16, height: 2, background: '#6699ff', borderTop: '2px dashed #6699ff' }} />
            <span style={{ fontSize: 10, color: '#555', fontFamily: 'monospace' }}>STABILITY (%)</span>
          </div>
        </div>
      </div>

      {chartData.length < 2 ? (
        <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontFamily: 'monospace', fontSize: 12 }}>
          Collecting data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartData} margin={{ top: 4, right: 10, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
            <XAxis dataKey="tick" hide />
            <YAxis yAxisId="mw" domain={[0, 30]} tick={{ fontSize: 10, fill: '#555', fontFamily: 'monospace' }} width={30} />
            <YAxis yAxisId="stab" orientation="right" domain={[0, 100]} tick={{ fontSize: 10, fill: '#555', fontFamily: 'monospace' }} width={30} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine yAxisId="mw" y={25} stroke="#ffaa0033" strokeDasharray="3 3" />
            <Line
              yAxisId="mw"
              type="monotone"
              dataKey="power"
              name="POWER"
              stroke="#00ff88"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              style={{ filter: 'drop-shadow(0 0 3px #00ff88)' }}
            />
            <Line
              yAxisId="stab"
              type="monotone"
              dataKey="stability"
              name="STABILITY"
              stroke="#6699ff"
              strokeWidth={1.5}
              strokeDasharray="4 2"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});

export default TelemetryChart;
