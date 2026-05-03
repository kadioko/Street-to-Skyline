import { useGameStore } from '../store/gameStore';

export default function MilestoneModal() {
  const { pendingMilestone, dismissMilestone } = useGameStore();
  if (!pendingMilestone) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f0f1a] border border-amber-500/50 rounded-2xl max-w-md w-full shadow-2xl text-center animate-slide-up overflow-hidden">
        {/* Gold shimmer top */}
        <div className="h-1 bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500" />

        <div className="px-8 py-8">
          <div className="text-6xl mb-4">{pendingMilestone.icon}</div>
          <div className="text-xs text-amber-400 uppercase tracking-widest font-bold mb-2">
            Milestone Unlocked
          </div>
          <div className="text-2xl font-black text-white mb-3">{pendingMilestone.title}</div>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">{pendingMilestone.description}</p>

          <button
            onClick={dismissMilestone}
            className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-xl transition-colors text-sm"
          >
            Keep Building 🚀
          </button>
        </div>
      </div>
    </div>
  );
}
