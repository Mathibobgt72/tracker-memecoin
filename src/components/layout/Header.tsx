import { Link, useLocation } from 'react-router-dom';
import { Bell, BarChart3, List, Eye, Volume2, VolumeX, Zap, ZapOff } from 'lucide-react';
// La correction est sur la ligne ci-dessous (j'ai ajouté un ../)
import { useTerminalStore } from '../../stores/useTerminalStore';

export function Header() {
  const location = useLocation();
  const degenMode = useTerminalStore((s) => s.degenMode);
  const alertsMuted = useTerminalStore((s) => s.alertsMuted);
  const toggleDegenMode = useTerminalStore((s) => s.toggleDegenMode);
  const toggleAlertsMuted = useTerminalStore((s) => s.toggleAlertsMuted);

  const navItems = [
    { path: '/', label: 'TERMINAL', icon: BarChart3 },
    { path: '/alerts', label: 'ALERTS', icon: Bell },
    { path: '/positions', label: 'POSITIONS', icon: List },
    { path: '/watchlist', label: 'WATCHLIST', icon: Eye },
  ];

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-terminal-border bg-terminal-surface shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-neon-green/20 border border-neon-green/50 flex items-center justify-center">
            <span className="text-neon-green font-mono font-bold text-sm">M</span>
          </div>
          <div>
            <h1 className="text-sm font-bold font-mono text-neon-green tracking-wider">MEME TERMINAL</h1>
            <p className="text-[10px] text-terminal-muted font-mono">v1.0 — DEGEN EDITION</p>
          </div>
        </div>

        <nav className="flex gap-1 ml-6">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-colors ${
                location.pathname === path
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30'
                  : 'text-terminal-muted hover:text-white hover:bg-terminal-border/50'
              }`}
            >
              <Icon size={14} />
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-[10px] text-terminal-muted font-mono hidden lg:block">
          <kbd className="px-1 py-0.5 bg-terminal-bg border border-terminal-border rounded">B</kbd> Buy
          <span className="mx-2">·</span>
          <kbd className="px-1 py-0.5 bg-terminal-bg border border-terminal-border rounded">S</kbd> Sell
          <span className="mx-2">·</span>
          <kbd className="px-1 py-0.5 bg-terminal-bg border border-terminal-border rounded">R</kbd> Refresh
          <span className="mx-2">·</span>
          <kbd className="px-1 py-0.5 bg-terminal-bg border border-terminal-border rounded">A</kbd> Mute
        </div>

        <button
          onClick={toggleAlertsMuted}
          className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono border transition-colors ${
            alertsMuted
              ? 'border-neon-red/50 text-neon-red bg-neon-red/10'
              : 'border-terminal-border text-terminal-muted hover:text-white'
          }`}
          title="Toggle alerts (A)"
        >
          {alertsMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          {alertsMuted ? 'MUTED' : 'ALERTS'}
        </button>

        <button
          onClick={toggleDegenMode}
          className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono border transition-colors ${
            degenMode
              ? 'border-neon-green/50 text-neon-green bg-neon-green/10'
              : 'border-terminal-border text-terminal-muted hover:text-white'
          }`}
        >
          {degenMode ? <Zap size={14} /> : <ZapOff size={14} />}
          DEGEN {degenMode ? 'ON' : 'OFF'}
        </button>

        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-neon" />
          <span className="text-[10px] font-mono text-neon-green">LIVE</span>
        </div>
      </div>
    </header>
  );
}