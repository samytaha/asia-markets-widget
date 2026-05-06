import type { ReactNode } from 'react';

interface TooltipProps {
  children: ReactNode;
  visible: boolean;
  /** "above" → tooltip floats above the segment; "below" → underneath. */
  side?: 'above' | 'below';
}

/**
 * Lightweight tooltip — no portal, no animation library.
 * Always centers on the parent (which is the hovered segment) via 50% +
 * translateX(-50%). Pointer events disabled so the tooltip never interrupts
 * the underlying hover.
 */
export function Tooltip({ children, visible, side = 'above' }: TooltipProps) {
  if (!visible) return null;
  return (
    <div
      className={
        'absolute z-50 pointer-events-none ' +
        'rounded border border-line bg-bg-card text-text shadow-xl ' +
        'px-2.5 py-2 text-[11px] leading-tight'
      }
      style={{
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: side === 'above' ? 'calc(100% + 6px)' : undefined,
        top: side === 'below' ? 'calc(100% + 6px)' : undefined,
        minWidth: 240,
      }}
    >
      {children}
    </div>
  );
}
