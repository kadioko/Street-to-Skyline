import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function RivalPanel() {
  const { rivalEmpire, districts } = useGameStore();
  const controlled = districts.filter((d) => rivalEmpire.controlledDistrictIds.includes(d.id));

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">Rival Empire</h1>
        <p className="text-slate-500 text-sm">{rivalEmpire.name} expands every few days unless your political network slows them down.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Cash', fmt(rivalEmpire.cash)],
          ['Reputation', Math.floor(rivalEmpire.reputation)],
          ['Aggression', `${rivalEmpire.aggression}%`],
          ['Districts', controlled.length],
        ].map(([label, value]) => (
          <div key={label} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-xl p-4">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</div>
            <div className="text-xl font-black text-white mt-1">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {controlled.map((district) => (
          <div key={district.id} className="bg-red-500/5 border border-red-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{district.icon}</span>
              <div>
                <div className="font-bold text-white">{district.name}</div>
                <div className="text-xs text-red-400">Rival foothold</div>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">{district.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
