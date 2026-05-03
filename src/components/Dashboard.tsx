import { useGameStore } from '../store/gameStore';
import type { NavTab } from '../types';
import { fmt, calcDailyIncome, calcDailyExpenses } from '../utils/gameLogic';
import { MILESTONES } from '../data/milestones';

interface Props {
  setTab: (t: NavTab) => void;
}

function StatBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="stat-bar mt-1">
      <div className={`stat-bar-fill ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function Dashboard({ setTab }: Props) {
  const s = useGameStore();

  const income = calcDailyIncome(s.ownedBusinesses, s.hiredEmployees, s.ownedAssets, 1.0);
  const expenses = calcDailyExpenses(s.ownedBusinesses, s.hiredEmployees);
  const dailyNet = income - expenses;

  const illegalCount = s.ownedBusinesses.filter((b) => b.category === 'illegal').length;
  const greyCount = s.ownedBusinesses.filter((b) => b.category === 'grey').length;
  const legalCount = s.ownedBusinesses.filter((b) => b.category === 'legal').length;

  const nextMilestones = MILESTONES.filter(
    (m) => !s.completedMilestones.includes(m.id)
  ).slice(0, 3);

  const recentEvents = s.eventLog.slice(0, 5);

  const heatStatus =
    s.policeHeat >= 75 ? { label: 'CRITICAL', color: 'text-red-400 bg-red-500/10 border-red-500/30' } :
    s.policeHeat >= 50 ? { label: 'HIGH', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' } :
    s.policeHeat >= 25 ? { label: 'ELEVATED', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' } :
    { label: 'CLEAR', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl">
      {/* Welcome */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-black text-white">Empire Dashboard</h1>
          <p className="text-slate-500 text-sm">Day {s.daysPlayed} · {s.archetype}</p>
        </div>
        {s.ownedBusinesses.length === 0 && (
          <button
            onClick={() => setTab('shop')}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-sm transition-colors"
          >
            🏪 Buy Your First Business
          </button>
        )}
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Cash', value: fmt(s.cash), sub: 'Available', color: 'text-amber-400', icon: '💵' },
          { label: 'Net Worth', value: fmt(s.netWorth), sub: 'Total value', color: 'text-white', icon: '📈' },
          { label: 'Daily Income', value: fmt(income), sub: `Expenses: ${fmt(expenses)}`, color: 'text-emerald-400', icon: '📊' },
          { label: 'Daily Net', value: (dailyNet >= 0 ? '+' : '') + fmt(dailyNet), sub: `${s.ownedBusinesses.length} businesses`, color: dailyNet >= 0 ? 'text-emerald-400' : 'text-red-400', icon: '💹' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-4 card-hover">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 uppercase tracking-wider">{stat.label}</span>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-slate-500 mt-1">{stat.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Status bars */}
        <div className="md:col-span-1 bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Status</h2>

          {[
            { label: 'Reputation', value: Math.floor(s.reputation), max: 200, color: 'bg-amber-400' },
            { label: 'Police Heat', value: Math.floor(s.policeHeat), max: 100, color: 'bg-red-500' },
            { label: 'Stress', value: Math.floor(s.stress), max: 100, color: 'bg-purple-500' },
            { label: 'Legal Rating', value: Math.floor(s.legalRating), max: 100, color: 'bg-emerald-500' },
            { label: 'Underground', value: Math.floor(s.undergroundInfluence), max: 100, color: 'bg-violet-500' },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{bar.label}</span>
                <span className="text-slate-300 font-medium">{bar.value}</span>
              </div>
              <StatBar value={bar.value} max={bar.max} color={bar.color} />
            </div>
          ))}

          <div className={`mt-2 px-3 py-2 rounded-xl border text-xs font-semibold ${heatStatus.color}`}>
            🚔 Heat Status: {heatStatus.label}
          </div>
        </div>

        {/* Business breakdown */}
        <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Business Portfolio</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm text-slate-300">Legal</span>
              </div>
              <span className="font-bold text-white">{legalCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="text-sm text-slate-300">Grey Area</span>
              </div>
              <span className="font-bold text-white">{greyCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <span className="text-sm text-slate-300">Underground</span>
              </div>
              <span className="font-bold text-white">{illegalCount}</span>
            </div>
            <div className="border-t border-[#1a1a30] pt-3 flex items-center justify-between">
              <span className="text-sm text-slate-400">Employees</span>
              <span className="font-bold text-white">{s.hiredEmployees.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Assets Owned</span>
              <span className="font-bold text-white">{s.ownedAssets.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Districts</span>
              <span className="font-bold text-white">{s.districts.filter((d) => d.unlocked).length}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => setTab('shop')} className="py-2 px-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-xl hover:bg-amber-500/20 transition-colors">
              + Buy Business
            </button>
            <button onClick={() => setTab('mybusinesses')} className="py-2 px-3 bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold rounded-xl hover:bg-white/10 transition-colors">
              Manage →
            </button>
          </div>
        </div>

        {/* Recent events */}
        <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Recent Events</h2>
          {recentEvents.length === 0 ? (
            <p className="text-slate-500 text-sm">No events yet. Advance a day to begin.</p>
          ) : (
            <div className="space-y-2">
              {recentEvents.map((ev, i) => {
                const typeColor =
                  ev.type === 'positive' ? 'border-emerald-500/30 bg-emerald-500/5' :
                  ev.type === 'negative' ? 'border-red-500/30 bg-red-500/5' :
                  ev.type === 'milestone' ? 'border-amber-500/30 bg-amber-500/5' :
                  ev.type === 'investigation' ? 'border-red-600/40 bg-red-600/10' :
                  'border-[#1a1a30] bg-white/2';
                return (
                  <div key={i} className={`px-3 py-2 rounded-xl border ${typeColor}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-base">{ev.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-200 truncate">{ev.title}</div>
                        <div className="text-[10px] text-slate-500">Day {ev.day}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button onClick={() => setTab('events')} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                View all events →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Next milestones */}
      {nextMilestones.length > 0 && (
        <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">🎯 Next Milestones</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {nextMilestones.map((m) => (
              <div key={m.id} className="flex items-center gap-3 px-4 py-3 bg-white/3 border border-[#1a1a30] rounded-xl">
                <span className="text-2xl">{m.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-slate-200">{m.title}</div>
                  <div className="text-xs text-slate-500">{m.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
