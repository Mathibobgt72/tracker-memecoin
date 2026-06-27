import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CrosshairMode, IChartApi, ISeriesApi } from 'lightweight-charts';
import { useTerminalStore } from '../../stores/useTerminalStore';
import { generateMockCandles } from '../../services/dexscreener';
import type { TimeFrame } from '../../types';

const TIMEFRAMES: TimeFrame[] = ['1m', '5m', '15m', '1H'];

export function TradingChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const ema9Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const ema21Ref = useRef<ISeriesApi<'Line'> | null>(null);

  const selectedCoin = useTerminalStore((s) => s.selectedCoin);
  const timeFrame = useTerminalStore((s) => s.timeFrame);
  const setTimeFrame = useTerminalStore((s) => s.setTimeFrame);
  const isLoadingCoin = useTerminalStore((s) => s.isLoadingCoin);
  const [pumpDetected, setPumpDetected] = useState(false);
  const [priceTarget, setPriceTarget] = useState<number | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0A0A0F' },
        textColor: '#6B7280',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: '#1E1E2E' },
        horzLines: { color: '#1E1E2E' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#00D4FF33', labelBackgroundColor: '#12121A' },
        horzLine: { color: '#00D4FF33', labelBackgroundColor: '#12121A' },
      },
      rightPriceScale: {
        borderColor: '#1E1E2E',
        scaleMargins: { top: 0.1, bottom: 0.25 },
      },
      timeScale: {
        borderColor: '#1E1E2E',
        timeVisible: true,
        secondsVisible: timeFrame === '1m',
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#00FF88',
      downColor: '#FF3355',
      borderUpColor: '#00FF88',
      borderDownColor: '#FF3355',
      wickUpColor: '#00FF88',
      wickDownColor: '#FF3355',
    });

    const volumeSeries = chart.addHistogramSeries({
      color: '#00D4FF33',
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    const ema9 = chart.addLineSeries({
      color: '#00FF88',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    const ema21 = chart.addLineSeries({
      color: '#00D4FF',
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;
    ema9Ref.current = ema9;
    ema21Ref.current = ema21;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!selectedCoin || !candleSeriesRef.current || !volumeSeriesRef.current) return;

    const basePrice = parseFloat(selectedCoin.priceUsd);
    const candles = generateMockCandles(basePrice, timeFrame === '1m' ? 120 : 100);

    const candleData = candles.map((c) => ({
      time: c.time as unknown as import('lightweight-charts').UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    const volumeData = candles.map((c) => ({
      time: c.time as unknown as import('lightweight-charts').UTCTimestamp,
      value: c.volume,
      color: c.close >= c.open ? '#00FF8833' : '#FF335533',
    }));

    candleSeriesRef.current.setData(candleData);
    volumeSeriesRef.current.setData(volumeData);

    const ema9Data = calculateEMA(candles, 9);
    const ema21Data = calculateEMA(candles, 21);
    ema9Ref.current?.setData(ema9Data);
    ema21Ref.current?.setData(ema21Data);

    const lastTwo = candles.slice(-2);
    if (lastTwo.length === 2) {
      const volChange = lastTwo[1].volume / (lastTwo[0].volume || 1);
      setPumpDetected(volChange > 3);
    }

    chartRef.current?.timeScale().fitContent();
  }, [selectedCoin, timeFrame]);

  useEffect(() => {
    if (priceTarget && candleSeriesRef.current) {
      candleSeriesRef.current.createPriceLine({
        price: priceTarget,
        color: '#FFD700',
        lineWidth: 2,
        lineStyle: 2,
        axisLabelVisible: true,
        title: 'TARGET',
      });
    }
  }, [priceTarget]);

  const handleSetTarget = () => {
    if (selectedCoin) {
      const price = parseFloat(selectedCoin.priceUsd);
      setPriceTarget(price * 1.5);
    }
  };

  return (
    <div className="panel flex flex-col flex-1 overflow-hidden min-h-0">
      <div className="panel-header shrink-0">
        <div className="flex items-center gap-3">
          <span className="panel-title">
            {selectedCoin ? `${selectedCoin.baseToken.symbol}/USD` : 'SELECT A COIN'}
          </span>
          {selectedCoin && (
            <span className="text-xs font-mono text-terminal-muted">
              {selectedCoin.dexId} · {selectedCoin.chainId}
            </span>
          )}
          {pumpDetected && (
            <span className="text-[10px] font-mono font-bold text-neon-red bg-neon-red/10 border border-neon-red/50 px-2 py-0.5 rounded animate-pulse">
              🚀 PUMP DETECTED — Vol +300%
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeFrame(tf)}
                className={`px-2 py-0.5 text-[10px] font-mono rounded transition-colors ${
                  timeFrame === tf
                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                    : 'text-terminal-muted hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
          <button onClick={handleSetTarget} className="btn-neon-cyan py-0.5 px-2 text-[10px]">
            + TARGET
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        {isLoadingCoin && (
          <div className="absolute inset-0 z-10 bg-terminal-bg/80 flex items-center justify-center">
            <span className="text-xs font-mono text-neon-cyan animate-pulse">Loading chart...</span>
          </div>
        )}
        {!selectedCoin && !isLoadingCoin && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-mono text-terminal-muted">
              Click a coin from ticker or tweet to load chart
            </span>
          </div>
        )}
        <div ref={chartContainerRef} className="w-full h-full" />
      </div>

      <div className="px-3 py-1 border-t border-terminal-border flex gap-4 shrink-0">
        <span className="text-[10px] font-mono text-terminal-muted">
          <span className="inline-block w-3 h-0.5 bg-neon-green mr-1 align-middle" /> EMA 9
        </span>
        <span className="text-[10px] font-mono text-terminal-muted">
          <span className="inline-block w-3 h-0.5 bg-neon-cyan mr-1 align-middle" /> EMA 21
        </span>
        <span className="text-[10px] font-mono text-terminal-muted">
          <span className="inline-block w-3 h-2 bg-neon-cyan/30 mr-1 align-middle" /> Volume
        </span>
      </div>
    </div>
  );
}

function calculateEMA(
  candles: { time: number; close: number }[],
  period: number
): { time: import('lightweight-charts').UTCTimestamp; value: number }[] {
  const k = 2 / (period + 1);
  let ema = candles[0]?.close ?? 0;
  return candles.map((c) => {
    ema = c.close * k + ema * (1 - k);
    return { time: c.time as unknown as import('lightweight-charts').UTCTimestamp, value: ema };
  });
}
