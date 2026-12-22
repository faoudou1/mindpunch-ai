import { useState, useEffect } from 'react';
import { Terminal, ChevronDown, ChevronUp, Copy, Check, Cpu } from 'lucide-react';
import { t } from '../data/i18n.js';

const SOURCE_BADGE = {
  live: { label: 'LIVE', bg: '#0F6A4F', fg: '#FFFFFF' },
  mock_fallback: { label: 'FALLBACK', bg: '#F5B700', fg: '#141414' },
  offline: { label: 'OFFLINE', bg: '#141414', fg: '#FFFDF7' },
};

// 默认折叠的技术评委遥测附录：实时展示 Trigger / Referee / Coach 原始结构化 JSON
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
    <section className="brutal-card bg-[#FFFDF7] overflow-hidden">
      {/* 折叠开关条 */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#FFFDF7] hover:bg-[#FEF5D6] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-4 h-4 text-[#141414] shrink-0" />
          <span className="font-mono font-extrabold text-xs sm:text-sm text-[#141414] truncate">
            Live Agent Telemetry (JSON)
          </span>
          <span
            className="px-1.5 py-0.5 font-mono text-[9px] font-extrabold border-2 border-[#141414] shrink-0"
            style={{ backgroundColor: badge.bg, color: badge.fg }}
          >
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-[9px] font-extrabold">
            <span
              className={`px-1.5 py-0.5 border-2 border-[#141414] ${
                activeTurn?.trigger ? 'bg-[#D9381E] text-white' : 'bg-[#FFFFFF] text-[#141414]/45'
              }`}
            >
              TRIGGER
            </span>
            <span
              className={`px-1.5 py-0.5 border-2 border-[#141414] ${
                activeTurn?.referee ? 'bg-[#F5B700] text-[#141414]' : 'bg-[#FFFFFF] text-[#141414]/45'
              }`}
            >
              REFEREE
            </span>
            <span
              className={`px-1.5 py-0.5 border-2 border-[#141414] ${
                coach?.output ? 'bg-[#0F6A4F] text-white' : 'bg-[#FFFFFF] text-[#141414]/45'
              }`}
            >
              COACH
            </span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-[#141414]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#141414]" />
          )}
        </div>
      </button>

      {/* 展开内容：打字机档案附录 */}
      {isOpen && (
        <div className="border-t-[3px] border-[#141414] bg-[#FFFFFF] p-3 sm:p-4 flex flex-col gap-3">
          {/* 标签栏 + 回合选择 + 复制 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'trigger', label: 'Trigger Agent', bg: '#D9381E', fg: '#FFFFFF' },
                { id: 'referee', label: 'Referee Agent', bg: '#F5B700', fg: '#141414' },
                { id: 'coach', label: 'Coach Agent', bg: '#0F6A4F', fg: '#FFFFFF' },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`brutal-btn-sm px-2.5 py-1 font-mono text-[11px] font-extrabold ${
                      active ? '' : 'bg-[#FFFDF7] text-[#141414]/75 hover:text-[#141414]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: tab.bg, color: tab.fg }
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
                  className="h-7 bg-[#FFFDF7] border-2 border-[#141414] px-2 font-mono font-bold text-[10px] text-[#141414] focus:outline-none"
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
                className={`brutal-btn-sm inline-flex items-center gap-1 h-7 px-2.5 font-mono text-[10px] font-extrabold ${
                  copied ? 'bg-[#0F6A4F] text-white' : 'bg-[#FFFDF7] text-[#141414] hover:bg-[#F5B700]'
                }`}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? t(lang, 'copiedBtn') : 'JSON'}</span>
              </button>
            </div>
          </div>

          {/* 确定性状态数学核对条（Referee 视图） */}
          {activeTab === 'referee' && activeTurn?.stateMath && (
            <div className="bg-[#FEF5D6] border-2 border-[#141414] px-3 py-2 font-mono text-[11px] text-[#141414] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 break-words">
              <div className="flex items-center gap-1.5 font-extrabold">
                <Cpu className="w-3.5 h-3.5 shrink-0" />
                <span>Deterministic Math:</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold">
                <span>
                  villain_hp = max(0, {activeTurn.stateMath.prevVillainHp} - {activeTurn.stateMath.damageToVillain}) ={' '}
                  <strong className="text-[#D9381E]">{activeTurn.stateMath.newVillainHp}</strong>
                </span>
                <span>
                  user_mp = max(0, {activeTurn.stateMath.prevUserMp} - round({activeTurn.stateMath.innerFrictionRisk}×0.25)) ={' '}
                  <strong className="text-[#0F6A4F]">{activeTurn.stateMath.newUserMp}</strong>
                </span>
              </div>
            </div>
          )}

          {/* 回退原因提示 */}
          {((activeTab === 'coach' && coach?.fallbackReason) ||
            (activeTab !== 'coach' && activeTurn?.fallbackReason)) && (
            <div className="bg-[#FBEAE6] border-2 border-[#D9381E] px-3 py-1.5 font-mono text-[10px] font-bold text-[#D9381E] break-words">
              Fallback Reason: {activeTab === 'coach' ? coach.fallbackReason : activeTurn.fallbackReason}
            </div>
          )}

          {/* 原始 JSON 展示区（新闻纸打字机风） */}
          <pre className="w-full max-h-64 overflow-auto bg-[#F6F1E7] border-2 border-[#141414] p-3 font-mono text-[11px] leading-relaxed text-[#141414] whitespace-pre-wrap break-words">
            {jsonText}
          </pre>

          {/* 底部元数据 */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono font-bold text-[#141414]/60">
            <span>{t(lang, 'telemetrySubtitle')}</span>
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
