import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { fmt, calcUpgradeCost, calcLevelMultiplier, calcEmployeeEfficiency } from '../utils/gameLogic';
import type { LegalityType } from '../types';

const CATEGORY_COLORS: Record<LegalityType, string> = {
  legal: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  grey: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  illegal: 'text-red-400 bg-red-500/10 border-red-500/30',
};

export default function MyBusinesses() {
  const { ownedBusinesses, hiredEmployees, cash, districts, upgradeBusiness, sellBusiness, assignEmployee, inspectBusiness, setBusinessDistrict } = useGameStore();
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpgrade = (ownedId: string) => {
    const err = upgradeBusiness(ownedId);
    if (err) showToast(err, false);
    else showToast('Business upgraded!', true);
  };

  const handleSell = (ownedId: string, name: string) => {
    if (confirm(`Sell ${name}? You'll receive 50% of its current value.`)) {
      sellBusiness(ownedId);
      showToast(`${name} sold.`, true);
    }
  };

  const unassignedEmployees = hiredEmployees.filter((e) => !e.assignedBusinessId);

  if (ownedBusinesses.length === 0) {
    return (
      <div className="text-center py-24 text-slate-500">
        <div className="text-5xl mb-4">🏚️</div>
        <div className="text-lg font-semibold text-slate-400">No businesses yet</div>
        <div className="text-sm mt-2">Head to Business Shop to make your first purchase.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">My Businesses</h1>
        <p className="text-slate-500 text-sm">{ownedBusinesses.length} businesses · Upgrade to increase daily income</p>
      </div>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg
          ${toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.msg}
        </div>
      )}

      <div className="space-y-4">
        {ownedBusinesses.map((biz) => {
          const upgradeCost = calcUpgradeCost(biz);
          const canUpgrade = cash >= upgradeCost && biz.level < biz.maxLevel;
          const levelMult = calcLevelMultiplier(biz.level);
          const empEff = calcEmployeeEfficiency(biz, hiredEmployees);
          const realIncome = biz.baseIncome * levelMult * empEff;
          const realExpense = biz.baseExpense * levelMult;
          const dailyProfit = realIncome - realExpense;
          const assigned = hiredEmployees.filter((e) => e.assignedBusinessId === biz.ownedId);
          const isExpanded = expandedId === biz.ownedId;
          const district = districts.find((d) => d.id === biz.districtId);

          return (
            <div key={biz.ownedId} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl overflow-hidden card-hover">
              <div
                className="p-5 cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : biz.ownedId)}
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{biz.icon}</span>
                    <div>
                      <div className="font-bold text-white">{biz.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${CATEGORY_COLORS[biz.category]}`}>
                          {biz.category}
                        </span>
                        <span className="text-xs text-slate-400">Level {biz.level}/{biz.maxLevel}</span>
                        <span className="text-xs text-slate-500">👥 {assigned.length}/{biz.requiredEmployees}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Daily Profit</div>
                      <div className={`font-bold text-sm ${dailyProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {dailyProfit >= 0 ? '+' : ''}{fmt(dailyProfit)}
                      </div>
                    </div>
                    <div className="text-right hidden sm:block">
                      <div className="text-xs text-slate-500">Efficiency</div>
                      <div className={`font-bold text-sm ${empEff >= 1 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {Math.round(empEff * 100)}%
                      </div>
                    </div>
                    <span className="text-slate-500 text-sm">{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Level progress bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                    <span>Level {biz.level}</span>
                    <span>Max {biz.maxLevel}</span>
                  </div>
                  <div className="h-1.5 bg-[#1a1a30] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all"
                      style={{ width: `${(biz.level / biz.maxLevel) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="border-t border-[#1a1a30] p-5 space-y-4">
                  {/* Income breakdown */}
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="bg-black/20 rounded-xl p-3">
                      <div className="text-slate-500">Gross Income</div>
                      <div className="text-emerald-400 font-bold">{fmt(realIncome)}/day</div>
                    </div>
                    <div className="bg-black/20 rounded-xl p-3">
                      <div className="text-slate-500">Expenses</div>
                      <div className="text-red-400 font-bold">-{fmt(realExpense)}/day</div>
                    </div>
                    <div className="bg-black/20 rounded-xl p-3">
                      <div className="text-slate-500">Risk Level</div>
                      <div className={`font-bold ${biz.risk > 30 ? 'text-red-400' : biz.risk > 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {biz.risk}%
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500 mb-2 font-semibold uppercase tracking-wider">District</div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <select
                        value={biz.districtId}
                        onChange={(e) => {
                          const err = setBusinessDistrict(biz.ownedId, e.target.value);
                          if (err) showToast(err, false);
                        }}
                        className="bg-[#1a1a30] border border-[#2a2a40] text-slate-300 text-xs rounded-lg px-3 py-2"
                      >
                        {districts.filter((d) => d.unlocked).map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} - You {Math.floor(d.playerControl ?? 0)}% / Rival {Math.floor(d.rivalControl ?? 0)}%
                          </option>
                        ))}
                      </select>
                      <span className="text-xs text-slate-500">
                        Current: {district?.name ?? 'Unassigned'}
                      </span>
                    </div>
                  </div>

                  {/* Assigned employees */}
                  <div>
                    <div className="text-xs text-slate-500 mb-2 font-semibold uppercase tracking-wider">Assigned Staff</div>
                    {assigned.length === 0 ? (
                      <p className="text-xs text-slate-600">No employees assigned. Assign staff to boost efficiency.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {assigned.map((e) => (
                          <div key={e.hiredId} className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs">
                            <span>{e.icon}</span>
                            <span className="text-slate-300">{e.name}</span>
                            <button
                              onClick={() => assignEmployee(e.hiredId, null)}
                              className="text-slate-500 hover:text-red-400 ml-1 transition-colors"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {unassignedEmployees.length > 0 && (
                      <div className="mt-2">
                        <div className="text-[10px] text-slate-600 mb-1">Assign unassigned employee:</div>
                        <div className="flex flex-wrap gap-2">
                          {unassignedEmployees.map((e) => (
                            <button
                              key={e.hiredId}
                              onClick={() => assignEmployee(e.hiredId, biz.ownedId)}
                              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-400 hover:bg-amber-500/20 transition-colors"
                            >
                              + {e.icon} {e.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      onClick={() => handleUpgrade(biz.ownedId)}
                      disabled={!canUpgrade}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
                        ${biz.level >= biz.maxLevel
                          ? 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                          : canUpgrade
                            ? 'bg-amber-500 hover:bg-amber-400 text-black'
                            : 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                        }`}
                    >
                      {biz.level >= biz.maxLevel
                        ? '✅ Max Level'
                        : canUpgrade
                          ? `⬆️ Upgrade — ${fmt(upgradeCost)}`
                          : `⬆️ Need ${fmt(upgradeCost)}`
                      }
                    </button>
                    <button
                      onClick={() => handleSell(biz.ownedId, biz.name)}
                      className="px-4 py-2 rounded-xl text-sm font-semibold border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      Sell (50% value)
                    </button>
                    <button
                      onClick={() => inspectBusiness(biz.ownedId)}
                      className="px-4 py-2 rounded-xl text-sm font-semibold border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 transition-colors"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
