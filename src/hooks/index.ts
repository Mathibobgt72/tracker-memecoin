import { useEffect, useCallback } from 'react';
import { useTerminalStore } from '../stores/useTerminalStore';
import { useAlertStore } from '../stores/useAlertStore';
import { tweetStream } from '../services/twitter';
import { searchCoins } from '../services/dexscreener';
import type { Tweet } from '../types';

function playAlertSound(sound: string): void {
  const frequencies: Record<string, number[]> = {
    alert: [880, 1100, 880],
    siren: [600, 900, 600, 900, 1200],
    chime: [523, 659, 784],
  };

  const notes = frequencies[sound] ?? frequencies.alert;
  const ctx = new AudioContext();

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'square';
    gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.14);
    osc.start(ctx.currentTime + i * 0.15);
    osc.stop(ctx.currentTime + i * 0.15 + 0.15);
  });
}

function sendPushNotification(title: string, body: string): void {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.svg' });
  }
}

export function useTweetStream(): void {
  const addTweet = useTerminalStore((s) => s.addTweet);
  const setPinnedTweet = useTerminalStore((s) => s.setPinnedTweet);
  const triggerVipFlash = useTerminalStore((s) => s.triggerVipFlash);
  const clearVipFlash = useTerminalStore((s) => s.clearVipFlash);
  const setBreakingAlert = useTerminalStore((s) => s.setBreakingAlert);
  const alertsMuted = useTerminalStore((s) => s.alertsMuted);
  const alertSound = useTerminalStore((s) => s.alertSound);
  const watchKeywords = useTerminalStore((s) => s.watchKeywords);
  const customVips = useTerminalStore((s) => s.customVips);
  const setSelectedCoin = useTerminalStore((s) => s.setSelectedCoin);
  const setTradeForm = useTerminalStore((s) => s.setTradeForm);
  const setIsLoadingCoin = useTerminalStore((s) => s.setIsLoadingCoin);
  const addHistoryEntry = useAlertStore((s) => s.addHistoryEntry);
  const rules = useAlertStore((s) => s.rules);

  const handleTweet = useCallback(
    async (tweet: Tweet) => {
      addTweet(tweet);

      if (tweet.isVip) {
        setPinnedTweet(tweet);
        const flashColor = tweet.sentiment === 'bearish' ? 'red' : 'green';
        triggerVipFlash(flashColor);
        setBreakingAlert(`🚨 VIP ALERT: @${tweet.username} just posted!`);
        setTimeout(() => clearVipFlash(), 2000);
        setTimeout(() => setBreakingAlert(null), 8000);

        if (!alertsMuted) {
          playAlertSound(alertSound);
        }
        sendPushNotification(
          `🚨 VIP: @${tweet.username}`,
          tweet.text.slice(0, 100)
        );

        addHistoryEntry({
          message: `@${tweet.username}: ${tweet.text.slice(0, 80)}...`,
          type: 'vip',
        });

        if (tweet.detectedCoin) {
          setIsLoadingCoin(true);
          const pairs = await searchCoins(tweet.detectedCoin);
          if (pairs.length > 0) {
            setSelectedCoin(pairs[0]);
            setTradeForm({
              tokenAddress: pairs[0].baseToken.address,
              tokenSymbol: pairs[0].baseToken.symbol,
            });
          }
          setIsLoadingCoin(false);
        }
      }

      for (const rule of rules) {
        if (!rule.enabled) continue;
        if (rule.type === 'username' && tweet.username === rule.value.replace('@', '')) {
          addHistoryEntry({ message: `Alert: @${tweet.username} posted`, type: 'custom' });
          if (!alertsMuted) playAlertSound(alertSound);
        }
        if (
          rule.type === 'keyword' &&
          tweet.text.toLowerCase().includes(rule.value.toLowerCase()) &&
          (!rule.verifiedOnly || tweet.verified) &&
          (!rule.minFollowers || tweet.followers >= rule.minFollowers)
        ) {
          addHistoryEntry({ message: `Keyword "${rule.value}" detected from @${tweet.username}`, type: 'keyword' });
          if (!alertsMuted) playAlertSound(alertSound);
        }
      }
    },
    [
      addTweet, setPinnedTweet, triggerVipFlash, clearVipFlash, setBreakingAlert,
      alertsMuted, alertSound, setSelectedCoin, setTradeForm, setIsLoadingCoin,
      addHistoryEntry, rules,
    ]
  );

  useEffect(() => {
    tweetStream.setKeywords(watchKeywords);
    tweetStream.setCustomVips(customVips);
    tweetStream.start();
    const unsub = tweetStream.subscribe(handleTweet);
    return () => {
      unsub();
      tweetStream.stop();
    };
  }, [handleTweet, watchKeywords, customVips]);
}

export function useKeyboardShortcuts(): void {
  const toggleAlertsMuted = useTerminalStore((s) => s.toggleAlertsMuted);
  const tradeForm = useTerminalStore((s) => s.tradeForm);
  const selectedCoin = useTerminalStore((s) => s.selectedCoin);
  const network = useTerminalStore((s) => s.network);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.getElementById('turbo-buy-btn')?.click();
          break;
        case 's':
          e.preventDefault();
          document.getElementById('sell-100-btn')?.click();
          break;
        case 'r':
          e.preventDefault();
          window.location.reload();
          break;
        case 'a':
          e.preventDefault();
          toggleAlertsMuted();
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleAlertsMuted, tradeForm, selectedCoin, network]);
}

export function useNotificationPermission(): void {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);
}

export async function findAndLoadCoin(query: string): Promise<void> {
  const { setSelectedCoin, setTradeForm, setIsLoadingCoin } = useTerminalStore.getState();
  setIsLoadingCoin(true);
  const pairs = await searchCoins(query);
  if (pairs.length > 0) {
    setSelectedCoin(pairs[0]);
    setTradeForm({
      tokenAddress: pairs[0].baseToken.address,
      tokenSymbol: pairs[0].baseToken.symbol,
    });
  }
  setIsLoadingCoin(false);
}

export function openTradePanel(tweet: Tweet): void {
  const { setTradeForm } = useTerminalStore.getState();
  if (tweet.detectedCoin) {
    setTradeForm({ tokenSymbol: tweet.detectedCoin });
    findAndLoadCoin(tweet.detectedCoin);
  }
}
