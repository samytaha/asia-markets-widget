import type { Market, PhaseDef, IsoWeekday } from '../types';

/**
 * Asia-Pac equity market schedules.
 *
 * SOURCE: continuous trading hours and lunch breaks below were verified
 * against https://www.tradinghours.com on 2026-05-06. Auction phases
 * (PRE_OPEN, OPENING_AUCTION_MATCH, CLOSING_AUCTION, TRADE_AT_LAST) are
 * sourced from each exchange's published rulebook; lines marked
 * `// TODO: verify` should be re-checked against the canonical source
 * before going to production.
 *
 * INVARIANTS:
 *  - Phases are ordered start-to-end and live within a single
 *    exchange-local calendar day.
 *  - Phases must not overlap. Implicit gaps render as CLOSED.
 *  - Times are exchange-local "HH:mm" 24h.
 */

// Mon-Fri convenience helper.
const weekdays = (phases: PhaseDef[]): Partial<Record<IsoWeekday, PhaseDef[]>> => ({
  1: phases,
  2: phases,
  3: phases,
  4: phases,
  5: phases,
});

export const MARKETS: Market[] = [
  // ────────────────────────────────────────────────────────────────────
  // 1. Japan – Tokyo (TSE)
  // Verified: continuous 09:00–11:30, 12:30–15:25 (post-Nov 5, 2024 close).
  {
    code: 'TYO',
    name: 'Japan – Tokyo (TSE)',
    country: 'JP',
    exchangeTz: 'Asia/Tokyo',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '08:00', end: '09:00', label: 'Itayose pre-open' }, // TODO: verify pre-open window
      { type: 'CONTINUOUS', start: '09:00', end: '11:30' },
      { type: 'LUNCH_BREAK', start: '11:30', end: '12:30' },
      { type: 'CONTINUOUS', start: '12:30', end: '15:25' },
      { type: 'CLOSING_AUCTION', start: '15:25', end: '15:30', label: 'Closing auction (since Nov 2024)' },
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 2. Hong Kong (HKEX)
  // Verified: continuous 09:30–12:00, 13:00–16:00.
  {
    code: 'HKG',
    name: 'Hong Kong (HKEX)',
    country: 'HK',
    exchangeTz: 'Asia/Hong_Kong',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:00', end: '09:20', label: 'POS order input' }, // TODO: verify
      { type: 'OPENING_AUCTION_MATCH', start: '09:20', end: '09:28' }, // TODO: verify
      { type: 'CONTINUOUS', start: '09:30', end: '12:00' },
      { type: 'LUNCH_BREAK', start: '12:00', end: '13:00' },
      { type: 'CONTINUOUS', start: '13:00', end: '16:00' },
      { type: 'CLOSING_AUCTION', start: '16:00', end: '16:10', label: 'CAS (random end 16:08–16:10)' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 3. China – Shanghai (SSE)
  // Verified: continuous 09:30–11:30, 13:00–14:57.
  {
    code: 'SHA',
    name: 'China – Shanghai (SSE)',
    country: 'CN',
    exchangeTz: 'Asia/Shanghai',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:15', end: '09:25', label: 'Opening call auction' },
      { type: 'CONTINUOUS', start: '09:30', end: '11:30' },
      { type: 'LUNCH_BREAK', start: '11:30', end: '13:00' },
      { type: 'CONTINUOUS', start: '13:00', end: '14:57' },
      { type: 'CLOSING_AUCTION', start: '14:57', end: '15:00', label: 'Closing call auction' },
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 4. China – Shenzhen (SZSE)
  // Verified: continuous 09:30–11:30, 13:00–14:57.
  {
    code: 'SHE',
    name: 'China – Shenzhen (SZSE)',
    country: 'CN',
    exchangeTz: 'Asia/Shanghai',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:15', end: '09:25', label: 'Opening call auction' },
      { type: 'CONTINUOUS', start: '09:30', end: '11:30' },
      { type: 'LUNCH_BREAK', start: '11:30', end: '13:00' },
      { type: 'CONTINUOUS', start: '13:00', end: '14:57' },
      { type: 'CLOSING_AUCTION', start: '14:57', end: '15:00', label: 'Closing call auction' },
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 5. Taiwan (TWSE)
  // Verified: continuous 09:00–13:25 (no lunch).
  {
    code: 'TPE',
    name: 'Taiwan (TWSE)',
    country: 'TW',
    exchangeTz: 'Asia/Taipei',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '08:30', end: '09:00' }, // TODO: verify
      { type: 'CONTINUOUS', start: '09:00', end: '13:25' },
      { type: 'CLOSING_AUCTION', start: '13:25', end: '13:30', label: 'Closing call' },
      { type: 'TRADE_AT_LAST', start: '14:00', end: '14:30', label: 'After-hours fixed-price' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 6. Korea (KRX)
  // Verified: continuous 09:00–15:20 (no lunch).
  {
    code: 'KRX',
    name: 'Korea (KRX)',
    country: 'KR',
    exchangeTz: 'Asia/Seoul',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '08:30', end: '09:00', label: 'Opening call' },
      { type: 'CONTINUOUS', start: '09:00', end: '15:20' },
      { type: 'CLOSING_AUCTION', start: '15:20', end: '15:30', label: 'Closing call' },
      { type: 'TRADE_AT_LAST', start: '15:40', end: '16:00', label: 'After-hours single-price' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 7. Singapore (SGX)
  // Verified: continuous 09:00–12:00, 13:00–17:00.
  // Note: tradinghours.com still lists a 12:00–13:00 lunch even though SGX
  // officially abolished it in 2011 — modeled here to match the desk-facing source.
  {
    code: 'SGX',
    name: 'Singapore (SGX)',
    country: 'SG',
    exchangeTz: 'Asia/Singapore',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '08:30', end: '09:00' }, // TODO: verify
      { type: 'CONTINUOUS', start: '09:00', end: '12:00' },
      { type: 'LUNCH_BREAK', start: '12:00', end: '13:00' }, // TODO: verify (officially abolished 2011)
      { type: 'CONTINUOUS', start: '13:00', end: '17:00' },
      { type: 'CLOSING_AUCTION', start: '17:00', end: '17:06', label: 'Closing routine' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 8. Malaysia (Bursa)
  // Verified: continuous 09:00–12:30, 14:30–16:45.
  {
    code: 'KLS',
    name: 'Malaysia (Bursa)',
    country: 'MY',
    exchangeTz: 'Asia/Kuala_Lumpur',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '08:30', end: '09:00' }, // TODO: verify
      { type: 'CONTINUOUS', start: '09:00', end: '12:30' },
      { type: 'LUNCH_BREAK', start: '12:30', end: '14:30' },
      { type: 'CONTINUOUS', start: '14:30', end: '16:45' },
      { type: 'CLOSING_AUCTION', start: '16:45', end: '16:50' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 9. Thailand (SET)
  // Verified: continuous 10:00–12:30, 14:00–16:30.
  {
    code: 'BKK',
    name: 'Thailand (SET)',
    country: 'TH',
    exchangeTz: 'Asia/Bangkok',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:30', end: '09:55', label: 'T1 pre-open' }, // TODO: verify
      { type: 'OPENING_AUCTION_MATCH', start: '09:55', end: '10:00' }, // TODO: verify
      { type: 'CONTINUOUS', start: '10:00', end: '12:30' },
      { type: 'LUNCH_BREAK', start: '12:30', end: '14:00' },
      { type: 'CONTINUOUS', start: '14:00', end: '16:30' },
      { type: 'CLOSING_AUCTION', start: '16:30', end: '16:40' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 10. Indonesia (IDX) — Friday variant.
  // Verified: Mon-Thu 09:00–12:00, 13:30–15:49; Fri 09:00–11:30, 14:00–15:49.
  {
    code: 'JKT',
    name: 'Indonesia (IDX)',
    country: 'ID',
    exchangeTz: 'Asia/Jakarta',
    weeklySchedule: {
      1: idxMonThu(),
      2: idxMonThu(),
      3: idxMonThu(),
      4: idxMonThu(),
      5: idxFriday(),
    },
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 11. Philippines (PSE)
  // Verified: continuous 09:30–12:00, 13:00–14:45.
  {
    code: 'MNL',
    name: 'Philippines (PSE)',
    country: 'PH',
    exchangeTz: 'Asia/Manila',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:15', end: '09:30' }, // TODO: verify
      { type: 'CONTINUOUS', start: '09:30', end: '12:00' },
      { type: 'LUNCH_BREAK', start: '12:00', end: '13:00' },
      { type: 'CONTINUOUS', start: '13:00', end: '14:45' },
      { type: 'CLOSING_AUCTION', start: '14:45', end: '14:50', label: 'Run-off + close call' }, // TODO: verify
      { type: 'TRADE_AT_LAST', start: '14:50', end: '15:00' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 12. Vietnam (HOSE)
  // Verified: continuous 09:15–11:30, 13:00–14:30.
  {
    code: 'HCM',
    name: 'Vietnam (HOSE)',
    country: 'VN',
    exchangeTz: 'Asia/Ho_Chi_Minh',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:00', end: '09:15', label: 'ATO call auction' },
      { type: 'CONTINUOUS', start: '09:15', end: '11:30' },
      { type: 'LUNCH_BREAK', start: '11:30', end: '13:00' },
      { type: 'CONTINUOUS', start: '13:00', end: '14:30' },
      { type: 'CLOSING_AUCTION', start: '14:30', end: '14:45', label: 'ATC call auction' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 13. India (NSE)
  // Verified: continuous 09:15–15:30 (no lunch).
  {
    code: 'NSE',
    name: 'India (NSE)',
    country: 'IN',
    exchangeTz: 'Asia/Kolkata',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:00', end: '09:15', label: 'Pre-open call' },
      { type: 'CONTINUOUS', start: '09:15', end: '15:30' },
      { type: 'CLOSING_AUCTION', start: '15:30', end: '15:40' }, // TODO: verify (T+1 close-price window)
      { type: 'TRADE_AT_LAST', start: '15:40', end: '16:00', label: 'Post-close' },
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 14. Australia (ASX)
  // Verified: continuous 09:59–16:00 (staggered open by ticker).
  {
    code: 'ASX',
    name: 'Australia (ASX)',
    country: 'AU',
    exchangeTz: 'Australia/Sydney',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '07:00', end: '10:00', label: 'Pre-open' }, // TODO: verify (long pre-open)
      { type: 'OPENING_AUCTION_MATCH', start: '10:00', end: '10:09', label: 'Staggered open' },
      { type: 'CONTINUOUS', start: '10:09', end: '16:00' },
      { type: 'CLOSING_AUCTION', start: '16:00', end: '16:10', label: 'PreCSPA + CSPA' },
      { type: 'TRADE_AT_LAST', start: '16:10', end: '16:12' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 15. New Zealand (NZX)
  // Verified: continuous 10:00–16:45.
  {
    code: 'NZX',
    name: 'New Zealand (NZX)',
    country: 'NZ',
    exchangeTz: 'Pacific/Auckland',
    weeklySchedule: weekdays([
      { type: 'PRE_OPEN', start: '09:00', end: '10:00' }, // TODO: verify
      { type: 'CONTINUOUS', start: '10:00', end: '16:45' },
      { type: 'CLOSING_AUCTION', start: '16:45', end: '17:00' }, // TODO: verify
    ]),
    holidays: {},
  },

  // ────────────────────────────────────────────────────────────────────
  // 16. Nextrade — South Korea's first Alternative Trading System (ATS),
  // launched March 4 2025. Operates alongside KRX, ~12-hour day.
  // Trading pauses during KRX's indicative opening (08:50–09:00) and
  // closing auction (15:20–15:30) to prevent price manipulation.
  // Source: chosun.com 2025-02-26 article.
  {
    code: 'NXT',
    name: 'Korea – Nextrade (ATS)',
    country: 'KR',
    exchangeTz: 'Asia/Seoul',
    weeklySchedule: weekdays([
      { type: 'CONTINUOUS', start: '08:00', end: '08:50', label: 'Pre-market session' },
      // 08:50–09:00 implicit CLOSED gap (KRX opening pause)
      { type: 'CONTINUOUS', start: '09:00', end: '15:20', label: 'Main session' },
      // 15:20–15:30 implicit CLOSED gap (KRX closing auction)
      { type: 'CONTINUOUS', start: '15:30', end: '20:00', label: 'After-hours session' },
    ]),
    holidays: {},
  },
];

function idxMonThu(): PhaseDef[] {
  return [
    { type: 'PRE_OPEN', start: '08:45', end: '08:59' }, // TODO: verify
    { type: 'CONTINUOUS', start: '09:00', end: '12:00' },
    { type: 'LUNCH_BREAK', start: '12:00', end: '13:30' },
    { type: 'CONTINUOUS', start: '13:30', end: '15:49' },
    { type: 'CLOSING_AUCTION', start: '15:49', end: '15:50' }, // TODO: verify (random end)
  ];
}

function idxFriday(): PhaseDef[] {
  return [
    { type: 'PRE_OPEN', start: '08:45', end: '08:59' }, // TODO: verify
    { type: 'CONTINUOUS', start: '09:00', end: '11:30' },
    { type: 'LUNCH_BREAK', start: '11:30', end: '14:00' },
    { type: 'CONTINUOUS', start: '14:00', end: '15:49' },
    { type: 'CLOSING_AUCTION', start: '15:49', end: '15:50' }, // TODO: verify
  ];
}
