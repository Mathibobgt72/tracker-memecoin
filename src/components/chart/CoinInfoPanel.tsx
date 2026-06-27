import { useEffect, useState } from 'react';
import { Copy, ExternalLink, Shield, Check, X } from 'lucide-react';
import { useTerminalStore } from '../../stores/useTerminalStore';
import { getRugCheckScore } from '../../services/rugcheck';
import { formatCompact, formatPrice, getCoinAge, copyToClipboard } from '../../utils';
import { QUICK_LINKS } from '../../constants';
import type { RugCheckData } from '../../types';

export function CoinInfoPanel() {
  const selectedCoin = useTerminalStore((s) => s.selectedCoin);
  const degenMode = useTerminalStore((s) => s.degenMode);
  const [rugData, setRugData] = useState<RugCheckData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!selectedCoin) {
      setRugData(null);
      return;
    }
    getRugCheckScore(selectedCoin.baseToken.address).then(setRugData);
  }, [selectedCoin]);

  if (!selectedCoin) {
    return (
      <div className="panel h-36 flex items-center justify-center shrink-0">
        <span className="text-xs font-mono text-terminal-muted">No coin selected</span>
      </div>
    );
  }

  const handleCopy = async () => {
    await copyToClipboard(selectedCoin.baseToken.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rugScore = rugData?.score ?? 0;
  const rugColor = rugScore >= 80 ? 'text-neon-green' : rugScore >= 50 ? 'text-neon-yellow' : 'text-neon-red';
  const links = QUICK_LINKS(selectedCoin.baseToken.address, selectedCoin.chainId);

  return (
    <div className="panel shrink-0">
      <div className="panel-header">
        <span className="panel-title">{selectedCoin.baseToken.name} INFO</span>
        <span className="text-[10px] font-mono text-terminal-muted">
          {getCoinAge(selectedCoin.pairCreatedAt)}
        </span>
      </div>

      <div className="p-3 grid grid-cols-4 gap-3">
        <Stat label="Price" value={formatPrice(parseFloat(selectedCoin.priceUsd))} />
        <Stat label="Market Cap" value={`$${formatCompact(selectedCoin.marketCap)}`} />
        <Stat label="Liquidity" value={`$${formatCompact(selectedCoin.liquidity?.usd ?? 0)}`} />
        <Stat label="24h Volume" value={`$${formatCompact(selectedCoin.volume?.h24 ?? 0)}`} />

        <div className="col-span-2">
          <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Contract</span>
          <div className="flex items-center gap-1">
            <code className="text-[10px] font-mono text-neon-cyan truncate flex-1">
              {selectedCoin.baseToken.address}
            </code>
            <button onClick={handleCopy} className="text-terminal-muted hover:text-neon-cyan shrink-0">
              {copied ? <Check size={12} className="text-neon-green" /> : <Copy size={12} />}
            </button>
          </div>
        </div>

        <div>
          <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Rug Score</span>
          <div className="flex items-center gap-1">
            <Shield size={12} className={rugColor} />
            <span className={`text-sm font-mono font-bold ${rugColor}`}>
              {rugScore}/100
            </span>
          </div>
          {!degenMode && rugScore < 50 && (
            <span className="text-[9px] font-mono text-neon-red">⚠️ HIGH RISK</span>
          )}
        </div>

        <div>
          <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Top Holders</span>
          <span className="text-xs font-mono text-white">
            {rugData?.topHoldersPct?.toFixed(1) ?? '—'}%
          </span>
        </div>

        <div className="col-span-4 flex gap-4">
          <SafetyCheck
            label="Mint Renounced"
            value={rugData?.mintRenounced ?? false}
            degenMode={degenMode}
          />
          <SafetyCheck
            label="LP Locked"
            value={rugData?.liquidityLocked ?? false}
            degenMode={degenMode}
          />
          <SafetyCheck
            label={`LP Lock ${rugData?.lpLockedPct?.toFixed(0) ?? 0}%`}
            value={(rugData?.lpLockedPct ?? 0) > 80}
            degenMode={degenMode}
          />
        </div>

        <div className="col-span-4 flex gap-2">
          {Object.entries(links).map(([name, url]) => (
            <a
              key={name}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] font-mono text-neon-cyan hover:text-neon-green transition-colors uppercase"
            >
              <ExternalLink size={10} />
              {name}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-[9px] font-mono text-terminal-muted uppercase block mb-0.5">{label}</span>
      <span className="text-xs font-mono font-semibold text-white">{value}</span>
    </div>
  );
}

function SafetyCheck({
  label,
  value,
  degenMode,
}: {
  label: string;
  value: boolean;
  degenMode: boolean;
}) {
  if (degenMode) return null;
  return (
    <div className="flex items-center gap-1">
      {value ? (
        <Check size={12} className="text-neon-green" />
      ) : (
        <X size={12} className="text-neon-red" />
      )}
      <span className={`text-[10px] font-mono ${value ? 'text-neon-green' : 'text-neon-red'}`}>
        {label}
      </span>
    </div>
  );
}
