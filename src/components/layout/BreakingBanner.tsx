import { useTerminalStore } from '../../stores/useTerminalStore';

export function BreakingBanner() {
  const breakingAlert = useTerminalStore((s) => s.breakingAlert);
  const vipFlash = useTerminalStore((s) => s.vipFlash);

  return (
    <>
      {vipFlash && (
        <div
          className={`fixed inset-0 z-50 pointer-events-none ${
            vipFlash === 'green' ? 'animate-flash-green' : 'animate-flash-red'
          }`}
        />
      )}

      {breakingAlert && (
        <div className="h-7 bg-neon-red/20 border-b border-neon-red/50 flex items-center overflow-hidden shrink-0">
          <div className="bg-neon-red px-3 py-1 text-[10px] font-mono font-bold text-white shrink-0 animate-pulse">
            BREAKING
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-mono text-neon-red px-3 animate-marquee whitespace-nowrap">
              {breakingAlert}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
