import { ShieldAlert, Swords, Scale, ArrowRight, Flame } from 'lucide-react';
import { t } from '../data/i18n.js';
import { SCENARIO_ORDER, getScenarioLocalized } from '../data/scenarios.js';
import { getScenarioTheme } from '../utils/editorialTheme.js';
import CharacterPortrait from './CharacterPortrait.jsx';

export default function HomeView({
  lang,
  selectedDifficulties,
  onSelectDifficulty,
  onStartMatch,
}) {
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-3 pb-5 sm:pt-4 sm:pb-6 flex flex-col gap-3.5 sm:gap-4 animate-fade-in-up">
      {/* 紧凑双栏刊头 Hero（确保 1280×800 与缩放视口首屏完整露出 3 张场景卡与开始按钮） */}
      <section className="brutal-panel px-3.5 py-3 sm:px-4 sm:py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
        <div className="flex flex-col gap-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2 py-0.5 bg-[#141414] text-[#FFFDF7] font-mono text-[9px] font-extrabold tracking-[0.14em] uppercase">
              ARCHIVE VOL.01
            </span>
            <span className="inline-flex items-center px-2 py-0.5 bg-[#F5B700] text-[#141414] border-2 border-[#141414] font-mono text-[9px] font-extrabold tracking-wider uppercase">
              {t(lang, 'labBadge')}
            </span>
          </div>

          <h1 className="font-display font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#141414] leading-none flex flex-wrap items-center gap-1.5">
            <span>MindPunch</span>
            <span className="inline-block px-1.5 py-0.5 bg-[#D9381E] text-white border-[2px] border-[#141414] shadow-[2px_2px_0_#141414]">
              AI
            </span>
          </h1>

          <p className="font-display text-xs sm:text-sm font-bold text-[#141414] leading-snug">
            “{t(lang, 'taglineEn')}”
          </p>

          <p className="text-[11px] sm:text-xs text-[#141414]/75 leading-snug max-w-2xl">
            {t(lang, 'taglineLocal')}
          </p>
        </div>

        {/* 右侧紧凑 3 格 Multi-Agent 流程索引条 */}
        <div className="w-full md:w-[330px] lg:w-[400px] shrink-0 border-2 border-[#141414] bg-[#FFFFFF]">
          <div className="px-2 py-0.5 bg-[#141414] text-[#FFFDF7] font-mono text-[9px] font-bold tracking-[0.14em] uppercase flex items-center justify-between">
            <span className="truncate">{t(lang, 'agentFlowTitle')}</span>
            <span className="text-[#F5B700] shrink-0 ml-1">3-AGENT</span>
          </div>
          <div className="grid grid-cols-3 divide-x-2 divide-[#141414]">
            <div className="p-1.5 sm:p-2 flex flex-col gap-0.5 bg-[#FBEAE6]">
              <div className="flex items-center gap-1 text-[#D9381E]">
                <Flame className="w-3 h-3 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-mono font-extrabold leading-tight">
                  {t(lang, 'agentVillain').replace(' Agent', '')}
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-[#141414]/80 leading-tight">{t(lang, 'agentVillainDesc')}</div>
            </div>
            <div className="p-1.5 sm:p-2 flex flex-col gap-0.5 bg-[#FEF5D6]">
              <div className="flex items-center gap-1 text-[#141414]">
                <Swords className="w-3 h-3 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-mono font-extrabold leading-tight">
                  {t(lang, 'agentUser').replace(' (You)', '')}
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-[#141414]/80 leading-tight">{t(lang, 'agentUserDesc')}</div>
            </div>
            <div className="p-1.5 sm:p-2 flex flex-col gap-0.5 bg-[#E6F2EE]">
              <div className="flex items-center gap-1 text-[#0F6A4F]">
                <Scale className="w-3 h-3 shrink-0" />
                <span className="text-[9px] sm:text-[10px] font-mono font-extrabold leading-tight">
                  {t(lang, 'agentReferee').replace(' Agent', '')}
                </span>
              </div>
              <div className="text-[9px] sm:text-[10px] text-[#141414]/80 leading-tight">{t(lang, 'agentRefereeDesc')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 大档案对抗场景卡 */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {SCENARIO_ORDER.map((id) => {
          const scenario = getScenarioLocalized(id, lang);
          const theme = getScenarioTheme(id);
          const diff = selectedDifficulties[id] || 2;

          return (
            <article
              key={id}
              className="brutal-card brutal-card-hover shadow-[5px_5px_0_#141414] flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* 扁平纯色档案页眉带 */}
                <div
                  className="px-3 py-1.5 border-b-[3px] border-[#141414] flex items-center justify-between gap-2"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  <span className="inline-flex items-center px-1.5 py-0.5 bg-[#FFFFFF] text-[#141414] border-2 border-[#141414] font-mono text-[9px] font-extrabold tracking-wider shrink-0">
                    {theme.caseCode}
                  </span>
                  <span className="font-mono text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider truncate">
                    {scenario.enName}
                  </span>
                </div>

                {/* 卡片主体 */}
                <div className="p-3 sm:p-3.5 flex flex-col gap-2.5">
                  {/* 头像 + 标题 */}
                  <div className="flex items-center gap-2.5">
                    <div className="shrink-0">
                      <CharacterPortrait
                        scene={id}
                        emotion={diff === 3 ? 'angry' : diff === 2 ? 'smug' : 'cold'}
                        size="sm"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display font-black text-lg sm:text-xl text-[#141414] leading-tight whitespace-nowrap">
                        {scenario.name}
                      </h2>
                      <div className="text-[11px] font-medium text-[#141414]/70 mt-0.5 leading-snug line-clamp-2">
                        {scenario.role}
                      </div>
                    </div>
                  </div>

                  {/* 简介 */}
                  <p className="text-xs text-[#141414]/85 leading-relaxed min-h-[34px] line-clamp-2">
                    {scenario.desc}
                  </p>

                  {/* 高频战术档案标签 */}
                  <div>
                    <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55 mb-1">
                      {t(lang, 'tacticsLabel')}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {scenario.tacticsPreview.map((tac) => (
                        <span
                          key={tac}
                          className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-mono font-bold border-2 border-[#141414] text-[#141414]"
                          style={{ backgroundColor: theme.tint }}
                        >
                          {tac}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 难度选择器 Lv.1 / Lv.2 / Lv.3 */}
                  <div>
                    <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#141414]/55 mb-1">
                      {t(lang, 'difficultyLabel')}
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {[1, 2, 3].map((lv) => {
                        const active = diff === lv;
                        const diffInfo = t(lang, `difficulties.${lv}`);
                        const activeBg =
                          lv === 3 ? '#D9381E' : lv === 2 ? '#F5B700' : '#0F6A4F';
                        const activeFg = lv === 2 ? '#141414' : '#FFFFFF';
                        return (
                          <button
                            key={lv}
                            type="button"
                            onClick={() => onSelectDifficulty(id, lv)}
                            className={`px-1 py-1 border-2 border-[#141414] text-center transition-all ${
                              active
                                ? 'shadow-[2px_2px_0_#141414] -translate-y-0.5'
                                : 'bg-[#FFFDF7] text-[#141414]/75 hover:bg-[#F6F1E7] hover:text-[#141414]'
                            }`}
                            style={active ? { backgroundColor: activeBg, color: activeFg } : undefined}
                          >
                            <div className="text-[10px] font-mono font-extrabold leading-tight">
                              Lv.{lv}
                            </div>
                            <div className="text-[9px] font-bold leading-tight truncate">
                              {lv === 1 ? 'Mild' : lv === 2 ? 'Moderate' : 'Brutal'}
                            </div>
                            <div className="text-[8.5px] font-medium opacity-85 leading-tight truncate">
                              {diffInfo.sub}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 开始对抗按钮（纯扁平实色 + 硬偏移阴影） */}
              <div className="px-3 pb-3 sm:px-3.5 sm:pb-3.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => onStartMatch(id, diff)}
                  className="brutal-btn w-full h-10 font-display font-black text-xs sm:text-sm tracking-wide flex items-center justify-center gap-1.5 uppercase"
                  style={{
                    backgroundColor: theme.accent,
                    color: theme.onAccent,
                  }}
                >
                  <span>{t(lang, 'startBtn')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* 紧凑刊尾免责声明 */}
      <footer className="mt-0.5 pt-2.5 border-t-2 border-[#141414] flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-[#141414]">
          <ShieldAlert className="w-3.5 h-3.5 text-[#D9381E] shrink-0" />
          <span className="italic">{t(lang, 'disclaimerEn')}</span>
        </div>
        <p className="text-[10px] sm:text-[11px] font-mono text-[#141414]/70 shrink-0">{t(lang, 'disclaimerLocal')}</p>
      </footer>
    </main>
  );
}
