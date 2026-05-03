import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { EMPLOYEES } from '../data/employees';
import { fmt } from '../utils/gameLogic';

export default function EmployeePanel() {
  const { hiredEmployees, ownedBusinesses, reputation, cash, hireEmployee, fireEmployee, assignEmployee, employeeMoraleAction } = useGameStore();
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [tab, setTab] = useState<'hire' | 'team'>('team');

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleHire = (id: string) => {
    const err = hireEmployee(id);
    if (err) showToast(err, false);
    else showToast('Employee hired!', true);
  };

  const alreadyHiredCount = (id: string) => hiredEmployees.filter((e) => e.id === id).length;

  const dailySalaries = hiredEmployees.reduce((sum, e) => sum + e.salary, 0);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Employees</h1>
          <p className="text-slate-500 text-sm">
            Team: {hiredEmployees.length} · Daily payroll: {fmt(dailySalaries)} · Rep: {Math.floor(reputation)}
          </p>
        </div>
        <div className="flex gap-2">
          {(['team', 'hire'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors
                ${tab === t
                  ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400'
                  : 'bg-white/5 border border-white/10 text-slate-400 hover:text-slate-200'}`}
            >
              {t === 'team' ? '👥 My Team' : '➕ Hire'}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg
          ${toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {tab === 'team' && (
        <div>
          {hiredEmployees.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <div className="text-4xl mb-3">👤</div>
              <div>No employees yet. Go to Hire tab to recruit.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {hiredEmployees.map((emp) => {
                const biz = ownedBusinesses.find((b) => b.ownedId === emp.assignedBusinessId);
                return (
                  <div key={emp.hiredId} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-4 flex items-center gap-4 flex-wrap card-hover">
                    <span className="text-3xl">{emp.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white">{emp.name}</div>
                      <div className="text-xs text-slate-400">
                        {emp.role} - Loyalty {Math.floor(emp.loyalty)}% - Morale {Math.floor(emp.morale ?? emp.loyalty)}% {emp.partner ? '- Partner' : ''}
                      </div>
                      {biz ? (
                        <div className="text-xs text-amber-400 mt-1">📍 {biz.icon} {biz.name}</div>
                      ) : (
                        <div className="text-xs text-slate-600 mt-1">Unassigned</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Daily salary</div>
                      <div className="text-sm font-bold text-red-400">-{fmt(emp.salary)}</div>
                    </div>

                    {/* Assign dropdown */}
                    {ownedBusinesses.length > 0 && (
                      <select
                        value={emp.assignedBusinessId ?? ''}
                        onChange={(e) => assignEmployee(emp.hiredId, e.target.value || null)}
                        className="bg-[#1a1a30] border border-[#2a2a40] text-slate-300 text-xs rounded-lg px-2 py-1.5"
                      >
                        <option value="">Unassigned</option>
                        {ownedBusinesses.map((b) => (
                          <option key={b.ownedId} value={b.ownedId}>
                            {b.icon} {b.name}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      onClick={() => fireEmployee(emp.hiredId)}
                      className="px-3 py-1.5 text-xs font-semibold border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                    >
                      Fire
                    </button>
                    <div className="w-full flex gap-2 flex-wrap pt-2 border-t border-[#1a1a30]">
                      {[
                        ['bonus', 'Bonus'],
                        ['train', 'Train'],
                        ['promote', 'Partner'],
                        ['vacation', 'Vacation'],
                        ['intimidate', 'Pressure'],
                      ].map(([action, label]) => (
                        <button
                          key={action}
                          onClick={() => {
                            const err = employeeMoraleAction(emp.hiredId, action as never);
                            if (err) showToast(err, false);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold border border-white/10 text-slate-300 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'hire' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {EMPLOYEES.map((emp) => {
            const hired = alreadyHiredCount(emp.id);
            const hireCost = emp.salary * 3;
            const canAfford = cash >= hireCost;
            const canHire = reputation >= emp.unlockLevel;

            return (
              <div
                key={emp.id}
                className={`bg-[#0f0f1a] border rounded-2xl p-5 space-y-3 card-hover
                  ${!canHire ? 'opacity-50' : 'border-[#1a1a30]'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{emp.icon}</span>
                    <div>
                      <div className="font-bold text-white text-sm">{emp.name}</div>
                      <div className="text-xs text-slate-500">{emp.role}</div>
                    </div>
                  </div>
                  {hired > 0 && (
                    <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">×{hired}</span>
                  )}
                </div>

                <p className="text-xs text-slate-400">{emp.description}</p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {emp.profitBoost > 0 && (
                    <div className="bg-black/20 rounded-lg p-2">
                      <div className="text-slate-500">Income boost</div>
                      <div className="text-emerald-400 font-bold">+{emp.profitBoost}%</div>
                    </div>
                  )}
                  {emp.riskReduction > 0 && (
                    <div className="bg-black/20 rounded-lg p-2">
                      <div className="text-slate-500">Risk reduction</div>
                      <div className="text-blue-400 font-bold">-{emp.riskReduction}%</div>
                    </div>
                  )}
                  {emp.heatReduction > 0 && (
                    <div className="bg-black/20 rounded-lg p-2">
                      <div className="text-slate-500">Heat reduction</div>
                      <div className="text-purple-400 font-bold">-{emp.heatReduction}/day</div>
                    </div>
                  )}
                  <div className="bg-black/20 rounded-lg p-2">
                    <div className="text-slate-500">Loyalty</div>
                    <div className="text-slate-300 font-bold">{emp.loyaltyBase}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#1a1a30]">
                  <div>
                    <div className="text-[10px] text-slate-500">Daily salary</div>
                    <div className="text-xs font-bold text-red-400">{fmt(emp.salary)}/day</div>
                  </div>
                  <div className="text-right">
                    {!canHire && (
                      <div className="text-[10px] text-slate-500 mb-1">Req. Rep: {emp.unlockLevel}</div>
                    )}
                    <button
                      onClick={() => handleHire(emp.id)}
                      disabled={!canHire || !canAfford}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all
                        ${canHire && canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-black'
                          : 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                        }`}
                    >
                      {!canHire ? '🔒 Locked' : canAfford ? `Hire — ${fmt(hireCost)}` : `Need ${fmt(hireCost)}`}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
