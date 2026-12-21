import { useState, useEffect } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check, Cpu } from 'lucide-react';
import { t } from '../data/i18n.js';

const SOURCE_BADGE = {
  live: { label: 'LIVE', cls: 'bg-[#22E58B]/15 text-[#22E58B] border-[#22E58B]/45' },
  mock_fallback: { label: 'FALLBACK', cls: 'bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/45' },
  offline: { label: 'OFFLINE', cls: 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/40' },
};

// 默认折叠的技术评委遥测抽屉：实时展示 Trigger / Referee / Coach 原始结构化 JSON
export default function AgentTelemetryPanel({
  telemetry,
  lang = 'zh-CN',
  defaultTab = 'trigger',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [selectedRoundIdx, setSelectedRoundIdx] = useState(-1); // -1 表示最新回合
  const [copied, setCopied] = useState(false);

  const turns = telemetry?.turns || [];
  const coach = telemetry?.coach || null;

  useEffect(() => {
    setSelectedRoundIdx(-1);
  }, [turns.length]);

  const activeTurn =
    turns.length === 0
      ? null
      : selectedRoundIdx >= 0 && selectedRoundIdx < turns.length
      ? turns[selectedRoundIdx]
      : turns[turns.length - 1];

  const currentSource =
    activeTab === 'coach'
      ? coach?.source || activeTurn?.source || 'offline'
      : activeTurn?.source || 'offline';
  const badge = SOURCE_BADGE[currentSource] || SOURCE_BADGE.offline;

  const activePayload =
    activeTab === 'trigger'
      ? activeTurn?.trigger || null
      : activeTab === 'referee'
      ? activeTurn?.referee || null
      : coach?.output || null;

  const jsonText = activePayload
    ? JSON.stringify(activePayload, null, 2)
    : JSON.stringify(
        {
          status: activeTab === 'coach' ? 'waiting_for_match_end' : 'waiting_for_first_turn',
          note:
            activeTab === 'coach'
              ? 'Coach Agent JSON generates automatically when villain_hp <= 0, user_mp <= 0, or round >= 5.'
              : 'Send a reply (or tap a Quick-Reply) to inspect real-time Agent JSON output.',
        },
        null,
        2
      );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // 忽略剪贴板权限拒绝
    }
  };

  return (
    <section className="glass-card rounded-2xl border border-slate-700/70 overflow-hidden">
      {/* 折叠开关条 */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Terminal className="w-4 h-4 text-[#00E5FF] shrink-0" />
          <span className="font-mono font-bold text-xs sm:text-sm text-slate-100 truncate">
            Live Agent Telemetry (JSON)
          </span>
          <span className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold border shrink-0 ${badge.cls}`}>
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-[9px] font-bold">
            <span className={`px-1.5 py-0.5 rounded border ${activeTurn?.trigger ? 'border-[#FF3B5C]/50 text-[#FF3B5C] bg-[#FF3B5C]/10' : 'border-slate-700 text-slate-500'}`}>
              TRIGGER
            </span>
            <span className={`px-1.5 py-0.5 rounded border ${activeTurn?.referee ? 'border-[#FFB800]/50 text-[#FFB800] bg-[#FFB800]/10' : 'border-slate-700 text-slate-500'}`}>
              REFEREE
            </span>
            <span className={`px-1.5 py-0.5 rounded border ${coach?.output ? 'border-[#22E58B]/50 text-[#22E58B] bg-[#22E58B]/10' : 'border-slate-700 text-slate-500'}`}>
              COACH
            </span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* 展开内容 */}
      {isOpen && (
        <div className="border-t border-slate-800 bg-[#070B14]/90 p-3 sm:p-4 flex flex-col gap-3">
          {/* 标签栏 + 回合选择 + 复制 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'trigger', label: 'Trigger Agent', color: '#FF3B5C' },
                { id: 'referee', label: 'Referee Agent', color: '#FFB800' },
                { id: 'coach', label: 'Coach Agent', color: '#22E58B' },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold border transition-colors ${
                      active
                        ? 'text-white'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                    }`}
                    style={
                      active
                        ? {
                            borderColor: tab.color,
                            backgroundColor: `${tab.color}20`,
                            color: tab.color,
                          }
                        : undefined
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {activeTab !== 'coach' && turns.length > 1 && (
                <select
                  value={selectedRoundIdx === -1 ? turns.length - 1 : selectedRoundIdx}
                  onChange={(e) => setSelectedRoundIdx(Number(e.target.value))}
                  aria-label="Select round telemetry"
                  className="h-7 rounded-lg bg-slate-900 border border-slate-700 px-2 font-mono text-[10px] text-slate-200 focus:outline-none focus:border-[#00E5FF]"
                >
                  {turns.map((item, idx) => (
                    <option key={idx} value={idx}>
                      R{item.round}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#00E5FF]/50 font-mono text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-[#22E58B]" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? t(lang, 'copiedBtn') : 'JSON'}</span>
              </button>
            </div>
          </div>

          {/* 确定性状态数学核对条（Referee 视图） */}
          {activeTab === 'referee' && activeTurn?.stateMath && (
            <div className="rounded-xl bg-slate-900/90 border border-[#FFB800]/30 px-3 py-2 font-mono text-[11px] text-slate-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 break-words">
              <div className="flex items-center gap-1.5 text-[#FFB800] font-bold">
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>Deterministic Math:</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px]">
                <span>
                  villain_hp = max(0, {activeTurn.stateMath.prevVillainHp} - {activeTurn.stateMath.damageToVillain}) ={' '}
                  <strong className="text-[#FF3B5C]">{activeTurn.stateMath.newVillainHp}</strong>
                </span>
                <span>
                  user_mp = max(0, {activeTurn.stateMath.prevUserMp} - round({activeTurn.stateMath.innerFrictionRisk}×0.25)) ={' '}
                  <strong className="text-[#00E5FF]">{activeTurn.stateMath.newUserMp}</strong>
                </span>
              </div>
            </div>
          )}

          {/* 回退原因提示 */}
          {((activeTab === 'coach' && coach?.fallbackReason) ||
            (activeTab !== 'coach' && activeTurn?.fallbackReason)) && (
            <div className="rounded-lg bg-[#FFB800]/10 border border-[#FFB800]/35 px-3 py-1.5 font-mono text-[10px] text-[#FFB800] break-words">
              Fallback Reason: {activeTab === 'coach' ? coach.fallbackReason : activeTurn.fallbackReason}
            </div>
          )}

          {/* 原始 JSON 展示区 */}
          <pre className="w-full max-h-64 overflow-auto rounded-xl bg-[#050810] border border-slate-800 p-3 font-mono text-[11px] leading-relaxed text-[#7DD3FC] whitespace-pre-wrap break-words">
            {jsonText}
          </pre>

          {/* 底部元数据 */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500">
            <span>
              {t(lang, 'telemetrySubtitle')}
            </span>
            <span>
              latency:{' '}
              {activeTab === 'coach'
                ? coach?.latencyMs ?? '--'
                : activeTurn?.latencyMs ?? '--'}{' '}
              ms
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
