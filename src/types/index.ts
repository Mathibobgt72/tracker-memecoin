export type Sentiment = 'bullish' | 'bearish' | 'neutral';
export type Network = 'solana' | 'ethereum' | 'base' | 'bsc';
export type TimeFrame = '1m' | '5m' | '15m' | '1H';

export interface Tweet {
  id: string;
  text: string;
  username: string;
  displayName: string;
  profileImage: string;
  verified: boolean;
  followers: number;
  likes: number;
  retweets: number;
  createdAt: Date;
  isVip: boolean;
  signalStrength: number;
  sentiment: Sentiment;
  detectedKeywords: string[];
  detectedCoin?: string;
}

export interface CoinPair {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceUsd: string;
  priceNative: string;
  txns: {
    m5: { buys: number; sells: number };
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  volume: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  priceChange: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  liquidity: { usd: number; base: number; quote: number };
  fdv: number;
  marketCap: number;
  pairCreatedAt: number;
  info?: {
    imageUrl?: string;
    websites?: { url: string }[];
    socials?: { type: string; url: string }[];
  };
}

export interface RugCheckData {
  score: number;
  risks: { name: string; level: string; description: string }[];
  topHoldersPct: number;
  lpLockedPct: number;
  mintRenounced: boolean;
  liquidityLocked: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: Date;
  sentiment: Sentiment;
  currencies: string[];
}

export interface Position {
  id: string;
  tokenAddress: string;
  tokenSymbol: string;
  tokenName: string;
  network: Network;
  entryPrice: number;
  currentPrice: number;
  amount: number;
  amountNative: number;
  takeProfit?: number;
  stopLoss?: number;
  openedAt: Date;
}

export interface AlertRule {
  id: string;
  type: 'username' | 'keyword' | 'new_coin';
  value: string;
  minFollowers?: number;
  verifiedOnly?: boolean;
  enabled: boolean;
  createdAt: Date;
}

export interface AlertHistoryEntry {
  id: string;
  message: string;
  type: 'vip' | 'keyword' | 'coin' | 'custom';
  timestamp: Date;
  read: boolean;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  name: string;
  address: string;
  network: Network;
  notes: string;
  addedAt: Date;
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TradeFormState {
  tokenAddress: string;
  tokenSymbol: string;
  amount: number;
  slippage: number;
  isLimitOrder: boolean;
  limitPrice?: number;
}
