// src/store/gridStore.js
import { create } from 'zustand';
import { stepGrid, TURBINE_STATUS, MAX_MW_PER_TURBINE } from '../engine/GridEngine';

const TURBINE_COUNT = 6;
const HISTORY_LENGTH = 120; // 60s at 500ms = 120 ticks

function createTurbine(id) {
  return {
    id,
    name: `T-${String(id + 1).padStart(2, '0')}`,
    stress: 0,
    power: 0,
    status: TURBINE_STATUS.OPTIMAL,
    maintenanceMode: false,
    manuallyOffline: false,
  };
}

function createInitialState() {
  const turbines = Array.from({ length: TURBINE_COUNT }, (_, i) => createTurbine(i));
  return {
    turbines,
    globalInputs: {
      windSpeed: 10,
      bladeAngle: 30,
    },
    totalMW: 0,
    gridStability: 85,
    maxPossibleMW: TURBINE_COUNT * MAX_MW_PER_TURBINE,
    powerHistory: [],
    stabilityHistory: [],
    isRunning: true,
    tick: 0,
  };
}

export const PRESETS = {
  calm: { windSpeed: 6, bladeAngle: 15, label: 'Calm Day' },
  storm: { windSpeed: 28, bladeAngle: 75, label: 'Storm Warning' },
  peak: { windSpeed: 18, bladeAngle: 35, label: 'Grid Peak' },
};

export const useGridStore = create((set, get) => ({
  ...createInitialState(),

  // Tick the simulation forward one step
  tick500ms: () => {
    const state = get();
    if (!state.isRunning) return;

    const next = stepGrid(state);
    const now = Date.now();

    const newPowerHistory = [
      ...state.powerHistory.slice(-HISTORY_LENGTH + 1),
      { time: now, value: next.totalMW, tick: state.tick },
    ];
    const newStabilityHistory = [
      ...state.stabilityHistory.slice(-HISTORY_LENGTH + 1),
      { time: now, value: next.gridStability, tick: state.tick },
    ];

    set({
      turbines: next.turbines,
      totalMW: next.totalMW,
      gridStability: next.gridStability,
      maxPossibleMW: next.maxPossibleMW,
      powerHistory: newPowerHistory,
      stabilityHistory: newStabilityHistory,
      tick: state.tick + 1,
    });
  },

  setWindSpeed: (value) => set(s => ({
    globalInputs: { ...s.globalInputs, windSpeed: value },
  })),

  setBladeAngle: (value) => set(s => ({
    globalInputs: { ...s.globalInputs, bladeAngle: value },
  })),

  toggleTurbineOffline: (id) => set(s => ({
    turbines: s.turbines.map(t =>
      t.id === id
        ? { ...t, manuallyOffline: !t.manuallyOffline, stress: t.manuallyOffline ? t.stress : t.stress }
        : t
    ),
  })),

  toggleTurbineMaintenance: (id) => set(s => ({
    turbines: s.turbines.map(t =>
      t.id === id ? { ...t, maintenanceMode: !t.maintenanceMode } : t
    ),
  })),

  restartTurbine: (id) => set(s => ({
    turbines: s.turbines.map(t =>
      t.id === id ? { ...t, manuallyOffline: false, stress: 20, status: TURBINE_STATUS.OPTIMAL } : t
    ),
  })),

  applyPreset: (preset) => set(() => ({
    globalInputs: { windSpeed: preset.windSpeed, bladeAngle: preset.bladeAngle },
  })),

  toggleSimulation: () => set(s => ({ isRunning: !s.isRunning })),

  resetGrid: () => set(createInitialState()),
}));
