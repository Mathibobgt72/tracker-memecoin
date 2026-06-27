import { BULLISH_WORDS, BEARISH_WORDS, MEME_KEYWORDS } from '../constants';
import type { Sentiment } from '../types';

export function formatElapsed(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toFixed(2)}`;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  if (price >= 0.0001) return `$${price.toFixed(6)}`;
  return `$${price.toExponential(2)}`;
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatCompact(num: number): string {
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toFixed(0);
}

export function detectKeywords(text: string, customKeywords: string[] = []): string[] {
  const lower = text.toLowerCase();
  const allKeywords = [...MEME_KEYWORDS, ...customKeywords];
  return allKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
}

export function detectSentiment(text: string): Sentiment {
  const lower = text.toLowerCase();
  let bullish = 0;
  let bearish = 0;

  for (const word of BULLISH_WORDS) {
    if (lower.includes(word.toLowerCase())) bullish++;
  }
  for (const word of BEARISH_WORDS) {
    if (lower.includes(word.toLowerCase())) bearish++;
  }

  if (bullish > bearish) return 'bullish';
  if (bearish > bullish) return 'bearish';
  return 'neutral';
}

export function calculateSignalStrength(
  followers: number,
  likes: number,
  retweets: number,
  ageSeconds: number
): number {
  const followerScore = Math.min(4, Math.log10(followers + 1));
  const engagement = likes + retweets * 2;
  const velocity = ageSeconds > 0 ? engagement / ageSeconds : engagement;
  const velocityScore = Math.min(4, Math.log10(velocity * 100 + 1));
  const vipBonus = followers > 1_000_000 ? 2 : 0;
  return Math.min(10, Math.max(1, Math.round(followerScore + velocityScore + vipBonus)));
}

export function extractCoinFromText(text: string): string | undefined {
  const tickerMatch = text.match(/\$([A-Z]{2,10})/);
  if (tickerMatch) return tickerMatch[1];

  const cashtag = text.match(/#([A-Za-z]{2,10})/);
  if (cashtag) return cashtag[1];

  const keywords = detectKeywords(text);
  if (keywords.length > 0) {
    const coinMap: Record<string, string> = {
      doge: 'DOGE', shib: 'SHIB', pepe: 'PEPE', bonk: 'BONK',
      wif: 'WIF', dog: 'DOGE', frog: 'PEPE',
    };
    return coinMap[keywords[0]] || keywords[0].toUpperCase();
  }
  return undefined;
}

export function highlightKeywords(text: string, keywords: string[]): string {
  let result = text;
  for (const kw of keywords) {
    const regex = new RegExp(`(${kw})`, 'gi');
    result = result.replace(regex, '<mark class="bg-neon-green/20 text-neon-green px-0.5 rounded">$1</mark>');
  }
  return result;
}

export function getCoinAge(createdAt: number): string {
  const ageMs = Date.now() - createdAt;
  const hours = ageMs / (1000 * 60 * 60);
  if (hours < 1) return `${Math.floor(hours * 60)}m old`;
  if (hours < 24) return `${Math.floor(hours)}h old`;
  return `${Math.floor(hours / 24)}d old`;
}

export function isNewListing(createdAt: number): boolean {
  return Date.now() - createdAt < 60 * 60 * 1000;
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
