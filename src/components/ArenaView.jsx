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
  Volume2,
  Square,
  Info,
  X,
} from 'lucide-react';
import { t } from '../data/i18n.js';
import { getScenarioLocalized } from '../data/scenarios.js';
import { getScenarioTheme } from '../utils/editorialTheme.js';
import CharacterPortrait from './CharacterPortrait.jsx';
import DanmakuLayer from './DanmakuLayer.jsx';
import AgentTelemetryPanel from './AgentTelemetryPanel.jsx';

// 复古 10 格分段能量条组件
function SegmentedBar({ value = 0, total = 10, fillColor = '#D9381E', danger = false }) {
  const clamped = Math.max(0, Math.min(100, value));
  const filledCount = Math.ceil((clamped / 100) * total);

  return (
    <div
      className={`grid grid-cols-10 h-4 sm:h-5 border-2 border-[#141414] bg-[#EAE3D3] shadow-[2px_2px_0_#141414] overflow-hidden ${
        danger ? 'danger-blink' : ''
      }`}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const active = idx < filledCount && clamped > 0;
        return (
          <div
            key={idx}
            className="h-full border-r border-[#141414] last:border-r-0 transition-colors duration-300"
            style={{
              backgroundColor: active ? fillColor : 'transparent',
            }}
          />
        );
      })}
    </div>
  );
}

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
  isSpeaking,
  speakingLineKey,
  showCantoneseFallbackTip,
  onDismissCantoneseTip,
  onReplayLine,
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
  const theme = getScenarioTheme(scenarioId);

  // 暴击时触发短暂全战场震屏与红框闪烁（不 remount 主容器，保护输入框与子组件状态）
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
      className={`max-w-4xl mx-auto px-3 sm:px-6 pt-3.5 pb-10 flex flex-col gap-3.5 sm:gap-4 animate-fade-in-up ${
        isShaking ? 'animate-screen-shake' : ''
      }`}
    >
      {/* 顶部状态栏：反派分段 HP / 回合印章 / 用户分段 MP */}
      <section className="brutal-card p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitLobby}
            className="brutal-btn-sm inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFDF7] hover:bg-[#F6F1E7] text-[#141414] text-xs font-bold shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t(lang, 'backLobby')}</span>
          </button>

          {/* 中间档案编号 + 回合印章 */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span
              className="hidden sm:inline-flex px-2 py-0.5 border-2 border-[#141414] font-mono text-[10px] font-extrabold tracking-wider"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              {theme.caseCode}
            </span>
            <span className="px-2.5 sm:px-3 py-0.5 bg-[#141414] text-[#F5B700] border-2 border-[#141414] font-mono font-extrabold text-xs sm:text-sm tracking-wider">
              {t(lang, 'roundPrefix')} {Math.min(5, round)}/5
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 bg-[#FFFDF7] border-2 border-[#141414] font-mono text-[10px] font-extrabold text-[#141414]">
              Lv.{difficulty}
            </span>
          </div>

          <div className="text-right font-display font-black text-xs sm:text-sm text-[#141414] truncate max-w-[100px] sm:max-w-none">
            {scenario.name}
          </div>
        </div>

        {/* 双复古 10 格能量血条网格 */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 pt-2 border-t-2 border-[#141414]">
          {/* 反派 Break-Down HP */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Flame className="w-3.5 h-3.5 text-[#D9381E] shrink-0" />
                <span className="font-mono font-extrabold text-[9.5px] sm:text-xs text-[#D9381E] truncate uppercase">
                  {t(lang, 'villainHpLabel')}
                </span>
              </div>
              <span className="font-mono font-extrabold text-sm sm:text-base text-[#141414]">
                {villainHp}
                <span className="text-[10px] text-[#141414]/55">/100</span>
              </span>
            </div>
            <SegmentedBar value={villainHp} fillColor="#D9381E" />
            <div className="text-[10px] font-medium text-[#141414]/65">{t(lang, 'villainHpSub')}</div>
          </div>

          {/* 用户 Composure MP */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Shield className={`w-3.5 h-3.5 shrink-0 ${lowMpDanger ? 'text-[#D9381E]' : 'text-[#0F6A4F]'}`} />
                <span className={`font-mono font-extrabold text-[10px] sm:text-xs truncate uppercase ${lowMpDanger ? 'text-[#D9381E]' : 'text-[#0F6A4F]'}`}>
                  {t(lang, 'userMpLabel')}
                </span>
              </div>
              <span className="font-mono font-extrabold text-sm sm:text-base text-[#141414]">
                {userMp}
                <span className="text-[10px] text-[#141414]/55">/100</span>
              </span>
            </div>
            <SegmentedBar
              value={userMp}
              fillColor={lowMpDanger ? '#D9381E' : '#0F6A4F'}
              danger={lowMpDanger}
            />
            <div className="text-[10px] font-medium text-[#141414]/65 text-right">{t(lang, 'userMpSub')}</div>
          </div>
        </div>
      </section>

      {/* Live API 回退提示条 */}
      {fallbackAlert && (
        <div className="bg-[#FEF5D6] border-2 border-[#D9381E] shadow-[3px_3px_0_#141414] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#141414]">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[#D9381E] shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words font-medium">
              <strong className="font-extrabold text-[#D9381E] mr-1">{t(lang, 'fallbackNotice')}</strong>
              {fallbackReason ? `（${fallbackReason}）` : ''}
            </span>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="brutal-btn-sm self-start sm:self-auto shrink-0 px-2.5 py-1 bg-[#141414] text-[#F5B700] font-mono font-bold text-[11px] whitespace-nowrap"
            >
              {t(lang, 'checkSettingsBtn')}
            </button>
          )}
        </div>
      )}

      {/* 粤语语音包缺失回退提示条（轻量可关闭） */}
      {showCantoneseFallbackTip && (
        <div className="bg-[#FEF5D6] border-2 border-[#141414] shadow-[3px_3px_0_#141414] px-3 py-2 flex items-start sm:items-center justify-between gap-2 text-[11px] sm:text-xs text-[#141414]">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <Info className="w-4 h-4 text-[#0F6A4F] shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-medium leading-snug">{t(lang, 'cantoneseFallbackTip')}</span>
          </div>
          {onDismissCantoneseTip && (
            <button
              type="button"
              onClick={onDismissCantoneseTip}
              aria-label={t(lang, 'closeBtn')}
              className="shrink-0 w-6 h-6 border-2 border-[#141414] bg-[#FFFFFF] hover:bg-[#141414] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* 主舞台：居中角色立绘 + 漫画贴纸弹幕与飘字伤害层 */}
      <section
        className={`relative brutal-card stage-dots py-5 sm:py-7 px-4 flex flex-col items-center justify-center min-h-[248px] sm:min-h-[296px] overflow-hidden ${
          isCritFlash ? 'crit-ring-pulse' : ''
        }`}
      >
        {/* 顶部档案角落文字 */}
        <div className="absolute top-2.5 left-3 font-mono text-[9px] font-bold tracking-[0.18em] text-[#141414]/45 uppercase pointer-events-none">
          LIVE STAGE // {theme.caseCode}
        </div>
        <div className="absolute top-2.5 right-3 font-mono text-[9px] font-bold tracking-[0.18em] text-[#141414]/45 uppercase pointer-events-none">
          SUBJECT: {scenarioId.toUpperCase()}
        </div>

        <DanmakuLayer danmakuList={danmakuList} floatingNumbers={floatingNumbers} />

        {/* 角色立绘 + 朗读声波指示器 */}
        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <CharacterPortrait
              scene={scenarioId}
              emotion={emotion}
              hitTrigger={hitTrigger}
              shockTrigger={shockTrigger}
              isCriticalHit={isCriticalHit}
              size="lg"
              label={t(lang, `emotionLabels.${emotion}`)}
            />

            {/* 说话中动态声波贴纸（桌面在立绘右侧，移动端贴合右上不溢出） */}
            {isSpeaking && (
              <div
                aria-live="polite"
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F5B700] border-2 border-[#141414] shadow-[3px_3px_0_#141414] absolute -top-2 -right-2 sm:top-4 sm:-right-28 z-30"
              >
                <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                  <span className="soundwave-bar" style={{ animationDelay: '0s' }} />
                  <span className="soundwave-bar" style={{ animationDelay: '0.16s' }} />
                  <span className="soundwave-bar" style={{ animationDelay: '0.32s' }} />
                  <span className="soundwave-bar" style={{ animationDelay: '0.48s' }} />
                </div>
                <span className="font-mono text-[10px] font-extrabold text-[#141414] tracking-wider uppercase whitespace-nowrap">
                  {t(lang, 'speakingBadge')}
                </span>
              </div>
            )}
          </div>
          <div className="text-center">
            <span className="inline-block px-2.5 py-0.5 bg-[#FFFFFF] border-2 border-[#141414] text-[11px] font-mono font-bold text-[#141414] tracking-wide">
              {scenario.role}
            </span>
          </div>
        </div>

        {/* Multi-Agent 思考状态印章 */}
        {isThinking && (
          <div className="mt-3 relative z-20 inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#141414] text-[#F5B700] border-2 border-[#141414] shadow-[3px_3px_0_#D9381E] text-xs font-mono font-bold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>
              {thinkingStage === 'villain' ? t(lang, 'thinkingVillain') : t(lang, 'thinkingReferee')}
            </span>
          </div>
        )}
      </section>

      {/* 对话气泡区 */}
      <section className="brutal-panel p-3.5 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 border-2 border-[#141414] shadow-[2px_2px_0_#141414] font-mono text-[11px] font-extrabold tracking-wide uppercase"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Zap className="w-3 h-3 shrink-0" />
            <span>{t(lang, 'tacticBadgeLabel')}: {tactic}</span>
          </span>

          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#141414] hover:text-[#D9381E] transition-colors underline decoration-2 underline-offset-2"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{showLog ? t(lang, 'historyToggleHide') : t(lang, 'historyToggleShow')}</span>
            {showLog ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* 反派当前发言 + 右侧重听按钮 */}
        <div className="relative bg-[#FFFFFF] border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-3.5 sm:p-4 flex items-start justify-between gap-3">
          <p className="text-[#141414] text-sm sm:text-base font-medium leading-relaxed flex-1 min-w-0">
            “{villainLine}”
          </p>
          <button
            type="button"
            onClick={() => onReplayLine?.(villainLine, 'current')}
            title={isSpeaking && speakingLineKey === 'current' ? t(lang, 'stopVoiceBtn') : t(lang, 'replayVoiceBtn')}
            aria-label={isSpeaking && speakingLineKey === 'current' ? t(lang, 'stopVoiceBtn') : t(lang, 'replayVoiceBtn')}
            className={`brutal-btn-sm shrink-0 inline-flex items-center gap-1 h-8 px-2 font-mono text-[10px] font-extrabold ${
              isSpeaking && speakingLineKey === 'current'
                ? 'bg-[#D9381E] text-white'
                : 'bg-[#FFFDF7] hover:bg-[#F5B700] text-[#141414]'
            }`}
          >
            {isSpeaking && speakingLineKey === 'current' ? (
              <Square className="w-3 h-3 fill-current shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isSpeaking && speakingLineKey === 'current' ? t(lang, 'stopVoiceBtn') : t(lang, 'replayVoiceBtn')}
            </span>
          </button>
        </div>

        {/* 可展开的历史对话记录表 */}
        {showLog && (
          <div className="bg-[#F6F1E7] border-2 border-[#141414] p-3 max-h-48 overflow-y-auto flex flex-col gap-2.5 text-xs">
            {turns.length === 0 ? (
              <div className="text-[#141414]/55 font-mono text-center py-2">{t(lang, 'noPrevTurns')}</div>
            ) : (
              turns.map((turn, i) => {
                const turnKey = `turn-${i}`;
                const turnSpeaking = isSpeaking && speakingLineKey === turnKey;
                return (
                  <div key={i} className="border-b-2 border-[#141414]/15 last:border-b-0 pb-2 last:pb-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#141414]/65">
                      <span>R{turn.round} · {turn.tactic}</span>
                      <span className={turn.boundaryScore >= 70 ? 'text-[#0F6A4F]' : 'text-[#D9381E]'}>
                        SCORE {turn.boundaryScore}
                      </span>
                    </div>
                    <div className="font-bold text-[#0F6A4F]">你：{turn.userMessage}</div>
                    <div className="flex items-start justify-between gap-2 text-[#141414]">
                      <span className="flex-1 min-w-0">{scenario.name}：{turn.villainReply}</span>
                      <button
                        type="button"
                        onClick={() => onReplayLine?.(turn.villainReply, turnKey)}
                        title={turnSpeaking ? t(lang, 'stopVoiceBtn') : t(lang, 'replayVoiceBtn')}
                        aria-label={turnSpeaking ? t(lang, 'stopVoiceBtn') : t(lang, 'replayVoiceBtn')}
                        className={`shrink-0 inline-flex items-center justify-center w-6 h-6 border-2 border-[#141414] transition-colors ${
                          turnSpeaking
                            ? 'bg-[#D9381E] text-white'
                            : 'bg-[#FFFFFF] hover:bg-[#F5B700] text-[#141414]'
                        }`}
                      >
                        {turnSpeaking ? <Square className="w-2.5 h-2.5 fill-current" /> : <Volume2 className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* 对局结束过渡条 OR 快捷回复与输入框 */}
      {isMatchFinished ? (
        <section className="brutal-card bg-[#FEF5D6] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-9 h-9 bg-[#141414] text-[#F5B700] flex items-center justify-center shrink-0 border-2 border-[#141414]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-sm sm:text-base font-display font-black text-[#141414]">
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
            className="brutal-btn shrink-0 inline-flex items-center gap-2 h-11 px-5 bg-[#0F6A4F] text-white font-display font-black text-sm disabled:opacity-60"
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
            <div className="text-[11px] font-mono font-extrabold text-[#141414]/70 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D9381E]" />
              <span>{t(lang, 'quickReplyTitle')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickReplies.slice(0, 2).map((qr, idx) => (
                <button
                  key={`${round}-${idx}`}
                  type="button"
                  disabled={isThinking}
                  onClick={() => handleQuickReply(qr.text)}
                  className="brutal-btn text-left p-3 sm:p-3.5 bg-[#FFFFFF] hover:bg-[#FEF5D6] disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#141414] text-[#F5B700] text-[10px] font-mono font-extrabold mb-1.5 uppercase">
                    {qr.label}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-[#141414] leading-snug">
                    {qr.text}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 自由文本输入区 */}
          <form onSubmit={handleSubmit} className="brutal-panel p-2 flex items-center gap-2 bg-[#FFFFFF]">
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={220}
              disabled={isThinking}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t(lang, 'inputPlaceholder')}
              className="brutal-input flex-1 min-w-0 px-3 py-2.5 text-sm font-medium placeholder-[#141414]/45 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="brutal-btn shrink-0 inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 bg-[#141414] text-[#F5B700] hover:bg-[#D9381E] hover:text-white font-display font-black text-sm disabled:opacity-40 disabled:cursor-not-allowed"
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
