import { create } from 'zustand';
import { BUSINESSES } from '../data/businesses';
import { EMPLOYEES } from '../data/employees';
import { ASSETS } from '../data/assets';
import { DISTRICTS } from '../data/districts';
import { GAME_EVENTS } from '../data/events';
import { MILESTONES } from '../data/milestones';
import { INVESTMENTS } from '../data/investments';
import { CONTACTS } from '../data/contacts';
import type {
  OwnedBusiness, HiredEmployee, OwnedAsset,
  District, EventLogEntry, GameEvent, Milestone,
  MilestoneCheckState, OwnedInvestment, Contact,
  RivalEmpire, InspectionEvent, HighScore,
  EmployeeMoraleAction, TutorialState, TutorialStep, SaveSlot,
} from '../types';
import {
  calcDailyIncome, calcDailyExpenses, calcNetWorth,
  calcArchetype, calcBusinessRiskReduction, calcLevelMultiplier,
  calcUpgradeCost, rollEvent, clamp, fmt,
} from '../utils/gameLogic';
import {
  saveToStorage, loadFromStorage, clearStorage, loadScores, saveScores,
  saveSlot, loadSlot, listSlots,
} from '../utils/storage';

interface GameState {
  // ── player stats
  cash: number;
  netWorth: number;
  reputation: number;
  policeHeat: number;
  stress: number;
  legalRating: number;
  undergroundInfluence: number;
  daysPlayed: number;
  archetype: string;

  // ── collections
  ownedBusinesses: OwnedBusiness[];
  hiredEmployees: HiredEmployee[];
  ownedAssets: OwnedAsset[];
  ownedInvestments: OwnedInvestment[];
  contacts: Contact[];
  districts: District[];
  dirtyCash: number;
  rivalEmpire: RivalEmpire;
  highScores: HighScore[];
  saveSlots: SaveSlot[];
  tutorial: TutorialState;

  // ── computed helpers (updated each day)
  dailyIncome: number;
  dailyExpenses: number;

  // ── ui / events
  eventLog: EventLogEntry[];
  pendingEvent: GameEvent | null;
  pendingInspection: InspectionEvent | null;
  pendingMilestone: Milestone | null;
  completedMilestones: string[];
  isGameOver: boolean;
  gameOverReason: string;

  // ── actions
  nextDay: () => void;
  buyBusiness: (id: string, districtId?: string) => string | null;
  sellBusiness: (ownedId: string) => void;
  upgradeBusiness: (ownedId: string) => string | null;
  hireEmployee: (id: string) => string | null;
  fireEmployee: (hiredId: string) => void;
  assignEmployee: (hiredId: string, businessOwnedId: string | null) => void;
  setBusinessDistrict: (ownedId: string, districtId: string) => string | null;
  employeeMoraleAction: (hiredId: string, action: EmployeeMoraleAction) => string | null;
  buyAsset: (id: string) => string | null;
  buyInvestment: (id: string, amount: number) => string | null;
  sellInvestment: (ownedId: string) => void;
  buildContact: (id: string) => string | null;
  unlockDistrict: (id: string) => string | null;
  inspectBusiness: (ownedId: string) => void;
  handleInspectionChoice: (choice: 'bribe' | 'comply' | 'fight') => void;
  launderMoney: (amount: number) => string | null;
  adminAddMoney: (amount: number) => void;
  adminSetHeat: (amount: number) => void;
  adminAddReputation: (amount: number) => void;
  adminAddDirtyCash: (amount: number) => void;
  adminSpawnRivalEvent: () => void;
  adminForceInspection: () => void;
  adminAdvanceDays: (days: number) => void;
  adminUnlockAllDistricts: () => void;
  submitHighScore: () => void;
  completeTutorialStep: (step: TutorialStep) => void;
  skipTutorial: () => void;
  saveToSlot: (id: string, label: string) => void;
  loadFromSlot: (id: string) => boolean;
  handleEventChoice: (choiceIndex: number) => void;
  dismissEvent: () => void;
  dismissMilestone: () => void;
  saveGame: () => void;
  loadGame: () => boolean;
  resetGame: () => void;
}

const INITIAL_CASH = 500;

function normalizeDistricts(districts: District[]) {
  return districts.map((d) => ({
    ...d,
    playerControl: d.playerControl ?? (d.unlocked ? 25 : 0),
    rivalControl: d.rivalControl ?? 0,
  }));
}

function normalizeBusinesses(businesses: OwnedBusiness[]) {
  return businesses.map((b) => ({
    ...b,
    districtId: b.districtId ?? b.unlockDistrict,
  }));
}

function normalizeEmployees(employees: HiredEmployee[]) {
  return employees.map((e) => ({
    ...e,
    morale: e.morale ?? e.loyalty,
    partner: e.partner ?? false,
  }));
}

function normalizeInvestments(investments: OwnedInvestment[]) {
  return investments.map((i) => ({
    ...i,
    history: i.history ?? [i.currentValue],
    dividendsEarned: i.dividendsEarned ?? 0,
  }));
}

function recalcDistrictControl(
  districts: District[],
  ownedBusinesses: OwnedBusiness[],
  rivalEmpire: RivalEmpire
) {
  return normalizeDistricts(districts).map((district) => {
    const localBizPower = ownedBusinesses
      .filter((b) => b.districtId === district.id)
      .reduce((sum, b) => sum + 7 + b.level * 4, district.unlocked ? 18 : 0);
    const rivalBase = rivalEmpire.controlledDistrictIds.includes(district.id) ? 35 + rivalEmpire.aggression * 0.25 : 0;
    const playerControl = clamp(localBizPower - rivalBase * 0.25, district.unlocked ? 5 : 0, 95);
    const rivalControl = clamp(rivalBase - localBizPower * 0.15, 0, 95);
    return { ...district, playerControl, rivalControl };
  });
}

