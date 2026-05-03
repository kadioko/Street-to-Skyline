const SAVE_KEY = 'street-to-skyline-save-v1';
const SCORE_KEY = 'street-to-skyline-scores-v1';
const SLOT_PREFIX = 'street-to-skyline-slot-';

export function saveToStorage(state: unknown): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    console.warn('Failed to save game');
  }
}

export function loadFromStorage(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function clearStorage(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function saveSlot(id: string, state: unknown): void {
  try {
    localStorage.setItem(`${SLOT_PREFIX}${id}`, JSON.stringify(state));
  } catch {
    console.warn('Failed to save slot');
  }
}

export function loadSlot(id: string): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${id}`);
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function listSlots<T = Record<string, unknown>>(): T[] {
  const slots: T[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith(SLOT_PREFIX)) {
      const saved = loadSlot(key.replace(SLOT_PREFIX, ''));
      if (saved?.slot) slots.push(saved.slot as T);
    }
  }
  return slots;
}

export function loadScores<T = Record<string, unknown>>(): T[] {
  try {
    const raw = localStorage.getItem(SCORE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

export function saveScores(scores: unknown[]): void {
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
  } catch {
    console.warn('Failed to save scores');
  }
}
