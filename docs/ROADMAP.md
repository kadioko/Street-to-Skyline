# Roadmap

## Highest Impact Next

1. Clean icon/UI pass
   Replace emoji/mojibake content with lucide icons or consistent text badges. This will make the app feel much more intentional.

2. Break simulation logic into smaller modules
   `gameStore.ts` is now doing a lot. Extracting simulation helpers would make balancing safer.

3. Better district business placement
   The shop currently allows unlocked districts for placement, while business availability is still driven by unlock district. Consider distinct fields for `availableDistricts` and `defaultDistrict`.

4. Event depth
   Add district-specific events, rival offers, employee dilemmas, investment news, and contact favors.

5. Save slot management
   Add rename/delete slot controls and clearer save timestamps.

## Gameplay Additions

- Loans and debt servicing
- Insurance policies for inspections and business shutdowns
- Business permits and legal compliance upgrades
- Rival negotiation choices
- District projects that permanently increase control
- Contact favor cooldowns
- Employee poaching by rival empire
- Shell company upgrades
- Public image campaigns to lower heat
- Black swan market events

## UX Improvements

- Replace browser `confirm()` calls with in-app confirmation modals
- Add tooltips for risk, heat, control, dirty cash, and morale
- Improve mobile card density
- Add visual feedback when tutorial steps complete
- Add dashboard warnings for high heat, low loyalty, and rival pressure

## Technical Improvements

- Add unit tests for `gameLogic.ts`
- Add simulation tests for `nextDay()`
- Add migration helpers for saved state versions
- Add a small domain folder for systems:
  - `systems/investments.ts`
  - `systems/employees.ts`
  - `systems/districts.ts`
  - `systems/rival.ts`
- Consider a lightweight state-machine model for tutorial steps

## Content Expansion

- More districts
- More business categories
- More employees by archetype
- More contacts and relationship perks
- More milestone rewards
- More endgame paths
