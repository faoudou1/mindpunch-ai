import { ShieldAlert, Swords, Scale, ArrowRight, Flame, Sparkles } from 'lucide-react';
import { t } from '../data/i18n.js';
import { SCENARIO_ORDER, getScenarioLocalized } from '../data/scenarios.js';
import CharacterPortrait from './CharacterPortrait.jsx';

export default function HomeView({
  lang,
  selectedDifficulties,
  onSelectDifficulty,
  onStartMatch,
}) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 flex flex-col gap-10 animate-fade-in-up">
      {/* Hero 宣传区 */}
      <section className="text-center max-w-3xl mx-auto flex flex-col items-center gap-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-mono font-bold tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t(lang, 'labBadge')}</span>
        </div>

        <h1 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight text-white leading-[1.08]">
          MindPunch{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#7DD3FC] to-[#FF3B5C]">
            AI
          </span>
        </h1>

        <p className="font-display text-base sm:text-xl font-semibold text-slate-100 leading-snug">
          “{t(lang, 'taglineEn')}”
        </p>

        <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
          {t(lang, 'taglineLocal')}
        </p>

        {/* Multi-Agent 对抗架构微条 */}
        <div className="mt-2 w-full max-w-2xl glass-card rounded-2xl p-3 sm:p-4">
          <div className="text-[10px] font-mono font-bold tracking-[0.22em] text-slate-400 uppercase mb-2.5">
            {t(lang, 'agentFlowTitle')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left">
            <div className="flex items-center gap-2.5 rounded-xl bg-[#FF3B5C]/10 border border-[#FF3B5C]/25 px-3 py-2">
              <Flame className="w-4 h-4 text-[#FF3B5C] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-mono font-bold text-[#FF3B5C]">{t(lang, 'agentVillain')}</div>
                <div className="text-[11px] text-slate-300 truncate">{t(lang, 'agentVillainDesc')}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/25 px-3 py-2">
              <Swords className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-mono font-bold text-[#00E5FF]">{t(lang, 'agentUser')}</div>
                <div className="text-[11px] text-slate-300 truncate">{t(lang, 'agentUserDesc')}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#FFB800]/10 border border-[#FFB800]/25 px-3 py-2">
              <Scale className="w-4 h-4 text-[#FFB800] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-mono font-bold text-[#FFB800]">{t(lang, 'agentReferee')}</div>
                <div className="text-[11px] text-slate-300 truncate">{t(lang, 'agentRefereeDesc')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 大对抗场景卡 */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {SCENARIO_ORDER.map((id) => {
          const scenario = getScenarioLocalized(id, lang);
          const diff = selectedDifficulties[id] || 2;

          return (
            <article
              key={id}
              className="glass-card glass-card-hover rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5 relative overflow-hidden group"
              style={{
                borderColor: `${scenario.accent}38`,
              }}
            >
              {/* 顶部微光角标 */}
              <div
                className="absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none group-hover:opacity-35 transition-opacity"
                style={{ backgroundColor: scenario.accent }}
              />

              <div className="relative z-10 flex flex-col gap-4">
                {/* 预览头像 + 标题 */}
                <div className="flex items-center gap-3.5">
                  <div className="shrink-0">
                    <CharacterPortrait
                      scene={id}
                      emotion={diff === 3 ? 'angry' : diff === 2 ? 'smug' : 'cold'}
                      size="sm"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[10px] font-mono font-bold tracking-wider uppercase mb-0.5 leading-snug"
                      style={{ color: scenario.accent }}
                    >
                      {scenario.enName}
                    </div>
                    <h2 className="font-display font-black text-xl text-white leading-tight whitespace-nowrap">
                      {scenario.name}
                    </h2>
                    <div className="text-[11px] text-slate-400 mt-1 leading-snug line-clamp-2">{scenario.role}</div>
                  </div>
                </div>

                {/* 简介 */}
                <p className="text-sm text-slate-300 leading-relaxed min-h-[42px]">
                  {scenario.desc}
                </p>

                {/* 高频战术标签 */}
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                    {t(lang, 'tacticsLabel')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.tacticsPreview.map((tac) => (
                      <span
                        key={tac}
                        className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border"
                        style={{
                          color: scenario.accent,
                          borderColor: `${scenario.accent}45`,
                          backgroundColor: `${scenario.accent}14`,
                        }}
                      >
                        {tac}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 难度选择器 Lv.1 / Lv.2 / Lv.3 */}
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
                    {t(lang, 'difficultyLabel')}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[1, 2, 3].map((lv) => {
                      const active = diff === lv;
                      const diffInfo = t(lang, `difficulties.${lv}`);
                      return (
                        <button
                          key={lv}
                          type="button"
                          onClick={() => onSelectDifficulty(id, lv)}
                          className={`rounded-xl px-1.5 py-2 border text-center transition-all ${
                            active
                              ? lv === 3
                                ? 'bg-[#FF3B5C]/20 border-[#FF3B5C] text-white shadow-neon-red'
                                : lv === 2
                                ? 'bg-[#FFB800]/20 border-[#FFB800] text-white shadow-neon-amber'
                                : 'bg-[#00E5FF]/20 border-[#00E5FF] text-white shadow-neon-cyan'
                              : 'bg-slate-900/60 border-slate-700/70 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                          }`}
                        >
                          <div className="text-[10px] font-mono font-bold leading-tight">
                            Lv.{lv}
                          </div>
                          <div className="text-[10px] mt-0.5 leading-tight truncate">
                            {lv === 1 ? 'Mild' : lv === 2 ? 'Moderate' : 'Brutal'}
                          </div>
                          <div className="text-[9px] opacity-80 leading-tight mt-0.5 truncate">
                            {diffInfo.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 开始对抗按钮 */}
              <button
                type="button"
                onClick={() => onStartMatch(id, diff)}
                className="relative z-10 w-full h-12 rounded-2xl font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-[#0B0F19] shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${scenario.accent}, #00E5FF)`,
                }}
              >
                <span>{t(lang, 'startBtn')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </article>
          );
        })}
      </section>

      {/* Footer 免责声明 */}
      <footer className="mt-4 pt-6 border-t border-slate-800/80 text-center flex flex-col items-center gap-1.5">
        <div className="inline-flex items-center gap-2 text-xs text-slate-400">
          <ShieldAlert className="w-4 h-4 text-[#FFB800] shrink-0" />
          <span className="italic">{t(lang, 'disclaimerEn')}</span>
        </div>
        <p className="text-[11px] text-slate-500">{t(lang, 'disclaimerLocal')}</p>
      </footer>
    </main>
  );
}
