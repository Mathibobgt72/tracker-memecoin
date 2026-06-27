import { useState } from 'react';
import { Plus, Trash2, Star, ExternalLink } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useWatchlistStore } from '../stores/useAlertStore';
import { useTerminalStore } from '../stores/useTerminalStore';
import { findAndLoadCoin } from '../hooks';
import { QUICK_LINKS, NETWORK_LABELS } from '../constants';
import type { Network } from '../types';

export function WatchlistPage() {
  const items = useWatchlistStore((s) => s.items);
  const addItem = useWatchlistStore((s) => s.addItem);
  const removeItem = useWatchlistStore((s) => s.removeItem);
  const updateNotes = useWatchlistStore((s) => s.updateNotes);
  const selectedCoin = useTerminalStore((s) => s.selectedCoin);

  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [network, setNetwork] = useState<Network>('solana');
  const [notes, setNotes] = useState('');

  const handleAdd = () => {
    if (!symbol.trim() || !address.trim()) return;
    addItem({
      symbol: symbol.trim().toUpperCase(),
      name: name.trim() || symbol.trim(),
      address: address.trim(),
      network,
      notes: notes.trim(),
    });
    setSymbol('');
    setName('');
    setAddress('');
    setNotes('');
  };

  const handleAddCurrent = () => {
    if (!selectedCoin) return;
    addItem({
      symbol: selectedCoin.baseToken.symbol,
      name: selectedCoin.baseToken.name,
      address: selectedCoin.baseToken.address,
      network: (selectedCoin.chainId as Network) || 'solana',
      notes: '',
    });
  };

  return (
    <div className="flex flex-col h-full">
      <Header />

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-mono font-bold text-neon-cyan mb-1">WATCHLIST</h2>
              <p className="text-xs font-mono text-terminal-muted">Track coins with custom notes</p>
            </div>
            {selectedCoin && (
              <button onClick={handleAddCurrent} className="btn-neon-cyan flex items-center gap-1">
                <Star size={14} /> Add Current Coin
              </button>
            )}
          </div>

          <div className="panel p-4">
            <h3 className="text-xs font-mono font-bold text-neon-green mb-3 flex items-center gap-2">
              <Plus size={14} /> ADD TO WATCHLIST
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="Symbol (e.g. PEPE)"
                className="input-terminal"
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="input-terminal"
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Contract address"
                className="input-terminal col-span-2"
              />
              <select
                value={network}
                onChange={(e) => setNetwork(e.target.value as Network)}
                className="input-terminal"
              >
                {Object.entries(NETWORK_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="input-terminal"
              />
            </div>
            <button onClick={handleAdd} className="btn-neon-green mt-3 py-2 px-4">
              ADD TO WATCHLIST
            </button>
          </div>

          {items.length === 0 ? (
            <div className="panel p-8 text-center">
              <span className="text-xs font-mono text-terminal-muted">Watchlist is empty</span>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => {
                const links = QUICK_LINKS(item.address, item.network);
                return (
                  <div key={item.id} className="panel p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono font-bold text-white">${item.symbol}</span>
                          <span className="text-xs font-mono text-terminal-muted">{item.name}</span>
                          <span className="text-[10px] font-mono text-neon-cyan uppercase">{item.network}</span>
                        </div>
                        <code className="text-[10px] font-mono text-terminal-muted block mt-1">
                          {item.address}
                        </code>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => findAndLoadCoin(item.symbol)}
                          className="btn-neon-cyan py-1 px-2 text-[10px]"
                        >
                          LOAD
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-terminal-muted hover:text-neon-red p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={item.notes}
                      onChange={(e) => updateNotes(item.id, e.target.value)}
                      placeholder="Add notes..."
                      className="input-terminal w-full mt-2 h-16 resize-none"
                    />
                    <div className="flex gap-3 mt-2">
                      {Object.entries(links).map(([name, url]) => (
                        <a
                          key={name}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[10px] font-mono text-neon-cyan hover:text-neon-green uppercase"
                        >
                          <ExternalLink size={10} /> {name}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
