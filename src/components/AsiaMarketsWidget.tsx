import { useMemo } from 'react';
import { MARKETS } from '../data/markets';
import { useNow } from '../hooks/useNow';
import { useDisplayTz } from '../hooks/useDisplayTz';
import { displayWindowFor } from '../lib/time';
import { MarketBand } from './MarketBand';
import { TimelineGrid } from './TimelineGrid';
import { DateTime } from 'luxon';
import { firstSessionStartMs, getPhasesForDisplayDay } from '../lib/phases';

const BAND_HEIGHT = 14;
const GUTTER_WIDTH = 56;

export function AsiaMarketsWidget() {
  const now = useNow(30_000);
  const { tz, anchorHour } = useDisplayTz();

  const window = useMemo(
    () => displayWindowFor({ displayTz: tz, now, anchorHour }),
    // The window only changes when tz/anchor change OR when `now` crosses
    // the anchor hour boundary; recomputing every tick is cheap (3 luxon
    // calls) so we keep the dep simple.
    [tz, anchorHour, now],
  );

  // Compute segments once per market and sort rows by earliest live phase
  // in the display window — markets that open earliest in the trading day
  // appear at the top.
  const rows = useMemo(() => {
    return MARKETS
      .map((m) => ({ market: m, segments: getPhasesForDisplayDay(m, window) }))
      .sort(
        (a, b) =>
          firstSessionStartMs(a.segments) - firstSessionStartMs(b.segments),
      );
  }, [window]);

  const bandsHeight = MARKETS.length * BAND_HEIGHT;

  const tzLabel = DateTime.fromJSDate(now, { zone: tz }).toFormat('ZZZ');
  const nowLabel = DateTime.fromJSDate(now, { zone: tz }).toFormat('HH:mm');

  return (
    <div
      className="relative inline-block bg-bg-soft border border-line rounded font-sans text-text"
      style={{ width: 460 }}
    >
      {/* Title bar */}
      <div className="flex items-center justify-between px-2 py-1 border-b border-line text-xxs">
        <span className="font-mono uppercase tracking-wide text-text-dim">
          Asia-Pac sessions
        </span>
        <span className="font-mono text-text">
          {nowLabel} <span className="text-text-mute">{tzLabel}</span>
        </span>
      </div>

      {/* Plot area: header + bands stacked, with now-line + ticks overlaid. */}
      <div className="relative">
        <TimelineGrid
          window={window}
          gutterWidth={GUTTER_WIDTH}
          bandsHeight={bandsHeight}
          now={now}
        />
        <div className="relative">
          {rows.map(({ market, segments }, i) => (
            <MarketBand
              key={market.code}
              market={market}
              segments={segments}
              window={window}
              now={now}
              bandHeight={BAND_HEIGHT}
              gutterWidth={GUTTER_WIDTH}
              tooltipSide={i < rows.length / 2 ? 'below' : 'above'}
            />
          ))}
        </div>
        {/* Vertical separator between gutter and band area. */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-line"
          style={{ left: GUTTER_WIDTH }}
        />
      </div>

      {/* Compact phase legend */}
      <Legend />
    </div>
  );
}

function Legend() {
  const items: Array<{ label: string; hex: string; striped?: boolean }> = [
    { label: 'Pre',    hex: '#3b6fb8' },
    { label: 'OAuc',   hex: '#1e4a8a' },
    { label: 'Live',   hex: '#2ea36a' },
    { label: 'Lunch',  hex: '#c89a3a' },
    { label: 'CAuc',   hex: '#d97a2c' },
    { label: 'TAL',    hex: '#8a5cd1' },
    { label: 'Closed', hex: '#2d343c' },
    { label: 'Hol',    hex: '#3a3f48', striped: true },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-2 py-1 border-t border-line text-[10px] text-text-dim font-mono">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1">
          <span
            className={'inline-block ' + (it.striped ? 'phase-holiday-stripes' : '')}
            style={{ width: 8, height: 8, backgroundColor: it.striped ? undefined : it.hex }}
          />
          {it.label}
        </span>
      ))}
    </div>
  );
}
