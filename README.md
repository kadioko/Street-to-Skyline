# Street to Skyline

Street to Skyline is a React/Vite business empire strategy game. You start with a small amount of cash, build businesses across city districts, manage employees, invest clean money, launder dirty cash through grey businesses, and compete against a rival empire for turf control.

## Current Features

- Business shop with legal, grey-area, and underground businesses
- Owned business management, upgrades, inspections, relocation, and staff assignment
- District map with player/rival control percentages and turf pressure
- Rival empire AI that expands into districts and creates confrontations
- Employee hiring, loyalty decay, morale actions, partner promotion, and betrayal risk
- Passive investments with risk/reward, volatility, price history, dividends, booms, and crashes
- Dirty cash and money laundering through grey businesses
- Contact relationships with lawyers, politicians, and suppliers for perks
- Milestones, achievement rewards, local leaderboard, and endgame goals
- First-run onboarding/tutorial coach
- Admin/debug area for balancing and testing
- Local save/load plus save slots
- Mobile bottom navigation

## Tech Stack

- React 18
- TypeScript
- Vite
- Zustand
- Tailwind CSS
- lucide-react dependency available for future icon cleanup

## Getting Started

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
  App.tsx                 Main panel router and mobile nav
  components/             Game UI panels and modals
  data/                   Static business, district, employee, event data
  store/gameStore.ts      Main Zustand game state and simulation actions
  types/index.ts          Shared domain types
  utils/gameLogic.ts      Calculation helpers
  utils/storage.ts        Local storage, scores, and save slots
docs/
  GAMEPLAY.md             Player-facing systems guide
  ARCHITECTURE.md         Code and state model notes
  ADMIN_AND_BALANCING.md  Admin/debug and tuning guide
  ROADMAP.md              Suggested next work
```

## Documentation

- [Gameplay Guide](docs/GAMEPLAY.md)
- [Architecture Notes](docs/ARCHITECTURE.md)
- [Admin and Balancing Guide](docs/ADMIN_AND_BALANCING.md)
- [Roadmap](docs/ROADMAP.md)

## Development Notes

The game state is stored locally in the browser. Resetting browser site data or using the in-game reset will clear the main save, but leaderboard entries and save slots use separate local storage keys.

Run `npm run build` after gameplay or store changes. The TypeScript build catches most schema mismatches across saved state, UI panels, and simulation logic.
