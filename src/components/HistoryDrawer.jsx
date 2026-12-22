import {
  X,
  Trash2,
  Trophy,
  AlertCircle,
  ShieldCheck,
  ChevronRight,
  Download,
  Clock,
  Globe,
} from 'lucide-react';
import { t } from '../data/i18n.js';
import { exportHistoryCsv, resolveAvgLatencyMs } from '../utils/exportCsv.js';
import { getOutcomeTheme, getScoreColor } from '../utils/editorialTheme.js';

export default function HistoryDrawer({
  isOpen,
  lang,
  history = [],
  onClose,
  onSelectRecord,
  onClearHistory,
}) {
  if (!isOpen) return null;

  // 汇总商业计划书可直接引用的 Playtest 核心指标
  const totalMatches = history.length;
  const overallAvgScore = totalMatches
    ? Math.round(history.reduce((sum, rec) => sum + (Number(rec.avgScore) || 0), 0) / totalMatches)
    : 0;
  const latencySamples = history
    .map((rec) => resolveAvgLatencyMs(rec))
    .filter((val) => typeof val === 'number' && Number.isFinite(val));
  const overallAvgLatency = latencySamples.length
    ? Math.round(latencySamples.reduce((sum, val) => sum + val, 0) / latencySamples.length)
    : null;

  const handleExportCsv = () => {
    if (!history.length) return;
    exportHistoryCsv(history);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* 扁平遮罩（无 backdrop-blur） */}
      <div className="absolute inset-0 bg-[#141414]/45" onClick={onClose} />

      {/* 右侧档案抽屉 */}
      <aside className="relative w-full max-w-md h-full bg-[#FFFDF7] border-l-[3px] border-[#141414] shadow-[-6px_0_0_rgba(20,20,20,0.2)] flex flex-col">
        {/* 顶部标题栏 */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#141414] text-[#FFFDF7] border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display font-black text-base sm:text-lg text-[#FFFDF7] truncate">
              {t(lang, 'historyTitle')}
            </h2>
            <p className="text-[10px] font-mono font-bold text-[#F5B700]">
              {history.length} PLAYTEST RECORDS
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {history.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1 h-8 px-2.5 border-2 border-[#FFFDF7] bg-[#F5B700] hover:bg-[#ffca26] text-[#141414] text-[11px] font-mono font-extrabold transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(lang, 'exportCsvBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearHistory}
                  title={t(lang, 'clearHistoryBtn')}
                  aria-label={t(lang, 'clearHistoryBtn')}
                  className="inline-flex items-center justify-center w-8 h-8 border-2 border-[#FFFDF7] bg-[#D9381E] hover:bg-[#bf2f17] text-white transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t(lang, 'closeBtn')}
              className="w-8 h-8 border-2 border-[#FFFDF7] bg-[#FFFFFF] hover:bg-[#F5B700] flex items-center justify-center text-[#141414] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 商业计划书 Playtest 汇总条 */}
        {history.length > 0 && (
          <div className="px-4 pt-3 pb-1">
            <div className="grid grid-cols-3 border-2 border-[#141414] shadow-[3px_3px_0_#141414] bg-[#FFFFFF] text-center divide-x-2 divide-[#141414]">
              <div className="p-2.5">
                <div className="font-mono font-extrabold text-base text-[#141414]">{totalMatches}</div>
                <div className="text-[10px] font-bold text-[#141414]/65">{t(lang, 'statsMatches')}</div>
              </div>
              <div className="p-2.5 bg-[#E6F2EE]">
                <div className="font-mono font-extrabold text-base text-[#0F6A4F]">{overallAvgScore}</div>
                <div className="text-[10px] font-bold text-[#141414]/65">{t(lang, 'statsAvgScore')}</div>
              </div>
              <div className="p-2.5 bg-[#FEF5D6]">
                <div className="font-mono font-extrabold text-base text-[#141414]">
                  {overallAvgLatency !== null ? `${overallAvgLatency}ms` : '--'}
                </div>
                <div className="text-[10px] font-bold text-[#141414]/65">{t(lang, 'statsAvgLatency')}</div>
              </div>
            </div>
          </div>
        )}

        {/* 列表 */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 text-[#141414]/60 text-sm font-medium">
              <ShieldCheck className="w-10 h-10 text-[#141414]/35 mb-3" />
              <p>{t(lang, 'historyEmpty')}</p>
            </div>
          ) : (
            history.map((rec) => {
              const outTheme = getOutcomeTheme(rec.outcome);
              const scoreColor = getScoreColor(rec.avgScore || 0);
              const lat = resolveAvgLatencyMs(rec);
              const dateStr = new Date(rec.createdAt).toLocaleString(
                lang === 'zh-HK' ? 'zh-HK' : 'zh-CN',
                {
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                }
              );
              const outcomeText =
                rec.outcome === 'victory'
                  ? 'VICTORY'
                  : rec.outcome === 'overwhelmed'
                  ? 'OVERWHELMED'
                  : 'COMPLETED';

              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onSelectRecord(rec)}
                  className="brutal-btn text-left p-3.5 bg-[#FFFFFF] hover:bg-[#FEF5D6] group flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex flex-col gap-1.5 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {rec.outcome === 'victory' ? (
                        <Trophy className="w-3.5 h-3.5 text-[#0F6A4F] shrink-0" />
                      ) : rec.outcome === 'overwhelmed' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-[#D9381E] shrink-0" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#141414] shrink-0" />
                      )}
                      <span className="font-display font-black text-sm text-[#141414] truncate">
                        {rec.scenarioName}
                      </span>
                      <span className="px-1.5 py-0.5 bg-[#F6F1E7] border border-[#141414] font-mono text-[10px] font-bold text-[#141414]">
                        Lv.{rec.difficulty}
                      </span>
                      <span
                        className="px-1.5 py-0.5 border border-[#141414] font-mono text-[9px] font-extrabold"
                        style={{ backgroundColor: outTheme.bg, color: outTheme.fg }}
                      >
                        {outcomeText}
                      </span>
                    </div>

                    <div className="text-xs font-extrabold text-[#141414] truncate">
                      {rec.titleBadge?.name}
                    </div>

                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[10px] font-mono font-bold text-[#141414]/65">
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {rec.lang === 'zh-HK' ? '香港粵語' : '普通话'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0F6A4F]">
                        <Clock className="w-3 h-3" />
                        {lat !== '' ? `${lat} ms` : '-- ms'}
                      </span>
                      <span>{dateStr}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div
                        className="font-mono font-extrabold text-xl leading-none"
                        style={{ color: scoreColor }}
                      >
                        {rec.avgScore}
                      </div>
                      <div className="text-[9px] font-mono font-bold text-[#141414]/55">AVG</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#141414] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
