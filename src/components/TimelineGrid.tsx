import type { DisplayWindow } from '../types';
import { hourTicks, ratioInWindow } from '../lib/time';
import { DateTime } from 'luxon';

interface Props {
  window: DisplayWindow;
  /** Width of the left gutter (label column) — ticks start after this. */
  gutterWidth: number;
  /** Total vertical area occupied by stacked bands (px). The header sits above. */
  bandsHeight: number;
  /** Live "now" instant. */
  now: Date;
  /** Hour spacing between ticks; default 3. */
  everyHours?: number;
}

/**
 * Renders the hour-tick header AND the vertical now-line.
 * Both are positioned absolutely on top of the bands, so this component
 * is rendered last in the parent stack.
 */
export function TimelineGrid({
  window: win,
  gutterWidth,
  bandsHeight,
  now,
  everyHours = 3,
}: Props) {
  const ticks = hourTicks(win, everyHours);
  const HEADER_H = 14;

  const inWin =
    now.getTime() >= win.start.getTime() &&
    now.getTime() <= win.end.getTime();
  const nowRatio = inWin ? ratioInWindow(now, win) : -1;

  return (
    <>
      {/* Header row: hour ticks. Sits above the bands. */}
      <div
        className="relative w-full"
        style={{ height: HEADER_H, paddingLeft: gutterWidth }}
      >
        <div className="absolute inset-y-0 right-0" style={{ left: gutterWidth }}>
          {ticks.map((t, i) => {
            const ratio = ratioInWindow(t, win);
            const hh = DateTime.fromJSDate(t, { zone: win.tz }).toFormat('HH');
            // Don't render the rightmost label (it's the same as the leftmost, +24h).
            const isEdge = i === ticks.length - 1;
            return (
              <div
                key={i}
                className="absolute top-0 bottom-0"
                style={{ left: `${ratio * 100}%` }}
              >
                <div className="absolute top-0 h-full w-px bg-line-soft" />
                {!isEdge && (
                  <div className="absolute top-0 left-0.5 font-mono text-[9px] text-text-mute leading-none pt-0.5">
                    {hh}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Now-line: absolute over the band area. z-index lifts it above
          the colored phase rectangles, which are absolute siblings in the
          same stacking context. */}
      {inWin && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: `calc(${gutterWidth}px + (100% - ${gutterWidth}px) * ${nowRatio})`,
            top: HEADER_H,
            height: bandsHeight,
            zIndex: 30,
          }}
        >
          <div className="absolute -top-1 -left-1 w-0 h-0"
            style={{
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderTop: '6px solid #22d3ee',
            }}
          />
          <div
            className="absolute top-0"
            style={{
              width: 1.5,
              height: '100%',
              background: '#22d3ee',
              boxShadow: '0 0 4px rgba(34, 211, 238, 0.55)',
            }}
          />
        </div>
      )}
    </>
  );
}
