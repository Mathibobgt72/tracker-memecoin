import { VIP_ACCOUNTS, MEME_KEYWORDS } from '../constants';
import type { Tweet } from '../types';
import {
  detectKeywords,
  detectSentiment,
  calculateSignalStrength,
  extractCoinFromText,
} from '../utils';

const MOCK_TWEETS: Omit<Tweet, 'id' | 'createdAt'>[] = [
  {
    text: 'Dogecoin to the moon! 🚀 Much wow, very meme. $DOGE is the people\'s crypto.',
    username: 'elonmusk',
    displayName: 'Elon Musk',
    profileImage: 'https://unavatar.io/twitter/elonmusk',
    verified: true,
    followers: 200_000_000,
    likes: 45200,
    retweets: 12800,
    isVip: true,
    signalStrength: 10,
    sentiment: 'bullish',
    detectedKeywords: ['doge', 'moon', 'meme'],
    detectedCoin: 'DOGE',
  },
  {
    text: 'The future of crypto is memes + AI. Interesting intersection happening on Solana right now.',
    username: 'VitalikButerin',
    displayName: 'Vitalik Buterin',
    profileImage: 'https://unavatar.io/twitter/VitalikButerin',
    verified: true,
    followers: 5_500_000,
    likes: 8900,
    retweets: 2100,
    isVip: true,
    signalStrength: 8,
    sentiment: 'bullish',
    detectedKeywords: ['meme', 'ai', 'sol'],
    detectedCoin: undefined,
  },
  {
    text: 'Building > tweeting. But $PEPE is definitely a cultural phenomenon worth studying.',
    username: 'cz_binance',
    displayName: 'CZ',
    profileImage: 'https://unavatar.io/twitter/cz_binance',
    verified: true,
    followers: 9_000_000,
    likes: 15600,
    retweets: 4300,
    isVip: true,
    signalStrength: 9,
    sentiment: 'neutral',
    detectedKeywords: ['pepe'],
    detectedCoin: 'PEPE',
  },
  {
    text: 'Just aped into $BONK on Solana. This dog is going places 🐕 LFG wagmi',
    username: 'CryptoDegen99',
    displayName: 'Crypto Degen',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=degen99',
    verified: false,
    followers: 125000,
    likes: 890,
    retweets: 234,
    isVip: false,
    signalStrength: 6,
    sentiment: 'bullish',
    detectedKeywords: ['bonk', 'ape', 'lfg', 'wagmi', 'dog'],
    detectedCoin: 'BONK',
  },
  {
    text: '⚠️ Rug alert: $SCAM token on BSC has honeypot contract. Do NOT buy!',
    username: 'RugAlertBot',
    displayName: 'Rug Alert',
    profileImage: 'https://api.dicebear.com/7.x/bottts/svg?seed=rugalert',
    verified: true,
    followers: 450000,
    likes: 2300,
    retweets: 5600,
    isVip: false,
    signalStrength: 7,
    sentiment: 'bearish',
    detectedKeywords: ['rug', 'scam'],
    detectedCoin: 'SCAM',
  },
  {
    text: '$WIF hat stays on. Breakout incoming. 100x gem alert 💎🚀',
    username: 'SolanaAlpha',
    displayName: 'Sol Alpha',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=solalpha',
    verified: false,
    followers: 89000,
    likes: 567,
    retweets: 123,
    isVip: false,
    signalStrength: 5,
    sentiment: 'bullish',
    detectedKeywords: ['wif', '100x', 'gem'],
    detectedCoin: 'WIF',
  },
  {
    text: 'Market looking rekt today. Meme coins dumping hard. Stay safe out there 📉',
    username: 'CryptoTrader',
    displayName: 'Trader Pro',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=trader',
    verified: false,
    followers: 340000,
    likes: 1200,
    retweets: 456,
    isVip: false,
    signalStrength: 6,
    sentiment: 'bearish',
    detectedKeywords: ['rekt', 'meme', 'dump'],
    detectedCoin: undefined,
  },
  {
    text: 'New $NEIRO listing on major DEX. Volume spike 300% in last hour. Degen mode activated.',
    username: 'MemeCoinHunter',
    displayName: 'Meme Hunter',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=hunter',
    verified: false,
    followers: 67000,
    likes: 345,
    retweets: 89,
    isVip: false,
    signalStrength: 5,
    sentiment: 'bullish',
    detectedKeywords: ['degen', 'pump'],
    detectedCoin: 'NEIRO',
  },
];

