import { useState } from 'react';
import { Plus, Trash2, Bell, History } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { useAlertStore } from '../stores/useAlertStore';
import { useTerminalStore } from '../stores/useTerminalStore';
import type { AlertRule } from '../types';

export function AlertsPage() {
  const rules = useAlertStore((s) => s.rules);
  const history = useAlertStore((s) => s.history);
  const addRule = useAlertStore((s) => s.addRule);
  const removeRule = useAlertStore((s) => s.removeRule);
  const toggleRule = useAlertStore((s) => s.toggleRule);
  const markAllRead = useAlertStore((s) => s.markAllRead);
  const clearHistory = useAlertStore((s) => s.clearHistory);
  const alertSound = useTerminalStore((s) => s.alertSound);
  const setAlertSound = useTerminalStore((s) => s.setAlertSound);
  const customVips = useTerminalStore((s) => s.customVips);
  const addCustomVip = useTerminalStore((s) => s.addCustomVip);
  const removeCustomVip = useTerminalStore((s) => s.removeCustomVip);

  const [ruleType, setRuleType] = useState<AlertRule['type']>('username');
  const [ruleValue, setRuleValue] = useState('');
  const [minFollowers, setMinFollowers] = useState('100000');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [newVip, setNewVip] = useState('');

  const handleAddRule = () => {
    if (!ruleValue.trim()) return;
    addRule({
      type: ruleType,
      value: ruleValue.trim(),
      minFollowers: ruleType === 'keyword' ? parseInt(minFollowers) : undefined,
      verifiedOnly: ruleType === 'keyword' ? verifiedOnly : undefined,
      enabled: true,
    });
    setRuleValue('');
  };

  const handleAddVip = () => {
    const vip = newVip.trim().replace('@', '');
    if (vip) {
      addCustomVip(vip);
      setNewVip('');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header />

      <div className="flex-1 p-4 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h2 className="text-lg font-mono font-bold text-neon-cyan mb-1">ALERT CONFIGURATION</h2>
            <p className="text-xs font-mono text-terminal-muted">
              Configure custom alerts for VIP tweets, keywords, and new coin launches
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="panel p-4">
              <h3 className="text-xs font-mono font-bold text-neon-green mb-3 flex items-center gap-2">
                <Plus size={14} /> CREATE ALERT
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">Alert Type</label>
                  <select
                    value={ruleType}
                    onChange={(e) => setRuleType(e.target.value as AlertRule['type'])}
                    className="input-terminal w-full"
                  >
                    <option value="username">When @username posts</option>
                    <option value="keyword">When keyword is tweeted</option>
                    <option value="new_coin">When new coin launches with keyword</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">
                    {ruleType === 'username' ? 'Username' : 'Keyword'}
                  </label>
                  <input
                    type="text"
                    value={ruleValue}
                    onChange={(e) => setRuleValue(e.target.value)}
                    placeholder={ruleType === 'username' ? '@username' : 'keyword'}
                    className="input-terminal w-full"
                  />
                </div>

                {ruleType === 'keyword' && (
                  <>
                    <div>
                      <label className="text-[9px] font-mono text-terminal-muted uppercase block mb-1">
                        Min Followers
                      </label>
                      <input
                        type="number"
                        value={minFollowers}
                        onChange={(e) => setMinFollowers(e.target.value)}
                        className="input-terminal w-full"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-[10px] font-mono text-terminal-muted">
                      <input
                        type="checkbox"
                        checked={verifiedOnly}
                        onChange={(e) => setVerifiedOnly(e.target.checked)}
                        className="accent-neon-cyan"
                      />
                      Verified accounts only
                    </label>
                  </>
                )}

                <button onClick={handleAddRule} className="btn-neon-green w-full py-2">
                  ADD ALERT
                </button>
              </div>
            </div>

            <div className="panel p-4">
              <h3 className="text-xs font-mono font-bold text-neon-cyan mb-3">ALERT SOUND</h3>
              <div className="space-y-2">
                {['alert', 'siren', 'chime'].map((sound) => (
                  <button
                    key={sound}
                    onClick={() => setAlertSound(sound)}
                    className={`w-full py-2 text-xs font-mono rounded border transition-colors capitalize ${
                      alertSound === sound
                        ? 'border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan'
                        : 'border-terminal-border text-terminal-muted hover:text-white'
                    }`}
                  >
                    {sound}
                  </button>
                ))}
              </div>

              <h3 className="text-xs font-mono font-bold text-neon-cyan mb-3 mt-4">CUSTOM VIP LIST</h3>
              <div className="flex gap-1 mb-2">
                <input
                  type="text"
                  value={newVip}
                  onChange={(e) => setNewVip(e.target.value)}
                  placeholder="@username"
                  className="input-terminal flex-1"
                />
                <button onClick={handleAddVip} className="btn-neon-cyan px-3">ADD</button>
              </div>
              <div className="flex flex-wrap gap-1">
                {customVips.map((vip) => (
                  <span
                    key={vip}
                    className="inline-flex items-center gap-1 text-[10px] font-mono bg-neon-green/10 text-neon-green border border-neon-green/30 px-2 py-0.5 rounded"
                  >
                    @{vip}
                    <button onClick={() => removeCustomVip(vip)} className="hover:text-neon-red">
                      <Trash2 size={10} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="panel p-4">
            <h3 className="text-xs font-mono font-bold text-neon-green mb-3 flex items-center gap-2">
              <Bell size={14} /> ACTIVE RULES ({rules.length})
            </h3>
            {rules.length === 0 ? (
              <p className="text-xs font-mono text-terminal-muted">No custom alerts configured</p>
            ) : (
              <div className="space-y-2">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-2 bg-terminal-bg rounded border border-terminal-border"
                  >
                    <div>
                      <span className="text-xs font-mono text-white">
                        {rule.type === 'username' && `Alert when @${rule.value} posts`}
                        {rule.type === 'keyword' && `Keyword "${rule.value}"${rule.verifiedOnly ? ' (verified)' : ''}${rule.minFollowers ? ` >${rule.minFollowers} followers` : ''}`}
                        {rule.type === 'new_coin' && `New coin with "${rule.value}" in name`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleRule(rule.id)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          rule.enabled
                            ? 'border-neon-green/50 text-neon-green'
                            : 'border-terminal-border text-terminal-muted'
                        }`}
                      >
                        {rule.enabled ? 'ON' : 'OFF'}
                      </button>
                      <button onClick={() => removeRule(rule.id)} className="text-terminal-muted hover:text-neon-red">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-mono font-bold text-neon-cyan flex items-center gap-2">
                <History size={14} /> ALERT HISTORY
              </h3>
              <div className="flex gap-2">
                <button onClick={markAllRead} className="text-[10px] font-mono text-terminal-muted hover:text-neon-cyan">
                  Mark all read
                </button>
                <button onClick={clearHistory} className="text-[10px] font-mono text-terminal-muted hover:text-neon-red">
                  Clear
                </button>
              </div>
            </div>
            {history.length === 0 ? (
              <p className="text-xs font-mono text-terminal-muted">No alerts triggered yet</p>
            ) : (
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-2 p-2 rounded text-[11px] font-mono ${
                      entry.read ? 'text-terminal-muted' : 'text-white bg-terminal-bg'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        entry.type === 'vip' ? 'bg-neon-red' : entry.type === 'keyword' ? 'bg-neon-cyan' : 'bg-neon-green'
                      }`}
                    />
                    <span className="flex-1">{entry.message}</span>
                    <span className="text-[9px] text-terminal-muted shrink-0">
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
