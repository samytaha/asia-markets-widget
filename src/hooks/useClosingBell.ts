import { useEffect, useRef } from 'react';
import type { Market, PhaseSegment } from '../types';
import { playBell } from '../lib/sound';

interface MarketRow {
  market: Market;
  segments: PhaseSegment[];
}

/**
 * Trigger a short bell ~1 minute before each market's CLOSING_AUCTION.
 *
 * On every `now` change (the parent's 30 s tick), scan all rows for
 * upcoming closing auctions whose start lies between 30 s and 90 s away.
 * That window is wider than the tick interval, so each auction lands
 * inside exactly one tick — and a per-auction `Set` prevents duplicate
 * fires inside the same window.
 */
export function useClosingBell(
  rows: MarketRow[],
  now: Date,
  enabled: boolean,
): void {
  const playedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enabled) return;
    const nowMs = now.getTime();

    // Garbage-collect old IDs (anything more than 1 day stale) so the
    // set doesn't grow unbounded across long sessions.
    const cutoff = nowMs - 24 * 60 * 60 * 1000;
    for (const id of playedRef.current) {
      const ts = Number(id.split('|')[1]);
      if (Number.isFinite(ts) && ts < cutoff) playedRef.current.delete(id);
    }

    for (const { market, segments } of rows) {
      for (const seg of segments) {
        if (seg.type !== 'CLOSING_AUCTION') continue;
        const startMs = seg.start.getTime();
        const msUntil = startMs - nowMs;
        if (msUntil < 30_000 || msUntil > 90_000) continue;
        // If the segment was clipped to the window's left edge we'd be
        // looking at a fragment of an already-running auction — skip.
        if (seg.clippedAtDayStart) continue;
        const id = `${market.code}|${startMs}`;
        if (playedRef.current.has(id)) continue;
        playedRef.current.add(id);
        playBell();
      }
    }
  }, [rows, now, enabled]);
}
