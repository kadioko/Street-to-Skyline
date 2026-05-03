import type { Contact } from '../types';

export const CONTACTS: Contact[] = [
  {
    id: 'defense-lawyer',
    name: 'Mara Voss',
    type: 'lawyer',
    influence: 4,
    relationship: 10,
    costPerMeet: 900,
    perk: 'Reduces heat and makes inspections cheaper.',
    description: 'A courtroom operator who knows which calls matter.',
  },
  {
    id: 'ward-politician',
    name: 'Councilman Hale',
    type: 'politician',
    influence: 5,
    relationship: 5,
    costPerMeet: 1400,
    perk: 'Slows rival expansion and softens district unlock costs.',
    description: 'A public servant with a very private calendar.',
  },
  {
    id: 'bulk-supplier',
    name: 'Nia Mercer',
    type: 'supplier',
    influence: 3,
    relationship: 12,
    costPerMeet: 700,
    perk: 'Boosts legal and grey business income.',
    description: 'A supplier who can find inventory when everyone else is out.',
  },
];
