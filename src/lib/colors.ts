import type { PhaseType } from '../types';

/** Tailwind class for a phase's fill color. Single source of truth. */
export function phaseBgClass(type: PhaseType): string {
  switch (type) {
    case 'PRE_OPEN':              return 'bg-phase-preopen';
    case 'OPENING_AUCTION_MATCH': return 'bg-phase-opening';
    case 'CONTINUOUS':            return 'bg-phase-live';
    case 'LUNCH_BREAK':           return 'bg-phase-lunch';
    case 'CLOSING_AUCTION':       return 'bg-phase-closing';
    case 'TRADE_AT_LAST':         return 'bg-phase-tal';
    case 'CLOSED':                return 'bg-phase-closed';
    case 'HOLIDAY':               return 'phase-holiday-stripes';
  }
}

/** Hex color used for status dots and the legend (where Tailwind class isn't ideal). */
export function phaseHex(type: PhaseType): string {
  switch (type) {
    case 'PRE_OPEN':              return '#3b6fb8';
    case 'OPENING_AUCTION_MATCH': return '#1e4a8a';
    case 'CONTINUOUS':            return '#2ea36a';
    case 'LUNCH_BREAK':           return '#c89a3a';
    case 'CLOSING_AUCTION':       return '#d97a2c';
    case 'TRADE_AT_LAST':         return '#8a5cd1';
    case 'CLOSED':                return '#2d343c';
    case 'HOLIDAY':               return '#3a3f48';
  }
}
