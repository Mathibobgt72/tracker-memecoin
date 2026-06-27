import { useState } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { useTerminalStore } from '../../stores/useTerminalStore';
import { TweetCard } from './TweetCard';

export function TwitterFeed() {
  const tweets = useTerminalStore((s) => s.tweets);
  const pinnedTweet = useTerminalStore((s) => s.pinnedTweet);
  const watchKeywords = useTerminalStore((s) => s.watchKeywords);
  const feedPaused = useTerminalStore((s) => s.feedPaused);
  const addKeyword = useTerminalStore((s) => s.addKeyword);
  const removeKeyword = useTerminalStore((s) => s.removeKeyword);
  const setFeedPaused = useTerminalStore((s) => s.setFeedPaused);
  const [newKeyword, setNewKeyword] = useState('');

  const handleAddKeyword = () => {
    const kw = newKeyword.trim().toLowerCase();
    if (kw) {
      addKeyword(kw);
      setNewKeyword('');
    }
  };

  const filteredTweets = pinnedTweet
    ? tweets.filter((t) => t.id !== pinnedTweet.id)
    : tweets;

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="panel-header shrink-0">
        <span className="panel-title">𝕏 SIGNAL FEED</span>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
          <span className="text-[10px] font-mono text-terminal-muted">STREAM</span>
        </div>
      </div>

      <div className="px-3 py-2 border-b border-terminal-border shrink-0">
        <div className="flex items-center gap-1.5 mb-2">
          <Search size={12} className="text-terminal-muted" />
          <span className="text-[10px] font-mono text-terminal-muted uppercase">Keyword Watch</span>
        </div>
        <div className="flex flex-wrap gap-1 mb-2">
          {watchKeywords.map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1 text-[10px] font-mono bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 px-1.5 py-0.5 rounded"
            >
              {kw}
              <button onClick={() => removeKeyword(kw)} className="hover:text-neon-red">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
            placeholder="Add keyword..."
            className="input-terminal flex-1"
          />
          <button onClick={handleAddKeyword} className="btn-neon-cyan px-2">
            <Plus size={12} />
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        onMouseEnter={() => setFeedPaused(true)}
        onMouseLeave={() => setFeedPaused(false)}
      >
        {feedPaused && (
          <div className="sticky top-0 z-10 bg-neon-cyan/10 border-b border-neon-cyan/30 px-3 py-1">
            <span className="text-[10px] font-mono text-neon-cyan">⏸ FEED PAUSED — hover away to resume</span>
          </div>
        )}

        {pinnedTweet && (
          <div className="border-b-2 border-neon-red/50">
            <TweetCard tweet={pinnedTweet} isPinned />
          </div>
        )}

        {filteredTweets.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <span className="text-xs font-mono text-terminal-muted animate-pulse">
              Connecting to 𝕏 stream...
            </span>
          </div>
        ) : (
          filteredTweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} />
          ))
        )}
      </div>
    </div>
  );
}
