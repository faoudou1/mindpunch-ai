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
  Loader2,
  FileText,
} from 'lucide-react';
import { t } from '../data/i18n.js';
import {
  getOutcomeTheme,
  getScenarioTheme,
  getScriptStyleTheme,
  getScoreColor,
} from '../utils/editorialTheme.js';
import { exportReportCardPng } from '../utils/exportReportCard.js';
import AgentTelemetryPanel from './AgentTelemetryPanel.jsx';

// 复古 10 格分段评分条（用于表格逐回合评估）
function MiniSegmentedBar({ score = 0 }) {
  const clamped = Math.max(0, Math.min(100, score));
  const filled = Math.ceil((clamped / 100) * 10);
  const color = getScoreColor(clamped);

  return (
    <div className="grid grid-cols-10 h-3 w-full border-2 border-[#141414] bg-[#EDE6D6]">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className="h-full border-r border-[#141414] last:border-r-0"
          style={{ backgroundColor: i < filled && clamped > 0 ? color : 'transparent' }}
        />
      ))}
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
  const outcomeTheme = getOutcomeTheme(report.outcome);
  const scenarioTheme = getScenarioTheme(report.scenarioId);
  const avgColor = getScoreColor(report.avgScore || 0);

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

  const counterCards = report.counterCards || report.scripts || [];
  const panelTelemetry =
    telemetry ||
    (report.coachOutput
      ? {
          turns: report.telemetryTurns || [],
          coach: {
            source: report.coachSource || 'offline',
            output: report.coachOutput,
            latencyMs: report.coachLatencyMs,
          },
        }
      : null);

  const dossierDate = new Date(report.createdAt || Date.now()).toISOString().slice(0, 10);

  return (
    <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 pb-14 flex flex-col gap-5 animate-fade-in-up">
      {/* 心理评估档案封面卡片 */}
      <section className="brutal-card shadow-[6px_6px_0_#141414] overflow-hidden">
        {/* 顶部档案编号黑条 */}
        <div className="px-4 py-2 bg-[#141414] text-[#FFFDF7] font-mono text-[10px] sm:text-xs font-bold tracking-[0.14em] uppercase flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <FileText className="w-3.5 h-3.5 text-[#F5B700] shrink-0" />
            <span className="truncate">FORM MP-2026 // PSYCHOLOGICAL ASSESSMENT DOSSIER</span>
          </span>
          <span className="text-[#F5B700] shrink-0">
            {scenarioTheme.caseCode} · {dossierDate}
          </span>
        </div>

        {/* 档案头信息 + 倾斜橡皮图章 + 总分框 */}
        <div className="p-4 sm:p-6 bg-[#FFFDF7] flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center px-2.5 py-0.5 border-[2px] border-[#141414] shadow-[2px_2px_0_#141414] -rotate-1 font-mono text-[11px] font-extrabold tracking-wider uppercase"
                style={{ backgroundColor: outcomeTheme.bg, color: outcomeTheme.fg }}
              >
                {outcomeTheme.stamp}
              </span>
              <span className="px-2 py-0.5 bg-[#FFFFFF] border-2 border-[#141414] font-mono text-[10px] font-extrabold text-[#141414]">
                {report.titleBadge?.tier || 'EVALUATED'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Award className="w-6 h-6 sm:w-7 sm:h-7 text-[#141414] shrink-0" />
              <h1 className="font-display font-black text-2xl sm:text-4xl text-[#141414] leading-tight">
                {report.titleBadge?.name}
              </h1>
            </div>

            <div className="text-xs font-mono font-bold text-[#141414]/65 uppercase tracking-wider">
              {report.titleBadge?.en} — {outcomeInfo.label}
            </div>
            <p className="text-xs sm:text-sm text-[#141414]/85 max-w-xl leading-relaxed">
              {outcomeInfo.sub}
            </p>
          </div>

          {/* 右侧方块平均分仪表 */}
          <div className="flex md:flex-col items-center justify-between md:justify-center gap-2 p-3.5 sm:p-4 bg-[#FFFFFF] border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] shrink-0 min-w-[148px]">
            <div className="text-[10px] font-mono font-extrabold tracking-wider uppercase text-[#141414]/65">
              {t(lang, 'avgScoreLabel')}
            </div>
            <div
              className="font-mono font-extrabold text-4xl sm:text-5xl leading-none"
              style={{ color: avgColor }}
            >
              {report.avgScore}
            </div>
            <div className="w-24 md:w-full mt-1">
              <MiniSegmentedBar score={report.avgScore} />
            </div>
          </div>
        </div>

        {/* 结构化表格元数据栏 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t-[3px] border-[#141414] divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-[#141414] bg-[#FFFFFF]">
          <div className="p-3 border-r-2 sm:border-r-0 border-[#141414]">
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55">
              SUBJECT / LV
            </div>
            <div className="font-display font-black text-sm text-[#141414] mt-0.5 truncate">
              {report.scenarioName} (Lv.{report.difficulty})
            </div>
          </div>
          <div className="p-3">
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55">
              {t(lang, 'finalVillainHp')}
            </div>
            <div className="font-mono font-extrabold text-lg text-[#D9381E] mt-0.5 leading-tight">
              {report.finalVillainHp}
              <span className="text-[10px] text-[#141414]/50">/100</span>
            </div>
          </div>
          <div className="p-3 border-r-2 sm:border-r-0 border-[#141414]">
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55">
              {t(lang, 'finalUserMp')}
            </div>
            <div className="font-mono font-extrabold text-lg text-[#0F6A4F] mt-0.5 leading-tight">
              {report.finalUserMp}
              <span className="text-[10px] text-[#141414]/50">/100</span>
            </div>
          </div>
          <div className="p-3">
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55">
              {t(lang, 'roundsPlayed')}
            </div>
            <div className="font-mono font-extrabold text-lg text-[#141414] mt-0.5 leading-tight">
              {(report.turns || []).length}/5
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01 临床诊断 + SECTION 02 逐回合评估表 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SECTION 01 */}
        <article className="brutal-card flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0F6A4F] text-white border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 shrink-0" />
              <h2 className="font-display font-black text-sm sm:text-base">
                {t(lang, 'diagnosisTitle')}
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold tracking-wider uppercase opacity-90">
              SEC 01
            </span>
          </div>
          <div className="p-4 sm:p-5 bg-[#FFFDF7] flex-1 flex flex-col justify-between gap-3">
            <p className="text-sm sm:text-[15px] text-[#141414] leading-relaxed bg-[#FFFFFF] border-2 border-[#141414] p-4 shadow-[3px_3px_0_#141414]">
              {report.diagnosis}
            </p>
            <div className="font-mono text-[10px] font-bold text-[#141414]/55 uppercase tracking-wider">
              {t(lang, 'reportKicker')}
            </div>
          </div>
        </article>

        {/* SECTION 02：逐回合评估表格 */}
        <article className="brutal-card flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F5B700] text-[#141414] border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 shrink-0" />
              <h2 className="font-display font-black text-sm sm:text-base">
                {t(lang, 'roundChartTitle')}
              </h2>
            </div>
            <span className="font-mono text-[10px] font-extrabold tracking-wider uppercase">
              SEC 02
            </span>
          </div>
          <div className="bg-[#FFFFFF] overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#141414] bg-[#F6F1E7] font-mono text-[10px] font-extrabold uppercase text-[#141414]">
                  <th className="py-2 px-2.5 border-r-2 border-[#141414] w-12">RND</th>
                  <th className="py-2 px-2.5 border-r-2 border-[#141414]">TACTIC</th>
                  <th className="py-2 px-2.5 border-r-2 border-[#141414] w-24 sm:w-32">INDEX</th>
                  <th className="py-2 px-2.5 text-right w-14">PTS</th>
                </tr>
              </thead>
              <tbody>
                {(report.turns || []).map((turn, idx) => {
                  const score = Math.max(0, Math.min(100, turn.boundaryScore || 0));
                  const ptsColor = getScoreColor(score);
                  return (
                    <tr
                      key={idx}
                      className="border-b-2 border-[#141414] last:border-b-0 text-xs"
                    >
                      <td className="py-2.5 px-2.5 border-r-2 border-[#141414] font-mono font-extrabold text-[#141414] whitespace-nowrap">
                        {t(lang, 'roundPrefixShort')}{turn.round || idx + 1}
                      </td>
                      <td className="py-2.5 px-2.5 border-r-2 border-[#141414] min-w-0">
                        <div className="font-mono font-bold text-[11px] text-[#141414] truncate max-w-[110px] sm:max-w-[180px]">
                          {turn.tactic}
                        </div>
                        <div className="text-[10px] text-[#141414]/60 truncate hidden sm:block">
                          {t(lang, `styleLabels.${turn.strategy}`)}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 border-r-2 border-[#141414]">
                        <MiniSegmentedBar score={score} />
                      </td>
                      <td
                        className="py-2.5 px-2.5 text-right font-mono font-extrabold text-sm whitespace-nowrap"
                        style={{ color: ptsColor }}
                      >
                        {score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      {/* SECTION 03：3 张反击话术处方卡 */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-2 border-b-[3px] border-[#141414]">
          <div>
            <span className="inline-block px-1.5 py-0.5 bg-[#141414] text-[#F5B700] font-mono text-[9px] font-extrabold tracking-widest uppercase mb-1">
              SEC 03 · PRESCRIPTION SCRIPTS
            </span>
            <h2 className="font-display font-black text-xl sm:text-2xl text-[#141414] leading-tight">
              {t(lang, 'scriptsTitle')}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#141414]/75">{t(lang, 'scriptsSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {counterCards.map((script, idx) => {
            const st = getScriptStyleTheme(script.style || script.type);
            const cardText = script.line || script.content || '';
            const cardTitle = script.title || script.style;
            const isCopied = copiedIdx === idx;

            return (
              <article
                key={idx}
                className="brutal-card flex flex-col justify-between overflow-hidden"
              >
                <div className="flex flex-col flex-1">
                  <div
                    className="px-3 py-2 border-b-[3px] border-[#141414] flex items-center justify-between gap-2"
                    style={{ backgroundColor: st.bg, color: st.fg }}
                  >
                    <span className="font-display font-black text-xs sm:text-[13px] leading-snug">
                      {cardTitle}
                    </span>
                    <span className="px-1.5 py-0.5 bg-[#FFFFFF] text-[#141414] border-2 border-[#141414] font-mono text-[9px] font-extrabold shrink-0">
                      {st.code}
                    </span>
                  </div>

                  <div className="p-4 flex flex-col gap-3 flex-1 bg-[#FFFFFF]">
                    <p className="text-sm font-medium text-[#141414] leading-relaxed">
                      “{cardText}”
                    </p>
                    {script.why && (
                      <div className="mt-auto bg-[#FFFDF7] border-2 border-[#141414] px-3 py-2 text-xs text-[#141414]/85 leading-relaxed">
                        <span className="font-mono font-extrabold text-[#141414] mr-1 uppercase">
                          {t(lang, 'scriptWhyLabel')}:
                        </span>
                        {script.why}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 pt-0 bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => handleCopy(cardText, idx)}
                    className={`brutal-btn-sm w-full h-9 text-xs font-mono font-extrabold inline-flex items-center justify-center gap-1.5 ${
                      isCopied
                        ? 'bg-[#0F6A4F] text-white'
                        : 'bg-[#FFFDF7] hover:bg-[#F5B700] text-[#141414]'
                    }`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? t(lang, 'copiedBtn') : t(lang, 'copyBtn')}</span>
                  </button>
                </div>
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
          className="brutal-btn h-12 px-6 bg-[#D9381E] hover:bg-[#bf2f17] text-white font-display font-black text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>{downloading ? t(lang, 'downloadingPng') : t(lang, 'downloadPngBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onPlayAgain}
          className="brutal-btn h-12 px-6 bg-[#F5B700] hover:bg-[#ffca26] text-[#141414] font-display font-black text-sm inline-flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t(lang, 'playAgainBtn')}</span>
        </button>

        <button
          type="button"
          onClick={onBackLobby}
          className="brutal-btn h-12 px-6 bg-[#FFFFFF] hover:bg-[#141414] text-[#141414] hover:text-[#FFFDF7] font-display font-black text-sm inline-flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4" />
          <span>{t(lang, 'backLobbyBtn')}</span>
        </button>
      </section>

      {/* 默认折叠的 3-Agent 遥测档案附录（战报页默认聚焦 Coach Agent） */}
      {panelTelemetry && (
        <AgentTelemetryPanel telemetry={panelTelemetry} defaultTab="coach" lang={lang} />
      )}
    </main>
  );
}
