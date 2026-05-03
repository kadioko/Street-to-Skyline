import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { BUSINESSES } from '../data/businesses';
import type { LegalityType } from '../types';
import { fmt } from '../utils/gameLogic';

const CATEGORY_LABELS: Record<LegalityType, string> = {
  legal: 'Legal',
  grey: 'Grey Area',
  illegal: 'Underground',
};

const CATEGORY_COLORS: Record<LegalityType, string> = {
  legal: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  grey: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  illegal: 'text-red-400 bg-red-500/10 border-red-500/30',
};

const FILTER_OPTIONS: { value: LegalityType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'legal', label: '✅ Legal' },
  { value: 'grey', label: '⚠️ Grey Area' },
  { value: 'illegal', label: '🔴 Underground' },
];

export default function BusinessShop() {
  const { cash, buyBusiness, ownedBusinesses, districts } = useGameStore();
  const [filter, setFilter] = useState<LegalityType | 'all'>('all');
  const [districtChoice, setDistrictChoice] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const unlockedDistricts = districts.filter((d) => d.unlocked).map((d) => d.id);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBuy = (id: string) => {
    const err = buyBusiness(id, districtChoice[id]);
    if (err) showToast(err, false);
    else showToast('Business purchased!', true);
  };

  const visible = BUSINESSES.filter((b) => {
    if (filter !== 'all' && b.category !== filter) return false;
    return unlockedDistricts.includes(b.unlockDistrict);
  });

  const alreadyOwned = (id: string) => ownedBusinesses.some((b) => b.id === id);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Business Shop</h1>
          <p className="text-slate-500 text-sm">Buy businesses to generate daily income. Cash: {fmt(cash)}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors
                ${filter === opt.value
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg
          ${toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {visible.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">🔒</div>
          <div>No businesses available in unlocked districts for this category.</div>
          <div className="text-sm mt-2">Unlock more districts on the Map tab.</div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((biz) => {
          const owned = alreadyOwned(biz.id);
          const canAfford = cash >= biz.cost;
          const profit = biz.baseIncome - biz.baseExpense;
          const validDistricts = districts.filter((d) => d.unlocked);
          const selectedDistrict = districtChoice[biz.id] ?? biz.unlockDistrict;

          return (
            <div
              key={biz.id}
              className={`bg-[#0f0f1a] border rounded-2xl p-5 flex flex-col gap-3 card-hover
                ${owned ? 'border-amber-500/40' : 'border-[#1a1a30]'}`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{biz.icon}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{biz.name}</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${CATEGORY_COLORS[biz.category]}`}>
                      {CATEGORY_LABELS[biz.category]}
                    </span>
                  </div>
                </div>
                {owned && <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">Owned</span>}
              </div>

              {/* Description */}
              <p className="text-xs text-slate-400 leading-relaxed">{biz.description}</p>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-black/20 rounded-lg p-2">
                  <div className="text-slate-500">Daily Income</div>
                  <div className="text-emerald-400 font-bold">{fmt(biz.baseIncome)}</div>
                </div>
                <div className="bg-black/20 rounded-lg p-2">
                  <div className="text-slate-500">Daily Profit</div>
                  <div className={`font-bold ${profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{fmt(profit)}</div>
                </div>
                <div className="bg-black/20 rounded-lg p-2">
                  <div className="text-slate-500">Risk</div>
                  <div className={`font-bold ${biz.risk > 30 ? 'text-red-400' : biz.risk > 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {biz.risk}%
                  </div>
                </div>
                <div className="bg-black/20 rounded-lg p-2">
                  <div className="text-slate-500">Heat/day</div>
                  <div className={`font-bold ${biz.heatGain > 0 ? 'text-red-400' : 'text-slate-400'}`}>
                    {biz.heatGain > 0 ? `+${biz.heatGain}` : '0'}
                  </div>
                </div>
              </div>

              {/* Bottom row */}
              <div className="flex items-center justify-between pt-1 border-t border-[#1a1a30]">
                <div>
                  <div className="text-[10px] text-slate-500">Employees needed</div>
                  <div className="text-xs text-slate-300 font-medium">{biz.requiredEmployees}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Max level</div>
                  <div className="text-xs text-slate-300 font-medium">{biz.maxLevel}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-500">Cost</div>
                  <div className={`text-sm font-black ${canAfford ? 'text-amber-400' : 'text-red-400'}`}>{fmt(biz.cost)}</div>
                </div>
              </div>

              <select
                value={selectedDistrict}
                onChange={(e) => setDistrictChoice({ ...districtChoice, [biz.id]: e.target.value })}
                className="bg-[#1a1a30] border border-[#2a2a40] text-slate-300 text-xs rounded-lg px-2 py-2"
              >
                {validDistricts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} - Control {Math.floor(d.playerControl ?? 0)}%</option>
                ))}
              </select>

              <button
                onClick={() => handleBuy(biz.id)}
                disabled={!canAfford}
                className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all
                  ${canAfford
                    ? owned
                      ? 'bg-white/10 text-white hover:bg-white/15'
                      : 'bg-amber-500 hover:bg-amber-400 text-black'
                    : 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                  }`}
              >
                {!canAfford ? `Need ${fmt(biz.cost)}` : owned ? 'Buy Another' : 'Purchase'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
