import { useGameStore } from '../store/gameStore';
import { MILESTONES } from '../data/milestones';
import { fmt } from '../utils/gameLogic';

export default function ProfilePanel() {
  const s = useGameStore();

  const completed = MILESTONES.filter((m) => s.completedMilestones.includes(m.id));
  const pending = MILESTONES.filter((m) => !s.completedMilestones.includes(m.id));

  const totalDailyIncome = s.dailyIncome;
  const totalDailyExpenses = s.dailyExpenses;

  const illegalCount = s.ownedBusinesses.filter((b) => b.category === 'illegal').length;
  const greyCount = s.ownedBusinesses.filter((b) => b.category === 'grey').length;
  const legalCount = s.ownedBusinesses.filter((b) => b.category === 'legal').length;
  const investmentValue = s.ownedInvestments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const politicianMaxed = s.contacts.some((c) => c.type === 'politician' && c.relationship >= 100);
  const financialControl = s.districts.find((d) => d.id === 'financial')?.playerControl ?? 0;
  const cityControl = s.districts.reduce((sum, d) => sum + (d.playerControl ?? 0), 0) / Math.max(1, s.districts.length);
  const endgameGoals = [
    { name: 'Clean Mogul', done: s.netWorth >= 10000000 && s.policeHeat <= 20, progress: `${fmt(s.netWorth)} / $10.00M, heat ${Math.floor(s.policeHeat)}%` },
    { name: 'Political Machine', done: politicianMaxed && financialControl >= 70, progress: `Politician ${politicianMaxed ? 'maxed' : 'building'}, Financial ${Math.floor(financialControl)}%` },
    { name: 'Shadow Empire', done: cityControl >= 70 && s.undergroundInfluence >= 60, progress: `City control ${Math.floor(cityControl)}%, underground ${Math.floor(s.undergroundInfluence)}%` },
    { name: 'Market King', done: investmentValue >= s.netWorth * 0.55 && s.netWorth >= 1000000, progress: `${fmt(investmentValue)} invested` },
  ];

  const handleReset = () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
      s.resetGame();
    }
  };

  const archetypeDescriptions: Record<string, string> = {
    'Street Hustler': 'Just getting started. The city hasn\'t noticed you yet.',
    'Rising Entrepreneur': 'Building a name. Keep pushing.',
    'Clean Entrepreneur': 'Playing it straight. Slow and steady.',
    'Aggressive Capitalist': 'Empire mindset. More, always more.',
    'Grey-Market Hustler': 'Walking the line between legal and underground.',
    'Grey-Market Kingpin': 'You command the grey zone.',
    'Underworld Boss': 'The heat is high but so is the profit.',
    'Respected Mogul': 'You\'ve built real legitimacy.',
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-white">Your Profile</h1>
        <p className="text-slate-500 text-sm">Day {s.daysPlayed} · {s.archetype}</p>
      </div>

      {/* Archetype card */}
      <div className="bg-gradient-to-br from-amber-500/10 to-purple-500/10 border border-amber-500/30 rounded-2xl p-6">
        <div className="text-xs text-amber-400 uppercase tracking-widest font-semibold mb-1">Current Archetype</div>
        <div className="text-3xl font-black text-white mb-2">{s.archetype}</div>
        <p className="text-slate-300 text-sm">{archetypeDescriptions[s.archetype] ?? 'Keep building your empire.'}</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Cash', value: fmt(s.cash), icon: '💵', color: 'text-amber-400' },
          { label: 'Net Worth', value: fmt(s.netWorth), icon: '📈', color: 'text-white' },
          { label: 'Daily Income', value: fmt(totalDailyIncome), icon: '📊', color: 'text-emerald-400' },
          { label: 'Daily Expenses', value: fmt(totalDailyExpenses), icon: '💸', color: 'text-red-400' },
          { label: 'Reputation', value: Math.floor(s.reputation), icon: '⭐', color: 'text-amber-400' },
          { label: 'Police Heat', value: `${Math.floor(s.policeHeat)}%`, icon: '🚔', color: s.policeHeat > 50 ? 'text-red-400' : 'text-emerald-400' },
          { label: 'Stress', value: Math.floor(s.stress), icon: '😤', color: s.stress > 70 ? 'text-red-400' : 'text-slate-300' },
          { label: 'Days Survived', value: s.daysPlayed, icon: '📅', color: 'text-slate-200' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-xl p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-sm">{stat.icon}</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">{stat.label}</span>
            </div>
            <div className={`text-lg font-black ${stat.color}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Business breakdown */}
      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Business Portfolio</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-black text-emerald-400">{legalCount}</div>
            <div className="text-xs text-slate-500 mt-1">Legal</div>
          </div>
          <div>
            <div className="text-2xl font-black text-amber-400">{greyCount}</div>
            <div className="text-xs text-slate-500 mt-1">Grey Area</div>
          </div>
          <div>
            <div className="text-2xl font-black text-red-400">{illegalCount}</div>
            <div className="text-xs text-slate-500 mt-1">Underground</div>
          </div>
        </div>
        <div className="mt-4 flex gap-4 text-center border-t border-[#1a1a30] pt-4">
          <div className="flex-1">
            <div className="text-xl font-black text-white">{s.hiredEmployees.length}</div>
            <div className="text-xs text-slate-500">Employees</div>
          </div>
          <div className="flex-1">
            <div className="text-xl font-black text-white">{s.ownedAssets.length}</div>
            <div className="text-xs text-slate-500">Assets</div>
          </div>
          <div className="flex-1">
            <div className="text-xl font-black text-white">{s.districts.filter((d) => d.unlocked).length}</div>
            <div className="text-xs text-slate-500">Districts</div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
          Milestones — {completed.length}/{MILESTONES.length}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MILESTONES.map((m) => {
            const done = s.completedMilestones.includes(m.id);
            return (
              <div
                key={m.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border
                  ${done
                    ? 'border-amber-500/30 bg-amber-500/5'
                    : 'border-[#1a1a30] bg-white/2 opacity-50'
                  }`}
              >
                <span className="text-xl">{done ? m.icon : '🔒'}</span>
                <div>
                  <div className="text-sm font-semibold text-slate-200">{m.title}</div>
                  <div className="text-xs text-slate-500">{m.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Endgame Goals</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {endgameGoals.map((goal) => (
            <div key={goal.name} className={`rounded-xl border p-4 ${goal.done ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-[#1a1a30] bg-white/2'}`}>
              <div className={`font-bold ${goal.done ? 'text-emerald-400' : 'text-white'}`}>{goal.name}</div>
              <div className="text-xs text-slate-500 mt-1">{goal.progress}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Save/Reset */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={() => s.saveGame()}
          className="px-5 py-2.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-semibold text-sm rounded-xl hover:bg-emerald-500/30 transition-colors"
        >
          💾 Save Game
        </button>
        <button
          onClick={handleReset}
          className="px-5 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-sm rounded-xl hover:bg-red-500/20 transition-colors"
        >
          🔄 Reset Game
        </button>
      </div>
    </div>
  );
}
