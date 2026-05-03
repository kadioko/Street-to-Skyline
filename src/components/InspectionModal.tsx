import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function InspectionModal() {
  const { pendingInspection, handleInspectionChoice } = useGameStore();
  if (!pendingInspection) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#0f0f1a] border border-amber-500/30 rounded-2xl p-6 shadow-2xl">
        <div className="text-xs text-amber-400 uppercase tracking-widest font-semibold mb-2">Business inspector</div>
        <h2 className="text-2xl font-black text-white">{pendingInspection.title}</h2>
        <p className="text-sm text-slate-300 mt-3 leading-relaxed">{pendingInspection.description}</p>

        <div className="grid grid-cols-3 gap-2 text-xs my-5">
          <div className="bg-black/20 rounded-xl p-3"><div className="text-slate-500">Severity</div><div className="text-red-400 font-bold">{Math.floor(pendingInspection.severity)}%</div></div>
          <div className="bg-black/20 rounded-xl p-3"><div className="text-slate-500">Bribe</div><div className="text-amber-400 font-bold">{fmt(pendingInspection.bribeCost)}</div></div>
          <div className="bg-black/20 rounded-xl p-3"><div className="text-slate-500">Comply</div><div className="text-slate-200 font-bold">{fmt(pendingInspection.bribeCost * 1.4)}</div></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onClick={() => handleInspectionChoice('bribe')} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Bribe</button>
          <button onClick={() => handleInspectionChoice('comply')} className="px-4 py-2 rounded-xl text-sm font-bold border border-emerald-500/30 text-emerald-400">Comply</button>
          <button onClick={() => handleInspectionChoice('fight')} className="px-4 py-2 rounded-xl text-sm font-bold border border-red-500/30 text-red-400">Fight</button>
        </div>
      </div>
    </div>
  );
}
