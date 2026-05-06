import { useState } from 'react';
import { browserTimeZone } from '../lib/time';

/**
 * Display TZ + the trading-day anchor hour (defaults: browser TZ, 06:00).
 * Kept as state so the widget can expose a future selector without
 * restructuring the tree.
 */
export function useDisplayTz() {
  const [tz, setTz] = useState<string>(() => browserTimeZone());
  const [anchorHour, setAnchorHour] = useState<number>(6);
  return { tz, setTz, anchorHour, setAnchorHour };
}
