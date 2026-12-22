import { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header.jsx';
import HomeView from './components/HomeView.jsx';
import ArenaView from './components/ArenaView.jsx';
import ReportView from './components/ReportView.jsx';
import HistoryDrawer from './components/HistoryDrawer.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import ToastNotification from './components/ToastNotification.jsx';
import { t } from './data/i18n.js';
import { getScenarioLocalized } from './data/scenarios.js';
import { orchestrateTurn, orchestrateCoachDebrief } from './services/agentEngine.js';
import {
  loadSettings,
  saveSettings,
  loadHistory,
  saveMatchRecord,
  clearHistory,
  loadPrefs,
  savePrefs,
} from './utils/storage.js';
import {
  setMuted,
  playClick,
  playSendReply,
  playDamage,
  playCriticalHit,
  playVillainBreakdown,
  playUserDamaged,
  playDanmaku,
  playVictory,
  playDefeat,
} from './utils/soundEngine.js';
import { speakVillainLine, stopSpeech } from './utils/tts.ts';

export default function App() {
  const initialPrefs = useRef(loadPrefs()).current;

  const [view, setView] = useState('home'); // 'home' | 'arena' | 'report'
  const [lang, setLang] = useState(initialPrefs.lang);
  const [isMuted, setIsMutedState] = useState(initialPrefs.isMuted);
  const [voiceEnabled, setVoiceEnabled] = useState(initialPrefs.voiceEnabled ?? true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingLineKey, setSpeakingLineKey] = useState(null);
  const [cantoneseFallback, setCantoneseFallback] = useState(false);
  const [fallbackTipDismissed, setFallbackTipDismissed] = useState(false);
  const [settings, setSettings] = useState(() => loadSettings());
  const [history, setHistory] = useState(() => loadHistory());

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // 各场景独立难度选择（默认 Lv.2 Moderate）
  const [selectedDifficulties, setSelectedDifficulties] = useState({
    boss: 2,
    relative: 2,
    client: 2,
  });

  // 对局战斗状态
  const [scenarioId, setScenarioId] = useState('boss');
  const [difficulty, setDifficulty] = useState(2);
  const [round, setRound] = useState(1);
  const [villainHp, setVillainHp] = useState(100);
  const [userMp, setUserMp] = useState(100);
  const [emotion, setEmotion] = useState('smug');
  const [tactic, setTactic] = useState('Gaslighting');
  const [villainLine, setVillainLine] = useState('');
  const [quickReplies, setQuickReplies] = useState([]);
  const [turns, setTurns] = useState([]);

  // 3-Agent 实时遥测状态（供 Live Agent Telemetry JSON 面板渲染）
  const [telemetry, setTelemetry] = useState({ turns: [], coach: null });
  const [isCoachGenerating, setIsCoachGenerating] = useState(false);

  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStage, setThinkingStage] = useState('referee');
  const [hitTrigger, setHitTrigger] = useState(0);
  const [shockTrigger, setShockTrigger] = useState(0);
  const [screenShakeTrigger, setScreenShakeTrigger] = useState(0);
  const [isCriticalHit, setIsCriticalHit] = useState(false);
  const [danmakuList, setDanmakuList] = useState([]);
  const [floatingNumbers, setFloatingNumbers] = useState([]);
  const [isMatchFinished, setIsMatchFinished] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState(null);
  const [fallbackAlert, setFallbackAlert] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');
  const [activeReport, setActiveReport] = useState(null);

  const pendingReportRef = useRef(null);
  const autoFinishTimerRef = useRef(null);
  const voiceEnabledRef = useRef(voiceEnabled);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    setMuted(isMuted);
    savePrefs({ lang, isMuted, voiceEnabled });
  }, [lang, isMuted, voiceEnabled]);

  useEffect(() => {
    return () => {
      if (autoFinishTimerRef.current) clearTimeout(autoFinishTimerRef.current);
      stopSpeech();
    };
  }, []);

  const cancelActiveSpeech = useCallback(() => {
    stopSpeech();
    setIsSpeaking(false);
    setSpeakingLineKey(null);
  }, []);

  const speakLine = useCallback((text, { langCode, sceneId, lineKey = 'current' }) => {
    if (!text) return;
    setIsSpeaking(true);
    setSpeakingLineKey(lineKey);
    speakVillainLine({
      text,
      lang: langCode,
      scenarioId: sceneId,
      onStart: () => {
        setIsSpeaking(true);
        setSpeakingLineKey(lineKey);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setSpeakingLineKey(null);
      },
      onCantoneseFallback: (usedFallback) => {
        setCantoneseFallback(Boolean(usedFallback && langCode === 'zh-HK'));
      },
    });
  }, []);

  const showToast = useCallback((type, title, message) => {
    setToast({ id: Date.now(), type, title, message });
  }, []);

  const handleToggleLang = () => {
    playClick();
    cancelActiveSpeech();
    setCantoneseFallback(false);
    setFallbackTipDismissed(false);
    const nextLang = lang === 'zh-CN' ? 'zh-HK' : 'zh-CN';
    setLang(nextLang);

    if (view === 'arena') {
      const sc = getScenarioLocalized(scenarioId, nextLang);
      if (turns.length === 0) {
        setVillainLine(sc.opening[difficulty] || sc.opening[2]);
        setQuickReplies(sc.rounds[1].quickReplies);
      } else {
        const idx = Math.min(5, Math.max(1, round));
        setQuickReplies(sc.rounds[idx].quickReplies);
      }
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMutedState(next);
    if (!next) {
      setMuted(false);
      playClick();
    }
  };

  const handleToggleVoice = () => {
    playClick();
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        cancelActiveSpeech();
        setCantoneseFallback(false);
      }
      return next;
    });
  };

  const handleReplayLine = useCallback((text, lineKey = 'current') => {
    playClick();
    if (isSpeaking && speakingLineKey === lineKey) {
      cancelActiveSpeech();
      return;
    }
    speakLine(text, { langCode: lang, sceneId: scenarioId, lineKey });
  }, [isSpeaking, speakingLineKey, cancelActiveSpeech, speakLine, lang, scenarioId]);

  const handleSelectDifficulty = (id, lv) => {
    playClick();
    setSelectedDifficulties((prev) => ({ ...prev, [id]: lv }));
  };

  const clearTimers = () => {
    if (autoFinishTimerRef.current) {
      clearTimeout(autoFinishTimerRef.current);
      autoFinishTimerRef.current = null;
    }
  };

  const startMatch = useCallback((id, lv) => {
    playClick();
    clearTimers();
    cancelActiveSpeech();
    setCantoneseFallback(false);
    setFallbackTipDismissed(false);
    const sc = getScenarioLocalized(id, lang);
    const openingLine = sc.opening[lv] || sc.opening[2];

    setScenarioId(id);
    setDifficulty(lv);
    setRound(1);
    setVillainHp(100);
    setUserMp(100);
    setEmotion(lv === 3 ? 'angry' : lv === 2 ? 'smug' : 'cold');
    setTactic(sc.rounds[1].tactic);
    setVillainLine(openingLine);
    setQuickReplies(sc.rounds[1].quickReplies);
    setTurns([]);
    setTelemetry({ turns: [], coach: null });
    setIsCoachGenerating(false);
    setIsThinking(false);
    setHitTrigger(0);
    setShockTrigger(0);
    setScreenShakeTrigger(0);
    setIsCriticalHit(false);
    setDanmakuList([]);
    setFloatingNumbers([]);
    setIsMatchFinished(false);
    setPendingOutcome(null);
    setFallbackAlert(false);
    setFallbackReason('');
    pendingReportRef.current = null;
    setView('arena');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (voiceEnabledRef.current) {
      speakLine(openingLine, { langCode: lang, sceneId: id, lineKey: 'current' });
    }
  }, [lang, cancelActiveSpeech, speakLine]);

  const spawnDanmakuAndNumbers = ({ danmaku, damage, mpDelta, isCritical }) => {
    const nowId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const kind = damage >= 14 && mpDelta > -10 ? 'positive' : 'negative';

    setDanmakuList((prev) => [...prev.slice(-2), { id: `dm_${nowId}`, text: danmaku, kind }]);
    setTimeout(() => {
      setDanmakuList((prev) => prev.filter((item) => item.id !== `dm_${nowId}`));
    }, 5000);

    const nums = [];
    if (damage > 0) {
      nums.push({
        id: `fv_${nowId}`,
        target: 'villain',
        value: -damage,
        label: `-${damage} HP`,
        isCritical,
      });
    }
    if (mpDelta !== 0) {
      nums.push({
        id: `fu_${nowId}`,
        target: 'user',
        value: mpDelta,
        label: mpDelta > 0 ? `+${mpDelta} MP` : `${mpDelta} MP`,
        isCritical: false,
      });
    }
    setFloatingNumbers((prev) => [...prev, ...nums]);
    setTimeout(() => {
      const ids = new Set(nums.map((n) => n.id));
      setFloatingNumbers((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1500);
  };

  const finalizeReport = (reportObj) => {
    clearTimers();
    cancelActiveSpeech();
    setActiveReport(reportObj);
    setView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendMessage = async (userMessage) => {
    if (isThinking || isMatchFinished) return;
    cancelActiveSpeech();
    playSendReply();
    setIsThinking(true);
    setThinkingStage('referee');
    setFallbackAlert(false);
    setFallbackReason('');

    // 调用 3-Agent 编排服务（Live 模式并行执行 Trigger + Referee，含 12s 超时与 1 次重试）
    const result = await orchestrateTurn({
      settings,
      scenarioId,
      difficulty,
      round,
      userMessage,
      lang,
      villainHp,
      userMp,
      currentTactic: tactic,
      history: turns,
      onStageChange: (stage) => {
        setThinkingStage(stage === 'trigger' ? 'villain' : 'referee');
      },
    });

    if (result.fallbackUsed) {
      setFallbackAlert(true);
      setFallbackReason(result.fallbackReason || '');
      showToast(
        'warning',
        t(lang, 'toastFallbackTitle'),
        `${result.fallbackReason ? `${result.fallbackReason} — ` : ''}${t(lang, 'toastFallbackMsg')}`
      );
    }

    const turnRecord = {
      round,
      userMessage,
      villainReply: result.villainReply,
      tactic: result.tactic,
      strategy: result.strategy,
      boundaryScore: result.boundaryScore,
      villainDamage: result.villainDamage,
      innerFrictionRisk: result.innerFrictionRisk,
      userMpDelta: result.userMpDelta,
      detectedTrap: result.detectedTrap,
      danmaku: result.danmaku,
    };

    const nextTurns = [...turns, turnRecord];
    const nextTelemetryTurns = [...telemetry.turns, result.telemetryEntry];

    setTurns(nextTurns);
    setTelemetry({ turns: nextTelemetryTurns, coach: telemetry.coach });
    setVillainHp(result.newVillainHp);
    setUserMp(result.newUserMp);
    setEmotion(result.emotion);
    setVillainLine(result.villainReply);
    setTactic(result.nextTactic || result.tactic);

    if (result.nextQuickReplies) {
      setQuickReplies(result.nextQuickReplies);
    }

    // 命中音效 + 暴击震屏 + shocked 白闪踉跄动效
    const hitCrit = result.villainDamage >= 20;
    setIsCriticalHit(hitCrit);

    if (result.villainDamage > 0) {
      setHitTrigger((n) => n + 1);
    }
    if (hitCrit) {
      setScreenShakeTrigger((n) => n + 1);
    }
    if (result.emotion === 'shocked') {
      setShockTrigger((n) => n + 1);
    }

    if (result.newVillainHp <= 0) {
      playVillainBreakdown();
    } else if (hitCrit) {
      playCriticalHit();
    } else if (result.villainDamage > 0) {
      playDamage();
    }

    if (result.userMpDelta <= -8) {
      playUserDamaged();
    } else if (result.newVillainHp > 0 && !hitCrit) {
      playDanmaku();
    }

    spawnDanmakuAndNumbers({
      danmaku: result.danmaku,
      damage: result.villainDamage,
      mpDelta: result.userMpDelta,
      isCritical: hitCrit,
    });

    setIsThinking(false);

    // 若开启语音开关，自动朗读本回合反派新回复
    if (voiceEnabledRef.current && result.villainReply) {
      speakLine(result.villainReply, { langCode: lang, sceneId: scenarioId, lineKey: 'current' });
    }

    // 结局判定：villain_hp <= 0 | user_mp <= 0 | round >= 5
    if (result.isFinished) {
      setIsMatchFinished(true);
      setPendingOutcome(result.outcome);
      setIsCoachGenerating(true);

      if (result.outcome === 'overwhelmed') {
        playDefeat();
      } else {
        playVictory();
      }

      // 调用 Coach Agent 生成赛后战报与 3 张处方卡
      const coachResult = await orchestrateCoachDebrief({
        settings,
        scenarioId,
        difficulty,
        lang,
        turns: nextTurns,
        finalVillainHp: result.newVillainHp,
        finalUserMp: result.newUserMp,
      });

      if (coachResult.fallbackUsed) {
        showToast(
          'warning',
          t(lang, 'toastFallbackTitle'),
          `${t(lang, 'toastFallbackMsg')} (Coach: ${coachResult.fallbackReason})`
        );
      }

      const avgLatencyMs = nextTelemetryTurns.length
        ? Math.round(
            nextTelemetryTurns.reduce((sum, item) => sum + (Number(item.latencyMs) || 0), 0) /
              nextTelemetryTurns.length
          )
        : 0;

      const enrichedReport = {
        ...coachResult.report,
        avgLatencyMs,
        engineMode: settings.mode === 'live' ? 'live' : 'offline',
        telemetryTurns: nextTelemetryTurns,
        coachSource: coachResult.coachTelemetry.source,
        coachLatencyMs: coachResult.coachTelemetry.latencyMs,
      };

      setTelemetry({ turns: nextTelemetryTurns, coach: coachResult.coachTelemetry });
      pendingReportRef.current = enrichedReport;
      setIsCoachGenerating(false);

      const updatedHistory = saveMatchRecord(enrichedReport);
      setHistory(updatedHistory);

      // 短暂展示最终 KO/结局台词后自动跳转 Report View
      autoFinishTimerRef.current = setTimeout(() => {
        if (pendingReportRef.current) {
          finalizeReport(pendingReportRef.current);
        }
      }, 2000);
    } else {
      setRound((r) => r + 1);
    }
  };

  const handleSaveSettings = (nextSettings) => {
    playClick();
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleClearHistory = () => {
    playClick();
    const empty = clearHistory();
    setHistory(empty);
  };

  const handleSelectHistoryRecord = (record) => {
    playClick();
    cancelActiveSpeech();
    setIsHistoryOpen(false);
    setActiveReport(record);
    if (record.coachOutput) {
      setTelemetry({
        turns: record.telemetryTurns || [],
        coach: {
          source: record.coachSource || 'offline',
          latencyMs: record.coachLatencyMs ?? 0,
          output: record.coachOutput,
        },
      });
    }
    setView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    playClick();
    clearTimers();
    cancelActiveSpeech();
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen paper-bg text-[#141414] relative overflow-x-hidden flex flex-col">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          lang={lang}
          onToggleLang={handleToggleLang}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          voiceEnabled={voiceEnabled}
          onToggleVoice={handleToggleVoice}
          historyCount={history.length}
          onOpenHistory={() => {
            playClick();
            setIsHistoryOpen(true);
          }}
          onOpenSettings={() => {
            playClick();
            setIsSettingsOpen(true);
          }}
          mode={settings.mode}
          onGoHome={handleGoHome}
        />

        <div className="flex-1">
          {view === 'home' && (
            <HomeView
              lang={lang}
              selectedDifficulties={selectedDifficulties}
              onSelectDifficulty={handleSelectDifficulty}
              onStartMatch={startMatch}
            />
          )}

          {view === 'arena' && (
            <ArenaView
              lang={lang}
              scenarioId={scenarioId}
              difficulty={difficulty}
              round={round}
              villainHp={villainHp}
              userMp={userMp}
              emotion={emotion}
              tactic={tactic}
              villainLine={villainLine}
              quickReplies={quickReplies}
              turns={turns}
              isThinking={isThinking}
              thinkingStage={thinkingStage}
              hitTrigger={hitTrigger}
              shockTrigger={shockTrigger}
              screenShakeTrigger={screenShakeTrigger}
              isCriticalHit={isCriticalHit}
              danmakuList={danmakuList}
              floatingNumbers={floatingNumbers}
              isMatchFinished={isMatchFinished}
              pendingOutcome={pendingOutcome}
              isCoachGenerating={isCoachGenerating}
              telemetry={telemetry}
              fallbackAlert={fallbackAlert}
              fallbackReason={fallbackReason}
              isSpeaking={isSpeaking}
              speakingLineKey={speakingLineKey}
              voiceEnabled={voiceEnabled}
              showCantoneseFallbackTip={cantoneseFallback && lang === 'zh-HK' && !fallbackTipDismissed}
              onDismissCantoneseTip={() => setFallbackTipDismissed(true)}
              onReplayLine={handleReplayLine}
              onOpenSettings={() => {
                playClick();
                setIsSettingsOpen(true);
              }}
              onSendMessage={handleSendMessage}
              onFinishNow={() => {
                playClick();
                if (pendingReportRef.current) finalizeReport(pendingReportRef.current);
              }}
              onExitLobby={handleGoHome}
            />
          )}

          {view === 'report' && (
            <ReportView
              lang={lang}
              report={activeReport}
              telemetry={telemetry}
              onPlayAgain={() => startMatch(activeReport?.scenarioId || scenarioId, activeReport?.difficulty || difficulty)}
              onBackLobby={handleGoHome}
            />
          )}
        </div>
      </div>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        lang={lang}
        history={history}
        onClose={() => setIsHistoryOpen(false)}
        onSelectRecord={handleSelectHistoryRecord}
        onClearHistory={handleClearHistory}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        lang={lang}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
