import { useEffect, useState } from 'react';
import { useGameStore } from './store/gameStore';
import type { NavTab } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import BusinessShop from './components/BusinessShop';
import MyBusinesses from './components/MyBusinesses';
import EmployeePanel from './components/EmployeePanel';
import AssetsPanel from './components/AssetsPanel';
import InvestmentsPanel from './components/InvestmentsPanel';
import ContactsPanel from './components/ContactsPanel';
import MapPanel from './components/MapPanel';
import RivalPanel from './components/RivalPanel';
import EventLog from './components/EventLog';
import ProfilePanel from './components/ProfilePanel';
import LeaderboardPanel from './components/LeaderboardPanel';
import AdminPanel from './components/AdminPanel';
import EventModal from './components/EventModal';
import InspectionModal from './components/InspectionModal';
import MilestoneModal from './components/MilestoneModal';
import GameOverScreen from './components/GameOverScreen';
import TutorialCoach from './components/TutorialCoach';

const MOBILE_NAV: { id: NavTab; label: string }[] = [
  { id: 'dashboard', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'mybusinesses', label: 'Biz' },
  { id: 'employees', label: 'Team' },
  { id: 'assets', label: 'Assets' },
  { id: 'investments', label: 'Invest' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'map', label: 'Map' },
  { id: 'rival', label: 'Rival' },
  { id: 'leaderboard', label: 'Scores' },
  { id: 'admin', label: 'Admin' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const { loadGame, pendingEvent, pendingMilestone, isGameOver } = useGameStore();

  useEffect(() => {
    loadGame();
  }, []);

  const renderPanel = () => {
    switch (activeTab) {
      case 'dashboard':    return <Dashboard setTab={setActiveTab} />;
      case 'shop':         return <BusinessShop />;
      case 'mybusinesses': return <MyBusinesses />;
      case 'employees':    return <EmployeePanel />;
      case 'assets':       return <AssetsPanel />;
      case 'investments':  return <InvestmentsPanel />;
      case 'contacts':     return <ContactsPanel />;
      case 'map':          return <MapPanel />;
      case 'rival':        return <RivalPanel />;
      case 'events':       return <EventLog />;
      case 'profile':      return <ProfilePanel />;
      case 'leaderboard':  return <LeaderboardPanel />;
      case 'admin':        return <AdminPanel />;
      default:             return <Dashboard setTab={setActiveTab} />;
    }
  };

  if (isGameOver) return <GameOverScreen />;

  return (
    <div className="flex h-screen bg-[#07070f] overflow-hidden">
      <Sidebar activeTab={activeTab} setTab={setActiveTab} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setTab={setActiveTab} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 md:pb-6">
          {renderPanel()}
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0a0a18] border-t border-[#1a1a30] flex overflow-x-auto">
        {MOBILE_NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`min-w-20 py-3 text-xs font-semibold ${activeTab === item.id ? 'text-amber-400' : 'text-slate-500'}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {pendingEvent && <EventModal />}
      <InspectionModal />
      {pendingMilestone && <MilestoneModal />}
      <TutorialCoach setTab={setActiveTab} />
    </div>
  );
}
