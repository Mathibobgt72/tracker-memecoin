export const VIP_ACCOUNTS = [
  { username: 'elonmusk', displayName: 'Elon Musk', verified: true, followers: 200_000_000 },
  { username: 'VitalikButerin', displayName: 'Vitalik Buterin', verified: true, followers: 5_500_000 },
  { username: 'cz_binance', displayName: 'CZ', verified: true, followers: 9_000_000 },
] as const;

export const MEME_KEYWORDS = [
  'dog', 'doge', 'shib', 'pepe', 'moon', 'pump', 'meme', 'cat', 'frog',
  'bonk', 'wif', 'trump', 'maga', 'ai', 'gpt', 'sol', 'eth', 'base',
  '100x', 'gem', 'alpha', 'degen', 'ape', 'lfg', 'wagmi', 'rekt',
];

export const BULLISH_WORDS = [
  'moon', 'pump', 'bullish', 'buy', 'gem', 'alpha', 'lfg', 'wagmi',
  '100x', 'launch', 'listing', 'breakout', 'rocket', '🚀', '💎',
];

export const BEARISH_WORDS = [
  'dump', 'bearish', 'sell', 'rug', 'scam', 'fud', 'rekt', 'dead',
  'warning', 'avoid', 'honeypot', '💀', '📉',
];

export const PRESET_AMOUNTS = [0.1, 0.5, 1, 5];
export const PRESET_SLIPPAGE = [10, 25, 50];

export const NETWORK_LABELS: Record<string, string> = {
  solana: 'Solana',
  ethereum: 'Ethereum',
  base: 'Base',
  bsc: 'BSC',
};

export const CHAIN_IDS: Record<string, number> = {
  ethereum: 1,
  base: 8453,
  bsc: 56,
};

export const QUICK_LINKS = (address: string, chain: string) => ({
  dexscreener: `https://dexscreener.com/${chain}/${address}`,
  birdeye: chain === 'solana' ? `https://birdeye.so/token/${address}` : `https://birdeye.so/token/${address}?chain=${chain}`,
  photon: chain === 'solana' ? `https://photon-sol.tinyastro.io/en/lp/${address}` : '#',
  bullx: `https://bullx.io/terminal?chainId=${chain}&address=${address}`,
});
