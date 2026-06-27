import type { Network } from '../types';

export async function executeSolanaSwap(
  tokenAddress: string,
  amountSol: number,
  slippageBps: number
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  await simulateDelay();
  if (Math.random() < 0.05) {
    return { success: false, error: 'Transaction failed: slippage exceeded' };
  }
  return {
    success: true,
    txHash: `${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
  };
}

export async function executeEvmSwap(
  _network: Network,
  tokenAddress: string,
  amountEth: number,
  slippageBps: number
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  await simulateDelay();
  if (Math.random() < 0.05) {
    return { success: false, error: '0x API: insufficient liquidity' };
  }
  return {
    success: true,
    txHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
  };
}

function simulateDelay(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));
}

export function getQuoteUrl(network: Network, tokenAddress: string, amount: number): string {
  if (network === 'solana') {
    return `https://jup.ag/swap/SOL-${tokenAddress}`;
  }
  return `https://app.uniswap.org/swap?outputCurrency=${tokenAddress}`;
}
