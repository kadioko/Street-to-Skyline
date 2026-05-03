import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { fmt } from '../utils/gameLogic';

export default function ContactsPanel() {
  const { contacts, buildContact } = useGameStore();
  const [toast, setToast] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="text-2xl font-black text-white">Relationships</h1>
        <p className="text-slate-500 text-sm">Build contacts for legal cover, political breathing room, and supplier perks.</p>
      </div>
      {toast && <div className="fixed top-4 right-4 z-50 px-5 py-3 rounded-xl text-sm font-semibold bg-red-500/90 text-white">{toast}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {contacts.map((contact) => (
          <div key={contact.id} className="bg-[#0f0f1a] border border-[#1a1a30] rounded-2xl p-5 space-y-4 card-hover">
            <div>
              <div className="font-bold text-white">{contact.name}</div>
              <div className="text-xs text-amber-400 uppercase">{contact.type}</div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{contact.description}</p>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">Relationship</span>
                <span className="text-slate-300">{contact.relationship}/100</span>
              </div>
              <div className="h-2 bg-[#1a1a30] rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${contact.relationship}%` }} />
              </div>
            </div>
            <div className="bg-black/20 rounded-xl p-3 text-xs text-slate-300">{contact.perk}</div>
            <button
              onClick={() => {
                const err = buildContact(contact.id);
                if (err) {
                  setToast(err);
                  setTimeout(() => setToast(null), 2500);
                }
              }}
              className="w-full px-4 py-2 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black"
            >
              Meet - {fmt(contact.costPerMeet)}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
