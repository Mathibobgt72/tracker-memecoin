import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Tweet, CoinPair, TimeFrame, Network, TradeFormState } from '../types';

interface TerminalState {
  tweets: Tweet[];
  pinnedTweet: Tweet | null;
  customKeywords: string[];
  customVips: string[];
  watchKeywords: string[];
  selectedCoin: CoinPair | null;
  trendingCoins: CoinPair[];
  timeFrame: TimeFrame;
  network: Network;
  tradeForm: TradeFormState;
  degenMode: boolean;
  alertsMuted: boolean;
  alertSound: string;
  breakingAlert: string | null;
  vipFlash: 'green' | 'red' | null;
  feedPaused: boolean;
  isLoadingCoin: boolean;

  addTweet: (tweet: Tweet) => void;
  setPinnedTweet: (tweet: Tweet | null) => void;
  setCustomKeywords: (keywords: string[]) => void;
  addKeyword: (keyword: string) => void;
  removeKeyword: (keyword: string) => void;
  addCustomVip: (username: string) => void;
  removeCustomVip: (username: string) => void;
  setSelectedCoin: (coin: CoinPair | null) => void;
  setTrendingCoins: (coins: CoinPair[]) => void;
  setTimeFrame: (tf: TimeFrame) => void;
  setNetwork: (network: Network) => void;
  setTradeForm: (form: Partial<TradeFormState>) => void;
  toggleDegenMode: () => void;
  toggleAlertsMuted: () => void;
  setAlertSound: (sound: string) => void;
  setBreakingAlert: (alert: string | null) => void;
  triggerVipFlash: (color: 'green' | 'red') => void;
  clearVipFlash: () => void;
  setFeedPaused: (paused: boolean) => void;
  setIsLoadingCoin: (loading: boolean) => void;
  loadCoinFromTweet: (tweet: Tweet) => void;
}

export const useTerminalStore = create<TerminalState>()(
  persist(
    (set, get) => ({
      tweets: [],
      pinnedTweet: null,
      customKeywords: [],
      customVips: [],
      watchKeywords: ['doge', 'pepe', 'bonk', 'moon', 'pump'],
      selectedCoin: null,
      trendingCoins: [],
      timeFrame: '5m',
      network: 'solana',
      tradeForm: {
        tokenAddress: '',
        tokenSymbol: '',
        amount: 0.5,
        slippage: 25,
        isLimitOrder: false,
      },
      degenMode: false,
      alertsMuted: false,
      alertSound: 'alert',
      breakingAlert: null,
      vipFlash: null,
      feedPaused: false,
      isLoadingCoin: false,

      addTweet: (tweet) =>
        set((state) => {
          const tweets = [tweet, ...state.tweets].slice(0, 100);
          return { tweets };
        }),

      setPinnedTweet: (tweet) => set({ pinnedTweet: tweet }),

      setCustomKeywords: (keywords) => set({ customKeywords: keywords }),

      addKeyword: (keyword) =>
        set((state) => ({
          watchKeywords: state.watchKeywords.includes(keyword)
            ? state.watchKeywords
            : [...state.watchKeywords, keyword],
        })),

      removeKeyword: (keyword) =>
        set((state) => ({
          watchKeywords: state.watchKeywords.filter((k) => k !== keyword),
        })),

      addCustomVip: (username) =>
        set((state) => ({
          customVips: state.customVips.includes(username)
            ? state.customVips
            : [...state.customVips, username],
        })),

      removeCustomVip: (username) =>
        set((state) => ({
          customVips: state.customVips.filter((v) => v !== username),
        })),

      setSelectedCoin: (coin) => set({ selectedCoin: coin }),

      setTrendingCoins: (coins) => set({ trendingCoins: coins }),

      setTimeFrame: (tf) => set({ timeFrame: tf }),

      setNetwork: (network) => set({ network }),

      setTradeForm: (form) =>
        set((state) => ({ tradeForm: { ...state.tradeForm, ...form } })),

      toggleDegenMode: () => set((state) => ({ degenMode: !state.degenMode })),

      toggleAlertsMuted: () => set((state) => ({ alertsMuted: !state.alertsMuted })),

      setAlertSound: (sound) => set({ alertSound: sound }),

      setBreakingAlert: (alert) => set({ breakingAlert: alert }),

      triggerVipFlash: (color) => set({ vipFlash: color }),

      clearVipFlash: () => set({ vipFlash: null }),

      setFeedPaused: (paused) => set({ feedPaused: paused }),

      setIsLoadingCoin: (loading) => set({ isLoadingCoin: loading }),

      loadCoinFromTweet: (tweet) => {
        const coin = tweet.detectedCoin;
        if (coin) {
          set({
            tradeForm: {
              ...get().tradeForm,
              tokenSymbol: coin,
            },
          });
        }
      },
    }),
    {
      name: 'meme-terminal-settings',
      partialize: (state) => ({
        customKeywords: state.customKeywords,
        customVips: state.customVips,
        watchKeywords: state.watchKeywords,
        degenMode: state.degenMode,
        alertsMuted: state.alertsMuted,
        alertSound: state.alertSound,
        network: state.network,
      }),
    }
  )
);
