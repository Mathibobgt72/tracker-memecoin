import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Position } from '../types';

interface PositionState {
  positions: Position[];
  closedPositions: Position[];

  addPosition: (position: Position) => void;
  updatePositionPrice: (id: string, price: number) => void;
  closePosition: (id: string, percentage: number) => void;
  setTakeProfit: (id: string, price: number) => void;
  setStopLoss: (id: string, price: number) => void;
}

export const usePositionStore = create<PositionState>()(
  persist(
    (set, get) => ({
      positions: [],
      closedPositions: [],

      addPosition: (position) =>
        set((state) => ({ positions: [position, ...state.positions] })),

      updatePositionPrice: (id, price) =>
        set((state) => ({
          positions: state.positions.map((p) =>
            p.id === id ? { ...p, currentPrice: price } : p
          ),
        })),

      closePosition: (id, percentage) => {
        const state = get();
        const position = state.positions.find((p) => p.id === id);
        if (!position) return;

        if (percentage >= 100) {
          set({
            positions: state.positions.filter((p) => p.id !== id),
            closedPositions: [{ ...position, amount: 0 }, ...state.closedPositions],
          });
        } else {
          const remaining = position.amount * (1 - percentage / 100);
          set({
            positions: state.positions.map((p) =>
              p.id === id ? { ...p, amount: remaining } : p
            ),
          });
        }
      },

      setTakeProfit: (id, price) =>
        set((state) => ({
          positions: state.positions.map((p) =>
            p.id === id ? { ...p, takeProfit: price } : p
          ),
        })),

      setStopLoss: (id, price) =>
        set((state) => ({
          positions: state.positions.map((p) =>
            p.id === id ? { ...p, stopLoss: price } : p
          ),
        })),
    }),
    { name: 'meme-terminal-positions' }
  )
);
