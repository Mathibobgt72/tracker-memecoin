import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { getCryptoNews } from '../../services/cryptopanic';
import { findAndLoadCoin } from '../../hooks';
import type { NewsItem } from '../../types';

export function NewsAggregator() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCryptoNews().then((items) => {
      setNews(items);
      setLoading(false);
    });

    const interval = setInterval(() => {
      getCryptoNews().then(setNews);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleClick = (item: NewsItem) => {
    if (item.currencies.length > 0) {
      findAndLoadCoin(item.currencies[0]);
    }
  };

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="panel-header shrink-0">
        <span className="panel-title">NEWS FEED</span>
        <span className="text-[10px] font-mono text-terminal-muted">CryptoPanic</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-20">
            <span className="text-xs font-mono text-terminal-muted animate-pulse">Loading news...</span>
          </div>
        ) : (
          news.map((item) => (
            <button
              key={item.id}
              onClick={() => handleClick(item)}
              className="w-full text-left px-3 py-2 border-b border-terminal-border hover:bg-terminal-bg/50 transition-colors"
            >
              <div className="flex items-start gap-2">
                <div
                  className={`w-1 h-full min-h-[32px] rounded shrink-0 ${
                    item.sentiment === 'bullish'
                      ? 'bg-neon-green'
                      : item.sentiment === 'bearish'
                        ? 'bg-neon-red'
                        : 'bg-terminal-muted'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-gray-200 leading-snug line-clamp-2">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-mono text-terminal-muted">{item.source}</span>
                    {item.currencies.map((c) => (
                      <span key={c} className="text-[9px] font-mono text-neon-cyan bg-neon-cyan/10 px-1 rounded">
                        ${c}
                      </span>
                    ))}
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-terminal-muted hover:text-neon-cyan ml-auto"
                    >
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
