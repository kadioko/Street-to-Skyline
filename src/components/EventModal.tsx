import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function EventModal() {
  const { pendingEvent, handleEventChoice, dismissEvent, cash } = useGameStore();
  if (!pendingEvent) return null;

  const isInvestigation = pendingEvent.type === 'investigation';

  const headerColor =
    isInvestigation ? 'border-red-500/50 bg-red-500/10' :
    pendingEvent.type === 'positive' ? 'border-emerald-500/30 bg-emerald-500/5' :
    'border-amber-500/30 bg-amber-500/5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f0f1a] border border-[#2a2a3a] rounded-2xl max-w-lg w-full shadow-2xl animate-slide-up">
        {/* Header */}
        <div className={`px-6 py-5 border-b border-[#1a1a30] rounded-t-2xl ${headerColor}`}>
          <div className="flex items-center gap-3">
            <span className="text-4xl">{pendingEvent.icon}</span>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                {isInvestigation ? '⚠️ Investigation' : pendingEvent.type === 'positive' ? '✅ Opportunity' : '⚡ Event'}
              </div>
              <div className="text-xl font-black text-white mt-0.5">{pendingEvent.title}</div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-slate-300 leading-relaxed">{pendingEvent.description}</p>

          {pendingEvent.choices ? (
            <div className="space-y-3 mt-6">
              <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Choose your response:</div>
              {pendingEvent.choices.map((choice, i) => {
                const cost = choice.cost ?? 0;
                const canAfford = cash >= cost;
                return (
                  <button
                    key={i}
                    onClick={() => handleEventChoice(i)}
                    disabled={!canAfford}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-all
                      ${canAfford
                        ? 'border-[#2a2a3a] hover:border-amber-500/50 hover:bg-amber-500/5 text-slate-200'
                        : 'border-[#1a1a30] text-slate-600 cursor-not-allowed'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{choice.label}</span>
                      {cost > 0 && (
                        <span className={`text-xs font-bold ml-3 shrink-0 ${canAfford ? 'text-amber-400' : 'text-red-500'}`}>
                          -{fmt(cost)}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-3 mt-1.5 text-[10px] text-slate-500">
                      {choice.effect.heatDelta !== undefined && choice.effect.heatDelta !== 0 && (
                        <span className={choice.effect.heatDelta > 0 ? 'text-red-400' : 'text-emerald-400'}>
                          Heat {choice.effect.heatDelta > 0 ? '+' : ''}{choice.effect.heatDelta}
                        </span>
                      )}
                      {choice.effect.reputationDelta !== undefined && choice.effect.reputationDelta !== 0 && (
                        <span className={choice.effect.reputationDelta > 0 ? 'text-amber-400' : 'text-red-400'}>
                          Rep {choice.effect.reputationDelta > 0 ? '+' : ''}{choice.effect.reputationDelta}
                        </span>
                      )}
                      {choice.effect.cashDelta !== undefined && choice.effect.cashDelta !== 0 && (
                        <span className={choice.effect.cashDelta > 0 ? 'text-emerald-400' : 'text-red-400'}>
                          Cash {choice.effect.cashDelta > 0 ? '+' : ''}{fmt(Math.abs(choice.effect.cashDelta))}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <button
              onClick={dismissEvent}
              className="mt-6 w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl transition-colors"
            >
              Continue →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
