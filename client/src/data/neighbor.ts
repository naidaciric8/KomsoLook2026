import type { Neighbor } from '../types';
import { createId } from '../utils/format';

// There is no login: each browser gets an anonymous neighbour id stored in localStorage.
// The id is sent to the server so one person can support an issue / sign a petition only once.
const KEY = 'komsolook:neighbor';

export function getNeighbor(): Neighbor {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as Neighbor;
    } catch {
      // corrupted value – fall through and create a new neighbour
    }
  }

  const fresh: Neighbor = { id: createId('neighbor'), name: '', neighborhood: '' };
  localStorage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

export function saveNeighbor(changes: Partial<Omit<Neighbor, 'id'>>): Neighbor {
  const updated = { ...getNeighbor(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
