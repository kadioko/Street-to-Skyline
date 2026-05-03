import { useGameStore } from '../store/gameStore';
import type { NavTab } from '../types';
import { fmt } from '../utils/gameLogic';

interface Props {
  setTab: (t: NavTab) => void;
}

export default function Header({ setTab }: Props) {
  const { cash, netWorth, daysPlayed, policeHeat, reputation, dailyIncome, dailyExpenses, nextDay, saveGame, ownedBusinesses } = useGameStore();

  const dailyNet = dailyIncome - dailyExpenses;
  const netColor = dailyNet >= 0 ? 'text-emerald-400' : 'text-red-400';

  const heatBg =
    policeHeat > 75 ? 'bg-red-500/20 text-red-400 border-red-500/30' :
    policeHeat > 40 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
    'bg-green-500/10 text-green-400 border-green-500/20';

  return (
    <header className="bg-[#0a0a18] border-b border-[#1a1a30] px-4 md:px-6 py-3 flex items-center gap-4 flex-wrap">
      {/* Mobile logo */}
      <div className="md:hidden font-black text-amber-400 text-sm">S2S</div>

      {/* Stats row */}
      <div className="flex items-center gap-4 flex-1 flex-wrap text-sm">
        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Cash</div>
          <div className="font-bold text-amber-400">{fmt(cash)}</div>
        </div>
        <div className="hidden sm:block w-px h-8 bg-[#1a1a30]" />
        <div className="hidden sm:block">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Net Worth</div>
          <div className="font-bold text-white">{fmt(netWorth)}</div>
        </div>
        <div className="hidden sm:block w-px h-8 bg-[#1a1a30]" />
        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Daily Net</div>
          <div className={`font-bold ${netColor}`}>{dailyNet >= 0 ? '+' : ''}{fmt(dailyNet)}</div>
        </div>
        <div className="hidden sm:block w-px h-8 bg-[#1a1a30]" />
        <div>
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Day</div>
          <div className="font-bold text-slate-200">{daysPlayed}</div>
        </div>
        <div className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium ${heatBg}`}>
          🔥 Heat {Math.floor(policeHeat)}%
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => saveGame()}
          className="px-3 py-1.5 text-xs text-slate-400 border border-[#1a1a30] rounded-lg hover:border-slate-500 hover:text-slate-200 transition-colors"
        >
          💾 Save
        </button>
        <button
          onClick={nextDay}
          disabled={ownedBusinesses.length === 0}
          className="px-4 py-1.5 text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next Day ⏭️
        </button>
      </div>
    </header>
  );
}
