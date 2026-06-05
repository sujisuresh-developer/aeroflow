// src/engine/GridEngine.js
// Isolated simulation logic - pure functions, no React dependencies

export const TURBINE_STATUS = {
  OPTIMAL: 'optimal',
  WARNING: 'warning',
  CRITICAL: 'critical',
  OFFLINE: 'offline',
};

export const MAX_STRESS = 100;
export const MAX_MW_PER_TURBINE = 5; // 5 MW per turbine = 30 MW total max

/**
 * Calculate mechanical stress delta for a turbine per time step.
 * High wind + wrong blade angle = stress accumulates fast.
 */
export function calcStressDelta(windSpeed, bladeAngle, maintenanceMode) {
  if (maintenanceMode) return -5; // maintenance drains stress

  // Optimal blade angle for a given wind speed is roughly: angle = windSpeed * 1.8
  const optimalAngle = Math.min(windSpeed * 1.8, 90);
  const angleDelta = Math.abs(bladeAngle - optimalAngle);

  // At low wind, stress barely grows
  if (windSpeed < 5) return -1;

  // Stress grows proportional to misalignment × wind intensity
  const stressGrowth = (angleDelta / 90) * (windSpeed / 25) * 8;
  return stressGrowth - 0.5; // slight natural decay
}

/**
 * Calculate power output for a single turbine (MW).
 */
export function calcTurbinePower(windSpeed, bladeAngle, stress, status) {
  if (status === TURBINE_STATUS.OFFLINE) return 0;

  // Betz limit efficiency model
  const optimalAngle = Math.min(windSpeed * 1.8, 90);
  const angleDelta = Math.abs(bladeAngle - optimalAngle);
  const angleEfficiency = Math.max(0, 1 - angleDelta / 90);

  // Wind power scales with cube of speed (simplified, capped)
  const windPower = Math.min(Math.pow(windSpeed / 15, 2.5), 1);

  // Stress penalty
  const stressPenalty = Math.max(0, 1 - stress / 150);

  const output = MAX_MW_PER_TURBINE * windPower * angleEfficiency * stressPenalty;
  return Math.max(0, parseFloat(output.toFixed(3)));
}

/**
 * Determine turbine health status based on stress level.
 */
export function calcTurbineStatus(stress, manuallyOffline) {
  if (manuallyOffline) return TURBINE_STATUS.OFFLINE;
  if (stress >= 90) return TURBINE_STATUS.CRITICAL;
  if (stress >= 60) return TURBINE_STATUS.WARNING;
  return TURBINE_STATUS.OPTIMAL;
}

/**
 * Calculate overall grid stability percentage.
 * Based on: active turbines ratio + average stress + power balance
 */
export function calcGridStability(turbines, totalMW, maxMW) {
  const activeTurbines = turbines.filter(t => t.status !== TURBINE_STATUS.OFFLINE);
  if (activeTurbines.length === 0) return 0;

  const turbineRatio = activeTurbines.length / turbines.length;
  const avgStress = activeTurbines.reduce((s, t) => s + t.stress, 0) / activeTurbines.length;
  const stressFactor = Math.max(0, 1 - avgStress / 100);
  const powerFactor = maxMW > 0 ? totalMW / maxMW : 0;

  const stability = (turbineRatio * 0.4 + stressFactor * 0.4 + powerFactor * 0.2) * 100;
  return Math.min(100, Math.max(0, parseFloat(stability.toFixed(1))));
}

/**
 * Run one 500ms time step for the entire grid.
 * Returns next state — pure function, no mutations.
 */
export function stepGrid(gridState) {
  const { windSpeed, bladeAngle } = gridState.globalInputs;

  const nextTurbines = gridState.turbines.map(turbine => {
    if (turbine.manuallyOffline) {
      return { ...turbine, power: 0, stress: Math.max(0, turbine.stress - 2), status: TURBINE_STATUS.OFFLINE };
    }

    const stressDelta = calcStressDelta(windSpeed, bladeAngle, turbine.maintenanceMode);
    const newStress = Math.min(MAX_STRESS, Math.max(0, turbine.stress + stressDelta));
    const newStatus = calcTurbineStatus(newStress, turbine.manuallyOffline);
    const newPower = calcTurbinePower(windSpeed, bladeAngle, newStress, newStatus);

    // Auto-trip: turbine fails if stress hits 100
    const autoTripped = newStress >= MAX_STRESS;

    return {
      ...turbine,
      stress: autoTripped ? MAX_STRESS : newStress,
      status: autoTripped ? TURBINE_STATUS.OFFLINE : newStatus,
      power: autoTripped ? 0 : newPower,
      manuallyOffline: turbine.manuallyOffline || autoTripped,
    };
  });

  const totalMW = nextTurbines.reduce((s, t) => s + t.power, 0);
  const maxPossibleMW = nextTurbines.filter(t => !t.manuallyOffline).length * MAX_MW_PER_TURBINE;
  const gridStability = calcGridStability(nextTurbines, totalMW, maxPossibleMW);

  return {
    ...gridState,
    turbines: nextTurbines,
    totalMW: parseFloat(totalMW.toFixed(2)),
    gridStability,
    maxPossibleMW,
  };
}
