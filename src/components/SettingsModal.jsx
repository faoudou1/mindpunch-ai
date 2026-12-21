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
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <form
        onSubmit={handleSave}
        className="relative w-full max-w-lg rounded-3xl bg-[#0E1424] border border-slate-700/70 shadow-2xl overflow-hidden animate-fade-in-up"
      >
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-white">{t(lang, 'settingsTitle')}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t(lang, 'settingsSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'closeBtn')}
            className="w-9 h-9 rounded-xl border border-slate-700 bg-slate-900 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          {/* 模式二选一 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, mode: 'offline' }))}
              className={`text-left rounded-2xl p-4 border transition-all ${
                draft.mode === 'offline'
                  ? 'border-[#00E5FF] bg-[#00E5FF]/12 shadow-neon-cyan'
                  : 'border-slate-700 bg-slate-900/70 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Cpu className="w-5 h-5 text-[#00E5FF]" />
                {draft.mode === 'offline' && <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />}
              </div>
              <div className="font-display font-bold text-sm text-white">{t(lang, 'offlineTitle')}</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t(lang, 'offlineDesc')}</p>
            </button>

            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, mode: 'live' }))}
              className={`text-left rounded-2xl p-4 border transition-all ${
                draft.mode === 'live'
                  ? 'border-[#22E58B] bg-[#22E58B]/12'
                  : 'border-slate-700 bg-slate-900/70 hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Globe className="w-5 h-5 text-[#22E58B]" />
                {draft.mode === 'live' && <CheckCircle2 className="w-4 h-4 text-[#22E58B]" />}
              </div>
              <div className="font-display font-bold text-sm text-white">{t(lang, 'liveTitle')}</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{t(lang, 'liveDesc')}</p>
            </button>
          </div>

          {/* Live API 详细表单 */}
          {draft.mode === 'live' && (
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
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
                  className="w-full h-10 rounded-xl bg-[#0B0F19] border border-slate-700 px-3 text-sm text-white focus:outline-none focus:border-[#00E5FF]"
                >
                  <option value="openai">OpenAI Compatible (OpenAI / DeepSeek / OpenRouter)</option>
                  <option value="gemini">Google Gemini REST API</option>
                </select>
              </div>

              {draft.provider === 'openai' && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-mono text-slate-300">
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
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-[#00E5FF]/20 text-[10px] font-mono text-slate-300 hover:text-[#00E5FF] border border-slate-700 transition-colors"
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
                    className="w-full h-10 rounded-xl bg-[#0B0F19] border border-slate-700 px-3 text-sm font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                  />
                  {typeof window !== 'undefined' &&
                    window.location.protocol === 'https:' &&
                    /(127\.0\.0\.1|localhost|0\.0\.0\.0)/i.test(draft.baseUrl || '') && (
                      <div className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-[#FF3B5C]/10 border border-[#FF3B5C]/35 px-2.5 py-1.5 text-[11px] text-[#FF8A9E]">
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
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  {t(lang, 'modelLabel')}
                </label>
                <input
                  type="text"
                  value={draft.model}
                  onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
                  placeholder={draft.provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini'}
                  className="w-full h-10 rounded-xl bg-[#0B0F19] border border-slate-700 px-3 text-sm font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  {t(lang, 'apiKeyLabel')}
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft((d) => ({ ...d, apiKey: e.target.value }))}
                  placeholder="sk-..."
                  className="w-full h-10 rounded-xl bg-[#0B0F19] border border-slate-700 px-3 text-sm font-mono text-white focus:outline-none focus:border-[#00E5FF]"
                />
              </div>

              {!draft.apiKey.trim() && (
                <div className="flex items-start gap-2 rounded-xl bg-[#FFB800]/10 border border-[#FFB800]/35 px-3 py-2 text-[11px] text-[#FFB800]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{t(lang, 'liveKeyWarning')}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white text-xs font-bold transition-colors"
          >
            {t(lang, 'cancelBtn')}
          </button>
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#3B82F6] text-[#0B0F19] font-display font-bold text-xs hover:brightness-110 transition-all"
          >
            {t(lang, 'saveSettingsBtn')}
          </button>
        </div>
      </form>
    </div>
  );
}
