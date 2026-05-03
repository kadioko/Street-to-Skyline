export type LegalityType = 'legal' | 'grey' | 'illegal';
export type AssetType = 'vehicle' | 'property' | 'equipment';
export type InvestmentRisk = 'low' | 'medium' | 'high';
export type ContactType = 'lawyer' | 'politician' | 'supplier';
export type EmployeeMoraleAction = 'bonus' | 'train' | 'promote' | 'vacation' | 'intimidate';
export type TutorialStep = 'buy-business' | 'hire-staff' | 'advance-day' | 'check-heat' | 'launder-cash' | 'done';
export type EmployeeRole =
  | 'Manager' | 'Accountant' | 'Security' | 'Driver'
  | 'Lawyer' | 'Marketer' | 'Fixer' | 'Cleaner'
  | 'Tech Specialist' | 'Operations';

export interface Business {
  id: string;
  name: string;
  category: LegalityType;
  icon: string;
  cost: number;
  baseIncome: number;
  baseExpense: number;
  risk: number;          // 0-100: chance of negative event per day (%)
  heatGain: number;      // heat added per day while owned
  reputationGain: number;// rep delta per day
  requiredEmployees: number;
  upgradeCostBase: number;
  maxLevel: number;
  description: string;
  unlockDistrict: string;
}

export interface OwnedBusiness extends Business {
  ownedId: string;       // unique instance id
  level: number;
  assignedEmployeeIds: string[];
  districtId: string;
}

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  icon: string;
  salary: number;        // daily salary
  profitBoost: number;   // % income boost to assigned business
  riskReduction: number; // % risk reduction to assigned business
  heatReduction: number; // daily heat reduction (global, e.g. Lawyer)
  loyaltyBase: number;   // 0-100
  unlockLevel: number;   // player rep level required
  description: string;
}

export interface HiredEmployee extends Employee {
  hiredId: string;
  loyalty: number;
  morale: number;
  partner: boolean;
  assignedBusinessId: string | null;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  icon: string;
  cost: number;
  reputationBoost: number;
  heatModifier: number;   // positive = adds heat (flashy illegal wealth)
  businessBoost: number;  // % income boost (global)
  description: string;
  unlockDistrict: string;
}

export interface OwnedAsset extends Asset {
  ownedId: string;
  purchasedDay: number;
}

export interface InvestmentProduct {
  id: string;
  name: string;
  risk: InvestmentRisk;
  minBuy: number;
  expectedDailyReturn: number;
  volatility: number;
  description: string;
}

export interface OwnedInvestment extends InvestmentProduct {
  ownedId: string;
  units: number;
  principal: number;
  currentValue: number;
  history: number[];
  dividendsEarned: number;
  purchasedDay: number;
}

export interface Contact {
  id: string;
  name: string;
  type: ContactType;
  influence: number;
  relationship: number;
  costPerMeet: number;
  perk: string;
  description: string;
}

export interface RivalEmpire {
  name: string;
  cash: number;
  aggression: number;
  reputation: number;
  controlledDistrictIds: string[];
  lastMoveDay: number;
}

export interface InspectionEvent {
  businessOwnedId: string;
  title: string;
  description: string;
  severity: number;
  bribeCost: number;
}

export interface HighScore {
  id: string;
  netWorth: number;
  archetype: string;
  daysPlayed: number;
  completedAt: string;
}

export interface District {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockCost: number;
  policePresence: number;  // multiplier on heat gain
  customerDemand: number;  // multiplier on income
  competitionLevel: number;// reduces income slightly
  undergroundOpportunity: number; // multiplier on illegal profits
  unlocked: boolean;
  playerControl?: number;
  rivalControl?: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'choice' | 'investigation';
  icon: string;
  weight: number;         // relative probability
  requiresIllegal?: boolean;
  requiresLegal?: boolean;
  minDay?: number;
  effect?: EventEffect;
  choices?: EventChoice[];
}

export interface EventEffect {
  cashDelta?: number;
  cashMultiplier?: number;
  reputationDelta?: number;
  heatDelta?: number;
  stressDelta?: number;
  shutdownBusiness?: boolean;
  loseEmployee?: boolean;
  message?: string;
}

export interface EventChoice {
  label: string;
  cost?: number;
  effect: EventEffect;
}

export interface EventLogEntry {
  day: number;
  title: string;
  description: string;
  type: 'positive' | 'negative' | 'neutral' | 'choice' | 'investigation' | 'milestone';
  icon: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  reward?: MilestoneReward;
  check: (state: MilestoneCheckState) => boolean;
}

export interface MilestoneReward {
  cashDelta?: number;
  reputationDelta?: number;
  heatDelta?: number;
  description: string;
}

export interface MilestoneCheckState {
  cash: number;
  netWorth: number;
  daysPlayed: number;
  ownedBusinesses: OwnedBusiness[];
  hiredEmployees: HiredEmployee[];
  ownedAssets: OwnedAsset[];
  unlockedDistricts: string[];
  reputation: number;
  policeHeat: number;
  completedMilestones: string[];
  ownedInvestments?: OwnedInvestment[];
  contacts?: Contact[];
}

export interface TutorialState {
  active: boolean;
  step: TutorialStep;
  completedSteps: TutorialStep[];
}

export interface SaveSlot {
  id: string;
  label: string;
  updatedAt: string;
  summary: string;
}

export type NavTab =
  | 'dashboard'
  | 'shop'
  | 'mybusinesses'
  | 'employees'
  | 'assets'
  | 'investments'
  | 'contacts'
  | 'map'
  | 'rival'
  | 'events'
  | 'profile'
  | 'leaderboard'
  | 'admin';
