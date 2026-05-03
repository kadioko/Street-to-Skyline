# Admin and Balancing Guide

The Admin panel exists for fast testing and tuning. It is not intended as a final player-facing feature unless the game adds a sandbox mode.

## Current Admin Controls

- Add money
- Set police heat
- Unlock all districts
- Add reputation
- Add dirty cash
- Spawn rival move
- Force inspection
- Advance 7 days
- Advance 30 days
- Create save slots
- Load save slots

## Useful Test Flows

### Early Game

1. Reset the game.
2. Buy one legal business.
3. Hire one employee.
4. Advance 7 days.
5. Check whether income, loyalty, and tutorial flow feel clear.

### Dirty Cash and Laundering

1. Add money.
2. Buy a grey business.
3. Add dirty cash.
4. Launder cash from the Investments panel.
5. Confirm fees, heat, and dirty cash reduction are understandable.

### Rival Pressure

1. Unlock all districts.
2. Buy businesses in multiple districts.
3. Spawn rival moves.
4. Check map control percentages.
5. Advance 7 or 30 days and watch event log pressure.

### Employee Morale

1. Hire several employees.
2. Use bonus, training, vacation, pressure, and partner promotion.
3. Advance days and watch morale/loyalty behavior.
4. Confirm betrayals are rare enough to feel dramatic, not random punishment.

### Investments

1. Add money.
2. Buy low, medium, and high-risk products.
3. Advance 30 days.
4. Compare history charts, dividends, and volatility.

## Balancing Levers

Business tuning:

- `cost`
- `baseIncome`
- `baseExpense`
- `risk`
- `heatGain`
- `reputationGain`
- `requiredEmployees`
- `upgradeCostBase`
- `maxLevel`

District tuning:

- `unlockCost`
- `policePresence`
- `customerDemand`
- `competitionLevel`
- `undergroundOpportunity`

Employee tuning:

- `salary`
- `profitBoost`
- `riskReduction`
- `heatReduction`
- `loyaltyBase`
- `unlockLevel`

Investment tuning:

- `minBuy`
- `expectedDailyReturn`
- `volatility`

System tuning currently lives mostly in `src/store/gameStore.ts`, especially `nextDay()`.

## Balance Targets

Early game should make the player choose between:

- safer but slower legal growth
- quicker grey/underground growth with heat and dirty cash
- hiring staff versus buying more businesses

Mid game should make district control matter enough that relocation and rival pressure feel meaningful.

Late game should let the player commit to one of the endgame paths without forcing every strategy to become underground-focused.
