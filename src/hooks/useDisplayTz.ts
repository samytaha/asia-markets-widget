import { useState } from 'react';

/**
 * Display TZ + window anchor + window length.
 *
 * Defaults match the trader's working hours: the 15-hour band from 05:00
 * to 20:00 Hong Kong time. This skips the off-hours dead zone (20:00 HKT
 * → 05:00 HKT next day) and still covers every Asia-Pac equity session.
 *
 * Kept as state so a future settings panel can flip TZ / anchor / length
 * without restructuring the tree.
 */
export function useDisplayTz() {
  const [tz, setTz] = useState<string>('Asia/Hong_Kong');
  const [anchorHour, setAnchorHour] = useState<number>(5);
  const [windowHours, setWindowHours] = useState<number>(15);
  return {
    tz,
    setTz,
    anchorHour,
    setAnchorHour,
    windowHours,
    setWindowHours,
  };
}
