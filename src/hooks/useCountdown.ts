import { useState, useEffect } from "react";

export interface CountdownResult {
  days: number;
  hours: number;
  mins: number;
}

export function useCountdown(targetDate: Date): CountdownResult {
  const [diff, setDiff] = useState<CountdownResult>({ days: 0, hours: 0, mins: 0 });

  const targetMs = targetDate.getTime();

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const d = Math.max(0, targetMs - now);
      setDiff({
        days: Math.floor(d / (1000 * 60 * 60 * 24)),
        hours: Math.floor((d % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((d % (1000 * 60 * 60)) / (1000 * 60)),
      });
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [targetMs]);

  return diff;
}
