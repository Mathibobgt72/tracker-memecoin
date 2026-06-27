import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AlertRule, AlertHistoryEntry, WatchlistItem } from '../types';

interface AlertState {
  rules: AlertRule[];
  history: AlertHistoryEntry[];

  addRule: (rule: Omit<AlertRule, 'id' | 'createdAt'>) => void;
  removeRule: (id: string) => void;
  toggleRule: (id: string) => void;
  addHistoryEntry: (entry: Omit<AlertHistoryEntry, 'id' | 'timestamp' | 'read'>) => void;
  markAllRead: () => void;
  clearHistory: () => void;
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set) => ({
      rules: [],
      history: [],

      addRule: (rule) =>
        set((state) => ({
          rules: [
            ...state.rules,
            {
              ...rule,
              id: `rule_${Date.now()}`,
              createdAt: new Date(),
            },
          ],
        })),

      removeRule: (id) =>
        set((state) => ({ rules: state.rules.filter((r) => r.id !== id) })),

      toggleRule: (id) =>
        set((state) => ({
          rules: state.rules.map((r) =>
            r.id === id ? { ...r, enabled: !r.enabled } : r
          ),
        })),

      addHistoryEntry: (entry) =>
        set((state) => ({
          history: [
            {
              ...entry,
              id: `hist_${Date.now()}`,
              timestamp: new Date(),
              read: false,
            },
            ...state.history,
          ].slice(0, 200),
        })),

      markAllRead: () =>
        set((state) => ({
          history: state.history.map((h) => ({ ...h, read: true })),
        })),

      clearHistory: () => set({ history: [] }),
    }),
    { name: 'meme-terminal-alerts' }
  )
);

interface WatchlistState {
  items: WatchlistItem[];

  addItem: (item: Omit<WatchlistItem, 'id' | 'addedAt'>) => void;
  removeItem: (id: string) => void;
  updateNotes: (id: string, notes: string) => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item) =>
        set((state) => ({
          items: [
            ...state.items,
            { ...item, id: `wl_${Date.now()}`, addedAt: new Date() },
          ],
        })),

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      updateNotes: (id, notes) =>
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, notes } : i)),
        })),
    }),
    { name: 'meme-terminal-watchlist' }
  )
);
