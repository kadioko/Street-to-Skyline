import { useGameStore } from '../store/gameStore';

export default function GameOverScreen() {
  const { gameOverReason, daysPlayed, netWorth, completedMilestones, resetGame } = useGameStore();

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-6">💀</div>
        <h1 className="text-4xl font-black text-white mb-3">Empire Fallen</h1>
        <p className="text-slate-400 mb-6 leading-relaxed">{gameOverReason}</p>

        <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-6 mb-8 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Days Survived</span>
            <span className="font-bold text-white">{daysPlayed}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Peak Net Worth</span>
            <span className="font-bold text-amber-400">
              {netWorth > 0 ? `$${netWorth.toLocaleString()}` : '$0'}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Milestones Hit</span>
            <span className="font-bold text-emerald-400">{completedMilestones.length}</span>
          </div>
        </div>

        <button
          onClick={resetGame}
          className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-xl transition-colors"
        >
          Start Over 🔄
        </button>
      </div>
    </div>
  );
}
