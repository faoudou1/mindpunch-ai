// 裁判弹幕层：复古漫画贴纸 / 橡皮图章风格 + 硬阴影伤害飘字（零霓虹发光）

export default function DanmakuLayer({ danmakuList = [], floatingNumbers = [] }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
      {/* 横向滑入的 Referee Agent 漫画贴纸 / 橡皮图章 */}
      {danmakuList.map((item, idx) => {
        const isPositive = item.kind === 'positive';
        return (
          <div
            key={item.id}
            className="absolute right-0 animate-danmaku-slide whitespace-nowrap"
            style={{
              top: `${14 + (idx % 2) * 44}px`,
            }}
          >
            {isPositive ? (
              /* 正向：微微倾斜的的士黄漫画贴纸 */
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F5B700] border-2 border-[#141414] shadow-[3px_3px_0_#141414] -rotate-1 text-xs sm:text-sm font-extrabold text-[#141414]">
                <span className="px-1.5 py-0.5 bg-[#141414] text-[#FFFDF7] font-mono text-[10px] font-extrabold tracking-wider uppercase">
                  REFEREE
                </span>
                <span>{item.text}</span>
              </div>
            ) : (
              /* 警示：朱砂红橡皮图章 */
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FFFFFF] border-[3px] border-[#D9381E] shadow-[3px_3px_0_#141414] rotate-1 text-xs sm:text-sm font-extrabold text-[#D9381E]">
                <span className="px-1.5 py-0.5 bg-[#D9381E] text-white font-mono text-[10px] font-extrabold tracking-wider uppercase">
                  REFEREE
                </span>
                <span className="text-[#141414]">{item.text}</span>
              </div>
            )}
          </div>
        );
      })}

      {/* 飘字伤害/心态损耗数字 */}
      {floatingNumbers.map((num) => {
        const isVillainCrit = num.target === 'villain' && num.isCritical;
        return (
          <div
            key={num.id}
            className={`absolute animate-float-up font-mono font-extrabold tracking-tight flex flex-col items-center leading-none ${
              isVillainCrit
                ? 'text-3xl sm:text-4xl crit-ink'
                : num.target === 'villain'
                ? 'text-xl sm:text-2xl text-[#D9381E] [text-shadow:2px_2px_0_#141414]'
                : num.value > 0
                ? 'text-lg sm:text-xl text-[#0F6A4F] [text-shadow:2px_2px_0_#FFFFFF]'
                : 'text-xl sm:text-2xl text-[#D9381E] [text-shadow:2px_2px_0_#141414]'
            }`}
            style={{
              left: num.target === 'villain' ? '30%' : '70%',
              top: isVillainCrit ? '42%' : '50%',
            }}
          >
            {isVillainCrit && (
              <span className="text-[10px] sm:text-xs font-extrabold tracking-[0.2em] px-2 py-0.5 mb-1 bg-[#D9381E] text-white border-2 border-[#141414] shadow-[2px_2px_0_#141414] -rotate-3">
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
