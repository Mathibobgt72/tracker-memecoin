import { useState, useEffect } from 'react';
import { BadgeCheck, Heart, Repeat2, Search, Zap } from 'lucide-react';
import type { Tweet } from '../../types';
import { formatElapsed, highlightKeywords } from '../../utils';
import { findAndLoadCoin, openTradePanel } from '../../hooks';

interface TweetCardProps {
  tweet: Tweet;
  isPinned?: boolean;
}

function SentimentBadge({ sentiment }: { sentiment: Tweet['sentiment'] }) {
  const config = {
    bullish: { label: '🟢 Bullish', className: 'badge-bullish' },
    bearish: { label: '🔴 Bearish', className: 'badge-bearish' },
    neutral: { label: '⚪ Neutral', className: 'badge-neutral' },
  };
  const { label, className } = config[sentiment];
  return <span className={className}>{label}</span>;
}

export function TweetCard({ tweet, isPinned }: TweetCardProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const signalColor =
    tweet.signalStrength >= 8
      ? 'text-neon-green'
      : tweet.signalStrength >= 5
        ? 'text-neon-yellow'
        : 'text-terminal-muted';

  return (
    <div
      className={`px-3 py-3 border-b border-terminal-border hover:bg-terminal-bg/50 transition-colors ${
        isPinned ? 'bg-neon-red/5' : ''
      }`}
    >
      {isPinned && (
        <div className="mb-2 inline-flex items-center gap-1 bg-neon-red/20 border border-neon-red/50 text-neon-red text-[10px] font-mono font-bold px-2 py-0.5 rounded animate-pulse">
          🚨 VIP ALERT
        </div>
      )}

      <div className="flex items-start gap-2">
        <img
          src={tweet.profileImage}
          alt={tweet.username}
          className="w-8 h-8 rounded-full border border-terminal-border shrink-0"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${tweet.username}`;
          }}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-xs font-semibold text-white truncate">{tweet.displayName}</span>
            {tweet.verified && <BadgeCheck size={12} className="text-neon-cyan shrink-0" />}
            <span className="text-[10px] font-mono text-terminal-muted">@{tweet.username}</span>
            <span className="text-[10px] font-mono text-terminal-muted">·</span>
            <span className="text-[10px] font-mono text-neon-cyan">{formatElapsed(tweet.createdAt)}</span>
          </div>

          <p
            className="text-xs text-gray-200 mt-1 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: highlightKeywords(tweet.text, tweet.detectedKeywords),
            }}
          />

          <div className="flex items-center gap-3 mt-2">
            <span className="flex items-center gap-1 text-[10px] font-mono text-terminal-muted">
              <Heart size={10} /> {tweet.likes.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-mono text-terminal-muted">
              <Repeat2 size={10} /> {tweet.retweets.toLocaleString()}
            </span>
            <SentimentBadge sentiment={tweet.sentiment} />
          </div>

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-mono text-terminal-muted uppercase">Signal</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1.5 h-3 rounded-sm ${
                      i < tweet.signalStrength
                        ? i >= 8
                          ? 'bg-neon-green'
                          : i >= 5
                            ? 'bg-neon-yellow'
                            : 'bg-neon-cyan'
                        : 'bg-terminal-border'
                    }`}
                  />
                ))}
              </div>
              <span className={`text-[10px] font-mono font-bold ${signalColor}`}>
                {tweet.signalStrength}/10
              </span>
            </div>

            <div className="flex gap-1">
              {tweet.detectedCoin && (
                <button
                  onClick={() => findAndLoadCoin(tweet.detectedCoin!)}
                  className="flex items-center gap-1 btn-neon-cyan py-1 px-2"
                >
                  <Search size={10} />
                  FIND COIN
                </button>
              )}
              <button
                onClick={() => openTradePanel(tweet)}
                className="flex items-center gap-1 btn-neon-green py-1 px-2"
              >
                <Zap size={10} />
                TRADE NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