function makeStateSnapshot(s: GameState, slot?: SaveSlot) {
  return {
    slot,
    cash: s.cash,
    netWorth: s.netWorth,
    reputation: s.reputation,
    policeHeat: s.policeHeat,
    stress: s.stress,
    legalRating: s.legalRating,
    undergroundInfluence: s.undergroundInfluence,
    daysPlayed: s.daysPlayed,
    archetype: s.archetype,
    ownedBusinesses: s.ownedBusinesses,
    hiredEmployees: s.hiredEmployees,
    ownedAssets: s.ownedAssets,
    ownedInvestments: s.ownedInvestments,
    contacts: s.contacts,
    districts: s.districts,
    dirtyCash: s.dirtyCash,
    rivalEmpire: s.rivalEmpire,
    tutorial: s.tutorial,
    eventLog: s.eventLog.slice(0, 50),
    completedMilestones: s.completedMilestones,
  };
}

function makeInitialState() {
  return {
    cash: INITIAL_CASH,
    netWorth: INITIAL_CASH,
    reputation: 5,
    policeHeat: 0,
    stress: 0,
    legalRating: 50,
    undergroundInfluence: 0,
    daysPlayed: 0,
    archetype: 'Street Hustler',
    ownedBusinesses: [] as OwnedBusiness[],
    hiredEmployees: [] as HiredEmployee[],
    ownedAssets: [] as OwnedAsset[],
    ownedInvestments: [] as OwnedInvestment[],
    contacts: CONTACTS.map((c) => ({ ...c })),
    districts: normalizeDistricts(DISTRICTS.map((d) => ({ ...d }))),
    dirtyCash: 0,
    rivalEmpire: {
      name: 'Crown & Ledger',
      cash: 15000,
      aggression: 45,
      reputation: 20,
      controlledDistrictIds: ['industrial'],
      lastMoveDay: 0,
    } as RivalEmpire,
    highScores: loadScores<HighScore>(),
    saveSlots: listSlots<SaveSlot>().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    tutorial: {
      active: true,
      step: 'buy-business' as TutorialStep,
      completedSteps: [] as TutorialStep[],
    },
    dailyIncome: 0,
    dailyExpenses: 0,
    eventLog: [] as EventLogEntry[],
    pendingEvent: null as GameEvent | null,
    pendingInspection: null as InspectionEvent | null,
    pendingMilestone: null as Milestone | null,
    completedMilestones: [] as string[],
    isGameOver: false,
    gameOverReason: '',
  };
}

function checkMilestones(
  state: ReturnType<typeof makeInitialState> & { completedMilestones: string[] },
  set: (partial: Partial<GameState>) => void
) {
  const checkState: MilestoneCheckState = {
    cash: state.cash,
    netWorth: state.netWorth,
    daysPlayed: state.daysPlayed,
    ownedBusinesses: state.ownedBusinesses,
    hiredEmployees: state.hiredEmployees,
    ownedAssets: state.ownedAssets,
    ownedInvestments: state.ownedInvestments,
    contacts: state.contacts,
    unlockedDistricts: state.districts.filter((d) => d.unlocked).map((d) => d.id),
    reputation: state.reputation,
    policeHeat: state.policeHeat,
    completedMilestones: state.completedMilestones,
  };

  for (const m of MILESTONES) {
    if (!state.completedMilestones.includes(m.id) && m.check(checkState)) {
      const fallbackRewards: Record<string, { cashDelta?: number; reputationDelta?: number; heatDelta?: number; description: string }> = {
        'first-business': { reputationDelta: 2, description: '+2 reputation' },
        'first-employee': { cashDelta: 500, description: '$500 hiring rebate' },
        'second-district': { reputationDelta: 5, heatDelta: -3, description: '+5 reputation, -3 heat' },
        'net-worth-1m': { reputationDelta: 15, description: '+15 reputation' },
      };
      const reward = m.reward ?? fallbackRewards[m.id];
      set({
        completedMilestones: [...state.completedMilestones, m.id],
        cash: clamp(state.cash + (reward?.cashDelta ?? 0), 0, Number.MAX_SAFE_INTEGER),
        reputation: clamp(state.reputation + (reward?.reputationDelta ?? 0), 0, 200),
        policeHeat: clamp(state.policeHeat + (reward?.heatDelta ?? 0), 0, 100),
        pendingMilestone: m,
        eventLog: [
          {
            day: state.daysPlayed,
            title: m.title,
            description: reward ? `${m.description} Reward: ${reward.description}` : m.description,
            type: 'milestone',
            icon: m.icon,
          },
          ...state.eventLog,
        ],
      });
      return; // show one at a time
    }
  }
}

