import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function MapPanel() {
  const { districts, cash, unlockDistrict, rivalEmpire } = useGameStore();
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUnlock = (id: string) => {
    const err = unlockDistrict(id);
    if (err) showToast(err, false);
    else showToast('District unlocked!', true);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">Districts & Map</h1>
        <p className="text-slate-500 text-sm">
          {districts.filter((d) => d.unlocked).length}/{districts.length} districts unlocked
        </p>
      </div>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg
          ${toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.msg}
        </div>
      )}

      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-4 overflow-hidden">
        <svg viewBox="0 0 640 360" className="w-full h-auto">
          <rect width="640" height="360" fill="#080812" />
          {districts.map((d, index) => {
            const positions = [
              [210, 120, 130, 90],
              [70, 55, 145, 105],
              [70, 190, 165, 110],
              [350, 40, 150, 100],
              [435, 175, 150, 120],
              [270, 235, 150, 85],
              [500, 35, 95, 95],
            ];
            const [x, y, w, h] = positions[index] ?? [40 + index * 70, 40, 100, 80];
            const rival = rivalEmpire.controlledDistrictIds.includes(d.id);
            const playerControl = Math.floor(d.playerControl ?? 0);
            const rivalControl = Math.floor(d.rivalControl ?? 0);
            const fill = d.unlocked ? (rival ? '#7f1d1d' : '#92400e') : '#111827';
            const stroke = rival ? '#ef4444' : d.unlocked ? '#f59e0b' : '#334155';
            return (
              <g key={d.id}>
                <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} strokeWidth="3" opacity={d.unlocked ? 0.9 : 0.55} />
                <text x={x + w / 2} y={y + h / 2 - 4} textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="700">{d.name}</text>
                <text x={x + w / 2} y={y + h / 2 + 16} textAnchor="middle" fill={rival ? '#fecaca' : '#cbd5e1'} fontSize="11">
                  {d.unlocked ? `You ${playerControl}% / Rival ${rivalControl}%` : 'Locked'}
                </text>
              </g>
            );
          })}
          <path d="M0 175 C130 150 210 205 330 175 S520 145 640 165" stroke="#1e293b" strokeWidth="18" fill="none" opacity="0.8" />
          <path d="M250 0 C270 95 320 160 300 360" stroke="#1e293b" strokeWidth="14" fill="none" opacity="0.7" />
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {districts.map((d) => {
          const canAfford = cash >= d.unlockCost;

          return (
            <div
              key={d.id}
              className={`bg-[#0f0f1a] border rounded-2xl p-5 space-y-4 card-hover
                ${d.unlocked
                  ? 'border-amber-500/40'
                  : 'border-[#1a1a30]'
                }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{d.icon}</span>
                  <div>
                    <div className="font-bold text-white">{d.name}</div>
                    <div className={`text-xs mt-0.5 ${d.unlocked ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {d.unlocked ? '✅ Unlocked' : '🔒 Locked'}
                    </div>
                  </div>
                </div>
                {d.unlocked && (
                  <div className="text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-1 rounded-lg">
                    Active
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{d.description}</p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Your Control</div>
                  <div className="text-emerald-400 font-bold">{Math.floor(d.playerControl ?? 0)}%</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Rival Control</div>
                  <div className="text-red-400 font-bold">{Math.floor(d.rivalControl ?? 0)}%</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Customer Demand</div>
                  <div className={`font-bold ${d.customerDemand > 1 ? 'text-emerald-400' : 'text-slate-400'}`}>
                    ×{d.customerDemand.toFixed(1)}
                  </div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Police Presence</div>
                  <div className={`font-bold ${d.policePresence > 1 ? 'text-red-400' : 'text-emerald-400'}`}>
                    ×{d.policePresence.toFixed(1)}
                  </div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Competition</div>
                  <div className={`font-bold ${d.competitionLevel > 1 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    ×{d.competitionLevel.toFixed(1)}
                  </div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Underground Opp.</div>
                  <div className={`font-bold ${d.undergroundOpportunity > 1 ? 'text-purple-400' : 'text-slate-400'}`}>
                    ×{d.undergroundOpportunity.toFixed(1)}
                  </div>
                </div>
              </div>

              {!d.unlocked && (
                <div className="flex items-center justify-between pt-2 border-t border-[#1a1a30]">
                  <div>
                    <div className="text-[10px] text-slate-500">Unlock Cost</div>
                    <div className={`font-bold text-sm ${canAfford ? 'text-amber-400' : 'text-red-400'}`}>
                      {fmt(d.unlockCost)}
                    </div>
                  </div>
                  <button
                    onClick={() => handleUnlock(d.id)}
                    disabled={!canAfford}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
                      ${canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 text-black'
                        : 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                      }`}
                  >
                    {canAfford ? 'Unlock Territory' : `Need ${fmt(d.unlockCost)}`}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
