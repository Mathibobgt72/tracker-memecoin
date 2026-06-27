import { Header } from '../components/layout/Header';
import { usePositionStore } from '../stores/usePositionStore';
import { formatPrice, formatPercent } from '../utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function PositionsPage() {
  const positions = usePositionStore((s) => s.positions);
  const closedPositions = usePositionStore((s) => s.closedPositions);
  const closePosition = usePositionStore((s) => s.closePosition);

  const totalPnl = positions.reduce((sum, pos) => {
    return sum + ((pos.currentPrice - pos.entryPrice) / pos.entryPrice) * 100;
  }, 0);

  const avgPnl = positions.length > 0 ? totalPnl / positions.length : 0;

  return (
    <div className="flex flex-col h-full">
      <Header />

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h2 className="text-lg font-mono font-bold text-neon-green mb-1">POSITION TRACKER</h2>
            <p className="text-xs font-mono text-terminal-muted">Live positions and trade history</p>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <StatCard label="Open Positions" value={String(positions.length)} color="cyan" />
            <StatCard label="Avg PnL" value={formatPercent(avgPnl)} color={avgPnl >= 0 ? 'green' : 'red'} />
            <StatCard label="Closed Trades" value={String(closedPositions.length)} color="cyan" />
            <StatCard
              label="Win Rate"
              value={closedPositions.length > 0 ? '—' : '—'}
              color="green"
            />
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">OPEN POSITIONS</span>
            </div>
            {positions.length === 0 ? (
              <div className="p-8 text-center">
                <span className="text-xs font-mono text-terminal-muted">No open positions — hit TURBO BUY to start</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-terminal-border text-[10px] font-mono text-terminal-muted uppercase">
                      <th className="text-left p-3">Token</th>
                      <th className="text-left p-3">Network</th>
                      <th className="text-right p-3">Entry</th>
                      <th className="text-right p-3">Current</th>
                      <th className="text-right p-3">PnL</th>
                      <th className="text-right p-3">Size</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((pos) => {
                      const pnl = ((pos.currentPrice - pos.entryPrice) / pos.entryPrice) * 100;
                      const isProfit = pnl >= 0;
                      return (
                        <tr key={pos.id} className="border-b border-terminal-border hover:bg-terminal-bg/50">
                          <td className="p-3">
                            <span className="text-xs font-mono font-bold text-white">${pos.tokenSymbol}</span>
                            <span className="text-[10px] font-mono text-terminal-muted block">{pos.tokenName}</span>
                          </td>
                          <td className="p-3 text-xs font-mono text-neon-cyan uppercase">{pos.network}</td>
                          <td className="p-3 text-xs font-mono text-right">{formatPrice(pos.entryPrice)}</td>
                          <td className="p-3 text-xs font-mono text-right">{formatPrice(pos.currentPrice)}</td>
                          <td className={`p-3 text-xs font-mono text-right font-bold ${isProfit ? 'text-neon-green' : 'text-neon-red'}`}>
                            {isProfit ? <TrendingUp size={10} className="inline mr-1" /> : <TrendingDown size={10} className="inline mr-1" />}
                            {formatPercent(pnl)}
                          </td>
                          <td className="p-3 text-xs font-mono text-right">{pos.amountNative} SOL</td>
                          <td className="p-3 text-right">
                            <div className="flex gap-1 justify-end">
                              {[25, 50, 100].map((pct) => (
                                <button
                                  key={pct}
                                  onClick={() => closePosition(pos.id, pct)}
                                  className="btn-neon-red py-0.5 px-2 text-[9px]"
                                >
                                  {pct}%
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {closedPositions.length > 0 && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">CLOSED POSITIONS</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-terminal-border text-[10px] font-mono text-terminal-muted uppercase">
                      <th className="text-left p-3">Token</th>
                      <th className="text-right p-3">Entry</th>
                      <th className="text-right p-3">Exit</th>
                      <th className="text-right p-3">PnL</th>
                      <th className="text-right p-3">Closed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {closedPositions.map((pos) => {
                      const pnl = ((pos.currentPrice - pos.entryPrice) / pos.entryPrice) * 100;
                      return (
                        <tr key={pos.id} className="border-b border-terminal-border opacity-60">
                          <td className="p-3 text-xs font-mono">${pos.tokenSymbol}</td>
                          <td className="p-3 text-xs font-mono text-right">{formatPrice(pos.entryPrice)}</td>
                          <td className="p-3 text-xs font-mono text-right">{formatPrice(pos.currentPrice)}</td>
                          <td className={`p-3 text-xs font-mono text-right ${pnl >= 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                            {formatPercent(pnl)}
                          </td>
                          <td className="p-3 text-[10px] font-mono text-right text-terminal-muted">
                            {pos.openedAt.toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: 'green' | 'red' | 'cyan' }) {
  const colors = {
    green: 'text-neon-green border-neon-green/30',
    red: 'text-neon-red border-neon-red/30',
    cyan: 'text-neon-cyan border-neon-cyan/30',
  };
  return (
    <div className={`panel p-4 border ${colors[color]}`}>
      <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">{label}</span>
      <span className={`text-xl font-mono font-bold ${colors[color].split(' ')[0]}`}>{value}</span>
    </div>
  );
}
