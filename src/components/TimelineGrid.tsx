import type { DisplayWindow } from '../types';
import { hourTicks, ratioInWindow } from '../lib/time';
import { DateTime } from 'luxon';

interface HeaderProps {
  window: DisplayWindow;
  gutterWidth: number;
  everyHours?: number;
}

/** The hour-tick header. Sits in flow above the bands area. */
export function TimelineHeader({
  window: win,
  gutterWidth,
  everyHours = 3,
}: HeaderProps) {
  const ticks = hourTicks(win, everyHours);
  return (
    <div className="relative w-full flex-none" style={{ height: 14 }}>
      <div className="absolute inset-y-0 right-0" style={{ left: gutterWidth }}>
        {ticks.map((t, i) => {
          const ratio = ratioInWindow(t, win);
          const hh = DateTime.fromJSDate(t, { zone: win.tz }).toFormat('HH');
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
  );
}

interface NowLineProps {
  window: DisplayWindow;
  now: Date;
  gutterWidth: number;
}

/**
 * The vertical "now" line. Renders absolutely inside the bands container
 * (top: 0, bottom: 0) so it spans the full band stack regardless of how
 * many markets there are or how tall the window is.
 */
export function NowLine({ window: win, now, gutterWidth }: NowLineProps) {
  const inWin =
    now.getTime() >= win.start.getTime() && now.getTime() <= win.end.getTime();
  if (!inWin) return null;
  const ratio = ratioInWindow(now, win);
  return (
    <div
      className="pointer-events-none absolute top-0 bottom-0"
      style={{
        left: `calc(${gutterWidth}px + (100% - ${gutterWidth}px) * ${ratio})`,
        zIndex: 30,
      }}
    >
      <div
        className="absolute -top-1 -left-1 w-0 h-0"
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
  );
}
