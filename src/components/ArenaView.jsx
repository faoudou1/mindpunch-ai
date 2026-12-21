import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Send,
  Sparkles,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Shield,
  Flame,
  Zap,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { t } from '../data/i18n.js';
import { getScenarioLocalized } from '../data/scenarios.js';
import CharacterPortrait from './CharacterPortrait.jsx';
import DanmakuLayer from './DanmakuLayer.jsx';
import AgentTelemetryPanel from './AgentTelemetryPanel.jsx';

export default function ArenaView({
  lang,
  scenarioId,
  difficulty,
  round,
  villainHp,
  userMp,
  emotion,
  tactic,
  villainLine,
  quickReplies,
  turns,
  isThinking,
  thinkingStage,
  hitTrigger,
  shockTrigger,
  screenShakeTrigger,
  isCriticalHit,
  danmakuList,
  floatingNumbers,
  isMatchFinished,
  pendingOutcome,
  isCoachGenerating,
  telemetry,
  fallbackAlert,
  fallbackReason,
  onOpenSettings,
  onSendMessage,
  onFinishNow,
  onExitLobby,
}) {
  const [input, setInput] = useState('');
  const [showLog, setShowLog] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isCritFlash, setIsCritFlash] = useState(false);
  const inputRef = useRef(null);
  const scenario = getScenarioLocalized(scenarioId, lang);

  // 暴击时触发短暂全战场震屏与红框脉动（不 remount 主容器，保护输入框与子组件状态）
  useEffect(() => {
    if (!screenShakeTrigger) return undefined;
    setIsShaking(true);
    setIsCritFlash(true);
    const timer = setTimeout(() => {
      setIsShaking(false);
      setIsCritFlash(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [screenShakeTrigger]);

  // 回到输入状态时聚焦桌面端输入框（移动端避免频繁弹键盘遮挡）
  useEffect(() => {
    if (!isThinking && !isMatchFinished && window.innerWidth >= 768) {
      inputRef.current?.focus();
    }
  }, [isThinking, isMatchFinished, round]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isThinking || isMatchFinished) return;
    setInput('');
    onSendMessage(text);
  };

  const handleQuickReply = (replyText) => {
    if (isThinking || isMatchFinished) return;
    onSendMessage(replyText);
  };

  const lowMpDanger = userMp <= 35;

  return (
    <main
      className={`max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-8 flex flex-col gap-4 animate-fade-in-up ${
        isShaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* 顶部状态栏：反派 HP / 回合 / 用户 MP */}
      <section className="glass-card rounded-2xl p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitLobby}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:border-slate-500 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'backLobby')}</span>
          </button>

          {/* 中间回合胶囊 */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-900 border border-[#FFB800]/45 font-mono font-black text-xs sm:text-sm text-[#FFB800] tracking-wider shadow-neon-amber">
              {t(lang, 'roundPrefix')} {Math.min(5, round)}/5
            </span>
            <span className="hidden sm:inline-flex px-2 py-1 rounded-lg bg-slate-900/70 border border-slate-700 font-mono text-[10px] font-bold text-slate-300">
              Lv.{difficulty}
            </span>
          </div>

          <div className="text-right font-mono text-[11px] text-slate-400 truncate max-w-[110px] sm:max-w-none">
            {scenario.name}
          </div>
        </div>

        {/* 双血条网格 */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {/* 反派 Break-Down HP */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Flame className="w-3.5 h-3.5 text-[#FF3B5C] shrink-0" />
                <span className="font-mono font-bold text-[10px] sm:text-xs text-[#FF3B5C] truncate">
                  {t(lang, 'villainHpLabel')}
                </span>
              </div>
              <span className="font-mono font-black text-sm sm:text-base text-white">
                {villainHp}
                <span className="text-[10px] text-slate-500">/100</span>
              </span>
            </div>
            <div className="h-3 sm:h-3.5 rounded-full bg-slate-900/90 border border-[#FF3B5C]/30 overflow-hidden p-[2px]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF1744] via-[#FF3B5C] to-[#FF8A80] transition-all duration-500 ease-out"
                style={{ width: `${Math.max(0, Math.min(100, villainHp))}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">{t(lang, 'villainHpSub')}</div>
          </div>

          {/* 用户 Composure MP */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Shield className={`w-3.5 h-3.5 shrink-0 ${lowMpDanger ? 'text-[#FF3B5C]' : 'text-[#00E5FF]'}`} />
                <span className={`font-mono font-bold text-[10px] sm:text-xs truncate ${lowMpDanger ? 'text-[#FF3B5C]' : 'text-[#00E5FF]'}`}>
                  {t(lang, 'userMpLabel')}
                </span>
              </div>
              <span className="font-mono font-black text-sm sm:text-base text-white">
                {userMp}
                <span className="text-[10px] text-slate-500">/100</span>
              </span>
            </div>
            <div
              className={`h-3 sm:h-3.5 rounded-full bg-slate-900/90 border overflow-hidden p-[2px] ${
                lowMpDanger ? 'border-[#FF3B5C] danger-pulse' : 'border-[#00E5FF]/35'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  lowMpDanger
                    ? 'bg-gradient-to-r from-[#FF3B5C] to-[#FFB800]'
                    : 'bg-gradient-to-r from-[#0097A7] via-[#00E5FF] to-[#80F2FF]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, userMp))}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 text-right">{t(lang, 'userMpSub')}</div>
          </div>
        </div>
      </section>

      {/* Live API 回退提示条（展示具体原因与检查设置快捷按钮） */}
      {fallbackAlert && (
        <div className="rounded-xl border border-[#FF3B5C]/55 bg-[#FF3B5C]/12 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#FFD166]">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[#FF3B5C] shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words">
              <strong className="text-white mr-1">{t(lang, 'fallbackNotice')}</strong>
              {fallbackReason ? `（${fallbackReason}）` : ''}
            </span>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="self-start sm:self-auto shrink-0 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-[#FFB800]/50 text-[#FFB800] hover:bg-[#FFB800]/15 font-bold transition-colors whitespace-nowrap"
            >
              {t(lang, 'checkSettingsBtn')}
            </button>
          )}
        </div>
      )}

      {/* 主舞台：居中角色立绘 + 裁判弹幕与飘字伤害层 */}
      <section
        className={`relative glass-card rounded-3xl py-6 sm:py-8 px-4 flex flex-col items-center justify-center min-h-[250px] sm:min-h-[300px] overflow-hidden ${
          isCritFlash ? 'crit-ring-pulse border-[#FF3B5C]/70' : ''
        }`}
      >
        {/* 舞台聚光背景 */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${scenario.accent}28, transparent 62%)`,
          }}
        />

        <DanmakuLayer danmakuList={danmakuList} floatingNumbers={floatingNumbers} />

        {/* 角色立绘（优先加载 jpg，缺失时无痕降级 SVG 动画角色卡） */}
        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <CharacterPortrait
            scene={scenarioId}
            emotion={emotion}
            hitTrigger={hitTrigger}
            shockTrigger={shockTrigger}
            isCriticalHit={isCriticalHit}
            size="lg"
            label={t(lang, `emotionLabels.${emotion}`)}
          />
          <div className="text-center">
            <div className="text-xs font-mono text-slate-400 tracking-wider">{scenario.role}</div>
          </div>
        </div>

        {/* Multi-Agent 思考状态胶囊 */}
        {isThinking && (
          <div className="mt-3 relative z-20 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B0F19]/90 border border-[#00E5FF]/50 text-[#00E5FF] text-xs font-mono shadow-neon-cyan">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>
              {thinkingStage === 'villain' ? t(lang, 'thinkingVillain') : t(lang, 'thinkingReferee')}
            </span>
          </div>
        )}
      </section>

      {/* 对话气泡区 */}
      <section className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FF3B5C]/18 border border-[#FF3B5C]/50 text-[#FF3B5C] font-mono text-[11px] font-bold tracking-wide">
              <Zap className="w-3 h-3 inline mr-1 -mt-0.5" />
              {t(lang, 'tacticBadgeLabel')}: {tactic}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-[#00E5FF] transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{showLog ? t(lang, 'historyToggleHide') : t(lang, 'historyToggleShow')}</span>
            {showLog ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* 反派当前发言 */}
        <div className="relative rounded-2xl rounded-tl-sm bg-slate-900/85 border border-slate-700/70 p-4 text-slate-100 text-sm sm:text-base leading-relaxed shadow-inner">
          “{villainLine}”
        </div>

        {/* 可展开的历史对话回看 */}
        {showLog && (
          <div className="rounded-xl bg-[#0B0F19]/80 border border-slate-800 p-3 max-h-48 overflow-y-auto flex flex-col gap-2.5 text-xs">
            {turns.length === 0 ? (
              <div className="text-slate-500 text-center py-2">{t(lang, 'noPrevTurns')}</div>
            ) : (
              turns.map((turn, i) => (
                <div key={i} className="border-b border-slate-800/80 last:border-b-0 pb-2 last:pb-0 flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>R{turn.round} · {turn.tactic}</span>
                    <span className={turn.boundaryScore >= 70 ? 'text-[#00E5FF]' : 'text-[#FF3B5C]'}>
                      Score {turn.boundaryScore}
                    </span>
                  </div>
                  <div className="text-[#00E5FF]">你：{turn.userMessage}</div>
                  <div className="text-slate-300">{scenario.name}：{turn.villainReply}</div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* 对局结束过渡条 OR 快捷回复与输入框 */}
      {isMatchFinished ? (
        <section className="glass-card rounded-2xl p-5 border border-[#00E5FF]/50 shadow-neon-cyan flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <Sparkles className="w-6 h-6 text-[#FFB800] shrink-0" />
            <div className="text-sm sm:text-base font-bold text-white">
              {pendingOutcome === 'victory'
                ? t(lang, 'matchEndingVictory')
                : pendingOutcome === 'overwhelmed'
                ? t(lang, 'matchEndingOverwhelmed')
                : t(lang, 'matchEndingComplete')}
            </div>
          </div>
          <button
            type="button"
            disabled={isCoachGenerating}
            onClick={onFinishNow}
            className="shrink-0 inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#22E58B] text-[#0B0F19] font-display font-black text-sm shadow-lg hover:brightness-110 transition-all disabled:opacity-60"
          >
            {isCoachGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t(lang, 'thinkingCoach')}</span>
              </>
            ) : (
              <>
                <span>{t(lang, 'viewReportNow')}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          {/* 2 个情境感知 Quick-Reply 按钮 */}
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>{t(lang, 'quickReplyTitle')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickReplies.slice(0, 2).map((qr, idx) => (
                <button
                  key={`${round}-${idx}`}
                  type="button"
                  disabled={isThinking}
                  onClick={() => handleQuickReply(qr.text)}
                  className="text-left rounded-2xl p-3 sm:p-3.5 glass-card border border-[#00E5FF]/25 hover:border-[#00E5FF]/75 hover:bg-[#00E5FF]/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.99]"
                >
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#00E5FF]/15 text-[#00E5FF] text-[10px] font-mono font-bold mb-1.5">
                    {qr.label}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-200 leading-snug group-hover:text-white">
                    {qr.text}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 自由文本输入区 */}
          <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-2 flex items-center gap-2 border border-slate-700/70 focus-within:border-[#00E5FF]/70 transition-colors">
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={220}
              disabled={isThinking}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(lang, 'inputPlaceholder')}
              className="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="shrink-0 inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] text-[#0B0F19] font-display font-bold text-sm hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t(lang, 'sendBtn')}</span>
            </button>
          </form>
        </section>
      )}

      {/* 默认折叠的 3-Agent 结构化 JSON 遥测抽屉 */}
      <AgentTelemetryPanel telemetry={telemetry} lang={lang} />
    </main>
  );
}
