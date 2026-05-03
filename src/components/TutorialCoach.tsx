import { useGameStore } from '../store/gameStore';
import type { NavTab, TutorialStep } from '../types';

const COPY: Record<TutorialStep, { title: string; body: string; tab?: NavTab; action: string }> = {
  'buy-business': {
    title: 'Start with one business',
    body: 'Buy a cheap legal business first. You need income before you can take bigger risks.',
    tab: 'shop',
    action: 'Go to shop',
  },
  'hire-staff': {
    title: 'Hire your first employee',
    body: 'Employees improve efficiency and reduce risk, but loyalty and morale now matter over time.',
    tab: 'employees',
    action: 'Open team',
  },
  'advance-day': {
    title: 'Advance one day',
    body: 'The daily tick moves income, heat, investments, rival turf, and employee loyalty.',
    action: 'Got it',
  },
  'check-heat': {
    title: 'Watch heat and turf',
    body: 'District control changes profit and rival pressure. Heat can trigger investigations.',
    tab: 'map',
    action: 'Open map',
  },
  'launder-cash': {
    title: 'Understand dirty cash',
    body: 'Underground income creates dirty cash. Grey businesses can convert it into usable clean money.',
    tab: 'investments',
    action: 'Open investments',
  },
  done: {
    title: 'You are ready',
    body: 'The city is yours to build, clean up, or quietly dominate.',
    action: 'Finish',
  },
};

export default function TutorialCoach({ setTab }: { setTab: (tab: NavTab) => void }) {
  const { tutorial, completeTutorialStep, skipTutorial, ownedBusinesses, hiredEmployees, daysPlayed, policeHeat, dirtyCash } = useGameStore();
  if (!tutorial.active) return null;

  const step = COPY[tutorial.step];
  const autoReady =
    (tutorial.step === 'buy-business' && ownedBusinesses.length > 0) ||
    (tutorial.step === 'hire-staff' && hiredEmployees.length > 0) ||
    (tutorial.step === 'advance-day' && daysPlayed > 0) ||
    (tutorial.step === 'check-heat' && policeHeat >= 0) ||
    (tutorial.step === 'launder-cash' && dirtyCash >= 0);

  return (
    <div className="fixed right-4 bottom-20 md:bottom-4 z-40 w-[min(360px,calc(100vw-2rem))] bg-[#0f0f1a] border border-amber-500/40 rounded-2xl p-4 shadow-2xl">
      <div className="text-[10px] text-amber-400 uppercase tracking-widest font-bold mb-1">First-run guide</div>
      <div className="font-black text-white">{step.title}</div>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">{step.body}</p>
      <div className="flex items-center gap-2 mt-4">
        {step.tab && (
          <button onClick={() => setTab(step.tab!)} className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 text-black">
            {step.action}
          </button>
        )}
        <button onClick={() => completeTutorialStep(tutorial.step)} className="px-3 py-2 rounded-xl text-xs font-bold border border-white/10 text-slate-300 hover:bg-white/10">
          {autoReady ? 'Next' : 'Skip step'}
        </button>
        <button onClick={skipTutorial} className="ml-auto text-xs text-slate-500 hover:text-slate-300">
          Dismiss
        </button>
      </div>
    </div>
  );
}