export const useGameStore = create<GameState>((set, get) => ({
  ...makeInitialState(),

  nextDay: () => {
    const s = get();
    if (s.isGameOver || s.pendingEvent || s.pendingInspection || s.pendingMilestone) return;

    const unlockedIds = s.districts.filter((d) => d.unlocked).map((d) => d.id);
    const districtDemand =
      s.districts
        .filter((d) => unlockedIds.includes(d.id))
        .reduce((sum, d) => sum + d.customerDemand, 0) / unlockedIds.length;
    const turfPressure = s.ownedBusinesses.length === 0
      ? 1
      : s.ownedBusinesses.reduce((sum, biz) => {
          const district = s.districts.find((d) => d.id === biz.districtId);
          if (!district) return sum + 1;
          return sum + clamp(1 + (district.playerControl ?? 0) / 250 - (district.rivalControl ?? 0) / 180, 0.55, 1.45);
        }, 0) / s.ownedBusinesses.length;

    const supplierBoost = s.contacts
      .filter((c) => c.type === 'supplier')
      .reduce((sum, c) => sum + Math.floor(c.relationship / 25) * 0.03, 0);
    const lawyerContactReduction = s.contacts
      .filter((c) => c.type === 'lawyer')
      .reduce((sum, c) => sum + Math.floor(c.relationship / 20), 0);
    const politicianShield = s.contacts
      .filter((c) => c.type === 'politician')
      .reduce((sum, c) => sum + Math.floor(c.relationship / 25), 0);

    // ── income
    let income = calcDailyIncome(
      s.ownedBusinesses, s.hiredEmployees, s.ownedAssets, districtDemand
    );
    income *= (1 + supplierBoost) * turfPressure;
    const expenses = calcDailyExpenses(s.ownedBusinesses, s.hiredEmployees);
    const net = income - expenses;
    const illegalIncome = s.ownedBusinesses
      .filter((b) => b.category === 'illegal')
      .reduce((sum, b) => sum + b.baseIncome * calcLevelMultiplier(b.level), 0);

    // ── heat from businesses
    let heatDelta = 0;
    s.ownedBusinesses.forEach((biz) => {
      const riskReduction = calcBusinessRiskReduction(biz, s.hiredEmployees);
      const effectiveHeat = Math.max(0, biz.heatGain - riskReduction * 0.05);
      heatDelta += effectiveHeat;

      // per-business risk roll
      const effectiveRisk = Math.max(0, biz.risk - riskReduction) / 100;
      if (Math.random() < effectiveRisk * 0.5) {
        income -= biz.baseIncome * 0.2;
      }
    });

    // ── lawyer heat reduction
    const lawyerHeatReduction = s.hiredEmployees.reduce(
      (sum, e) => sum + e.heatReduction, 0
    );
    heatDelta = Math.max(
      -lawyerHeatReduction - lawyerContactReduction,
      heatDelta - lawyerHeatReduction - lawyerContactReduction
    );

    // ── rep from businesses
    const repDelta = s.ownedBusinesses.reduce(
      (sum, b) => sum + b.reputationGain, 0
    );

    // ── asset heat modifier
    const assetHeatMod = s.ownedAssets.reduce((sum, a) => sum + a.heatModifier, 0);
    const assetRepBoost = s.ownedAssets.reduce((sum, a) => sum + a.reputationBoost, 0) * 0.02;

    const newDay = s.daysPlayed + 1;
    const investmentEvents: EventLogEntry[] = [];
    let dividendCash = 0;
    const newInvestments = s.ownedInvestments.map((inv) => {
      const swing = inv.expectedDailyReturn + (Math.random() * 2 - 1) * inv.volatility;
      const crashOrBoom = Math.random() < (inv.risk === 'high' ? 0.08 : inv.risk === 'medium' ? 0.04 : 0.02)
        ? (Math.random() > 0.5 ? inv.volatility * 2.4 : -inv.volatility * 2.8)
        : 0;
      const currentValue = Math.max(0, inv.currentValue * (1 + swing + crashOrBoom));
      const dividend = inv.risk === 'low' ? currentValue * 0.0008 : inv.risk === 'medium' ? currentValue * 0.0012 : 0;
      dividendCash += dividend;
      if (Math.abs(swing) > inv.volatility * 0.75) {
        investmentEvents.push({
          day: newDay,
          title: 'Market movement',
          description: `${inv.name} ${swing >= 0 ? 'rose' : 'fell'} ${(Math.abs(swing) * 100).toFixed(1)}%.`,
          type: 'neutral',
          icon: '$',
        });
      }
      return {
        ...inv,
        currentValue,
        dividendsEarned: (inv.dividendsEarned ?? 0) + dividend,
        history: [...(inv.history ?? [inv.currentValue]).slice(-13), currentValue],
      };
    });

    const loyaltyEvents: EventLogEntry[] = [];
    let betrayedCashLoss = 0;
    const newEmployees = s.hiredEmployees
      .map((emp) => {
        const assigned = Boolean(emp.assignedBusinessId);
        const loyalty = clamp(emp.loyalty - (assigned ? 1 : 2) + (s.cash > expenses * 7 ? 0.5 : 0), 0, 100);
        if (loyalty <= 8 && Math.random() < 0.18) {
          betrayedCashLoss += Math.min(5000, s.cash * 0.08);
          loyaltyEvents.push({
            day: newDay,
            title: `${emp.name} betrayed you`,
            description: 'Low loyalty caused a leak, theft, and reputation damage.',
            type: 'negative',
            icon: emp.icon,
          });
          return { ...emp, loyalty: 0 };
        }
        if (loyalty >= 95 && emp.loyalty < 95) {
          loyaltyEvents.push({
            day: newDay,
            title: `${emp.name} became partner material`,
            description: 'Exceptional loyalty is creating partner-level upside.',
            type: 'positive',
            icon: emp.icon,
          });
        }
        return { ...emp, loyalty };
      })
      .filter((emp) => emp.loyalty > 0);

    let newRival = { ...s.rivalEmpire };
    const rivalEvents: EventLogEntry[] = [];
    let conflictCashLoss = 0;
    if (newDay - s.rivalEmpire.lastMoveDay >= Math.max(3, 6 - politicianShield)) {
      const target = s.districts.find((d) => !s.rivalEmpire.controlledDistrictIds.includes(d.id));
      if (target) {
        newRival = {
          ...s.rivalEmpire,
          cash: s.rivalEmpire.cash + 2500 + newDay * 150,
          reputation: s.rivalEmpire.reputation + 2,
          controlledDistrictIds: [...s.rivalEmpire.controlledDistrictIds, target.id],
          lastMoveDay: newDay,
        };
        rivalEvents.push({
          day: newDay,
          title: `Rival expanded into ${target.name}`,
          description: 'Crown & Ledger is claiming territory. Shared districts increase confrontation risk.',
          type: 'negative',
          icon: 'R',
        });
      }
    }
    const contestedDistrict = s.districts.find((d) => d.unlocked && (d.rivalControl ?? 0) > 35 && (d.playerControl ?? 0) > 25);
    if (contestedDistrict && Math.random() < 0.2) {
      conflictCashLoss = Math.min(newDay * 120, Math.max(0, s.cash * 0.06));
      rivalEvents.push({
        day: newDay,
        title: `Turf pressure in ${contestedDistrict.name}`,
        description: 'Your rival leaned on suppliers and customers. Local businesses lost revenue.',
        type: 'negative',
        icon: 'R',
      });
    }

    const newCash = s.cash + net + dividendCash - betrayedCashLoss - conflictCashLoss;
    const newHeat = clamp(s.policeHeat + heatDelta + assetHeatMod * 0.3, 0, 100);
    const newRep = clamp(s.reputation + repDelta + assetRepBoost, 0, 200);
    const hasIllegal = s.ownedBusinesses.some((b) => b.category === 'illegal');
    const hasLegal = s.ownedBusinesses.some((b) => b.category === 'legal');

    const newNetWorth = calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, newInvestments);
    const newArchetype = calcArchetype(s.ownedBusinesses, newRep, newHeat);

    // ── legal/underground ratings
    const legalBiz = s.ownedBusinesses.filter((b) => b.category === 'legal').length;
    const illegalBiz = s.ownedBusinesses.filter((b) => b.category === 'illegal').length;
    const total = s.ownedBusinesses.length || 1;
    const newLegalRating = clamp(50 + (legalBiz / total) * 50 - (illegalBiz / total) * 50, 0, 100);
    const newUnderground = clamp((illegalBiz / total) * 100, 0, 100);

    // ── stress: rises with heat, falls with legal businesses
    const stressDelta = newHeat * 0.05 - legalBiz * 0.5;
    const newStress = clamp(s.stress + stressDelta, 0, 100);

    // ── game over check
    if (newCash <= 0 && s.ownedBusinesses.length === 0) {
      set({
        cash: 0, netWorth: 0, daysPlayed: newDay, isGameOver: true,
        gameOverReason: 'You ran out of cash with no businesses left. Game over.',
      });
      return;
    }

    // ── major investigation at 100 heat
    if (newHeat >= 100 && hasIllegal) {
      const fine = Math.min(newCash * 0.3, 20000);
      set({
        cash: newCash - fine,
        policeHeat: 70,
        reputation: Math.max(0, newRep - 20),
        stress: 100,
        daysPlayed: newDay,
        netWorth: newNetWorth,
        dailyIncome: income,
        dailyExpenses: expenses,
        pendingEvent: {
          id: 'major-investigation',
          title: '🚨 MAJOR INVESTIGATION',
          description: `Authorities raided your operations. You paid ${fmt(fine)} in fines and settlements. Your heat has been reduced but your reputation took a serious hit. Keep a lower profile.`,
          type: 'investigation',
          icon: '🚨',
          weight: 0,
          effect: {},
        },
        eventLog: [
          {
            day: newDay,
            title: 'MAJOR INVESTIGATION',
            description: `Raided! Paid ${fmt(fine)} in fines. Heat reduced to 70.`,
            type: 'investigation',
            icon: '🚨',
          },
          ...s.eventLog,
        ],
      });
      return;
    }

    // ── random event roll
    const event = rollEvent(hasIllegal, hasLegal, newDay, GAME_EVENTS);

    const newState = {
      cash: newCash,
      netWorth: newNetWorth,
      reputation: newRep,
      policeHeat: newHeat,
      stress: newStress,
      legalRating: newLegalRating,
      undergroundInfluence: newUnderground,
      daysPlayed: newDay,
      archetype: newArchetype,
      dailyIncome: income,
      dailyExpenses: expenses,
      ownedInvestments: newInvestments,
      hiredEmployees: newEmployees,
      dirtyCash: clamp(s.dirtyCash + illegalIncome * 0.35 - Math.max(0, -net), 0, Math.max(0, newCash)),
      rivalEmpire: newRival,
      districts: recalcDistrictControl(s.districts, s.ownedBusinesses, newRival),
      tutorial: s.tutorial.active && s.tutorial.step === 'advance-day'
        ? { active: true, step: 'check-heat' as TutorialStep, completedSteps: [...s.tutorial.completedSteps, 'advance-day' as TutorialStep] }
        : s.tutorial,
      pendingEvent: null as GameEvent | null,
      eventLog: [
        ...loyaltyEvents,
        ...rivalEvents,
        ...investmentEvents,
        ...s.eventLog,
      ].slice(0, 100),
    };

    if (event && !event.choices) {
      // auto-apply event effect
      const eff = event.effect!;
      let cashResult = newCash + (eff.cashDelta ?? 0);
      if (eff.cashMultiplier) cashResult = newCash * eff.cashMultiplier;
      newState.cash = cashResult;
      newState.netWorth = calcNetWorth(cashResult, s.ownedBusinesses, s.ownedAssets, newInvestments);
      newState.reputation = clamp(newRep + (eff.reputationDelta ?? 0), 0, 200);
      newState.policeHeat = clamp(newHeat + (eff.heatDelta ?? 0), 0, 100);
      newState.stress = clamp(newStress + (eff.stressDelta ?? 0), 0, 100);

      newState.eventLog = [
        {
          day: newDay,
          title: event.title,
          description: eff.message ?? event.description,
          type: (event.type === 'positive' ? 'positive' : 'negative') as 'positive' | 'negative',
          icon: event.icon,
        },
        ...newState.eventLog,
      ].slice(0, 100);
    } else if (event && event.choices) {
      newState.pendingEvent = event;
      newState.eventLog = newState.eventLog;
    } else {
      newState.eventLog = newState.eventLog.slice(0, 100);
    }

    set(newState);

    // milestone check after state update
    const nextS = { ...get(), ...newState };
    checkMilestones(nextS as ReturnType<typeof makeInitialState> & { completedMilestones: string[] }, set);
  },

  buyBusiness: (id: string, districtId?: string) => {
    const s = get();
    const template = BUSINESSES.find((b) => b.id === id);
    if (!template) return 'Business not found.';
    if (s.cash < template.cost) return `Not enough cash. Need ${fmt(template.cost)}.`;
    const selectedDistrict = s.districts.find((d) => d.id === (districtId ?? template.unlockDistrict));
    if (!selectedDistrict?.unlocked) return 'That district is not unlocked.';

    const owned: OwnedBusiness = {
      ...template,
      ownedId: `${id}-${Date.now()}`,
      level: 1,
      assignedEmployeeIds: [],
      districtId: selectedDistrict.id,
    };

    const newCash = s.cash - template.cost;
    const newOwned = [...s.ownedBusinesses, owned];
    const newNetWorth = calcNetWorth(newCash, newOwned, s.ownedAssets, s.ownedInvestments);
    const newHeat = clamp(s.policeHeat + (template.category === 'illegal' ? 5 : 0), 0, 100);

    set({
      cash: newCash,
      netWorth: newNetWorth,
      policeHeat: newHeat,
      ownedBusinesses: newOwned,
      districts: recalcDistrictControl(s.districts, newOwned, s.rivalEmpire),
      tutorial: s.tutorial.active && s.tutorial.step === 'buy-business'
        ? { active: true, step: 'hire-staff', completedSteps: [...s.tutorial.completedSteps, 'buy-business'] }
        : s.tutorial,
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Bought: ${template.name}`,
          description: `Paid ${fmt(template.cost)}. ${template.name} opened in ${selectedDistrict.name}.`,
          type: 'neutral',
          icon: template.icon,
        },
        ...s.eventLog,
      ],
    });

    const nextS = get();
    checkMilestones(nextS as ReturnType<typeof makeInitialState> & { completedMilestones: string[] }, set);
    return null;
  },

  sellBusiness: (ownedId: string) => {
    const s = get();
    const biz = s.ownedBusinesses.find((b) => b.ownedId === ownedId);
    if (!biz) return;
    const sellPrice = Math.floor(biz.cost * calcLevelMultiplier(biz.level) * 0.5);
    const newOwned = s.ownedBusinesses.filter((b) => b.ownedId !== ownedId);
    const newCash = s.cash + sellPrice;
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, newOwned, s.ownedAssets, s.ownedInvestments),
      ownedBusinesses: newOwned,
      districts: recalcDistrictControl(s.districts, newOwned, s.rivalEmpire),
      hiredEmployees: s.hiredEmployees.map((e) =>
        e.assignedBusinessId === ownedId ? { ...e, assignedBusinessId: null } : e
      ),
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Sold: ${biz.name}`,
          description: `Received ${fmt(sellPrice)} from the sale.`,
          type: 'neutral',
          icon: biz.icon,
        },
        ...s.eventLog,
      ],
    });
  },

  upgradeBusiness: (ownedId: string) => {
    const s = get();
    const biz = s.ownedBusinesses.find((b) => b.ownedId === ownedId);
    if (!biz) return 'Business not found.';
    if (biz.level >= biz.maxLevel) return 'Already at max level.';
    const cost = calcUpgradeCost(biz);
    if (s.cash < cost) return `Not enough cash. Need ${fmt(cost)}.`;

    const newCash = s.cash - cost;
    const newOwned = s.ownedBusinesses.map((b) =>
      b.ownedId === ownedId ? { ...b, level: b.level + 1 } : b
    );
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, newOwned, s.ownedAssets, s.ownedInvestments),
      ownedBusinesses: newOwned,
      districts: recalcDistrictControl(s.districts, newOwned, s.rivalEmpire),
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Upgraded: ${biz.name}`,
          description: `Now Level ${biz.level + 1}. Daily income increased.`,
          type: 'positive',
          icon: '⬆️',
        },
        ...s.eventLog,
      ],
    });
    return null;
  },

  hireEmployee: (id: string) => {
    const s = get();
    const template = EMPLOYEES.find((e) => e.id === id);
    if (!template) return 'Employee not found.';
    if (s.reputation < template.unlockLevel) return `Need ${template.unlockLevel} reputation to hire this person.`;
    const hireCost = template.salary * 3;
    if (s.cash < hireCost) return `Need ${fmt(hireCost)} to hire (3 days salary upfront).`;

    const hired: HiredEmployee = {
      ...template,
      hiredId: `${id}-${Date.now()}`,
      loyalty: template.loyaltyBase,
      morale: template.loyaltyBase,
      partner: false,
      assignedBusinessId: null,
    };
    const newCash = s.cash - hireCost;
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      hiredEmployees: [...s.hiredEmployees, hired],
      tutorial: s.tutorial.active && s.tutorial.step === 'hire-staff'
        ? { active: true, step: 'advance-day', completedSteps: [...s.tutorial.completedSteps, 'hire-staff'] }
        : s.tutorial,
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Hired: ${template.name}`,
          description: `${template.icon} ${template.name} joined your team.`,
          type: 'positive',
          icon: template.icon,
        },
        ...s.eventLog,
      ],
    });
    const nextS = get();
    checkMilestones(nextS as ReturnType<typeof makeInitialState> & { completedMilestones: string[] }, set);
    return null;
  },

  fireEmployee: (hiredId: string) => {
    const s = get();
    const emp = s.hiredEmployees.find((e) => e.hiredId === hiredId);
    if (!emp) return;
    set({
      hiredEmployees: s.hiredEmployees.filter((e) => e.hiredId !== hiredId),
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Fired: ${emp.name}`,
          description: `${emp.name} is no longer on the payroll.`,
          type: 'neutral',
          icon: '👋',
        },
        ...s.eventLog,
      ],
    });
  },

  assignEmployee: (hiredId: string, businessOwnedId: string | null) => {
    set((s) => ({
      hiredEmployees: s.hiredEmployees.map((e) =>
        e.hiredId === hiredId ? { ...e, assignedBusinessId: businessOwnedId } : e
      ),
    }));
  },

  setBusinessDistrict: (ownedId: string, districtId: string) => {
    const s = get();
    const district = s.districts.find((d) => d.id === districtId);
    if (!district?.unlocked) return 'District is locked.';
    const biz = s.ownedBusinesses.find((b) => b.ownedId === ownedId);
    if (!biz) return 'Business not found.';
    const moveCost = Math.floor(biz.cost * 0.08);
    if (s.cash < moveCost) return `Need ${fmt(moveCost)} to relocate.`;
    const newCash = s.cash - moveCost;
    const ownedBusinesses = s.ownedBusinesses.map((b) =>
      b.ownedId === ownedId ? { ...b, districtId } : b
    );
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      ownedBusinesses,
      districts: recalcDistrictControl(s.districts, ownedBusinesses, s.rivalEmpire),
      eventLog: [{
        day: s.daysPlayed,
        title: `Relocated: ${biz.name}`,
        description: `Moved operations to ${district.name}.`,
        type: 'neutral',
        icon: 'T',
      }, ...s.eventLog],
    });
    return null;
  },

  employeeMoraleAction: (hiredId: string, action: EmployeeMoraleAction) => {
    const s = get();
    const emp = s.hiredEmployees.find((e) => e.hiredId === hiredId);
    if (!emp) return 'Employee not found.';
    const configs: Record<EmployeeMoraleAction, { cost: number; loyalty: number; morale: number; rep?: number; heat?: number; partner?: boolean }> = {
      bonus: { cost: emp.salary * 2, loyalty: 8, morale: 10 },
      train: { cost: emp.salary * 3, loyalty: 3, morale: 6, rep: 1 },
      promote: { cost: emp.salary * 6, loyalty: 18, morale: 15, partner: true },
      vacation: { cost: emp.salary, loyalty: 4, morale: 18 },
      intimidate: { cost: 0, loyalty: -14, morale: -18, heat: 3 },
    };
    const config = configs[action];
    if (config.partner && emp.loyalty < 90) return 'Only very loyal employees can become partners.';
    if (s.cash < config.cost) return `Need ${fmt(config.cost)}.`;
    const newCash = s.cash - config.cost;
    const hiredEmployees = s.hiredEmployees.map((e) =>
      e.hiredId === hiredId
        ? {
            ...e,
            loyalty: clamp(e.loyalty + config.loyalty, 0, 100),
            morale: clamp(e.morale + config.morale, 0, 100),
            partner: e.partner || Boolean(config.partner),
            profitBoost: config.partner ? e.profitBoost + 8 : action === 'train' ? e.profitBoost + 2 : e.profitBoost,
            riskReduction: action === 'train' ? e.riskReduction + 1 : e.riskReduction,
          }
        : e
    );
    set({
      cash: newCash,
      hiredEmployees,
      reputation: clamp(s.reputation + (config.rep ?? 0), 0, 200),
      policeHeat: clamp(s.policeHeat + (config.heat ?? 0), 0, 100),
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      eventLog: [{
        day: s.daysPlayed,
        title: `${emp.name}: ${action}`,
        description: config.partner ? 'They now hold partner equity and stronger operational upside.' : 'Morale and loyalty shifted.',
        type: action === 'intimidate' ? 'negative' : 'positive',
        icon: 'E',
      }, ...s.eventLog],
    });
    return null;
  },

  buyAsset: (id: string) => {
    const s = get();
    const template = ASSETS.find((a) => a.id === id);
    if (!template) return 'Asset not found.';
    if (s.cash < template.cost) return `Not enough cash. Need ${fmt(template.cost)}.`;
    if (s.ownedAssets.some((a) => a.id === id)) return 'You already own this asset.';

    const asset: OwnedAsset = {
      ...template,
      ownedId: `${id}-${Date.now()}`,
      purchasedDay: s.daysPlayed,
    };
    const newCash = s.cash - template.cost;
    const newAssets = [...s.ownedAssets, asset];
    const repBoost = s.reputation + template.reputationBoost;
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, newAssets, s.ownedInvestments),
      ownedAssets: newAssets,
      reputation: clamp(repBoost, 0, 200),
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Purchased: ${template.name}`,
          description: `${template.icon} ${template.name} added to your assets.`,
          type: 'positive',
          icon: template.icon,
        },
        ...s.eventLog,
      ],
    });
    const nextS = get();
    checkMilestones(nextS as ReturnType<typeof makeInitialState> & { completedMilestones: string[] }, set);
    return null;
  },

  buyInvestment: (id: string, amount: number) => {
    const s = get();
    const product = INVESTMENTS.find((i) => i.id === id);
    if (!product) return 'Investment not found.';
    if (amount < product.minBuy) return `Minimum buy is ${fmt(product.minBuy)}.`;
    const cleanCash = Math.max(0, s.cash - s.dirtyCash);
    if (cleanCash < amount) return `Need ${fmt(amount)} clean cash. Launder dirty cash first.`;

    const owned: OwnedInvestment = {
      ...product,
      ownedId: `${id}-${Date.now()}`,
      units: amount,
      principal: amount,
      currentValue: amount,
      history: [amount],
      dividendsEarned: 0,
      purchasedDay: s.daysPlayed,
    };
    const newCash = s.cash - amount;
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, [...s.ownedInvestments, owned]),
      ownedInvestments: [...s.ownedInvestments, owned],
      eventLog: [{
        day: s.daysPlayed,
        title: `Invested: ${product.name}`,
        description: `Put ${fmt(amount)} into a ${product.risk}-risk passive investment.`,
        type: 'neutral',
        icon: '$',
      }, ...s.eventLog],
    });
    return null;
  },

  sellInvestment: (ownedId: string) => {
    const s = get();
    const inv = s.ownedInvestments.find((i) => i.ownedId === ownedId);
    if (!inv) return;
    const newInvestments = s.ownedInvestments.filter((i) => i.ownedId !== ownedId);
    const newCash = s.cash + inv.currentValue;
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, newInvestments),
      ownedInvestments: newInvestments,
      eventLog: [{
        day: s.daysPlayed,
        title: `Sold: ${inv.name}`,
        description: `Closed position for ${fmt(inv.currentValue)}.`,
        type: inv.currentValue >= inv.principal ? 'positive' : 'negative',
        icon: '$',
      }, ...s.eventLog],
    });
  },

  buildContact: (id: string) => {
    const s = get();
    const contact = s.contacts.find((c) => c.id === id);
    if (!contact) return 'Contact not found.';
    if (s.cash < contact.costPerMeet) return `Need ${fmt(contact.costPerMeet)}.`;
    const gain = 8 + contact.influence;
    const newCash = s.cash - contact.costPerMeet;
    const contacts = s.contacts.map((c) =>
      c.id === id ? { ...c, relationship: clamp(c.relationship + gain, 0, 100) } : c
    );
    set({
      cash: newCash,
      contacts,
      reputation: clamp(s.reputation + 1, 0, 200),
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      eventLog: [{
        day: s.daysPlayed,
        title: `Met with ${contact.name}`,
        description: `${contact.perk} Relationship improved by ${gain}.`,
        type: 'positive',
        icon: 'C',
      }, ...s.eventLog],
    });
    return null;
  },

  unlockDistrict: (id: string) => {
    const s = get();
    const district = s.districts.find((d) => d.id === id);
    if (!district) return 'District not found.';
    if (district.unlocked) return 'Already unlocked.';
    if (s.cash < district.unlockCost) return `Need ${fmt(district.unlockCost)} to unlock this district.`;

    const newCash = s.cash - district.unlockCost;
    const newDistricts = s.districts.map((d) =>
      d.id === id ? { ...d, unlocked: true } : d
    );
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      districts: newDistricts,
      eventLog: [
        {
          day: s.daysPlayed,
          title: `Unlocked: ${district.name}`,
          description: `${district.icon} ${district.name} is now open for operations.`,
          type: 'positive',
          icon: district.icon,
        },
        ...s.eventLog,
      ],
    });
    const nextS = get();
    checkMilestones(nextS as ReturnType<typeof makeInitialState> & { completedMilestones: string[] }, set);
    return null;
  },

  inspectBusiness: (ownedId: string) => {
    const s = get();
    const biz = s.ownedBusinesses.find((b) => b.ownedId === ownedId);
    if (!biz) return;
    const lawyerDiscount = s.contacts
      .filter((c) => c.type === 'lawyer')
      .reduce((sum, c) => sum + Math.floor(c.relationship / 25) * 0.08, 0);
    const severity = clamp(biz.risk + biz.heatGain * 5 + (biz.category === 'illegal' ? 20 : 0), 5, 95);
    const bribeCost = Math.floor((biz.baseIncome * (0.8 + severity / 100)) * (1 - Math.min(0.45, lawyerDiscount)));
    set({
      pendingInspection: {
        businessOwnedId: ownedId,
        title: `Inspection: ${biz.name}`,
        description: `Inspectors found irregularities. Severity ${Math.floor(severity)}%.`,
        severity,
        bribeCost,
      },
    });
  },

  handleInspectionChoice: (choice) => {
    const s = get();
    const inspection = s.pendingInspection;
    if (!inspection) return;
    const biz = s.ownedBusinesses.find((b) => b.ownedId === inspection.businessOwnedId);
    if (!biz) return set({ pendingInspection: null });

    if (choice === 'bribe' && s.cash < inspection.bribeCost) return;

    const cashDelta =
      choice === 'bribe' ? -inspection.bribeCost :
      choice === 'comply' ? -Math.floor(inspection.bribeCost * 1.4) :
      -Math.floor(inspection.bribeCost * 0.25);
    const heatDelta =
      choice === 'bribe' ? -8 :
      choice === 'comply' ? -14 :
      Math.floor(inspection.severity * 0.25);
    const repDelta = choice === 'fight' ? -3 : choice === 'comply' ? 2 : -1;
    const newCash = Math.max(0, s.cash + cashDelta);

    set({
      cash: newCash,
      policeHeat: clamp(s.policeHeat + heatDelta, 0, 100),
      reputation: clamp(s.reputation + repDelta, 0, 200),
      stress: clamp(s.stress + (choice === 'fight' ? 8 : 2), 0, 100),
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      pendingInspection: null,
      eventLog: [{
        day: s.daysPlayed,
        title: `Inspection resolved: ${biz.name}`,
        description: `You chose to ${choice}. Cash ${fmt(cashDelta)}, heat ${heatDelta >= 0 ? '+' : ''}${heatDelta}.`,
        type: choice === 'fight' ? 'negative' : 'neutral',
        icon: 'I',
      }, ...s.eventLog],
    });
  },

  launderMoney: (amount: number) => {
    const s = get();
    if (amount <= 0) return 'Enter an amount above zero.';
    const greyCapacity = s.ownedBusinesses
      .filter((b) => b.category === 'grey')
      .reduce((sum, b) => {
        const district = s.districts.find((d) => d.id === b.districtId);
        const controlBoost = district ? clamp(0.5 + (district.playerControl ?? 0) / 100, 0.5, 1.4) : 1;
        return sum + b.baseIncome * b.level * 0.6 * controlBoost;
      }, 0);
    if (greyCapacity <= 0) return 'You need a grey business to run shell-company laundering.';
    const cleanAmount = Math.min(amount, s.dirtyCash, greyCapacity);
    if (cleanAmount <= 0) return 'No dirty cash available.';
    const fee = Math.floor(cleanAmount * 0.12);
    if (s.cash < fee) return `Need ${fmt(fee)} in fees.`;
    const newCash = s.cash - fee;
    set({
      cash: newCash,
      dirtyCash: Math.max(0, s.dirtyCash - cleanAmount),
      tutorial: s.tutorial.active && s.tutorial.step === 'launder-cash'
        ? { active: false, step: 'done', completedSteps: [...s.tutorial.completedSteps, 'launder-cash', 'done'] }
        : s.tutorial,
      policeHeat: clamp(s.policeHeat + cleanAmount / 10000, 0, 100),
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      eventLog: [{
        day: s.daysPlayed,
        title: 'Money laundered',
        description: `Converted ${fmt(cleanAmount)} through grey businesses for ${fmt(fee)} in fees.`,
        type: 'neutral',
        icon: '$',
      }, ...s.eventLog],
    });
    return null;
  },

  adminAddMoney: (amount: number) => {
    const s = get();
    const newCash = Math.max(0, s.cash + amount);
    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
    });
  },

  adminSetHeat: (amount: number) => set({ policeHeat: clamp(amount, 0, 100) }),

  adminAddReputation: (amount: number) => set((s) => ({
    reputation: clamp(s.reputation + amount, 0, 200),
  })),

  adminAddDirtyCash: (amount: number) => set((s) => ({
    cash: Math.max(0, s.cash + amount),
    dirtyCash: clamp(s.dirtyCash + amount, 0, Number.MAX_SAFE_INTEGER),
    netWorth: calcNetWorth(s.cash + amount, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
  })),

  adminSpawnRivalEvent: () => {
    const s = get();
    const target = s.districts.find((d) => !s.rivalEmpire.controlledDistrictIds.includes(d.id)) ?? s.districts[0];
    if (!target) return;
    const rivalEmpire = {
      ...s.rivalEmpire,
      controlledDistrictIds: Array.from(new Set([...s.rivalEmpire.controlledDistrictIds, target.id])),
      lastMoveDay: s.daysPlayed,
      reputation: s.rivalEmpire.reputation + 3,
    };
    set({
      rivalEmpire,
      districts: recalcDistrictControl(s.districts, s.ownedBusinesses, rivalEmpire),
      eventLog: [{
        day: s.daysPlayed,
        title: `Admin: rival moved into ${target.name}`,
        description: 'Forced rival expansion event.',
        type: 'negative',
        icon: 'R',
      }, ...s.eventLog],
    });
  },

  adminForceInspection: () => {
    const s = get();
    const target = s.ownedBusinesses[0];
    if (target) get().inspectBusiness(target.ownedId);
  },

  adminAdvanceDays: (days: number) => {
    for (let i = 0; i < days; i += 1) {
      const state = get();
      if (state.pendingEvent) set({ pendingEvent: null });
      if (state.pendingInspection) set({ pendingInspection: null });
      if (state.pendingMilestone) set({ pendingMilestone: null });
      get().nextDay();
    }
  },

  adminUnlockAllDistricts: () => set((s) => ({
    districts: recalcDistrictControl(s.districts.map((d) => ({ ...d, unlocked: true })), s.ownedBusinesses, s.rivalEmpire),
  })),

  submitHighScore: () => {
    const s = get();
    const score: HighScore = {
      id: `${Date.now()}`,
      netWorth: s.netWorth,
      archetype: s.archetype,
      daysPlayed: s.daysPlayed,
      completedAt: new Date().toISOString(),
    };
    const highScores = [score, ...s.highScores]
      .sort((a, b) => b.netWorth - a.netWorth)
      .slice(0, 10);
    saveScores(highScores);
    set({ highScores });
  },

  completeTutorialStep: (step: TutorialStep) => {
    const s = get();
    if (!s.tutorial.active || s.tutorial.completedSteps.includes(step)) return;
    const order: TutorialStep[] = ['buy-business', 'hire-staff', 'advance-day', 'check-heat', 'launder-cash', 'done'];
    const nextStep = order[Math.min(order.indexOf(step) + 1, order.length - 1)];
    set({
      tutorial: {
        active: nextStep !== 'done',
        step: nextStep,
        completedSteps: [...s.tutorial.completedSteps, step],
      },
    });
  },

  skipTutorial: () => set((s) => ({
    tutorial: { ...s.tutorial, active: false, step: 'done', completedSteps: ['buy-business', 'hire-staff', 'advance-day', 'check-heat', 'launder-cash', 'done'] },
  })),

  saveToSlot: (id: string, label: string) => {
    const s = get();
    const slot: SaveSlot = {
      id,
      label,
      updatedAt: new Date().toISOString(),
      summary: `${fmt(s.netWorth)} - Day ${s.daysPlayed} - ${s.archetype}`,
    };
    saveSlot(id, makeStateSnapshot(s, slot));
    set({ saveSlots: listSlots<SaveSlot>().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) });
  },

  loadFromSlot: (id: string) => {
    const saved = loadSlot(id);
    if (!saved) return false;
    const base = makeInitialState();
    set({
      ...base,
      ...saved,
      ownedBusinesses: normalizeBusinesses((saved.ownedBusinesses as OwnedBusiness[]) ?? []),
      hiredEmployees: normalizeEmployees((saved.hiredEmployees as HiredEmployee[]) ?? []),
      ownedInvestments: normalizeInvestments((saved.ownedInvestments as OwnedInvestment[]) ?? []),
      districts: normalizeDistricts((saved.districts as District[]) ?? base.districts),
      pendingEvent: null,
      pendingInspection: null,
      pendingMilestone: null,
      saveSlots: listSlots<SaveSlot>().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      highScores: loadScores<HighScore>(),
    });
    return true;
  },

  handleEventChoice: (choiceIndex: number) => {
    const s = get();
    if (!s.pendingEvent?.choices) return;
    const choice = s.pendingEvent.choices[choiceIndex];
    if (!choice) return;

    const cost = choice.cost ?? 0;
    if (s.cash < cost) return;

    const eff = choice.effect;
    const newCash = s.cash - cost + (eff.cashDelta ?? 0);
    const newHeat = clamp(s.policeHeat + (eff.heatDelta ?? 0), 0, 100);
    const newRep = clamp(s.reputation + (eff.reputationDelta ?? 0), 0, 200);
    const newStress = clamp(s.stress + (eff.stressDelta ?? 0), 0, 100);

    set({
      cash: newCash,
      netWorth: calcNetWorth(newCash, s.ownedBusinesses, s.ownedAssets, s.ownedInvestments),
      policeHeat: newHeat,
      reputation: newRep,
      stress: newStress,
      pendingEvent: null,
      eventLog: [
        {
          day: s.daysPlayed,
          title: s.pendingEvent.title,
          description: `You chose: "${choice.label}"`,
          type: s.pendingEvent.type === 'positive' ? 'positive' : 'negative',
          icon: s.pendingEvent.icon,
        },
        ...s.eventLog,
      ],
    });
  },

  dismissEvent: () => set({ pendingEvent: null }),
  dismissMilestone: () => set({ pendingMilestone: null }),

  saveGame: () => {
    const s = get();
    saveToStorage(makeStateSnapshot(s));
  },

  loadGame: () => {
    const saved = loadFromStorage();
    if (!saved) return false;
    set({
      cash: (saved.cash as number) ?? INITIAL_CASH,
      netWorth: (saved.netWorth as number) ?? INITIAL_CASH,
      reputation: (saved.reputation as number) ?? 5,
      policeHeat: (saved.policeHeat as number) ?? 0,
      stress: (saved.stress as number) ?? 0,
      legalRating: (saved.legalRating as number) ?? 50,
      undergroundInfluence: (saved.undergroundInfluence as number) ?? 0,
      daysPlayed: (saved.daysPlayed as number) ?? 0,
      archetype: (saved.archetype as string) ?? 'Street Hustler',
      ownedBusinesses: normalizeBusinesses((saved.ownedBusinesses as OwnedBusiness[]) ?? []),
      hiredEmployees: normalizeEmployees((saved.hiredEmployees as HiredEmployee[]) ?? []),
      ownedAssets: (saved.ownedAssets as OwnedAsset[]) ?? [],
      ownedInvestments: normalizeInvestments((saved.ownedInvestments as OwnedInvestment[]) ?? []),
      contacts: (saved.contacts as Contact[]) ?? CONTACTS.map((c) => ({ ...c })),
      districts: normalizeDistricts((saved.districts as District[]) ?? DISTRICTS.map((d) => ({ ...d }))),
      dirtyCash: (saved.dirtyCash as number) ?? 0,
      rivalEmpire: (saved.rivalEmpire as RivalEmpire) ?? makeInitialState().rivalEmpire,
      highScores: loadScores<HighScore>(),
      saveSlots: listSlots<SaveSlot>().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      tutorial: (saved.tutorial as TutorialState) ?? makeInitialState().tutorial,
      eventLog: (saved.eventLog as EventLogEntry[]) ?? [],
      completedMilestones: (saved.completedMilestones as string[]) ?? [],
      pendingEvent: null,
      pendingInspection: null,
      pendingMilestone: null,
      isGameOver: false,
      gameOverReason: '',
    });
    return true;
  },

  resetGame: () => {
    clearStorage();
    set({ ...makeInitialState(), highScores: loadScores<HighScore>() });
  },
}));
