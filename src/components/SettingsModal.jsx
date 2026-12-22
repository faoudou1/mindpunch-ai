import { useState, useEffect } from 'react';
import { X, Cpu, Globe, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { t } from '../data/i18n.js';

export default function SettingsModal({ isOpen, lang, settings, onClose, onSave }) {
  const [draft, setDraft] = useState(settings);

  useEffect(() => {
    if (isOpen) setDraft(settings);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#141414]/50" onClick={onClose} />

      <form
        onSubmit={handleSave}
        className="relative w-full max-w-lg bg-[#FFFDF7] border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden animate-fade-in-up"
      >
        <div className="px-5 py-3.5 bg-[#141414] text-[#FFFDF7] border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-black text-base sm:text-lg text-[#FFFDF7]">
              {t(lang, 'settingsTitle')}
            </h2>
            <p className="text-[11px] font-mono text-[#F5B700] mt-0.5">{t(lang, 'settingsSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'closeBtn')}
            className="w-8 h-8 border-2 border-[#FFFDF7] bg-[#FFFFFF] hover:bg-[#F5B700] flex items-center justify-center text-[#141414] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          {/* 模式二选一 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, mode: 'offline' }))}
              className={`text-left p-4 border-2 border-[#141414] transition-all ${
                draft.mode === 'offline'
                  ? 'bg-[#F5B700] shadow-[3px_3px_0_#141414] -translate-y-0.5'
                  : 'bg-[#FFFFFF] hover:bg-[#F6F1E7]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Cpu className="w-5 h-5 text-[#141414]" />
                {draft.mode === 'offline' && <CheckCircle2 className="w-4 h-4 text-[#141414]" />}
              </div>
              <div className="font-display font-black text-sm text-[#141414]">{t(lang, 'offlineTitle')}</div>
              <p className="text-[11px] text-[#141414]/80 mt-1 leading-relaxed">{t(lang, 'offlineDesc')}</p>
            </button>

            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, mode: 'live' }))}
              className={`text-left p-4 border-2 border-[#141414] transition-all ${
                draft.mode === 'live'
                  ? 'bg-[#0F6A4F] text-white shadow-[3px_3px_0_#141414] -translate-y-0.5'
                  : 'bg-[#FFFFFF] hover:bg-[#F6F1E7] text-[#141414]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Globe className={`w-5 h-5 ${draft.mode === 'live' ? 'text-[#F5B700]' : 'text-[#0F6A4F]'}`} />
                {draft.mode === 'live' && <CheckCircle2 className="w-4 h-4 text-[#F5B700]" />}
              </div>
              <div className="font-display font-black text-sm">{t(lang, 'liveTitle')}</div>
              <p className={`text-[11px] mt-1 leading-relaxed ${draft.mode === 'live' ? 'text-white/90' : 'text-[#141414]/80'}`}>
                {t(lang, 'liveDesc')}
              </p>
            </button>
          </div>

          {/* Live API 详细表单 */}
          {draft.mode === 'live' && (
            <div className="bg-[#FFFFFF] border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-4 flex flex-col gap-3">
              <div>
                <label className="block text-xs font-mono font-bold text-[#141414] mb-1">
                  {t(lang, 'providerLabel')}
                </label>
                <select
                  value={draft.provider}
                  onChange={(e) => {
                    const provider = e.target.value;
                    setDraft((d) => ({
                      ...d,
                      provider,
                      model: provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini',
                    }));
                  }}
                  className="brutal-input w-full h-10 px-3 text-sm font-medium"
                >
                  <option value="openai">OpenAI Compatible (OpenAI / DeepSeek / OpenRouter)</option>
                  <option value="gemini">Google Gemini REST API</option>
                </select>
              </div>

              {draft.provider === 'openai' && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <label className="block text-xs font-mono font-bold text-[#141414]">
                      {t(lang, 'baseUrlLabel')}
                    </label>
                    <div className="flex items-center gap-1">
                      {[
                        { label: 'OpenAI', url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
                        { label: 'DeepSeek', url: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
                        { label: 'OpenRouter', url: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({ ...d, baseUrl: preset.url, model: preset.model }))
                          }
                          className="px-1.5 py-0.5 bg-[#F6F1E7] hover:bg-[#F5B700] text-[10px] font-mono font-bold text-[#141414] border-2 border-[#141414] transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="url"
                    value={draft.baseUrl}
                    onChange={(e) => setDraft((d) => ({ ...d, baseUrl: e.target.value }))}
                    placeholder="https://api.openai.com/v1"
                    className="brutal-input w-full h-10 px-3 text-sm font-mono"
                  />
                  {typeof window !== 'undefined' &&
                    window.location.protocol === 'https:' &&
                    /(127\.0\.0\.1|localhost|0\.0\.0\.0)/i.test(draft.baseUrl || '') && (
                      <div className="mt-1.5 flex items-start gap-1.5 bg-[#FBEAE6] border-2 border-[#D9381E] px-2.5 py-1.5 text-[11px] font-bold text-[#D9381E]">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          {lang === 'zh-HK'
                            ? '目前係 HTTPS 網頁，瀏覽器通常會攔截 127.0.0.1 / localhost 嘅本地 HTTP 請求。'
                            : '当前为 HTTPS 页面，浏览器安全策略通常会拦截对 127.0.0.1 / localhost 本地 HTTP 地址的请求。'}
                        </span>
                      </div>
                    )}
                </div>
              )}

              <div>
                <label className="block text-xs font-mono font-bold text-[#141414] mb-1">
                  {t(lang, 'modelLabel')}
                </label>
                <input
                  type="text"
                  value={draft.model}
                  onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
                  placeholder={draft.provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini'}
                  className="brutal-input w-full h-10 px-3 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#141414] mb-1">
                  {t(lang, 'apiKeyLabel')}
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft((d) => ({ ...d, apiKey: e.target.value }))}
                  placeholder="sk-..."
                  className="brutal-input w-full h-10 px-3 text-sm font-mono"
                />
              </div>

              {!draft.apiKey.trim() && (
                <div className="flex items-start gap-2 bg-[#FEF5D6] border-2 border-[#141414] px-3 py-2 text-[11px] font-bold text-[#141414]">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D9381E] shrink-0 mt-0.5" />
                  <span>{t(lang, 'liveKeyWarning')}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t-[3px] border-[#141414] bg-[#F6F1E7] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="brutal-btn-sm h-9 px-4 bg-[#FFFFFF] hover:bg-[#EAE3D3] text-[#141414] text-xs font-bold"
          >
            {t(lang, 'cancelBtn')}
          </button>
          <button
            type="submit"
            className="brutal-btn-sm h-9 px-5 bg-[#141414] hover:bg-[#0F6A4F] text-[#F5B700] hover:text-white font-display font-black text-xs"
          >
            {t(lang, 'saveSettingsBtn')}
          </button>
        </div>
      </form>
    </div>
  );
}
