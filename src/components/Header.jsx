import { Volume2, VolumeX, History, Settings, Zap, Languages } from 'lucide-react';
import { t } from '../data/i18n.js';

export default function Header({
  lang,
  onToggleLang,
  isMuted,
  onToggleMute,
  historyCount,
  onOpenHistory,
  onOpenSettings,
  mode,
  onGoHome,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-700/40 bg-[#0B0F19]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-2">
        {/* 左侧 Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left group shrink-0 focus:outline-none min-w-0"
        >
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#00E5FF] via-[#3B82F6] to-[#FF3B5C] p-[1.5px] shadow-neon-cyan shrink-0">
            <div className="w-full h-full rounded-[10px] bg-[#0B0F19] flex items-center justify-center">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-[#00E5FF] group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-display font-bold text-sm sm:text-lg tracking-tight text-white flex items-center gap-1.5 whitespace-nowrap">
              <span>{t(lang, 'appName')}</span>
              <span
                className={`hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider border ${
                  mode === 'live'
                    ? 'bg-[#22E58B]/15 text-[#22E58B] border-[#22E58B]/40'
                    : 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/40'
                }`}
              >
                {mode === 'live' ? t(lang, 'modeLive') : t(lang, 'modeOffline')}
              </span>
            </div>
            <div className="hidden md:block text-[10px] font-mono tracking-widest text-slate-400 uppercase">
              Stress-Inoculation Lab
            </div>
          </div>
        </button>

        {/* 右侧控制栏 */}
        <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* 全局语言切换 */}
          <button
            type="button"
            onClick={onToggleLang}
            title={t(lang, 'switchLangHint')}
            className="inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 text-[#00E5FF] text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">{lang === 'zh-CN' ? '普' : '粵'}</span>
            <span className="hidden sm:inline">{lang === 'zh-CN' ? '普通话' : '香港粵語'}</span>
          </button>

          {/* 音效静音开关 */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? t(lang, 'muteOn') : t(lang, 'muteOff')}
            title={isMuted ? t(lang, 'muteOn') : t(lang, 'muteOff')}
            className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl border transition-colors shrink-0 ${
              isMuted
                ? 'border-slate-700 bg-slate-800/70 text-slate-400'
                : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-[#00E5FF]/40 hover:text-[#00E5FF]'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* 历史战报抽屉按钮 */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="relative inline-flex items-center justify-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-[#FFB800]/50 hover:text-[#FFB800] text-slate-200 text-xs font-bold transition-colors shrink-0"
            aria-label={t(lang, 'historyBtn')}
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t(lang, 'historyBtn')}</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-[#FFB800] text-[#0B0F19] font-mono text-[9px] sm:text-[10px] font-black">
                {historyCount}
              </span>
            )}
          </button>

          {/* 设置弹窗按钮 */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-9 sm:px-3 rounded-xl border border-slate-700/80 bg-slate-900/70 hover:border-[#FF3B5C]/50 hover:text-[#FF3B5C] text-slate-200 text-xs font-bold transition-colors shrink-0"
            aria-label={t(lang, 'settingsBtn')}
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t(lang, 'settingsBtn')}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
