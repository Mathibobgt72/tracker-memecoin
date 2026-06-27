import { useTerminalStore } from '../../stores/useTerminalStore';
import { formatPrice, formatPercent, isNewListing } from '../../utils';

export function TickerTape() {
  const trendingCoins = useTerminalStore((s) => s.trendingCoins);
  const setSelectedCoin = useTerminalStore((s) => s.setSelectedCoin);
  const setTradeForm = useTerminalStore((s) => s.setTradeForm);

  if (trendingCoins.length === 0) {
    return (
      <div className="h-8 bg-terminal-surface border-b border-terminal-border flex items-center px-4">
        <span className="text-xs font-mono text-terminal-muted animate-pulse">Loading market data...</span>
      </div>
    );
  }

  const items = [...trendingCoins, ...trendingCoins];

  return (
    <div className="h-8 bg-terminal-surface border-b border-terminal-border overflow-hidden relative shrink-0">
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-terminal-surface to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-terminal-surface to-transparent z-10" />
      <div className="flex animate-marquee whitespace-nowrap py-1.5">
        {items.map((coin, i) => {
          const change = coin.priceChange?.m5 ?? coin.priceChange?.h1 ?? 0;
          const isPositive = change >= 0;
          const isNew = isNewListing(coin.pairCreatedAt);
          const volSpike = (coin.volume?.m5 ?? 0) > (coin.volume?.h1 ?? 1) * 0.15;

          return (
            <button
              key={`${coin.baseToken.address}-${i}`}
              onClick={() => {
                setSelectedCoin(coin);
                setTradeForm({
                  tokenAddress: coin.baseToken.address,
                  tokenSymbol: coin.baseToken.symbol,
                });
              }}
              className="inline-flex items-center gap-2 px-4 hover:bg-terminal-border/30 transition-colors cursor-pointer"
            >
              <span className="text-xs font-mono font-semibold text-white">
                {coin.baseToken.symbol}
              </span>
              <span className="text-xs font-mono text-terminal-muted">
                {formatPrice(parseFloat(coin.priceUsd))}
              </span>
              <span className={`text-xs font-mono font-semibold ${isPositive ? 'text-neon-green' : 'text-neon-red'}`}>
                {formatPercent(change)}
              </span>
              {volSpike && (
                <span className="text-[9px] font-mono text-neon-yellow bg-neon-yellow/10 px-1 rounded">
                  VOL↑
                </span>
              )}
              {isNew && (
                <span className="text-[9px] font-mono text-neon-cyan bg-neon-cyan/10 px-1 rounded animate-pulse">
                  NEW
                </span>
              )}
              <span className="text-terminal-border mx-1">|</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
