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
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />

      {/* 右侧抽屉 */}
      <aside className="relative w-full max-w-md h-full bg-[#0E1424] border-l border-slate-700/60 shadow-2xl flex flex-col">
        {/* 顶部标题栏 */}
        <div className="px-4 sm:px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-white truncate">
              {t(lang, 'historyTitle')}
            </h2>
            <p className="text-[10px] font-mono text-slate-400">
              {history.length} PLAYTEST RECORDS
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {history.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#00E5FF]/45 bg-[#00E5FF]/12 hover:bg-[#00E5FF]/22 text-[#00E5FF] text-[11px] font-mono font-bold transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(lang, 'exportCsvBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearHistory}
                  title={t(lang, 'clearHistoryBtn')}
                  aria-label={t(lang, 'clearHistoryBtn')}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 hover:bg-[#FF3B5C]/20 text-[#FF3B5C] transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t(lang, 'closeBtn')}
              className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 商业计划书 Playtest 汇总条 */}
        {history.length > 0 && (
          <div className="px-4 pt-3 pb-1">
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-900/85 border border-slate-800 p-2.5 text-center">
              <div>
                <div className="font-mono font-black text-base text-white">{totalMatches}</div>
                <div className="text-[10px] text-slate-400">{t(lang, 'statsMatches')}</div>
              </div>
              <div className="border-x border-slate-800">
                <div className="font-mono font-black text-base text-[#00E5FF]">{overallAvgScore}</div>
                <div className="text-[10px] text-slate-400">{t(lang, 'statsAvgScore')}</div>
              </div>
              <div>
                <div className="font-mono font-black text-base text-[#FFB800]">
                  {overallAvgLatency !== null ? `${overallAvgLatency}ms` : '--'}
                </div>
                <div className="text-[10px] text-slate-400">{t(lang, 'statsAvgLatency')}</div>
              </div>
            </div>
          </div>
        )}

        {/* 列表 */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 text-slate-400 text-sm">
              <ShieldCheck className="w-10 h-10 text-slate-600 mb-3" />
              <p>{t(lang, 'historyEmpty')}</p>
            </div>
          ) : (
            history.map((rec) => {
              const color = rec.titleBadge?.color || '#00E5FF';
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
              const outcomeCls =
                rec.outcome === 'victory'
                  ? 'text-[#22E58B] border-[#22E58B]/40 bg-[#22E58B]/10'
                  : rec.outcome === 'overwhelmed'
                  ? 'text-[#FF3B5C] border-[#FF3B5C]/40 bg-[#FF3B5C]/10'
                  : 'text-[#00E5FF] border-[#00E5FF]/40 bg-[#00E5FF]/10';

              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onSelectRecord(rec)}
                  className="text-left rounded-2xl p-3.5 bg-slate-900/80 border border-slate-800 hover:border-[#00E5FF]/55 transition-all group flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex flex-col gap-1.5 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {rec.outcome === 'victory' ? (
                        <Trophy className="w-3.5 h-3.5 text-[#22E58B] shrink-0" />
                      ) : rec.outcome === 'overwhelmed' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-[#FF3B5C] shrink-0" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                      )}
                      <span className="font-display font-bold text-sm text-white truncate">
                        {rec.scenarioName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 font-mono text-[10px] text-slate-300">
                        Lv.{rec.difficulty}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded border font-mono text-[9px] font-bold ${outcomeCls}`}>
                        {outcomeText}
                      </span>
                    </div>

                    <div className="text-xs font-bold truncate" style={{ color }}>
                      {rec.titleBadge?.name}
                    </div>

                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[10px] font-mono text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3 h-3 text-slate-500" />
                        {rec.lang === 'zh-HK' ? '香港粵語' : '普通话'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#FFB800]">
                        <Clock className="w-3 h-3" />
                        {lat !== '' ? `${lat} ms` : '-- ms'}
                      </span>
                      <span className="text-slate-500">{dateStr}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div className="font-mono font-black text-xl text-white leading-none">
                        {rec.avgScore}
                      </div>
                      <div className="text-[9px] font-mono text-slate-400">AVG</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#00E5FF] group-hover:translate-x-0.5 transition-all" />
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
