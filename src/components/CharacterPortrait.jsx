import { useState, useEffect } from 'react';
import { getEmotionTheme, getScenarioTheme } from '../utils/editorialTheme.js';

// 香港独立 Zine 印刷风粗描边 SVG 反派立绘（作为 .jpg 缺失或加载失败时的无痕降级方案）
function StylizedVillainSvg({ scene, emotion }) {
  const skinColor = emotion === 'angry' ? '#F3B6A8' : '#F2DEC4';
  const scenarioTheme = getScenarioTheme(scene);
  const accent = scenarioTheme.accent;

  // 根据情绪绘制眉眼与嘴型
  const renderFaceExpression = () => {
    switch (emotion) {
      case 'angry':
        return (
          <g>
            {/* 怒眉 */}
            <path d="M60 79 L88 88" stroke="#141414" strokeWidth="5.5" strokeLinecap="square" />
            <path d="M140 79 L112 88" stroke="#141414" strokeWidth="5.5" strokeLinecap="square" />
            {/* 瞪眼 */}
            <ellipse cx="77" cy="95" rx="7.5" ry="6.5" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
            <circle cx="77" cy="95" r="3.2" fill="#141414" />
            <ellipse cx="123" cy="95" rx="7.5" ry="6.5" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
            <circle cx="123" cy="95" r="3.2" fill="#141414" />
            {/* 咆哮嘴 */}
            <path d="M84 128 Q100 111 116 128 Q100 136 84 128 Z" fill="#D9381E" stroke="#141414" strokeWidth="3" />
            {/* 额头怒筋 */}
            <path d="M132 57 L138 63 M144 57 L138 63 M138 63 L134 71 M138 63 L142 71" stroke="#D9381E" strokeWidth="3.5" strokeLinecap="square" />
          </g>
        );
      case 'shocked':
        return (
          <g>
            {/* 惊飞眉 */}
            <path d="M62 72 Q77 62 89 72" stroke="#141414" strokeWidth="4.5" fill="none" strokeLinecap="square" />
            <path d="M111 72 Q123 62 138 72" stroke="#141414" strokeWidth="4.5" fill="none" strokeLinecap="square" />
            {/* 圆瞪瞳孔缩小 */}
            <circle cx="77" cy="94" r="10.5" fill="#FFFFFF" stroke="#141414" strokeWidth="3" />
            <circle cx="77" cy="94" r="3" fill="#141414" />
            <circle cx="123" cy="94" r="10.5" fill="#FFFFFF" stroke="#141414" strokeWidth="3" />
            <circle cx="123" cy="94" r="3" fill="#141414" />
            {/* 张大 O 嘴 */}
            <ellipse cx="100" cy="126" rx="11" ry="13" fill="#141414" stroke="#141414" strokeWidth="2.5" />
            <ellipse cx="100" cy="131" rx="6" ry="4" fill="#D9381E" />
            {/* 汗滴 */}
            <path d="M145 76 L152 91 Q145 99 138 91 Z" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
            <path d="M54 81 L59 92 Q54 98 49 92 Z" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
          </g>
        );
      case 'cold':
        return (
          <g>
            {/* 平冷眉 */}
            <path d="M62 82 L88 82" stroke="#141414" strokeWidth="5" strokeLinecap="square" />
            <path d="M112 82 L138 82" stroke="#141414" strokeWidth="5" strokeLinecap="square" />
            {/* 半眯冷眼 */}
            <rect x="68" y="92" width="18" height="6.5" fill="#141414" />
            <rect x="114" y="92" width="18" height="6.5" fill="#141414" />
            {/* 抿嘴下撇 */}
            <path d="M84 126 Q100 120 116 126" stroke="#141414" strokeWidth="4.5" fill="none" strokeLinecap="square" />
          </g>
        );
      case 'smug':
      default:
        return (
          <g>
            {/* 挑眉得意 */}
            <path d="M62 82 L88 86" stroke="#141414" strokeWidth="4.5" strokeLinecap="square" />
            <path d="M112 81 Q125 72 139 80" stroke="#141414" strokeWidth="4.5" fill="none" strokeLinecap="square" />
            {/* 眯眼 */}
            <ellipse cx="77" cy="95" rx="7.5" ry="5.5" fill="#141414" />
            <circle cx="79" cy="93" r="1.9" fill="#FFFFFF" />
            <ellipse cx="123" cy="95" rx="7.5" ry="5.5" fill="#141414" />
            <circle cx="125" cy="93" r="1.9" fill="#FFFFFF" />
            {/* 歪嘴冷笑 */}
            <path d="M83 122 Q103 133 121 116" stroke="#141414" strokeWidth="4.5" fill="none" strokeLinecap="square" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 200 220" className="w-full h-full select-none" aria-hidden="true">
      {/* 扁平印刷几何底衬与虚线准星 */}
      <circle cx="100" cy="100" r="78" fill={scenarioTheme.tint} stroke="#141414" strokeWidth="2.5" strokeDasharray="6 5" />
      <rect x="20" y="18" width="14" height="14" fill={accent} stroke="#141414" strokeWidth="2" />
      <circle cx="172" cy="36" r="7" fill="#F5B700" stroke="#141414" strokeWidth="2" />

      {/* 角色肩膀与服饰（高对比粗黑描边） */}
      {scene === 'boss' && (
        <g>
          <path d="M30 220 C34 166 62 149 100 149 C138 149 166 166 170 220 Z" fill="#141414" stroke="#141414" strokeWidth="3" />
          {/* 衬衫 V 领 */}
          <path d="M81 151 L100 194 L119 151 Z" fill="#FFFFFF" stroke="#141414" strokeWidth="2.5" />
          {/* 复古朱砂领带 */}
          <path d="M96 160 L104 160 L108 205 L100 214 L92 205 Z" fill="#D9381E" stroke="#141414" strokeWidth="2" />
          {/* KPI 纸质胸牌 */}
          <rect x="131" y="175" width="26" height="17" fill="#FFFDF7" stroke="#141414" strokeWidth="2.5" />
          <path d="M135 187 L141 182 L146 185 L153 179" stroke="#D9381E" strokeWidth="2.2" fill="none" />
        </g>
      )}

      {scene === 'relative' && (
        <g>
          <path d="M28 220 C32 166 62 149 100 149 C138 149 168 166 172 220 Z" fill="#F5B700" stroke="#141414" strokeWidth="3" />
          {/* 粗描边珍珠项链 */}
          {[74, 83, 92, 100, 108, 117, 126].map((cx, i) => (
            <circle key={i} cx={cx} cy={157 + Math.abs(3 - i) * -2.2 + 8} r="4.8" fill="#FFFDF7" stroke="#141414" strokeWidth="2" />
          ))}
          {/* 复古胸针 */}
          <circle cx="143" cy="182" r="9" fill="#D9381E" stroke="#141414" strokeWidth="2.5" />
          <circle cx="143" cy="182" r="3.5" fill="#FFFDF7" />
        </g>
      )}

      {scene === 'client' && (
        <g>
          <path d="M30 220 C34 166 64 149 100 149 C136 149 166 166 170 220 Z" fill="#0F6A4F" stroke="#141414" strokeWidth="3" />
          {/* 高领毛衣 */}
          <rect x="77" y="143" width="46" height="24" fill="#141414" stroke="#141414" strokeWidth="2.5" />
          {/* 印刷色卡 */}
          <rect x="131" y="169" width="12" height="25" fill="#D9381E" stroke="#141414" strokeWidth="2" transform="rotate(-12 137 181)" />
          <rect x="140" y="169" width="12" height="25" fill="#FFFFFF" stroke="#141414" strokeWidth="2" transform="rotate(2 146 181)" />
          <rect x="149" y="171" width="12" height="25" fill="#F5B700" stroke="#141414" strokeWidth="2" transform="rotate(14 155 183)" />
        </g>
      )}

      {/* 颈部 */}
      <rect x="87" y="135" width="26" height="24" fill={skinColor} stroke="#141414" strokeWidth="3" />

      {/* 头部 */}
      <ellipse cx="100" cy="98" rx="44" ry="49" fill={skinColor} stroke="#141414" strokeWidth="3.5" />

      {/* 角色发型/配饰 */}
      {scene === 'boss' && (
        <g>
          <path d="M55 86 C54 44 146 38 145 86 C135 66 116 58 100 62 C82 56 64 66 55 86 Z" fill="#141414" />
          {/* 方框眼镜 */}
          <rect x="61" y="84" width="32" height="20" fill="#FFFFFF" fillOpacity="0.45" stroke="#141414" strokeWidth="3" />
          <rect x="107" y="84" width="32" height="20" fill="#FFFFFF" fillOpacity="0.45" stroke="#141414" strokeWidth="3" />
          <line x1="93" y1="92" x2="107" y2="92" stroke="#141414" strokeWidth="3" />
        </g>
      )}

      {scene === 'relative' && (
        <g>
          <circle cx="58" cy="78" r="18" fill="#141414" />
          <circle cx="142" cy="78" r="18" fill="#141414" />
          <circle cx="76" cy="54" r="20" fill="#141414" />
          <circle cx="102" cy="48" r="22" fill="#141414" />
          <circle cx="126" cy="56" r="19" fill="#141414" />
          {/* 粗边圆方眼镜 */}
          <rect x="62" y="86" width="30" height="19" rx="7" fill="#FFFFFF" fillOpacity="0.35" stroke="#141414" strokeWidth="2.8" />
          <rect x="108" y="86" width="30" height="19" rx="7" fill="#FFFFFF" fillOpacity="0.35" stroke="#141414" strokeWidth="2.8" />
          <line x1="92" y1="94" x2="108" y2="94" stroke="#141414" strokeWidth="2.8" />
        </g>
      )}

      {scene === 'client' && (
        <g>
          {/* 港铁绿贝雷帽 */}
          <ellipse cx="96" cy="52" rx="48" ry="18" fill="#0F6A4F" transform="rotate(-10 96 52)" stroke="#141414" strokeWidth="3" />
          <circle cx="88" cy="34" r="5.5" fill="#F5B700" stroke="#141414" strokeWidth="2.5" />
          <path d="M58 80 Q80 56 105 64 Q128 58 143 80 C138 66 64 66 58 80 Z" fill="#141414" />
          {/* 粗黑圆框眼镜 */}
          <circle cx="77" cy="95" r="16" fill="#FFFFFF" fillOpacity="0.35" stroke="#141414" strokeWidth="3.5" />
          <circle cx="123" cy="95" r="16" fill="#FFFFFF" fillOpacity="0.35" stroke="#141414" strokeWidth="3.5" />
          <line x1="93" y1="94" x2="107" y2="94" stroke="#141414" strokeWidth="3.5" />
        </g>
      )}

      {/* 动态表情 */}
      {renderFaceExpression()}

      {/* 彻底破防印刷裂纹特效 */}
      {emotion === 'shocked' && (
        <g className="shock-crack">
          <path d="M18 28 L46 56 L36 74 L58 92" stroke="#141414" strokeWidth="4" fill="none" strokeLinecap="square" />
          <path d="M180 38 L152 64 L164 82 L144 102" stroke="#D9381E" strokeWidth="4" fill="none" strokeLinecap="square" />
          <path d="M168 16 L175 29 L188 22" stroke="#F5B700" strokeWidth="3.5" fill="none" strokeLinecap="square" />
        </g>
      )}
    </svg>
  );
}

export default function CharacterPortrait({
  scene = 'boss',
  emotion = 'smug',
  hitTrigger = 0,
  shockTrigger = 0,
  isCriticalHit = false,
  size = 'lg', // 'sm' | 'lg'
  label = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  // 每次切换场景或情绪时重新尝试加载真实立绘 .jpg
  useEffect(() => {
    setImgFailed(false);
  }, [scene, emotion]);

  const imgSrc = `${import.meta.env.BASE_URL}characters/${scene}/${emotion}.jpg`;
  const emotionTheme = getEmotionTheme(emotion);

  const isSmall = size === 'sm';
  const sizeClass = isSmall
    ? 'w-16 h-16 border-2 shadow-[2px_2px_0_#141414]'
    : 'w-44 h-48 sm:w-56 sm:h-60 border-[3px] shadow-[5px_5px_0_#141414]';

  const isShockHit = shockTrigger > 0 && emotion === 'shocked';
  const motionClass = isShockHit
    ? 'animate-shock-stagger'
    : hitTrigger > 0
    ? 'animate-hit-shake'
    : isSmall
    ? ''
    : 'animate-breath';

  return (
    <div
      key={`${scene}-${emotion}-${hitTrigger}-${shockTrigger}`}
      className={`relative ${sizeClass} overflow-hidden bg-[#FFFDF7] flex items-center justify-center ${motionClass}`}
      style={{
        borderColor: isCriticalHit && hitTrigger > 0 ? '#D9381E' : '#141414',
        backgroundColor: emotionTheme.frameTint,
      }}
    >
      {/* 印刷裁切角标（仅大图模式显示） */}
      {!isSmall && (
        <>
          <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-2 border-l-2 border-[#141414] z-20 pointer-events-none" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-[#141414] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-2 border-l-2 border-[#141414] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-2 border-r-2 border-[#141414] z-20 pointer-events-none" />
        </>
      )}

      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={`${scene} ${emotion}`}
          className="w-full h-full object-cover z-10"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className={`w-full h-full ${isSmall ? 'p-1' : 'p-2'} z-10 flex items-center justify-center`}>
          <StylizedVillainSvg scene={scene} emotion={emotion} />
        </div>
      )}

      {/* 受击扁平红闪叠加层（无渐变发光） */}
      {hitTrigger > 0 && !isShockHit && (
        <div
          className={`absolute inset-0 animate-hit-flash pointer-events-none z-30 ${
            isCriticalHit ? 'bg-[#D9381E]/65' : 'bg-[#F5B700]/45'
          }`}
        />
      )}

      {/* shocked 专属锐利纯白闪光瞬态 */}
      {isShockHit && (
        <div className="absolute inset-0 bg-white animate-shock-white-flash pointer-events-none z-40" />
      )}

      {/* 底部矩形情绪印章（仅大图模式显示） */}
      {!isSmall && label && (
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 border-2 border-[#141414] shadow-[2px_2px_0_#141414] whitespace-nowrap"
          style={{ backgroundColor: emotionTheme.bg, color: emotionTheme.fg }}
        >
          <span className="text-[10px] font-mono font-extrabold tracking-wider uppercase">
            [{emotionTheme.badgeText}] {label}
          </span>
        </div>
      )}
    </div>
  );
}
