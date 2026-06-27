import { useState, useEffect } from 'react';
import { Wallet, Zap, TrendingUp, TrendingDown } from 'lucide-react';
import { useTerminalStore } from '../../stores/useTerminalStore';
import { usePositionStore } from '../../stores/usePositionStore';
import { executeSolanaSwap, executeEvmSwap } from '../../services/trading';
import { PRESET_AMOUNTS, PRESET_SLIPPAGE, NETWORK_LABELS } from '../../constants';
import { formatPrice, formatPercent } from '../../utils';
import type { Network, Position } from '../../types';

export function TradingPanel() {
  const network = useTerminalStore((s) => s.network);
  const setNetwork = useTerminalStore((s) => s.setNetwork);
  const tradeForm = useTerminalStore((s) => s.tradeForm);
  const setTradeForm = useTerminalStore((s) => s.setTradeForm);
  const selectedCoin = useTerminalStore((s) => s.selectedCoin);
  const degenMode = useTerminalStore((s) => s.degenMode);
  const positions = usePositionStore((s) => s.positions);
  const addPosition = usePositionStore((s) => s.addPosition);
  const closePosition = usePositionStore((s) => s.closePosition);
  const updatePositionPrice = usePositionStore((s) => s.updatePositionPrice);

  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastTx, setLastTx] = useState<string | null>(null);
  const [customSlippage, setCustomSlippage] = useState('');

  const nativeSymbol = network === 'solana' ? 'SOL' : network === 'bsc' ? 'BNB' : 'ETH';

  const handleConnectWallet = () => {
    const mockAddress = network === 'solana'
      ? `${Array.from({ length: 44 }, () => '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'[Math.floor(Math.random() * 58)]).join('')}`
      : `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    setWalletAddress(mockAddress);
    setWalletConnected(true);
  };

  const handleTurboBuy = async () => {
    if (!walletConnected) {
      handleConnectWallet();
      return;
    }

    setIsExecuting(true);
    const slippage = degenMode ? 50 : tradeForm.slippage;
    const slippageBps = slippage * 100;

    const result = network === 'solana'
      ? await executeSolanaSwap(tradeForm.tokenAddress, tradeForm.amount, slippageBps)
      : await executeEvmSwap(network, tradeForm.tokenAddress, tradeForm.amount, slippageBps);

    if (result.success && selectedCoin) {
      setLastTx(result.txHash ?? null);
      const entryPrice = parseFloat(selectedCoin.priceUsd);
      const position: Position = {
        id: `pos_${Date.now()}`,
        tokenAddress: tradeForm.tokenAddress || selectedCoin.baseToken.address,
        tokenSymbol: tradeForm.tokenSymbol || selectedCoin.baseToken.symbol,
        tokenName: selectedCoin.baseToken.name,
        network,
        entryPrice,
        currentPrice: entryPrice,
        amount: tradeForm.amount * 1000000 / entryPrice,
        amountNative: tradeForm.amount,
        openedAt: new Date(),
      };
      addPosition(position);
    }
    setIsExecuting(false);
  };

  const handleSell = (positionId: string, percentage: number) => {
    closePosition(positionId, percentage);
  };

  useEffect(() => {
    if (positions.length === 0) return;
    const interval = setInterval(() => {
      positions.forEach((pos) => {
        const basePrice =
          selectedCoin && pos.tokenSymbol === selectedCoin.baseToken.symbol
            ? parseFloat(selectedCoin.priceUsd)
            : pos.currentPrice;
        const jitter = basePrice * (1 + (Math.random() - 0.5) * 0.02);
        updatePositionPrice(pos.id, jitter);
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [positions, selectedCoin, updatePositionPrice]);

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="panel-header shrink-0">
        <span className="panel-title">TRADE</span>
        {walletConnected && (
          <span className="text-[10px] font-mono text-neon-green truncate max-w-[120px]">
            {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
          </span>
        )}
      </div>

      <div className="p-3 space-y-3 overflow-y-auto flex-1">
        {!walletConnected ? (
          <button onClick={handleConnectWallet} className="w-full btn-neon-cyan py-2 flex items-center justify-center gap-2">
            <Wallet size={14} />
            CONNECT {network === 'solana' ? 'PHANTOM' : 'METAMASK'}
          </button>
        ) : (
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="text-neon-green">● Connected</span>
            <button onClick={() => setWalletConnected(false)} className="text-terminal-muted hover:text-neon-red">
              Disconnect
            </button>
          </div>
        )}

        <div>
          <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Network</label>
          <div className="grid grid-cols-4 gap-1">
            {(['solana', 'ethereum', 'base', 'bsc'] as Network[]).map((n) => (
              <button
                key={n}
                onClick={() => setNetwork(n)}
                className={`py-1 text-[10px] font-mono rounded border transition-colors ${
                  network === n
                    ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                    : 'border-terminal-border text-terminal-muted hover:text-white'
                }`}
              >
                {NETWORK_LABELS[n]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Token</label>
          <input
            type="text"
            value={tradeForm.tokenAddress}
            onChange={(e) => setTradeForm({ tokenAddress: e.target.value })}
            placeholder="Token address..."
            className="input-terminal w-full mb-1"
          />
          {tradeForm.tokenSymbol && (
            <span className="text-[10px] font-mono text-neon-green">${tradeForm.tokenSymbol}</span>
          )}
        </div>

        <div>
          <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">
            Amount ({nativeSymbol})
          </label>
          <input
            type="number"
            value={tradeForm.amount}
            onChange={(e) => setTradeForm({ amount: parseFloat(e.target.value) || 0 })}
            className="input-terminal w-full mb-1"
            step="0.1"
          />
          <div className="grid grid-cols-4 gap-1">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                onClick={() => setTradeForm({ amount: amt })}
                className={`py-1 text-[10px] font-mono rounded border transition-colors ${
                  tradeForm.amount === amt
                    ? 'border-neon-green/50 bg-neon-green/10 text-neon-green'
                    : 'border-terminal-border text-terminal-muted hover:text-white'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Slippage</label>
          <div className="grid grid-cols-4 gap-1">
            {PRESET_SLIPPAGE.map((slip) => (
              <button
                key={slip}
                onClick={() => setTradeForm({ slippage: slip })}
                className={`py-1 text-[10px] font-mono rounded border transition-colors ${
                  tradeForm.slippage === slip
                    ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                    : 'border-terminal-border text-terminal-muted hover:text-white'
                }`}
              >
                {slip}%
              </button>
            ))}
          </div>
          <input
            type="number"
            value={customSlippage}
            onChange={(e) => {
              setCustomSlippage(e.target.value);
              const val = parseFloat(e.target.value);
              if (val > 0) setTradeForm({ slippage: val });
            }}
            placeholder="Custom %"
            className="input-terminal w-full mt-1"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="limit-order"
            checked={tradeForm.isLimitOrder}
            onChange={(e) => setTradeForm({ isLimitOrder: e.target.checked })}
            className="accent-neon-cyan"
          />
          <label htmlFor="limit-order" className="text-[10px] font-mono text-terminal-muted">
            Limit Order
          </label>
          {tradeForm.isLimitOrder && (
            <input
              type="number"
              placeholder="Target price"
              onChange={(e) => setTradeForm({ limitPrice: parseFloat(e.target.value) })}
              className="input-terminal flex-1"
            />
          )}
        </div>

        {!degenMode && rugWarning(selectedCoin)}

        <button
          id="turbo-buy-btn"
          onClick={handleTurboBuy}
          disabled={isExecuting}
          className="w-full py-2.5 bg-neon-green/20 border-2 border-neon-green text-neon-green font-mono font-bold text-sm rounded
                     hover:bg-neon-green/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Zap size={16} />
          {isExecuting ? 'EXECUTING...' : 'TURBO BUY'}
        </button>

        {lastTx && (
          <div className="text-[10px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/30 p-2 rounded">
            ✓ TX: {lastTx.slice(0, 8)}...{lastTx.slice(-8)}
          </div>
        )}

        {positions.length > 0 && (
          <div className="border-t border-terminal-border pt-3">
            <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-2">
              Open Positions ({positions.length})
            </span>
            {positions.map((pos) => {
              const pnl = ((pos.currentPrice - pos.entryPrice) / pos.entryPrice) * 100;
              const isProfit = pnl >= 0;
              return (
                <div key={pos.id} className="mb-2 p-2 bg-terminal-bg rounded border border-terminal-border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-bold text-white">${pos.tokenSymbol}</span>
                    <span className={`text-xs font-mono font-bold ${isProfit ? 'text-neon-green' : 'text-neon-red'}`}>
                      {isProfit ? <TrendingUp size={10} className="inline" /> : <TrendingDown size={10} className="inline" />}
                      {formatPercent(pnl)}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-terminal-muted mb-2">
                    Entry: {formatPrice(pos.entryPrice)} → Now: {formatPrice(pos.currentPrice)}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[25, 50, 100].map((pct) => (
                      <button
                        key={pct}
                        id={pct === 100 ? 'sell-100-btn' : undefined}
                        onClick={() => handleSell(pos.id, pct)}
                        className="btn-neon-red py-1 text-[9px]"
                      >
                        SELL {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function rugWarning(coin: ReturnType<typeof useTerminalStore.getState>['selectedCoin']) {
  if (!coin) return null;
  return (
    <div className="text-[10px] font-mono text-neon-yellow bg-neon-yellow/10 border border-neon-yellow/30 p-2 rounded">
      ⚠️ DYOR — Verify contract before trading
    </div>
  );
}
