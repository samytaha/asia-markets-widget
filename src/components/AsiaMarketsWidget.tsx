import { useMemo, useState } from 'react';
import { MARKETS } from '../data/markets';
import { useNow } from '../hooks/useNow';
import { useDisplayTz } from '../hooks/useDisplayTz';
import { useClosingBell } from '../hooks/useClosingBell';
import { displayWindowFor } from '../lib/time';
import { playBell } from '../lib/sound';
import { MarketBand } from './MarketBand';
import { NowLine, TimelineHeader } from './TimelineGrid';
import { DateTime } from 'luxon';
import { firstSessionStartMs, getPhasesForDisplayDay } from '../lib/phases';

const GUTTER_WIDTH = 78;

export function AsiaMarketsWidget() {
  const now = useNow(30_000);
  const { tz, anchorHour, windowHours } = useDisplayTz();
  const [bellEnabled, setBellEnabled] = useState<boolean>(true);

  const window = useMemo(
    () => displayWindowFor({ displayTz: tz, now, anchorHour, windowHours }),
    [tz, anchorHour, windowHours, now],
  );

  const rows = useMemo(() => {
    return MARKETS.map((m) => ({
      market: m,
      segments: getPhasesForDisplayDay(m, window),
    })).sort(
      (a, b) =>
        firstSessionStartMs(a.segments) - firstSessionStartMs(b.segments),
    );
  }, [window]);

  useClosingBell(rows, now, bellEnabled);

  const tzLabel = DateTime.fromJSDate(now, { zone: tz }).toFormat('ZZZ');
  const nowLabel = DateTime.fromJSDate(now, { zone: tz }).toFormat('HH:mm');

  return (
    <div className="relative h-full w-full flex flex-col bg-bg-soft border border-line rounded font-sans text-text overflow-hidden">
      {/* Title bar */}
      <div className="flex items-center justify-between px-2 py-1 border-b border-line text-xxs flex-none">
        <span className="font-mono uppercase tracking-wide text-text-dim">
          Asia-Pac sessions
        </span>
        <span className="flex items-center gap-2 font-mono text-text">
          <BellToggle
            enabled={bellEnabled}
            onToggle={() => {
              const next = !bellEnabled;
              setBellEnabled(next);
              if (next) playBell(0.25); // audible confirmation when enabling
            }}
          />
          <span>
            {nowLabel} <span className="text-text-mute">{tzLabel}</span>
          </span>
        </span>
      </div>

      {/* Plot area */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <TimelineHeader window={window} gutterWidth={GUTTER_WIDTH} />

        <div className="relative flex-1 min-h-0 flex flex-col">
          {rows.map(({ market, segments }, i) => (
            <MarketBand
              key={market.code}
              market={market}
              segments={segments}
              window={window}
              now={now}
              gutterWidth={GUTTER_WIDTH}
              tooltipSide={i < rows.length / 2 ? 'below' : 'above'}
            />
          ))}
          <NowLine window={window} now={now} gutterWidth={GUTTER_WIDTH} />
        </div>

        {/* Vertical separator between gutter and band area. */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-line"
          style={{ left: GUTTER_WIDTH }}
        />
      </div>

      <Legend />
    </div>
  );
}

interface BellToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

function BellToggle({ enabled, onToggle }: BellToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={
        'inline-flex items-center justify-center rounded px-1 ' +
        'border border-transparent hover:border-line ' +
        (enabled ? 'text-accent-now' : 'text-text-mute')
      }
      style={{ height: 16, lineHeight: 1 }}
      title={
        enabled
          ? 'Bell ON — alerts 1 min before each closing auction. Click to mute.'
          : 'Bell muted. Click to enable closing-auction alerts.'
      }
      aria-label={enabled ? 'Mute closing-bell alerts' : 'Enable closing-bell alerts'}
    >
      <span
        aria-hidden
        style={{
          fontFamily:
            "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', emoji",
          fontSize: 12,
        }}
      >
        {enabled ? '🔔' : '🔕'}
      </span>
    </button>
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
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 px-2 py-1 border-t border-line text-[10px] text-text-dim font-mono flex-none">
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
