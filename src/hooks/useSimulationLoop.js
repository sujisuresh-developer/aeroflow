// src/hooks/useSimulationLoop.js
import { useEffect, useRef } from 'react';
import { useGridStore } from '../store/gridStore';

/**
 * Manages the 500ms simulation loop.
 * Isolated hook - only this component causes the tick; nothing else drives the loop.
 */
export function useSimulationLoop() {
  const tick500ms = useGridStore(s => s.tick500ms);
  const isRunning = useGridStore(s => s.isRunning);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        tick500ms();
      }, 500);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, tick500ms]);
}
