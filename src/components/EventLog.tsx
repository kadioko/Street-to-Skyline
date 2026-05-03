import { useGameStore } from '../store/gameStore';

const TYPE_STYLES: Record<string, string> = {
  positive: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400',
  negative: 'border-red-500/30 bg-red-500/5 text-red-400',
  neutral: 'border-[#1a1a30] bg-white/2 text-slate-400',
  milestone: 'border-amber-500/40 bg-amber-500/8 text-amber-400',
  investigation: 'border-red-600/50 bg-red-600/10 text-red-300',
  choice: 'border-purple-500/30 bg-purple-500/5 text-purple-400',
};

export default function EventLog() {
  const { eventLog } = useGameStore();

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-white">Event Log</h1>
        <p className="text-slate-500 text-sm">{eventLog.length} events recorded</p>
      </div>

      {eventLog.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">📋</div>
          <div>No events yet. Advance days to start seeing activity.</div>
        </div>
      ) : (
        <div className="space-y-2">
          {eventLog.map((ev, i) => (
            <div
              key={i}
              className={`flex items-start gap-4 px-4 py-3 rounded-xl border ${TYPE_STYLES[ev.type] ?? TYPE_STYLES.neutral}`}
            >
              <span className="text-2xl mt-0.5 shrink-0">{ev.icon}</span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-100">{ev.title}</span>
                  <span className="text-[10px] text-slate-500 shrink-0">Day {ev.day}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{ev.description}</p>
              </div>
              <div className="shrink-0 ml-auto">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold uppercase tracking-wide ${TYPE_STYLES[ev.type] ?? ''}`}>
                  {ev.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
