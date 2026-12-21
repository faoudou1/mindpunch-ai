import { useState } from 'react';
import {
  Award,
  Copy,
  Check,
  Download,
  RotateCcw,
  Home,
  Stethoscope,
  TrendingUp,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { t } from '../data/i18n.js';
import { exportReportCardPng } from '../utils/exportReportCard.js';
import AgentTelemetryPanel from './AgentTelemetryPanel.jsx';

// SVG 环形平均分仪表盘
function ScoreRing({ score = 0, color = '#00E5FF', label = '' }) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} stroke="rgba(148,163,184,0.18)" strokeWidth="10" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-black text-3xl text-white leading-none">{score}</span>
        <span className="text-[10px] text-slate-400 mt-1 text-center leading-tight px-2">{label}</span>
      </div>
    </div>
  );
}

// 安全复制剪贴板（带 execCommand 降级）
async function copyTextSafe(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 走降级分支
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
    return true;
  } catch {
    return false;
  }
}

export default function ReportView({ lang, report, telemetry, onPlayAgain, onBackLobby }) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [downloading, setDownloading] = useState(false);

  if (!report) return null;

  const outcomeInfo = t(lang, `outcomes.${report.outcome || 'completed'}`);
  const badgeColor = report.titleBadge?.color || '#00E5FF';

  const handleCopy = async (content, idx) => {
    const ok = await copyTextSafe(content);
    if (ok) {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    }
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await exportReportCardPng(report);
    } finally {
      setDownloading(false);
    }
  };

  const scriptAccent = (typeOrStyle) => {
    if (typeOrStyle === 'sharp_boundary' || typeOrStyle === 'Sharp Boundary') return '#FF3B5C';
    if (typeOrStyle === 'chaotic_humor' || typeOrStyle === 'Chaotic Humor') return '#A855F7';
    return '#00E5FF';
  };

  const counterCards = report.counterCards || report.scripts || [];
  const panelTelemetry = telemetry || (report.coachOutput ? { turns: report.telemetryTurns || [], coach: { source: report.coachSource || 'offline', output: report.coachOutput, latencyMs: report.coachLatencyMs } } : null);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-14 flex flex-col gap-6 animate-fade-in-up">
      {/* 顶部结局 + 称号徽章 */}
      <section
        className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden"
        style={{ borderColor: `${badgeColor}55`, boxShadow: `0 0 36px ${badgeColor}1F` }}
      >
        <div
          className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: badgeColor }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3 flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700 font-mono text-[10px] font-bold tracking-wider sm:tracking-[0.18em] text-slate-300 max-w-full whitespace-nowrap">
              <Sparkles className="w-3 h-3 text-[#FFB800] shrink-0" />
              <span className="truncate">{t(lang, 'reportKicker')}</span>
            </div>

            <div className="font-mono font-bold text-xs sm:text-sm tracking-wider" style={{ color: badgeColor }}>
              {outcomeInfo.label} · {report.scenarioName} (Lv.{report.difficulty})
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <Award className="w-7 h-7 shrink-0" style={{ color: badgeColor }} />
              <h1 className="font-display font-black text-2xl sm:text-4xl text-white">
                {report.titleBadge?.name}
              </h1>
              <span
                className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-black border"
                style={{
                  color: badgeColor,
                  borderColor: `${badgeColor}60`,
                  backgroundColor: `${badgeColor}18`,
                }}
              >
                {report.titleBadge?.tier}
              </span>
            </div>

            <div className="text-xs font-mono text-slate-400">{report.titleBadge?.en}</div>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">{outcomeInfo.sub}</p>

            {/* 小指标条 */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full max-w-md pt-2">
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 text-center">
                <div className="font-mono font-black text-lg text-[#FF3B5C]">{report.finalVillainHp}</div>
                <div className="text-[10px] text-slate-400">{t(lang, 'finalVillainHp')}</div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 text-center">
                <div className="font-mono font-black text-lg text-[#00E5FF]">{report.finalUserMp}</div>
                <div className="text-[10px] text-slate-400">{t(lang, 'finalUserMp')}</div>
              </div>
              <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 text-center">
                <div className="font-mono font-black text-lg text-[#FFB800]">{(report.turns || []).length}/5</div>
                <div className="text-[10px] text-slate-400">{t(lang, 'roundsPlayed')}</div>
              </div>
            </div>
          </div>

          {/* 右侧平均分圆环 */}
          <div className="flex flex-col items-center gap-2 shrink-0">
            <ScoreRing score={report.avgScore} color={badgeColor} label={t(lang, 'avgScoreLabel')} />
          </div>
        </div>
      </section>

      {/* 临床诊断 + 逐回合分数轨迹 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 临床诊断 */}
        <article className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#00E5FF]">
            <Stethoscope className="w-5 h-5" />
            <h2 className="font-display font-bold text-lg text-white">{t(lang, 'diagnosisTitle')}</h2>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed bg-slate-900/65 border border-slate-800 rounded-2xl p-4">
            {report.diagnosis}
          </p>
        </article>

        {/* 逐回合分数柱状进度条 */}
        <article className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#FFB800]">
            <TrendingUp className="w-5 h-5" />
            <h2 className="font-display font-bold text-lg text-white">{t(lang, 'roundChartTitle')}</h2>
          </div>
          <div className="flex flex-col gap-3">
            {(report.turns || []).map((turn, idx) => {
              const score = Math.max(0, Math.min(100, turn.boundaryScore || 0));
              const barColor = score >= 75 ? '#00E5FF' : score >= 50 ? '#FFB800' : '#FF3B5C';
              return (
                <div key={idx} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-slate-300">
                        {t(lang, 'roundPrefixShort')}{turn.round || idx + 1}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px] truncate">
                        {turn.tactic}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate hidden sm:inline">
                        {t(lang, `styleLabels.${turn.strategy}`)}
                      </span>
                    </div>
                    <span className="font-mono font-black text-sm shrink-0" style={{ color: barColor }}>
                      {score}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${score}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* 3 张反击话术处方卡 */}
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="font-display font-black text-xl sm:text-2xl text-white">
            {t(lang, 'scriptsTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{t(lang, 'scriptsSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {counterCards.map((script, idx) => {
            const accent = scriptAccent(script.style || script.type);
            const cardText = script.line || script.content || '';
            const cardTitle = script.title || script.style;
            const isCopied = copiedIdx === idx;
            return (
              <article
                key={idx}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                style={{ borderColor: `${accent}42` }}
              >
                <div className="flex flex-col gap-2.5">
                  <div
                    className="inline-flex self-start px-2.5 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: accent,
                      borderColor: `${accent}50`,
                      backgroundColor: `${accent}16`,
                    }}
                  >
                    {cardTitle}
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">“{cardText}”</p>
                  {script.why && (
                    <div className="rounded-xl bg-slate-900/75 border border-slate-800 px-3 py-2 text-xs text-slate-400 leading-relaxed">
                      <span className="font-bold text-slate-200 mr-1">{t(lang, 'scriptWhyLabel')}:</span>
                      {script.why}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(cardText, idx)}
                  className={`w-full h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                    isCopied
                      ? 'bg-[#22E58B]/20 border-[#22E58B] text-[#22E58B]'
                      : 'bg-slate-900/80 border-slate-700 hover:border-[#00E5FF]/60 text-slate-200 hover:text-white'
                  }`}
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? t(lang, 'copiedBtn') : t(lang, 'copyBtn')}</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 底部操作按钮组 */}
      <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="h-12 px-6 rounded-2xl bg-gradient-to-r from-[#00E5FF] via-[#3B82F6] to-[#FF3B5C] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-neon-cyan hover:brightness-110 transition-all disabled:opacity-60"
        >
          {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>{downloading ? t(lang, 'downloadingPng') : t(lang, 'downloadPngBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onPlayAgain}
          className="h-12 px-6 rounded-2xl bg-slate-900 border border-[#00E5FF]/50 text-[#00E5FF] hover:bg-[#00E5FF]/15 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t(lang, 'playAgainBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onBackLobby}
          className="h-12 px-6 rounded-2xl bg-slate-900 border border-slate-700 text-slate-200 hover:border-slate-500 hover:text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>{t(lang, 'backLobbyBtn')}</span>
        </button>
      </section>

      {/* 默认折叠的 3-Agent 遥测面板（战报页默认聚焦 Coach Agent） */}
      {panelTelemetry && (
        <AgentTelemetryPanel telemetry={panelTelemetry} defaultTab="coach" lang={lang} />
      )}
    </main>
  );
}
