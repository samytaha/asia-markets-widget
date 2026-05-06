import { useState } from 'react';
import type { DisplayWindow, PhaseSegment as Seg } from '../types';
import { ratioInWindow } from '../lib/time';
import { phaseBgClass, phaseHex } from '../lib/colors';
import { phaseLabel } from '../lib/phases';
import { Tooltip } from './Tooltip';

interface Props {
  segment: Seg;
  marketName: string;
  window: DisplayWindow;
  /** Side to flip the tooltip toward. Computed by the parent based on row index. */
  tooltipSide: 'above' | 'below';
}

export function PhaseSegmentView({
  segment,
  marketName,
  window: win,
  tooltipSide,
}: Props) {
  const [hover, setHover] = useState(false);

  const left = ratioInWindow(segment.start, win) * 100;
  const right = ratioInWindow(segment.end, win) * 100;
  const width = Math.max(0.001, right - left);
  if (width <= 0.05) return null;

  const label = segment.label ?? phaseLabel(segment.type);
  const isClosed = segment.type === 'CLOSED' || segment.type === 'HOLIDAY';

  return (
    <div
      className={'absolute top-0 bottom-0 ' + phaseBgClass(segment.type)}
      style={{ left: `${left}%`, width: `${width}%` }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Tooltip visible={hover} side={tooltipSide}>
        {/* Header: phase swatch + phase label */}
        <div className="flex items-center gap-1.5 mb-1">
          <span
            aria-hidden
            className={
              'inline-block rounded-sm ' +
              (segment.type === 'HOLIDAY' ? 'phase-holiday-stripes' : '')
            }
            style={{
              width: 10,
              height: 10,
              backgroundColor:
                segment.type === 'HOLIDAY' ? undefined : phaseHex(segment.type),
            }}
          />
          <span className="font-sans font-medium text-text">{label}</span>
        </div>

        {/* Market name */}
        <div className="font-sans text-text-dim mb-1.5">{marketName}</div>

        {/* Times */}
        {!isClosed ? (
          <div className="font-mono space-y-0.5">
            <div className="flex justify-between gap-3 whitespace-nowrap">
              <span className="text-text-mute">Exchange</span>
              <span>
                {segment.exchangeLocalStart}
                <span className="text-text-mute"> → </span>
                {segment.exchangeLocalEnd}
              </span>
            </div>
            <div className="flex justify-between gap-3 whitespace-nowrap">
              <span className="text-text-mute">Display</span>
              <span>
                {segment.displayLocalStart}
                <span className="text-text-mute"> → </span>
                {segment.displayLocalEnd}
              </span>
            </div>
          </div>
        ) : (
          <div className="font-mono">
            <div className="flex justify-between gap-3 whitespace-nowrap">
              <span className="text-text-mute">Display</span>
              <span>
                {segment.displayLocalStart}
                <span className="text-text-mute"> → </span>
                {segment.displayLocalEnd}
              </span>
            </div>
          </div>
        )}
      </Tooltip>
    </div>
  );
}
