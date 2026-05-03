# Architecture Notes

## App Shape

Street to Skyline is a single-page React app. `App.tsx` owns the active navigation tab and renders the current panel. Most game data and actions live in the Zustand store.

## Important Files

- `src/store/gameStore.ts`: main game state, daily tick, purchases, admin actions, save/load
- `src/types/index.ts`: domain model for businesses, districts, employees, investments, contacts, events, saves
- `src/utils/gameLogic.ts`: calculation helpers for income, expenses, net worth, risk, events, formatting
- `src/utils/storage.ts`: local storage helpers, save slots, leaderboard scores
- `src/data/*.ts`: static content used by the simulation
- `src/components/*.tsx`: UI panels and modals

## State Model

Primary store collections:

- `ownedBusinesses`
- `hiredEmployees`
- `ownedAssets`
- `ownedInvestments`
- `contacts`
- `districts`
- `rivalEmpire`
- `eventLog`
- `completedMilestones`
- `highScores`
- `saveSlots`
- `tutorial`

Important scalar values:

- `cash`
- `dirtyCash`
- `netWorth`
- `reputation`
- `policeHeat`
- `stress`
- `legalRating`
- `undergroundInfluence`
- `daysPlayed`

## Daily Tick

`nextDay()` is the main simulation step. It handles:

- Business income and expenses
- District demand and turf pressure
- Supplier/contact boosts
- Heat gain and lawyer/contact reduction
- Investment market movement and dividends
- Employee loyalty and morale degradation
- Betrayal events
- Rival expansion and contested turf events
- Dirty cash generation
- Random events
- Milestone checks

Avoid splitting this logic too aggressively until the game rules stabilize. When it grows further, good extraction targets would be `simulateInvestments`, `simulateEmployees`, `simulateRival`, and `simulateDistrictControl`.

## District Control

District control is recalculated from owned businesses and rival footholds. Business level increases player control. Rival expansion increases rival control. These values feed revenue pressure and laundering capacity.

## Persistence

The main save uses `street-to-skyline-save-v1`.

Leaderboards use `street-to-skyline-scores-v1`.

Save slots use keys prefixed with `street-to-skyline-slot-`.

When adding new saved fields, include defaults in `loadGame()` or add a normalize helper so older saves continue to load.

## UI Guidance

Most panels are direct Zustand consumers. Keep panel logic focused on display, user input, and small derived values. Put lasting gameplay effects in `gameStore.ts`.

The UI currently still contains some older emoji/mojibake content from data files. Future polish should replace these with clean icons or lucide icons.
