import { useState } from 'react';
import { useGameStore } from '../store/gameStore';

export default function AdminPanel() {
  const {
    adminAddMoney, adminSetHeat, adminUnlockAllDistricts, adminAddReputation,
    adminAddDirtyCash, adminSpawnRivalEvent, adminForceInspection, adminAdvanceDays,
    saveToSlot, loadFromSlot, saveSlots, cash, policeHeat, reputation, dirtyCash,
  } = useGameStore();
  const [money, setMoney] = useState(10000);
  const [heat, setHeat] = useState(Math.floor(policeHeat));
  const [rep, setRep] = useState(10);
  const [dirty, setDirty] = useState(5000);
  const [slotName, setSlotName] = useState('Test run');

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-white">Admin Area</h1>
        <p className="text-slate-500 text-sm">Testing controls for balancing the simulation.</p>
      </div>

      <div className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5 space-y-5">
        <div>
          <div className="text-xs text-slate-500 mb-2">Add money. Current cash: ${Math.floor(cash).toLocaleString()}</div>
          <div className="flex gap-2">
            <input type="number" value={money} onChange={(e) => setMoney(Number(e.target.value))} className="flex-1 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm" />
            <button onClick={() => adminAddMoney(money)} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Add</button>
          </div>
        </div>

        <div>
          <div className="text-xs text-slate-500 mb-2">Set police heat</div>
          <div className="flex gap-2">
            <input type="number" min={0} max={100} value={heat} onChange={(e) => setHeat(Number(e.target.value))} className="flex-1 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm" />
            <button onClick={() => adminSetHeat(heat)} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Set</button>
          </div>
        </div>

        <button onClick={adminUnlockAllDistricts} className="px-4 py-2 rounded-xl text-sm font-bold border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
          Unlock All Districts
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-slate-500 mb-2">Add reputation. Current: {Math.floor(reputation)}</div>
            <div className="flex gap-2">
              <input type="number" value={rep} onChange={(e) => setRep(Number(e.target.value))} className="flex-1 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm" />
              <button onClick={() => adminAddReputation(rep)} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Add</button>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-2">Add dirty cash. Current: ${Math.floor(dirtyCash).toLocaleString()}</div>
            <div className="flex gap-2">
              <input type="number" value={dirty} onChange={(e) => setDirty(Number(e.target.value))} className="flex-1 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm" />
              <button onClick={() => adminAddDirtyCash(dirty)} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Add</button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={adminSpawnRivalEvent} className="px-4 py-2 rounded-xl text-sm font-bold border border-red-500/30 text-red-400 hover:bg-red-500/10">Spawn Rival Move</button>
          <button onClick={adminForceInspection} className="px-4 py-2 rounded-xl text-sm font-bold border border-amber-500/30 text-amber-400 hover:bg-amber-500/10">Force Inspection</button>
          <button onClick={() => adminAdvanceDays(7)} className="px-4 py-2 rounded-xl text-sm font-bold border border-white/10 text-slate-300 hover:bg-white/10">Advance 7 Days</button>
          <button onClick={() => adminAdvanceDays(30)} className="px-4 py-2 rounded-xl text-sm font-bold border border-white/10 text-slate-300 hover:bg-white/10">Advance 30 Days</button>
        </div>

        <div className="border-t border-[#1a1a30] pt-4">
          <div className="text-xs text-slate-500 mb-2">Save slots</div>
          <div className="flex gap-2 mb-3">
            <input value={slotName} onChange={(e) => setSlotName(e.target.value)} className="flex-1 bg-[#1a1a30] border border-[#2a2a40] text-slate-200 rounded-xl px-3 py-2 text-sm" />
            <button onClick={() => saveToSlot(`slot-${Date.now()}`, slotName)} className="px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 text-black">Save Slot</button>
          </div>
          <div className="space-y-2">
            {saveSlots.map((slot) => (
              <button key={slot.id} onClick={() => loadFromSlot(slot.id)} className="w-full text-left px-3 py-2 rounded-xl border border-white/10 hover:bg-white/10">
                <div className="text-sm font-bold text-white">{slot.label}</div>
                <div className="text-xs text-slate-500">{slot.summary}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