const LIVE_TEMPLATES = [
  { user: 'MemeLord', text: 'Just found a new gem $FROG on Solana. Early af 🐸', coin: 'FROG' },
  { user: 'DegenKing', text: '$PEPE forming bullish flag on 5m chart. Entry zone NOW', coin: 'PEPE' },
  { user: 'AlphaCaller', text: 'Whale just bought 50 SOL of $BONK. Something cooking 👀', coin: 'BONK' },
  { user: 'CryptoWhale', text: 'Taking profits on $WIF. Up 400% from entry. Next play loading...', coin: 'WIF' },
  { user: 'SolanaDegen', text: 'New launch $MOONCAT just hit DEX. 5 min old. DYOR but looks clean', coin: 'MOONCAT' },
  { user: 'PumpDetector', text: '🚨 Volume spike detected on $POPCAT — 340% increase in 1 minute!', coin: 'POPCAT' },
];

type TweetCallback = (tweet: Tweet) => void;

export class TweetStreamService {
  private callbacks: TweetCallback[] = [];
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private customKeywords: string[] = [];
  private customVips: string[] = [];
  private tweetCounter = 0;

  subscribe(callback: TweetCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter((cb) => cb !== callback);
    };
  }

  setKeywords(keywords: string[]): void {
    this.customKeywords = keywords;
  }

  setCustomVips(vips: string[]): void {
    this.customVips = vips;
  }

  start(): void {
    if (this.intervalId) return;

    MOCK_TWEETS.forEach((tweet, i) => {
      setTimeout(() => {
        this.emit(this.createTweet(tweet));
      }, i * 800);
    });

    this.intervalId = setInterval(() => {
      const template = LIVE_TEMPLATES[Math.floor(Math.random() * LIVE_TEMPLATES.length)];
      const isVipTweet = Math.random() < 0.08;
      const vip = isVipTweet ? VIP_ACCOUNTS[Math.floor(Math.random() * VIP_ACCOUNTS.length)] : null;

      const text = isVipTweet && vip
        ? `$${template.coin} is interesting 👀`
        : template.text;

      const username = vip?.username ?? template.user;
      const followers = vip?.followers ?? Math.floor(Math.random() * 500000) + 10000;

      this.emit(this.createTweet({
        text,
        username,
        displayName: vip?.displayName ?? template.user,
        profileImage: vip ? `https://unavatar.io/twitter/${vip.username}` : `https://api.dicebear.com/7.x/avataaars/svg?seed=${template.user}`,
        verified: vip?.verified ?? Math.random() > 0.7,
        followers,
        likes: Math.floor(Math.random() * 5000),
        retweets: Math.floor(Math.random() * 1000),
        isVip: !!vip || this.customVips.includes(username),
        signalStrength: 0,
        sentiment: 'neutral',
        detectedKeywords: [],
        detectedCoin: template.coin,
      }));
    }, 4000 + Math.random() * 6000);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private createTweet(partial: Omit<Tweet, 'id' | 'createdAt'> & { signalStrength?: number }): Tweet {
    const createdAt = new Date();
    const ageSeconds = 0;
    const keywords = detectKeywords(partial.text, this.customKeywords);
    const sentiment = detectSentiment(partial.text);
    const coin = partial.detectedCoin ?? extractCoinFromText(partial.text);
    const isVip = partial.isVip || VIP_ACCOUNTS.some((v) => v.username === partial.username) || this.customVips.includes(partial.username);

    return {
      ...partial,
      id: `tweet_${++this.tweetCounter}_${Date.now()}`,
      createdAt,
      detectedKeywords: keywords.length > 0 ? keywords : partial.detectedKeywords ?? [],
      sentiment,
      detectedCoin: coin,
      isVip,
      signalStrength: partial.signalStrength || calculateSignalStrength(
        partial.followers,
        partial.likes,
        partial.retweets,
        ageSeconds
      ),
    };
  }

  private emit(tweet: Tweet): void {
    const filtered = this.customKeywords.length === 0 ||
      tweet.detectedKeywords.some((k) => this.customKeywords.includes(k)) ||
      tweet.isVip;

    if (filtered) {
      this.callbacks.forEach((cb) => cb(tweet));
    }
  }
}

export const tweetStream = new TweetStreamService();
