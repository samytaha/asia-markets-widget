import { DateTime } from 'luxon';
import type { DisplayWindow } from '../types';

/**
 * Compute the display window anchored to a given hour in the display TZ.
 *
 * The default is a 15-hour window starting at 05:00 HKT (05:00–20:00),
 * which covers all Asia-Pac equity sessions and skips the trader's
 * after-hours dead zone.
 *
 * If `now` falls before today's anchor in the display TZ, the window starts
 * at yesterday's anchor (so the trader still sees the active sessions).
 */
export function displayWindowFor(opts: {
  displayTz: string;
  now: Date;
  anchorHour?: number; // 0..23, default 5
  windowHours?: number; // 1..24, default 15
}): DisplayWindow {
  const anchorHour = opts.anchorHour ?? 5;
  const windowHours = opts.windowHours ?? 15;
  const nowDt = DateTime.fromJSDate(opts.now, { zone: opts.displayTz });
  let anchor = nowDt.set({
    hour: anchorHour,
    minute: 0,
    second: 0,
    millisecond: 0,
  });
  if (nowDt < anchor) {
    anchor = anchor.minus({ days: 1 });
  }
  const end = anchor.plus({ hours: windowHours });
  return {
    tz: opts.displayTz,
    start: anchor.toJSDate(),
    end: end.toJSDate(),
  };
}

/**
 * Format an absolute Date in a given IANA TZ as "HH:mm TZ" (e.g., "09:00 JST").
 * Falls back to a numeric offset if the TZ has no abbreviation.
 */
export function formatTimeInTz(d: Date, tz: string): string {
  const dt = DateTime.fromJSDate(d, { zone: tz });
  // luxon's "ZZZZ" gives the short abbreviation when available.
  return dt.toFormat('HH:mm ZZZZ');
}

/** Position of a Date within a DisplayWindow, as ratio in [0, 1]. */
export function ratioInWindow(d: Date, win: DisplayWindow): number {
  const total = win.end.getTime() - win.start.getTime();
  return Math.max(0, Math.min(1, (d.getTime() - win.start.getTime()) / total));
}

/** Browser-local IANA timezone, with a sane fallback. */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * Hour ticks for the display-window header in the display TZ.
 * Total tick count derives from the actual window length, so non-24h
 * windows (e.g., 05:00–20:00 HKT) are supported.
 */
export function hourTicks(win: DisplayWindow, everyHours = 3): Date[] {
  const ticks: Date[] = [];
  const start = DateTime.fromJSDate(win.start, { zone: win.tz });
  const totalHours = (win.end.getTime() - win.start.getTime()) / 3_600_000;
  for (let i = 0; i <= totalHours; i += everyHours) {
    const t = start.plus({ hours: i });
    if (t.toMillis() <= win.end.getTime()) ticks.push(t.toJSDate());
  }
  return ticks;
}
