import type { NavTab } from '../types';
import { useGameStore } from '../store/gameStore';

interface Props {
  activeTab: NavTab;
  setTab: (t: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'D' },
  { id: 'shop', label: 'Business Shop', icon: 'B' },
  { id: 'mybusinesses', label: 'My Businesses', icon: 'M' },
  { id: 'employees', label: 'Employees', icon: 'E' },
  { id: 'assets', label: 'Assets', icon: 'A' },
  { id: 'investments', label: 'Investments', icon: '$' },
  { id: 'contacts', label: 'Contacts', icon: 'C' },
  { id: 'map', label: 'Districts', icon: 'T' },
  { id: 'rival', label: 'Rival Empire', icon: 'R' },
  { id: 'events', label: 'Event Log', icon: 'L' },
  { id: 'profile', label: 'Profile', icon: 'P' },
  { id: 'leaderboard', label: 'Leaderboard', icon: '#' },
  { id: 'admin', label: 'Admin', icon: '*' },
];

export default function Sidebar({ activeTab, setTab }: Props) {
  const { reputation, policeHeat, daysPlayed } = useGameStore();

  const heatColor =
    policeHeat > 75 ? 'text-red-400' :
    policeHeat > 40 ? 'text-yellow-400' :
    'text-green-400';

  return (
    <aside className="hidden md:flex flex-col w-56 bg-[#0a0a18] border-r border-[#1a1a30] shrink-0">
      <div className="p-4 border-b border-[#1a1a30]">
        <div className="text-lg font-black tracking-wide text-amber-400">STREET TO</div>
        <div className="text-2xl font-black tracking-wider text-white">SKYLINE</div>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Business Empire</div>
      </div>

      <div className="px-3 py-3 border-b border-[#1a1a30] space-y-1.5 text-xs">
        <div className="flex justify-between"><span className="text-slate-500">Day</span><span className="text-slate-200 font-medium">{daysPlayed}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Rep</span><span className="text-amber-400 font-medium">{Math.floor(reputation)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Heat</span><span className={`font-medium ${heatColor}`}>{Math.floor(policeHeat)}%</span></div>
      </div>

      <nav className="flex-1 py-2 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
              activeTab === item.id
                ? 'bg-amber-400/10 text-amber-400 border-r-2 border-amber-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <span className="w-4 text-center">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-[#1a1a30] text-xs text-slate-600 text-center">v0.2 systems</div>
    </aside>
  );
}
