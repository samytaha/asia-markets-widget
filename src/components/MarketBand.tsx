import type { DisplayWindow, Market, PhaseSegment } from '../types';
import { activePhase, phaseLabel } from '../lib/phases';
import { phaseHex } from '../lib/colors';
import { flagEmoji } from '../lib/flags';
import { PhaseSegmentView } from './PhaseSegment';

interface Props {
  market: Market;
  segments: PhaseSegment[];
  window: DisplayWindow;
  now: Date;
  gutterWidth: number;
  /** "below" for top-half rows, "above" for bottom-half — avoids clipping. */
  tooltipSide: 'above' | 'below';
}

export function MarketBand({
  market,
  segments,
  window: win,
  now,
  gutterWidth,
  tooltipSide,
}: Props) {
  const current = activePhase(segments, now);
  const dotColor = phaseHex(current?.type ?? 'CLOSED');

  return (
    <div className="flex items-stretch border-b border-line-soft last:border-b-0 flex-1 min-h-[12px]">
      <div
        className="flex items-center gap-1 pl-1 pr-2 select-none flex-none"
        style={{ width: gutterWidth }}
        title={`${market.name} • ${phaseLabel(current?.type ?? 'CLOSED')}`}
      >
        <span
          aria-hidden
          className="inline-block rounded-full"
          style={{ width: 6, height: 6, backgroundColor: dotColor }}
        />
        <span
          aria-label={`${market.country} flag`}
          className="leading-none"
          style={{
            fontFamily:
              "'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', emoji",
            fontSize: 13,
          }}
        >
          {flagEmoji(market.country)}
        </span>
        <span className="font-mono text-[11px] text-text">{market.code}</span>
      </div>

      <div className="relative flex-1 overflow-visible">
        {segments.map((seg, i) => (
          <PhaseSegmentView
            key={`${seg.type}-${seg.start.getTime()}-${i}`}
            segment={seg}
            marketName={market.name}
            window={win}
            tooltipSide={tooltipSide}
          />
        ))}
      </div>
    </div>
  );
}
