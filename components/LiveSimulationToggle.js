'use client';

import { useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { simulateStepAction } from '@/app/actions';

export default function LiveSimulationToggle() {
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) {
      return;
    }

    simulateStepAction();
    const timer = setInterval(() => {
      simulateStepAction();
    }, 3000);

    return () => clearInterval(timer);
  }, [running]);

  return (
    <button
      onClick={() => setRunning(!running)}
      className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
        running
          ? 'bg-green-600 text-white hover:bg-green-700'
          : 'bg-gce text-white hover:opacity-90'
      }`}
    >
      {running ? <Pause size={16} /> : <Play size={16} />}
      <span>{running ? 'Live Simulation: ON' : 'Start Live Simulation'}</span>
    </button>
  );
}
