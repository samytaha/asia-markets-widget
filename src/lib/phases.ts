import { DateTime } from 'luxon';
import type {
  DisplayWindow,
  IsoWeekday,
  Market,
  PhaseDef,
  PhaseSegment,
  PhaseType,
} from '../types';
import { formatTimeInTz } from './time';

/**
 * Project a market's daily schedule onto the trader's display window.
 *
 * Returns segments (already gap-filled with CLOSED) covering the entire
 * 24h window. Every segment is clipped to the window — so rendering only
 * needs to position by ratio and never has to know about TZ math.
 */
export function getPhasesForDisplayDay(
  market: Market,
  window: DisplayWindow,
): PhaseSegment[] {
  const winStartMs = window.start.getTime();
  const winEndMs = window.end.getTime();

  // Evaluate three exchange-local dates: D-1, D, D+1. Asia-Pac vs any
  // plausible display TZ stays within ±13h, so two dates would suffice;
  // the third costs nothing and removes off-by-one risk at the edges.
  const winStartInExchange = DateTime.fromJSDate(window.start, {
    zone: market.exchangeTz,
  }).startOf('day');

  const raw: PhaseSegment[] = [];

  for (const offset of [-1, 0, 1]) {
    const exchangeDate = winStartInExchange.plus({ days: offset });
    const phases = phasesForDate(market, exchangeDate);
    if (!phases.length) continue;

    for (const phase of phases) {
      const phaseStartDt = parseHHmm(exchangeDate, phase.start);
      const phaseEndDt = parseHHmm(exchangeDate, phase.end);
      const phaseStartMs = phaseStartDt.toMillis();
      const phaseEndMs = phaseEndDt.toMillis();

      // Intersect with display window.
      const segStartMs = Math.max(phaseStartMs, winStartMs);
      const segEndMs = Math.min(phaseEndMs, winEndMs);
      if (segEndMs <= segStartMs) continue;

      raw.push({
        marketCode: market.code,
        type: phase.type,
        label: phase.label,
        start: new Date(segStartMs),
        end: new Date(segEndMs),
        exchangeLocalStart: formatTimeInTz(
          phaseStartDt.toJSDate(),
          market.exchangeTz,
        ),
        exchangeLocalEnd: formatTimeInTz(
          phaseEndDt.toJSDate(),
          market.exchangeTz,
        ),
        displayLocalStart: formatTimeInTz(phaseStartDt.toJSDate(), window.tz),
        displayLocalEnd: formatTimeInTz(phaseEndDt.toJSDate(), window.tz),
        clippedAtDayStart: segStartMs > phaseStartMs,
        clippedAtDayEnd: segEndMs < phaseEndMs,
      });
    }
  }

  raw.sort((a, b) => a.start.getTime() - b.start.getTime());
  return fillClosedGaps(market.code, window, raw);
}

/** Resolve the phase list for a given exchange-local date, respecting holidays. */
function phasesForDate(market: Market, exchangeDate: DateTime): PhaseDef[] {
  const dateKey = exchangeDate.toFormat('yyyy-MM-dd');
  const override = market.holidays?.[dateKey];
  if (override !== undefined) {
    if (override.length === 0) {
      // Full holiday — single all-day HOLIDAY phase.
      return [{ type: 'HOLIDAY', start: '00:00', end: '24:00' }];
    }
    return override;
  }
  const isoWeekday = exchangeDate.weekday as IsoWeekday;
  return market.weeklySchedule[isoWeekday] ?? [];
}

/** Parse "HH:mm" (or "24:00") relative to the given zoned date. */
function parseHHmm(date: DateTime, hhmm: string): DateTime {
  if (hhmm === '24:00') return date.plus({ days: 1 }).startOf('day');
  const [h, m] = hhmm.split(':').map(Number);
  return date.set({ hour: h, minute: m, second: 0, millisecond: 0 });
}

/** Insert CLOSED segments to fully cover the window with no gaps. */
function fillClosedGaps(
  marketCode: string,
  window: DisplayWindow,
  segments: PhaseSegment[],
): PhaseSegment[] {
  const out: PhaseSegment[] = [];
  let cursor = window.start.getTime();

  const pushClosed = (startMs: number, endMs: number) => {
    if (endMs <= startMs) return;
    const startDate = new Date(startMs);
    const endDate = new Date(endMs);
    out.push({
      marketCode,
      type: 'CLOSED',
      start: startDate,
      end: endDate,
      exchangeLocalStart: '',
      exchangeLocalEnd: '',
      displayLocalStart: formatTimeInTz(startDate, window.tz),
      displayLocalEnd: formatTimeInTz(endDate, window.tz),
    });
  };

  for (const seg of segments) {
    const segStart = seg.start.getTime();
    if (segStart > cursor) pushClosed(cursor, segStart);
    out.push(seg);
    cursor = Math.max(cursor, seg.end.getTime());
  }
  if (cursor < window.end.getTime()) pushClosed(cursor, window.end.getTime());
  return out;
}

/** Determine the active phase at a given instant. */
export function activePhase(
  segments: PhaseSegment[],
  at: Date,
): PhaseSegment | undefined {
  const ms = at.getTime();
  return segments.find(
    (s) => s.start.getTime() <= ms && ms < s.end.getTime(),
  );
}

/**
 * Earliest start time of any non-CLOSED, non-HOLIDAY segment in the
 * display window. Used to sort market rows so the first market to
 * open during the displayed trading day sits at the top.
 *
 * Returns +Infinity if the market has no live phase in the window.
 */
export function firstSessionStartMs(segments: PhaseSegment[]): number {
  for (const s of segments) {
    if (s.type !== 'CLOSED' && s.type !== 'HOLIDAY') return s.start.getTime();
  }
  return Number.POSITIVE_INFINITY;
}

/** Default human label per phase type (used when PhaseDef.label is absent). */
export function phaseLabel(t: PhaseType): string {
  switch (t) {
    case 'PRE_OPEN': return 'Pre-open';
    case 'OPENING_AUCTION_MATCH': return 'Opening auction';
    case 'CONTINUOUS': return 'Continuous trading';
    case 'LUNCH_BREAK': return 'Lunch break';
    case 'CLOSING_AUCTION': return 'Closing auction';
    case 'TRADE_AT_LAST': return 'Trade-at-last';
    case 'CLOSED': return 'Closed';
    case 'HOLIDAY': return 'Market holiday';
  }
}
