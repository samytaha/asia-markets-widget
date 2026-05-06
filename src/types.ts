export type PhaseType =
  | 'PRE_OPEN'
  | 'OPENING_AUCTION_MATCH'
  | 'CONTINUOUS'
  | 'LUNCH_BREAK'
  | 'CLOSING_AUCTION'
  | 'TRADE_AT_LAST'
  | 'CLOSED'
  | 'HOLIDAY';

/** "HH:mm" 24h, in the exchange's local timezone. */
export type LocalHHmm = string;

export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** A phase definition; lives entirely within one exchange-local calendar day. */
export interface PhaseDef {
  type: PhaseType;
  start: LocalHHmm;
  end: LocalHHmm;
  /** Optional human label, e.g. "Pre-open call", "TAL". */
  label?: string;
}

export interface Market {
  code: string; // "TYO", "HKG", ...
  name: string;
  /** ISO 3166-1 alpha-2 country code for flag rendering (e.g., "JP", "HK"). */
  country: string;
  exchangeTz: string; // IANA TZ
  /** Phases are ordered, non-overlapping, within a single exchange-local day. */
  weeklySchedule: Partial<Record<IsoWeekday, PhaseDef[]>>;
  /**
   * Holiday overrides keyed by exchange-local 'YYYY-MM-DD'.
   *  - empty array → full HOLIDAY
   *  - non-empty   → half-day / early-close phase list
   *  - key absent  → use weeklySchedule
   */
  holidays?: Record<string, PhaseDef[]>;
}

/**
 * A phase already projected onto the trader's display window.
 * `start` / `end` are absolute timestamps clipped to the displayed window.
 */
export interface PhaseSegment {
  marketCode: string;
  type: PhaseType;
  label?: string;
  start: Date;
  end: Date;
  /** Original (un-clipped) phase boundaries, formatted for tooltip in exchange-local TZ. */
  exchangeLocalStart: string; // "09:00 JST"
  exchangeLocalEnd: string;
  /** Same boundaries in the trader's display TZ. */
  displayLocalStart: string; // "08:00 HKT"
  displayLocalEnd: string;
  clippedAtDayStart?: boolean;
  clippedAtDayEnd?: boolean;
}

export interface DisplayWindow {
  tz: string;
  start: Date;
  end: Date; // start + 24h
}
