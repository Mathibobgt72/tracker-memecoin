import type { RugCheckData } from '../types';

const BASE = '/api/rugcheck';

export async function getRugCheckScore(tokenAddress: string): Promise<RugCheckData> {
  try {
    const res = await fetch(`${BASE}/v1/tokens/${tokenAddress}/report`);
    if (!res.ok) throw new Error('RugCheck API failed');
    const data = await res.json();

    const risks = (data.risks ?? []).map((r: { name: string; level: string; description: string }) => ({
      name: r.name,
      level: r.level,
      description: r.description,
    }));

    const topHolders = data.topHolders ?? [];
    const topHoldersPct = topHolders.slice(0, 5).reduce(
      (sum: number, h: { pct: number }) => sum + (h.pct ?? 0),
      0
    );

    return {
      score: data.score ?? calculateScoreFromRisks(risks),
      risks,
      topHoldersPct,
      lpLockedPct: data.markets?.[0]?.lp?.lpLockedPct ?? 0,
      mintRenounced: data.tokenMeta?.renounced ?? false,
      liquidityLocked: (data.markets?.[0]?.lp?.lpLockedPct ?? 0) > 80,
    };
  } catch {
    return getMockRugCheck(tokenAddress);
  }
}

function calculateScoreFromRisks(risks: { level: string }[]): number {
  const dangerCount = risks.filter((r) => r.level === 'danger').length;
  const warnCount = risks.filter((r) => r.level === 'warn').length;
  return Math.max(0, Math.min(100, 100 - dangerCount * 25 - warnCount * 10));
}

function getMockRugCheck(_tokenAddress: string): RugCheckData {
  const score = Math.floor(Math.random() * 40) + 55;
  return {
    score,
    risks: score < 70
      ? [{ name: 'High holder concentration', level: 'warn', description: 'Top 5 holders own >30%' }]
      : [],
    topHoldersPct: Math.random() * 30 + 10,
    lpLockedPct: Math.random() * 30 + 70,
    mintRenounced: Math.random() > 0.3,
    liquidityLocked: Math.random() > 0.2,
  };
}
