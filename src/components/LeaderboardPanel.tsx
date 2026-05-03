import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function LeaderboardPanel() {
  const { highScores, submitHighScore, netWorth, archetype, daysPlayed } = useGameStore();

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-white">Achievements & Leaderboard</h1>
          <p className="text-slate-500 text-sm">Submit a local score comparing net worth, archetype, and days survived.</p>
        </div>
        <button onClick={submitHighScore} className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-sm">
          Submit Current Run
        </button>
      </div>

      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Current run</div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div><div className="font-black text-white">{fmt(netWorth)}</div><div className="text-xs text-slate-500">Net Worth</div></div>
          <div><div className="font-black text-white">{archetype}</div><div className="text-xs text-slate-500">Archetype</div></div>
          <div><div className="font-black text-white">{daysPlayed}</div><div className="text-xs text-slate-500">Days</div></div>
        </div>
      </div>

      <div className="space-y-3">
        {highScores.length === 0 ? (
          <div className="text-sm text-slate-500">No submitted scores yet.</div>
        ) : highScores.map((score, index) => (
          <div key={score.id} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-4 flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">{index + 1}</div>
            <div className="flex-1">
              <div className="font-bold text-white">{fmt(score.netWorth)} - {score.archetype}</div>
              <div className="text-xs text-slate-500">{score.daysPlayed} days survived</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
