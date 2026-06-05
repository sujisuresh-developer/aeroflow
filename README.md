# AeroFlow Smart Grid Dashboard

A high-performance interactive dashboard simulating a wind farm's power output.

## Tech Stack
- **React 18** — UI framework with memoized components
- **Zustand** — Lightweight state management (no prop drilling)
- **Recharts** — Real-time telemetry line charts
- **Pure JS Engine** — `GridEngine.js` handles all simulation logic

## Run Commands

```bash
# 1. Navigate into the project folder
cd aeroflow

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run build
```

## Architecture

```
src/
├── engine/
│   └── GridEngine.js       # Pure simulation logic (no React)
├── store/
│   └── gridStore.js        # Zustand global state
├── hooks/
│   └── useSimulationLoop.js # 500ms tick driver
├── components/
│   ├── TurbineCard.jsx     # Individual turbine (memoized)
│   ├── GridMetrics.jsx     # Top KPI bar
│   ├── ControlPanel.jsx    # Sliders + presets
│   ├── GridView.jsx        # Visual energy flow map
│   └── TelemetryChart.jsx  # Recharts real-time chart
└── App.jsx                 # Layout root
```

## Features
- **6 Turbines** simulated with mechanical stress model
- **500ms time-step** loop driving state updates
- **Presets**: Calm Day, Storm Warning, Grid Peak
- **Per-turbine**: Shut Down, Restart, Maintenance Mode
- **Real-time chart**: Power output + grid stability over 60s
- **Auto-trip**: Turbines fail if stress hits 100%
