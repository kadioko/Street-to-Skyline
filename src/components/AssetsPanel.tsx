import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { ASSETS } from '../data/assets';
import { fmt } from '../utils/gameLogic';
import type { AssetType } from '../types';

const TYPE_LABELS: Record<AssetType, string> = {
  vehicle: '🚗 Vehicles',
  property: '🏠 Property',
  equipment: '⚙️ Equipment',
};

const TYPE_FILTER: { value: AssetType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'vehicle', label: '🚗 Vehicles' },
  { value: 'property', label: '🏠 Property' },
  { value: 'equipment', label: '⚙️ Equipment' },
];

export default function AssetsPanel() {
  const { cash, ownedAssets, districts, buyAsset } = useGameStore();
  const [filter, setFilter] = useState<AssetType | 'all'>('all');
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const unlockedDistricts = districts.filter((d) => d.unlocked).map((d) => d.id);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBuy = (id: string) => {
    const err = buyAsset(id);
    if (err) showToast(err, false);
    else showToast('Asset purchased!', true);
  };

  const visible = ASSETS.filter((a) => {
    if (filter !== 'all' && a.type !== filter) return false;
    return unlockedDistricts.includes(a.unlockDistrict);
  });

  const totalRepBoost = ownedAssets.reduce((sum, a) => sum + a.reputationBoost, 0);
  const totalIncomeBoost = ownedAssets.reduce((sum, a) => sum + a.businessBoost, 0);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Assets & Garage</h1>
          <p className="text-slate-500 text-sm">
            {ownedAssets.length} owned · +{totalRepBoost} rep · +{totalIncomeBoost}% income boost
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPE_FILTER.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors
                ${filter === opt.value
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold shadow-lg
          ${toast.ok ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {/* Owned assets summary */}
      {ownedAssets.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Your Assets</h2>
          <div className="flex flex-wrap gap-2">
            {ownedAssets.map((a) => (
              <div key={a.ownedId} className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm">
                <span>{a.icon}</span>
                <span className="text-amber-300 font-medium">{a.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {visible.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <div className="text-4xl mb-3">🔒</div>
          <div>No assets available in unlocked districts.</div>
          <div className="text-sm mt-2">Unlock more districts on the Map tab.</div>
        </div>
      )}

      {/* Shop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((asset) => {
          const owned = ownedAssets.some((a) => a.id === asset.id);
          const canAfford = cash >= asset.cost;

          return (
            <div
              key={asset.id}
              className={`bg-[#0f0f1a] border rounded-2xl p-5 flex flex-col gap-3 card-hover
                ${owned ? 'border-amber-500/40 opacity-70' : 'border-[#1a1a30]'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{asset.icon}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{asset.name}</div>
                    <div className="text-xs text-slate-500">{TYPE_LABELS[asset.type]}</div>
                  </div>
                </div>
                {owned && <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">Owned</span>}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{asset.description}</p>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-black/20 rounded-lg p-2 text-center">
                  <div className="text-slate-500">Rep</div>
                  <div className={`font-bold ${asset.reputationBoost > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {asset.reputationBoost > 0 ? `+${asset.reputationBoost}` : '—'}
                  </div>
                </div>
                <div className="bg-black/20 rounded-lg p-2 text-center">
                  <div className="text-slate-500">Income</div>
                  <div className="text-emerald-400 font-bold">+{asset.businessBoost}%</div>
                </div>
                <div className="bg-black/20 rounded-lg p-2 text-center">
                  <div className="text-slate-500">Heat</div>
                  <div className={`font-bold ${asset.heatModifier > 0 ? 'text-red-400' : asset.heatModifier < 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {asset.heatModifier > 0 ? `+${asset.heatModifier}` : asset.heatModifier < 0 ? asset.heatModifier : '—'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#1a1a30]">
                <div className={`text-lg font-black ${canAfford ? 'text-amber-400' : 'text-red-400'}`}>
                  {fmt(asset.cost)}
                </div>
                <button
                  onClick={() => handleBuy(asset.id)}
                  disabled={owned || !canAfford}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all
                    ${owned
                      ? 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                      : canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 text-black'
                        : 'bg-[#1a1a30] text-slate-600 cursor-not-allowed'
                    }`}
                >
                  {owned ? '✅ Owned' : canAfford ? 'Purchase' : 'Need more'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
