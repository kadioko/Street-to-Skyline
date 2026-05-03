import { useState } from 'react';
import { INVESTMENTS } from '../data/investments';
import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function InvestmentsPanel() {
  const { cash, dirtyCash, ownedInvestments, buyInvestment, sellInvestment, launderMoney, ownedBusinesses } = useGameStore();
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [launderAmount, setLaunderAmount] = useState(1000);
  const [toast, setToast] = useState<string | null>(null);
  const cleanCash = Math.max(0, cash - dirtyCash);

  const show = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">Passive Investments</h1>
        <p className="text-slate-500 text-sm">Clean cash available: {fmt(cleanCash)}. Dirty cash must be laundered first.</p>
      </div>

      {toast && <div className="fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold bg-red-500/90 text-white">{toast}</div>}

      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5 flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-64">
          <div className="font-bold text-white">Shell-company laundering</div>
          <div className="text-xs text-slate-500">
            Dirty cash: {fmt(dirtyCash)}. Capacity comes from grey businesses: {ownedBusinesses.filter((b) => b.category === 'grey').length}.
          </div>
        </div>
        <input
          type="number"
          min={0}
          value={launderAmount}
          onChange={(e) => setLaunderAmount(Number(e.target.value))}
          className="w-36 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm"
        />
        <button
          onClick={() => {
            const err = launderMoney(launderAmount);
            if (err) show(err);
          }}
          className="px-4 py-2 rounded-xl text-sm font-bold border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
        >
          Launder
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {INVESTMENTS.map((product) => {
          const amount = amounts[product.id] ?? product.minBuy;
          return (
            <div key={product.id} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5 space-y-4 card-hover">
              <div>
                <div className="font-bold text-white">{product.name}</div>
                <div className="text-xs text-slate-500 uppercase">{product.risk} risk</div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{product.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Expected/day</div>
                  <div className="text-emerald-400 font-bold">{(product.expectedDailyReturn * 100).toFixed(2)}%</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-slate-500">Volatility</div>
                  <div className="text-amber-400 font-bold">+/- {(product.volatility * 100).toFixed(1)}%</div>
                </div>
              </div>
              <input
                type="number"
                min={product.minBuy}
                value={amount}
                onChange={(e) => setAmounts({ ...amounts, [product.id]: Number(e.target.value) })}
                className="w-full bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm"
              />
              <button
                onClick={() => {
                  const err = buyInvestment(product.id, amount);
                  if (err) show(err);
                }}
                className="w-full px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black"
              >
                Buy Position
              </button>
            </div>
          );
        })}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Portfolio</h2>
        {ownedInvestments.length === 0 ? (
          <div className="text-sm text-slate-500">No passive investments yet.</div>
        ) : ownedInvestments.map((inv) => {
          const pnl = inv.currentValue - inv.principal;
          const history = inv.history ?? [inv.currentValue];
          const max = Math.max(...history, inv.principal);
          const min = Math.min(...history, inv.principal);
          const points = history.map((value, index) => {
            const x = history.length === 1 ? 0 : (index / (history.length - 1)) * 220;
            const y = 48 - ((value - min) / Math.max(1, max - min)) * 42;
            return `${x},${y}`;
          }).join(' ');
          return (
            <div key={inv.ownedId} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-[1fr_240px_auto] items-center gap-4">
              <div>
                <div className="font-bold text-white">{inv.name}</div>
                <div className={`text-xs ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {pnl >= 0 ? '+' : ''}{fmt(pnl)} since purchase
                </div>
                <div className="text-xs text-slate-500">Dividends earned: {fmt(inv.dividendsEarned ?? 0)}</div>
              </div>
              <svg viewBox="0 0 220 56" className="w-full h-14">
                <polyline points={points} fill="none" stroke={pnl >= 0 ? '#34d399' : '#f87171'} strokeWidth="3" />
                <line x1="0" y1="52" x2="220" y2="52" stroke="#1e293b" />
              </svg>
              <div className="text-right">
                <div className="text-xs text-slate-500">Value</div>
                <div className="font-black text-white">{fmt(inv.currentValue)}</div>
              </div>
              <button onClick={() => sellInvestment(inv.ownedId)} className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/10 text-slate-300 hover:bg-white/10">
                Sell
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
