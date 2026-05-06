# Asia-Pac Markets Widget

A compact, always-on-top-friendly widget that visualises trading sessions for
the 15 major Asia-Pacific equity markets as horizontally stacked colored
bands, with a single vertical "now" line overlaid across all bands.

Built for a sell-side cash-equities sales-trader desk: dark theme, ~460px
wide, ~250px tall, no chrome, no animations beyond the now-line and tooltip.

## Run

```bash
npm install
npm run dev          # dev server at http://localhost:5173
npm run build        # production bundle in dist/
npm run preview      # serve dist/ locally
npm run electron:start   # run the desktop shell against the existing dist/ build
npm run package          # build dist/ + produce release/Asia-Pac Markets Widget Setup x.y.z.exe
```

## Desktop installer

`npm run package` runs `electron-builder` and produces an unsigned NSIS
installer in `release/`. Double-clicking it adds Start Menu + Desktop
shortcuts and registers an uninstaller. The widget runs always-on-top
by default; right-click the system-tray icon to toggle that or quit.

Because the installer is unsigned, Windows SmartScreen will warn on
first launch — click **More info → Run anyway**. To eliminate the
warning, sign the build with a code-signing certificate via
[`electron-builder`'s codeSign options](https://www.electron.build/code-signing).

## Architecture

```
src/
  data/markets.ts                # 15 markets + phase schedules + holidays stub
  lib/                           # pure, no React/DOM imports — test-friendly
    time.ts                      # luxon helpers (display window, formatting)
    phases.ts                    # getPhasesForDisplayDay() + gap-fill + clipping
    colors.ts                    # PhaseType -> Tailwind class / hex
  hooks/
    useNow.ts                    # 30s tick aligned to wall-clock
    useDisplayTz.ts              # display TZ + 06:00 anchor (parameterisable)
  components/
    AsiaMarketsWidget.tsx        # root composition
    TimelineGrid.tsx             # hour ticks + now-line
    MarketBand.tsx               # one row: label + status dot + band
    PhaseSegment.tsx             # one colored rect, owns hover
    Tooltip.tsx                  # lightweight portal-free tooltip
  types.ts                       # Market, PhaseType, PhaseDef, PhaseSegment
```

The display window is anchored to **06:00 in the trader's display TZ** and
spans 24h, so all Asia-Pac sessions land inside one continuous window.
This is parameterisable via `useDisplayTz().setAnchorHour`.

## Editing a market schedule

1. Open `src/data/markets.ts`.
2. Each entry is a `Market` with a `weeklySchedule` keyed by ISO weekday
   (1 = Monday … 7 = Sunday). Phases are exchange-local `"HH:mm"`,
   ordered, non-overlapping, and live within a single exchange-local day.
3. To add a 16th market, append a new `Market` object — the widget grid
   sizes itself to `MARKETS.length`. The exchange-local timezone is the
   only TZ math you need to think about; the rendering layer is
   TZ-agnostic.

## Changing the display timezone

The default is the browser's IANA timezone via
`Intl.DateTimeFormat().resolvedOptions().timeZone`. To override, edit the
default in `src/hooks/useDisplayTz.ts`:

```ts
const [tz, setTz] = useState<string>(() => 'Asia/Hong_Kong');
```

There is no UI selector in v1 — keeping the widget unobtrusive. The hook
exposes `setTz` so a future settings panel can drop in without touching
the rendering tree.

## Holidays

`Market.holidays` is a `Record<'YYYY-MM-DD', PhaseDef[]>` keyed by the
**exchange-local** date. Empty array means full-day closure (renders as
striped HOLIDAY); non-empty means an early-close override (e.g. half-day
schedule). All entries are stubs — populate per market.

## Trading-hours data sources

Continuous trading hours and lunch breaks for all 15 markets were
verified against [tradinghours.com](https://www.tradinghours.com) on
2026-05-06. Auction phases (PRE_OPEN, OPENING_AUCTION_MATCH,
CLOSING_AUCTION, TRADE_AT_LAST) are sourced from each exchange's
published rulebook and **flagged with `// TODO: verify`** where
the source summary did not surface them.

### `// TODO: verify` items currently in the data

| Market | Verify |
|--------|--------|
| TYO    | Itayose pre-open exact window |
| HKG    | POS pre-open + opening auction match windows; CAS random-end mechanics |
| TPE    | Pre-open window; after-hours fixed-price (TAL) window |
| KRX    | After-hours single-price (TAL) window |
| SGX    | Pre-open window; whether to model the 12:00–13:00 lunch (officially abolished 2011, still listed by tradinghours); closing routine |
| KLS    | Pre-open + closing auction windows |
| BKK    | T1 pre-open + opening match; closing auction window |
| JKT    | Pre-open + closing auction (random-end) for both Mon-Thu and Fri schedules |
| MNL    | Pre-open + run-off + closing routine windows |
| HCM    | ATC closing auction window |
| NSE    | T+1 closing-price window |
| ASX    | Long pre-open window; post-CSPA TAL |
| NZX    | Pre-open + closing auction windows |

Once verified, remove the `// TODO: verify` marker on the relevant
`PhaseDef` line in `src/data/markets.ts`.

## Phase color palette

| Phase                  | Color    |
|------------------------|----------|
| PRE_OPEN               | muted blue (#3b6fb8) |
| OPENING_AUCTION_MATCH  | dark blue (#1e4a8a) |
| CONTINUOUS             | green (#2ea36a) |
| LUNCH_BREAK            | amber (#c89a3a) |
| CLOSING_AUCTION        | orange (#d97a2c) |
| TRADE_AT_LAST          | purple (#8a5cd1) |
| CLOSED                 | grey (#2d343c) |
| HOLIDAY                | striped grey |

Red is reserved for alerts/errors elsewhere on the trading desk and is
not used for any normal session phase.

## Embedding

The root `<AsiaMarketsWidget />` is self-contained — no global stores,
no router, no context providers required. Mount it anywhere in an
existing React tree, or use the standalone `npm run build` output in
an Electron/Tauri shell or `<iframe>`.
