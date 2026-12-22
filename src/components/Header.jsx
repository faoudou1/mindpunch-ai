import { Volume2, VolumeX, History, Settings, Zap, Languages, AudioLines, MicOff } from 'lucide-react';
import { t } from '../data/i18n.js';

export default function Header({
  lang,
  onToggleLang,
  isMuted,
  onToggleMute,
  voiceEnabled,
  onToggleVoice,
  historyCount,
  onOpenHistory,
  onOpenSettings,
  mode,
  onGoHome,
}) {
  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF7] border-b-[3px] border-[#141414]">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
        {/* 左侧刊头 Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-1.5 sm:gap-2 text-left group shrink-0 focus:outline-none min-w-0"
        >
          <div className="w-7 h-7 sm:w-9 sm:h-9 bg-[#141414] border-2 border-[#141414] shadow-[2px_2px_0_#F5B700] flex items-center justify-center shrink-0">
            <Zap className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-[#F5B700] fill-[#F5B700] group-hover:scale-110 transition-transform" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-display font-black text-[13px] sm:text-lg tracking-tight text-[#141414] flex items-center gap-1.5 whitespace-nowrap">
              <span>{t(lang, 'appName')}</span>
              <span
                className={`hidden sm:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono font-extrabold tracking-wider border-2 border-[#141414] uppercase ${
                  mode === 'live'
                    ? 'bg-[#0F6A4F] text-white'
                    : 'bg-[#F5B700] text-[#141414]'
                }`}
              >
                {mode === 'live' ? t(lang, 'modeLive') : t(lang, 'modeOffline')}
              </span>
            </div>
            <div className="hidden md:block text-[10px] font-mono font-bold tracking-[0.16em] text-[#141414]/65 uppercase">
              Stress-Inoculation Lab · HK Zine Ed.
            </div>
          </div>
        </button>

        {/* 右侧编辑控制栏 */}
        <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* 全局语言切换 */}
          <button
            type="button"
            onClick={onToggleLang}
            title={t(lang, 'switchLangHint')}
            className="brutal-btn-sm inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-1.5 sm:px-3 bg-[#F5B700] hover:bg-[#ffca26] text-[#141414] text-[11px] sm:text-xs font-mono font-extrabold whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">{lang === 'zh-CN' ? '普' : '粵'}</span>
            <span className="hidden sm:inline">{lang === 'zh-CN' ? '普通话' : '香港粵語'}</span>
          </button>

          {/* 反派语音朗读开关（独立于 SFX 打击音效） */}
          <button
            type="button"
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? t(lang, 'voiceOn') : t(lang, 'voiceOff')}
            aria-pressed={voiceEnabled}
            title={`${t(lang, 'voiceToggleHint')} (${voiceEnabled ? t(lang, 'voiceOn') : t(lang, 'voiceOff')})`}
            className={`brutal-btn-sm inline-flex items-center justify-center gap-1 h-8 sm:h-9 w-8 sm:w-auto sm:px-2.5 text-[11px] sm:text-xs font-mono font-extrabold shrink-0 whitespace-nowrap ${
              voiceEnabled
                ? 'bg-[#0F6A4F] hover:bg-[#0c5640] text-white'
                : 'bg-[#E8E2D5] hover:bg-[#ded6c6] text-[#141414]/60'
            }`}
          >
            {voiceEnabled ? <AudioLines className="w-3.5 h-3.5 shrink-0" /> : <MicOff className="w-3.5 h-3.5 shrink-0" />}
            <span className="hidden sm:inline">{voiceEnabled ? t(lang, 'voiceOn') : t(lang, 'voiceOff')}</span>
          </button>

          {/* SFX 音效静音开关 */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? t(lang, 'muteOn') : t(lang, 'muteOff')}
            title={`${t(lang, 'sfxMuteHint')} (${isMuted ? t(lang, 'muteOn') : t(lang, 'muteOff')})`}
            className={`brutal-btn-sm inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 shrink-0 ${
              isMuted
                ? 'bg-[#E8E2D5] text-[#141414]/55'
                : 'bg-[#FFFFFF] hover:bg-[#F6F1E7] text-[#141414]'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* 历史战报抽屉按钮 */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="brutal-btn-sm relative inline-flex items-center justify-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-1.5 sm:px-3 bg-[#FFFFFF] hover:bg-[#F6F1E7] text-[#141414] text-xs font-bold shrink-0"
            aria-label={t(lang, 'historyBtn')}
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t(lang, 'historyBtn')}</span>
            {historyCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 bg-[#D9381E] text-white border border-[#141414] font-mono text-[9px] sm:text-[10px] font-extrabold leading-none">
                {historyCount}
              </span>
            )}
          </button>

          {/* 设置弹窗按钮 */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="brutal-btn-sm inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-9 sm:px-3 bg-[#141414] hover:bg-[#2a2a2a] text-[#FFFDF7] text-xs font-bold shrink-0"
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
