import { DateTime } from 'luxon';
import type { DisplayWindow } from '../types';

/**
 * Compute the 24h display window anchored to a given hour in the display TZ.
 * For Asia trading-day rendering we anchor at 06:00 so all sessions fit
 * comfortably within the visible band.
 *
 * If `now` falls before today's anchor in the display TZ, the window starts
 * at yesterday's anchor (so the trader still sees the active sessions).
 */
export function displayWindowFor(opts: {
  displayTz: string;
  now: Date;
  anchorHour?: number; // 0..23, default 6
}): DisplayWindow {
  const anchorHour = opts.anchorHour ?? 6;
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
  const end = anchor.plus({ hours: 24 });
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
 * Hour ticks for the 24h window header in the display TZ.
 * Returns the absolute Date for each tick that falls inside the window.
 */
export function hourTicks(win: DisplayWindow, everyHours = 3): Date[] {
  const ticks: Date[] = [];
  const start = DateTime.fromJSDate(win.start, { zone: win.tz });
  for (let i = 0; i <= 24; i += everyHours) {
    const t = start.plus({ hours: i });
    if (t.toMillis() <= win.end.getTime()) ticks.push(t.toJSDate());
  }
  return ticks;
}
