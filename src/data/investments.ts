import type { InvestmentProduct } from '../types';

export const INVESTMENTS: InvestmentProduct[] = [
  {
    id: 'city-bonds',
    name: 'City Bonds',
    risk: 'low',
    minBuy: 500,
    expectedDailyReturn: 0.002,
    volatility: 0.01,
    description: 'Slow, clean, and boring. Useful when heat is high.',
  },
  {
    id: 'blue-chip',
    name: 'Blue Chip Fund',
    risk: 'medium',
    minBuy: 1500,
    expectedDailyReturn: 0.005,
    volatility: 0.035,
    description: 'A diversified public-market basket with moderate swings.',
  },
  {
    id: 'options-desk',
    name: 'Options Desk',
    risk: 'high',
    minBuy: 5000,
    expectedDailyReturn: 0.012,
    volatility: 0.11,
    description: 'Big upside and ugly drawdowns. Not for rent money.',
  },
];
