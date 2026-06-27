import type { NewsItem } from '../types';

export async function getCryptoNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch('/api/cryptopanic/api/v1/posts/?auth_token=free&public=true&filter=hot');
    if (!res.ok) throw new Error('CryptoPanic API failed');
    const data = await res.json();
    return (data.results ?? []).map(mapNewsItem);
  } catch {
    return getMockNews();
  }
}

function mapNewsItem(item: {
  id: number;
  title: string;
  url: string;
  source: { title: string };
  published_at: string;
  votes: { positive: number; negative: number };
  currencies?: { code: string }[];
}): NewsItem {
  const positive = item.votes?.positive ?? 0;
  const negative = item.votes?.negative ?? 0;
  let sentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (positive > negative * 1.5) sentiment = 'bullish';
  else if (negative > positive * 1.5) sentiment = 'bearish';

  return {
    id: String(item.id),
    title: item.title,
    url: item.url,
    source: item.source?.title ?? 'Unknown',
    publishedAt: new Date(item.published_at),
    sentiment,
    currencies: (item.currencies ?? []).map((c) => c.code),
  };
}

function getMockNews(): NewsItem[] {
  const now = Date.now();
  return [
    { id: '1', title: 'PEPE surges 40% after Elon Musk tweet mentions frog meme', url: '#', source: 'CryptoNews', publishedAt: new Date(now - 120000), sentiment: 'bullish', currencies: ['PEPE'] },
    { id: '2', title: 'New Solana meme coin NEIRO hits $100M market cap in 2 hours', url: '#', source: 'DeFi Daily', publishedAt: new Date(now - 300000), sentiment: 'bullish', currencies: ['NEIRO'] },
    { id: '3', title: 'WARNING: Honeypot detected in $SCAM token on BSC', url: '#', source: 'RugAlert', publishedAt: new Date(now - 600000), sentiment: 'bearish', currencies: ['SCAM'] },
    { id: '4', title: 'Bonk ecosystem expands with new BONKbot trading features', url: '#', source: 'Solana News', publishedAt: new Date(now - 900000), sentiment: 'bullish', currencies: ['BONK'] },
    { id: '5', title: 'Meme coin sector sees $2B inflow as retail FOMO intensifies', url: '#', source: 'CoinDesk', publishedAt: new Date(now - 1200000), sentiment: 'bullish', currencies: [] },
    { id: '6', title: 'SEC warns investors about unregistered meme token offerings', url: '#', source: 'Reuters', publishedAt: new Date(now - 1800000), sentiment: 'bearish', currencies: [] },
    { id: '7', title: 'WIF breaks resistance at $3, analysts eye $5 target', url: '#', source: 'TradingView', publishedAt: new Date(now - 2400000), sentiment: 'bullish', currencies: ['WIF'] },
    { id: '8', title: 'Liquidity pulled from multiple Base chain meme tokens', url: '#', source: 'DeFi Safety', publishedAt: new Date(now - 3600000), sentiment: 'bearish', currencies: [] },
  ];
}
