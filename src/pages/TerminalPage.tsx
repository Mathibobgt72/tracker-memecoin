import { useEffect } from 'react';
import { Header } from '../components/layout/Header';
import { TickerTape } from '../components/layout/TickerTape';
import { BreakingBanner } from '../components/layout/BreakingBanner';
import { TwitterFeed } from '../components/twitter/TwitterFeed';
import { TradingChart } from '../components/chart/TradingChart';
import { CoinInfoPanel } from '../components/chart/CoinInfoPanel';
import { TradingPanel } from '../components/trading/TradingPanel';
import { NewsAggregator } from '../components/news/NewsAggregator';
import { useTerminalStore } from '../stores/useTerminalStore';
import { getTrendingMemeCoins } from '../services/dexscreener';
import { useTweetStream, useKeyboardShortcuts, useNotificationPermission } from '../hooks';

export function TerminalPage() {
  const setTrendingCoins = useTerminalStore((s) => s.setTrendingCoins);
  const setSelectedCoin = useTerminalStore((s) => s.setSelectedCoin);
  const setTradeForm = useTerminalStore((s) => s.setTradeForm);

  useTweetStream();
  useKeyboardShortcuts();
  useNotificationPermission();

  useEffect(() => {
    getTrendingMemeCoins().then((coins) => {
      setTrendingCoins(coins);
      if (coins.length > 0) {
        setSelectedCoin(coins[0]);
        setTradeForm({
          tokenAddress: coins[0].baseToken.address,
          tokenSymbol: coins[0].baseToken.symbol,
        });
      }
    });

    const interval = setInterval(() => {
      getTrendingMemeCoins().then(setTrendingCoins);
    }, 30000);

    return () => clearInterval(interval);
  }, [setTrendingCoins, setSelectedCoin, setTradeForm]);

  return (
    <div className="flex flex-col h-full">
      <Header />
      <TickerTape />
      <BreakingBanner />

      <div className="flex-1 grid grid-cols-12 gap-1 p-1 min-h-0 overflow-hidden">
        <div className="col-span-3 min-h-0 overflow-hidden">
          <TwitterFeed />
        </div>

        <div className="col-span-6 flex flex-col gap-1 min-h-0 overflow-hidden">
          <TradingChart />
          <CoinInfoPanel />
        </div>

        <div className="col-span-3 flex flex-col gap-1 min-h-0 overflow-hidden">
          <div className="flex-[3] min-h-0 overflow-hidden">
            <TradingPanel />
          </div>
          <div className="flex-[2] min-h-0 overflow-hidden">
            <NewsAggregator />
          </div>
        </div>
      </div>
    </div>
  );
}
