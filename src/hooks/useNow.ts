import { useEffect, useState } from 'react';

/**
 * Returns the current time, refreshed every `intervalMs` ms (default 30s).
 * Aligns ticks to wall-clock so the now-line moves predictably.
 */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    // First tick aligned to the next interval boundary.
    const ms = Date.now();
    const delay = intervalMs - (ms % intervalMs);
    let interval: number | undefined;
    const timeout = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, intervalMs);
    }, delay);
    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [intervalMs]);

  return now;
}
