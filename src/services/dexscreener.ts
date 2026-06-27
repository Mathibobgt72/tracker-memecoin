import type { CoinPair } from '../types';

const BASE = '/api/dexscreener';

export async function searchCoins(query: string): Promise<CoinPair[]> {
  try {
    const res = await fetch(`${BASE}/latest/dex/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('DexScreener search failed');
    const data = await res.json();
    return data.pairs ?? [];
  } catch {
    return getMockTrendingCoins().filter(
      (c) =>
        c.baseToken.symbol.toLowerCase().includes(query.toLowerCase()) ||
        c.baseToken.name.toLowerCase().includes(query.toLowerCase())
    );
  }
}

export async function getTokenPairs(chain: string, address: string): Promise<CoinPair[]> {
  try {
    const res = await fetch(`${BASE}/latest/dex/tokens/${address}`);
    if (!res.ok) throw new Error('DexScreener token lookup failed');
    const data = await res.json();
    return data.pairs ?? [];
  } catch {
    return getMockTrendingCoins().filter((c) => c.baseToken.address === address);
  }
}

export async function getTrendingMemeCoins(): Promise<CoinPair[]> {
  try {
    const queries = ['pepe', 'doge', 'shib', 'bonk', 'wif', 'meme', 'trump', 'ai'];
    const results = await Promise.all(
      queries.map((q) =>
        fetch(`${BASE}/latest/dex/search?q=${q}`)
          .then((r) => r.json())
          .then((d) => d.pairs ?? [])
          .catch(() => [])
      )
    );
    const allPairs: CoinPair[] = results.flat();
    const unique = new Map<string, CoinPair>();
    for (const pair of allPairs) {
      if (!unique.has(pair.baseToken.address)) {
        unique.set(pair.baseToken.address, pair);
      }
    }
    const sorted = [...unique.values()]
      .sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0))
      .slice(0, 20);
    if (sorted.length > 0) return sorted;
    return getMockTrendingCoins();
  } catch {
    return getMockTrendingCoins();
  }
}

function getMockTrendingCoins(): CoinPair[] {
  const now = Date.now();
  const coins = [
    { symbol: 'PEPE', name: 'Pepe', price: 0.00001234, change: 15.7, vol: 45_000_000, mcap: 5_200_000_000, age: now - 86400000 * 400 },
    { symbol: 'DOGE', name: 'Dogecoin', price: 0.3842, change: 3.2, vol: 890_000_000, mcap: 55_000_000_000, age: now - 86400000 * 3000 },
    { symbol: 'SHIB', name: 'Shiba Inu', price: 0.00002456, change: -2.1, vol: 120_000_000, mcap: 14_500_000_000, age: now - 86400000 * 1500 },
    { symbol: 'BONK', name: 'Bonk', price: 0.00003456, change: 28.4, vol: 78_000_000, mcap: 2_100_000_000, age: now - 86400000 * 700 },
    { symbol: 'WIF', name: 'dogwifhat', price: 2.87, change: 8.9, vol: 156_000_000, mcap: 2_870_000_000, age: now - 86400000 * 365 },
    { symbol: 'FLOKI', name: 'Floki', price: 0.000189, change: 12.3, vol: 34_000_000, mcap: 1_800_000_000, age: now - 86400000 * 900 },
    { symbol: 'BRETT', name: 'Brett', price: 0.156, change: -5.4, vol: 22_000_000, mcap: 1_550_000_000, age: now - 86400000 * 200 },
    { symbol: 'MOG', name: 'Mog Coin', price: 0.00000234, change: 45.2, vol: 18_000_000, mcap: 920_000_000, age: now - 86400000 * 180 },
    { symbol: 'POPCAT', name: 'Popcat', price: 1.23, change: 22.1, vol: 67_000_000, mcap: 1_200_000_000, age: now - 86400000 * 120 },
    { symbol: 'MEW', name: 'cat in a dogs world', price: 0.0089, change: -8.7, vol: 12_000_000, mcap: 780_000_000, age: now - 86400000 * 250 },
    { symbol: 'NEIRO', name: 'Neiro', price: 0.0012, change: 67.8, vol: 89_000_000, mcap: 1_100_000_000, age: now - 1800000 },
    { symbol: 'GOAT', name: 'Goatseus Maximus', price: 0.67, change: -12.4, vol: 45_000_000, mcap: 670_000_000, age: now - 86400000 * 60 },
    { symbol: 'PNUT', name: 'Peanut the Squirrel', price: 0.89, change: 34.5, vol: 56_000_000, mcap: 890_000_000, age: now - 2700000 },
    { symbol: 'ACT', name: 'Act I', price: 0.234, change: 19.8, vol: 23_000_000, mcap: 234_000_000, age: now - 86400000 * 30 },
    { symbol: 'FARTCOIN', name: 'Fartcoin', price: 0.78, change: 89.2, vol: 34_000_000, mcap: 780_000_000, age: now - 900000 },
    { symbol: 'AI16Z', name: 'ai16z', price: 1.45, change: -3.2, vol: 78_000_000, mcap: 1_450_000_000, age: now - 86400000 * 45 },
    { symbol: 'GIGA', name: 'Giga Chad', price: 0.034, change: 11.1, vol: 8_000_000, mcap: 340_000_000, age: now - 86400000 * 90 },
    { symbol: 'MOODENG', name: 'Moo Deng', price: 0.45, change: 56.7, vol: 67_000_000, mcap: 450_000_000, age: now - 5400000 },
    { symbol: 'CHILLGUY', name: 'Chill Guy', price: 0.23, change: -15.3, vol: 19_000_000, mcap: 230_000_000, age: now - 86400000 * 20 },
    { symbol: 'PONKE', name: 'Ponke', price: 0.56, change: 7.8, vol: 11_000_000, mcap: 560_000_000, age: now - 86400000 * 300 },
  ];

  return coins.map((c, i) => ({
    chainId: 'solana',
    dexId: 'raydium',
    url: `https://dexscreener.com/solana/mock${i}`,
    pairAddress: `mock_pair_${i}`,
    baseToken: {
      address: `mock_addr_${c.symbol.toLowerCase()}`,
      name: c.name,
      symbol: c.symbol,
    },
    quoteToken: { address: 'So11111111111111111111111111111111111111112', name: 'Wrapped SOL', symbol: 'SOL' },
    priceUsd: String(c.price),
    priceNative: String(c.price / 200),
    txns: {
      m5: { buys: Math.floor(Math.random() * 200), sells: Math.floor(Math.random() * 100) },
      h1: { buys: Math.floor(Math.random() * 1000), sells: Math.floor(Math.random() * 500) },
      h6: { buys: Math.floor(Math.random() * 5000), sells: Math.floor(Math.random() * 2500) },
      h24: { buys: Math.floor(Math.random() * 20000), sells: Math.floor(Math.random() * 10000) },
    },
    volume: { m5: c.vol * 0.01, h1: c.vol * 0.05, h6: c.vol * 0.2, h24: c.vol },
    priceChange: { m5: c.change * 0.3, h1: c.change * 0.6, h6: c.change * 0.8, h24: c.change },
    liquidity: { usd: c.mcap * 0.02, base: 1000000, quote: 5000 },
    fdv: c.mcap,
    marketCap: c.mcap,
    pairCreatedAt: c.age,
    info: { imageUrl: undefined },
  }));
}

export function generateMockCandles(basePrice: number, count = 100): import('../types').CandleData[] {
  const candles: import('../types').CandleData[] = [];
  let price = basePrice;
  const now = Math.floor(Date.now() / 1000);
  const interval = 60;

  for (let i = count; i >= 0; i--) {
    const change = (Math.random() - 0.48) * 0.03;
    const open = price;
    const close = price * (1 + change);
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    const volume = Math.random() * 1000000 + 50000;

    candles.push({
      time: now - i * interval,
      open,
      high,
      low,
      close,
      volume,
    });
    price = close;
  }
  return candles;
}
