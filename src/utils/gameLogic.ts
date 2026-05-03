import type { OwnedBusiness, HiredEmployee, OwnedAsset, OwnedInvestment } from '../types';

export function calcUpgradeCost(business: OwnedBusiness): number {
  return Math.floor(business.upgradeCostBase * Math.pow(1.8, business.level - 1));
}

export function calcLevelMultiplier(level: number): number {
  return 1 + (level - 1) * 0.55;
}

export function calcEmployeeEfficiency(
  business: OwnedBusiness,
  hiredEmployees: HiredEmployee[]
): number {
  const assigned = hiredEmployees.filter(
    (e) => e.assignedBusinessId === business.ownedId
  );
  const count = assigned.length;
  const required = business.requiredEmployees;

  if (count === 0) return required > 0 ? 0.4 : 1.0;

  const baseMult = count >= required ? 1.0 : 0.4 + 0.6 * (count / required);
  const profitBonus =
    assigned.reduce((sum, e) => sum + e.profitBoost, 0) / 100;
  return Math.min(baseMult + profitBonus, 3.0);
}

export function calcBusinessRiskReduction(
  business: OwnedBusiness,
  hiredEmployees: HiredEmployee[]
): number {
  const assigned = hiredEmployees.filter(
    (e) => e.assignedBusinessId === business.ownedId
  );
  return assigned.reduce((sum, e) => sum + e.riskReduction, 0);
}

export function calcDailyIncome(
  ownedBusinesses: OwnedBusiness[],
  hiredEmployees: HiredEmployee[],
  ownedAssets: OwnedAsset[],
  districtDemand: number
): number {
  const assetBoost =
    1 + ownedAssets.reduce((sum, a) => sum + a.businessBoost, 0) / 100;

  return ownedBusinesses.reduce((total, biz) => {
    const level = calcLevelMultiplier(biz.level);
    const emp = calcEmployeeEfficiency(biz, hiredEmployees);
    const income = biz.baseIncome * level * emp * districtDemand * assetBoost;
    return total + income;
  }, 0);
}

export function calcDailyExpenses(
  ownedBusinesses: OwnedBusiness[],
  hiredEmployees: HiredEmployee[]
): number {
  const bizExpenses = ownedBusinesses.reduce((total, biz) => {
    return total + biz.baseExpense * calcLevelMultiplier(biz.level);
  }, 0);
  const salaries = hiredEmployees.reduce((sum, e) => sum + (e.partner ? Math.floor(e.salary * 0.35) : e.salary), 0);
  return bizExpenses + salaries;
}

export function calcNetWorth(
  cash: number,
  ownedBusinesses: OwnedBusiness[],
  ownedAssets: OwnedAsset[],
  ownedInvestments: OwnedInvestment[] = []
): number {
  const bizValue = ownedBusinesses.reduce((sum, biz) => {
    return sum + biz.cost * calcLevelMultiplier(biz.level) * 0.6;
  }, 0);
  const assetValue = ownedAssets.reduce((sum, a) => sum + a.cost * 0.7, 0);
  const investmentValue = ownedInvestments.reduce((sum, i) => sum + i.currentValue, 0);
  return Math.floor(cash + bizValue + assetValue + investmentValue);
}

export function calcArchetype(
  ownedBusinesses: OwnedBusiness[],
  reputation: number,
  policeHeat: number
): string {
  const legal = ownedBusinesses.filter((b) => b.category === 'legal').length;
  const grey = ownedBusinesses.filter((b) => b.category === 'grey').length;
  const illegal = ownedBusinesses.filter((b) => b.category === 'illegal').length;
  const total = ownedBusinesses.length;

  if (total === 0) return 'Street Hustler';
  if (illegal / total > 0.6 && policeHeat > 50) return 'Underworld Boss';
  if (illegal / total > 0.4) return 'Grey-Market Kingpin';
  if (grey / total > 0.5) return 'Grey-Market Hustler';
  if (legal / total > 0.8 && reputation > 60) return 'Clean Entrepreneur';
  if (reputation > 80) return 'Respected Mogul';
  if (total >= 8) return 'Aggressive Capitalist';
  return 'Rising Entrepreneur';
}

export function rollEvent(
  hasIllegal: boolean,
  hasLegal: boolean,
  daysPlayed: number,
  events: import('../types').GameEvent[]
): import('../types').GameEvent | null {
  if (Math.random() > 0.30) return null; // 30% chance per day

  const eligible = events.filter((e) => {
    if (e.requiresIllegal && !hasIllegal) return false;
    if (e.requiresLegal && !hasLegal) return false;
    if (e.minDay && daysPlayed < e.minDay) return false;
    return true;
  });

  if (eligible.length === 0) return null;

  const totalWeight = eligible.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const ev of eligible) {
    roll -= ev.weight;
    if (roll <= 0) return ev;
  }
  return eligible[eligible.length - 1];
}

export function fmt(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${Math.floor(n).toLocaleString()}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
