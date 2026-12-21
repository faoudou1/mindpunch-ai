// 裁判弹幕层 + 飘字伤害数字（含 damage >= 20 猩红发光暴击特效）

export default function DanmakuLayer({ danmakuList = [], floatingNumbers = [] }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
      {/* 横向滑入的 Referee Agent 弹幕胶囊 */}
      {danmakuList.map((item, idx) => (
        <div
          key={item.id}
          className="absolute right-0 animate-danmaku-slide whitespace-nowrap"
          style={{
            top: `${10 + (idx % 2) * 38}px`,
          }}
        >
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border backdrop-blur-md shadow-lg text-xs sm:text-sm font-bold ${
              item.kind === 'positive'
                ? 'bg-[#0B0F19]/90 border-[#00E5FF]/60 text-[#00E5FF] shadow-neon-cyan'
                : 'bg-[#0B0F19]/90 border-[#FF3B5C]/70 text-[#FF3B5C] shadow-neon-red'
            }`}
          >
            <span className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px] tracking-wider text-[#FFB800]">
              REFEREE
            </span>
            <span className="text-slate-100">{item.text}</span>
          </div>
        </div>
      ))}

      {/* 飘字伤害/心态损耗数字 */}
      {floatingNumbers.map((num) => {
        const isVillainCrit = num.target === 'villain' && num.isCritical;
        return (
          <div
            key={num.id}
            className={`absolute animate-float-up font-mono font-black tracking-tight flex flex-col items-center leading-none ${
              isVillainCrit
                ? 'text-3xl sm:text-4xl crit-glow'
                : num.target === 'villain'
                ? 'text-xl sm:text-2xl text-[#FF6B81] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]'
                : num.value > 0
                ? 'text-lg sm:text-xl text-[#22E58B] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]'
                : 'text-xl sm:text-2xl text-[#FF3B5C] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]'
            }`}
            style={{
              left: num.target === 'villain' ? '33%' : '68%',
              top: isVillainCrit ? '44%' : '52%',
            }}
          >
            {isVillainCrit && (
              <span className="text-[10px] sm:text-xs font-black tracking-[0.22em] px-2 py-0.5 mb-1 rounded-full bg-[#FF3B5C] text-white shadow-neon-red">
                CRIT!
              </span>
            )}
            <span>{num.label}</span>
          </div>
        );
      })}
    </div>
  );
}
