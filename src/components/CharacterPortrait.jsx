import { useState, useEffect } from 'react';

// 情绪主题色与光晕配置
const EMOTION_META = {
  smug: { ring: '#FF3B5C', bg: 'from-[#2A1020] via-[#17122B] to-[#0B0F19]', glow: 'rgba(255,59,92,0.38)' },
  cold: { ring: '#38BDF8', bg: 'from-[#0D1F36] via-[#11192E] to-[#0B0F19]', glow: 'rgba(56,189,248,0.32)' },
  angry: { ring: '#FF5722', bg: 'from-[#3B0F18] via-[#26121A] to-[#0B0F19]', glow: 'rgba(255,87,34,0.48)' },
  shocked: { ring: '#00E5FF', bg: 'from-[#082B3A] via-[#141736] to-[#0B0F19]', glow: 'rgba(0,229,255,0.46)' },
};

// 定制赛博动画 SVG 反派立绘（作为 .jpg 缺失或加载失败时的无痕高品质降级方案）
function StylizedVillainSvg({ scene, emotion }) {
  const skinColor = emotion === 'angry' ? '#FCA5A5' : '#F6D5B8';
  const accent = scene === 'boss' ? '#FF3B5C' : scene === 'relative' ? '#FFB800' : '#A855F7';

  // 根据情绪绘制眉眼与嘴型
  const renderFaceExpression = () => {
    switch (emotion) {
      case 'angry':
        return (
          <g>
            {/* 怒眉 */}
            <path d="M62 79 L88 88" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <path d="M138 79 L112 88" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            {/* 瞪眼 */}
            <ellipse cx="77" cy="95" rx="7" ry="6" fill="#FFFFFF" />
            <circle cx="77" cy="95" r="3.5" fill="#1E293B" />
            <ellipse cx="123" cy="95" rx="7" ry="6" fill="#FFFFFF" />
            <circle cx="123" cy="95" r="3.5" fill="#1E293B" />
            {/* 咆哮嘴 */}
            <path d="M84 128 Q100 112 116 128 Q100 135 84 128 Z" fill="#450A0A" stroke="#1E293B" strokeWidth="2.5" />
            {/* 额头怒筋 */}
            <path d="M132 58 L138 64 M144 58 L138 64 M138 64 L134 72 M138 64 L142 72" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );
      case 'shocked':
        return (
          <g>
            {/* 惊飞眉 */}
            <path d="M62 72 Q77 64 89 72" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M111 72 Q123 64 138 72" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* 圆瞪瞳孔缩小 */}
            <circle cx="77" cy="94" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="77" cy="94" r="3" fill="#0F172A" />
            <circle cx="123" cy="94" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="123" cy="94" r="3" fill="#0F172A" />
            {/* 张大 O 嘴 */}
            <ellipse cx="100" cy="126" rx="11" ry="13" fill="#3B0764" stroke="#1E293B" strokeWidth="2.5" />
            {/* 冷汗 */}
            <path d="M144 78 Q151 90 144 96 Q137 90 144 78 Z" fill="#00E5FF" />
            <path d="M55 82 Q60 91 55 96 Q50 91 55 82 Z" fill="#38BDF8" />
          </g>
        );
      case 'cold':
        return (
          <g>
            {/* 平冷眉 */}
            <path d="M63 83 L88 83" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M112 83 L137 83" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            {/* 半眯冷眼 */}
            <rect x="68" y="92" width="18" height="6" rx="3" fill="#0F172A" />
            <rect x="114" y="92" width="18" height="6" rx="3" fill="#0F172A" />
            {/* 抿嘴下撇 */}
            <path d="M84 126 Q100 120 116 126" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'smug':
      default:
        return (
          <g>
            {/* 挑眉得意 */}
            <path d="M62 82 L88 86" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <path d="M112 81 Q125 73 139 80" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* 眯眼 */}
            <ellipse cx="77" cy="95" rx="7" ry="5" fill="#0F172A" />
            <circle cx="79" cy="93" r="1.8" fill="#FFFFFF" />
            <ellipse cx="123" cy="95" rx="7" ry="5" fill="#0F172A" />
            <circle cx="125" cy="93" r="1.8" fill="#FFFFFF" />
            {/* 歪嘴冷笑 */}
            <path d="M83 122 Q103 132 121 116" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 200 220" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`bodyGrad-${scene}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
      </defs>

      {/* 背景光环与科技标尺 */}
      <circle cx="100" cy="100" r="82" fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
      <circle cx="100" cy="100" r="66" fill={accent} fillOpacity="0.08" />

      {/* 角色肩膀与服饰 */}
      {scene === 'boss' && (
        <g>
          <path d="M32 220 C36 168 62 150 100 150 C138 150 164 168 168 220 Z" fill="#1E293B" stroke="#334155" strokeWidth="2" />
          {/* 衬衫 V 领 */}
          <path d="M82 152 L100 194 L118 152 Z" fill="#F8FAFC" />
          {/* 猩红领带 */}
          <path d="M96 162 L104 162 L107 205 L100 214 L93 205 Z" fill="#FF3B5C" />
          {/* 全息 KPI 徽章 */}
          <rect x="132" y="176" width="24" height="16" rx="3" fill="#0B0F19" stroke="#FF3B5C" strokeWidth="1.5" />
          <path d="M136 187 L141 182 L146 185 L152 179" stroke="#00E5FF" strokeWidth="1.8" fill="none" />
        </g>
      )}

      {scene === 'relative' && (
        <g>
          <path d="M30 220 C34 168 62 150 100 150 C138 150 166 168 170 220 Z" fill="#581C4F" stroke="#FFB800" strokeOpacity="0.45" strokeWidth="2" />
          {/* 珍珠项链 */}
          {[74, 83, 92, 100, 108, 117, 126].map((cx, i) => (
            <circle key={i} cx={cx} cy={157 + Math.abs(3 - i) * -2.2 + 8} r="4.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.8" />
          ))}
          {/* 碎花胸针 */}
          <circle cx="142" cy="182" r="8" fill="#FFB800" />
          <circle cx="142" cy="182" r="3.5" fill="#FFFBEB" />
        </g>
      )}

      {scene === 'client' && (
        <g>
          <path d="M32 220 C36 166 64 150 100 150 C136 150 164 166 168 220 Z" fill="#0F172A" stroke="#A855F7" strokeOpacity="0.55" strokeWidth="2" />
          {/* 高领毛衣 */}
          <rect x="78" y="144" width="44" height="24" rx="10" fill="#1E1B4B" stroke="#A855F7" strokeOpacity="0.4" strokeWidth="1.5" />
          {/* 五彩斑斓色卡 */}
          <rect x="132" y="170" width="12" height="24" rx="2" fill="#FF3B5C" transform="rotate(-12 138 182)" />
          <rect x="140" y="170" width="12" height="24" rx="2" fill="#00E5FF" transform="rotate(2 146 182)" />
          <rect x="148" y="172" width="12" height="24" rx="2" fill="#FFB800" transform="rotate(14 154 184)" />
        </g>
      )}

      {/* 颈部 */}
      <rect x="87" y="136" width="26" height="24" rx="6" fill={skinColor} />

      {/* 头部 */}
      <ellipse cx="100" cy="98" rx="44" ry="49" fill={skinColor} stroke="#1E293B" strokeWidth="2.5" />

      {/* 角色发型/配饰 */}
      {scene === 'boss' && (
        <g>
          {/* 背头西装精英 */}
          <path d="M55 86 C54 44 146 38 145 86 C135 66 116 58 100 62 C82 56 64 66 55 86 Z" fill="#0F172A" />
          {/* 反光眼镜 */}
          <rect x="61" y="84" width="32" height="20" rx="5" fill="rgba(0,229,255,0.12)" stroke="#334155" strokeWidth="2.5" />
          <rect x="107" y="84" width="32" height="20" rx="5" fill="rgba(0,229,255,0.12)" stroke="#334155" strokeWidth="2.5" />
          <line x1="93" y1="92" x2="107" y2="92" stroke="#334155" strokeWidth="2.5" />
        </g>
      )}

      {scene === 'relative' && (
        <g>
          {/* 烫卷发二姨 */}
          <circle cx="58" cy="78" r="18" fill="#3B2F2F" />
          <circle cx="142" cy="78" r="18" fill="#3B2F2F" />
          <circle cx="76" cy="54" r="20" fill="#3B2F2F" />
          <circle cx="102" cy="48" r="22" fill="#3B2F2F" />
          <circle cx="126" cy="56" r="19" fill="#3B2F2F" />
          {/* 金丝半框眼镜 */}
          <rect x="62" y="86" width="30" height="19" rx="9" fill="rgba(255,184,0,0.08)" stroke="#D97706" strokeWidth="2" />
          <rect x="108" y="86" width="30" height="19" rx="9" fill="rgba(255,184,0,0.08)" stroke="#D97706" strokeWidth="2" />
          <line x1="92" y1="94" x2="108" y2="94" stroke="#D97706" strokeWidth="2" />
        </g>
      )}

      {scene === 'client' && (
        <g>
          {/* 潮流艺术总监贝雷帽 */}
          <ellipse cx="96" cy="52" rx="48" ry="18" fill="#6D28D9" transform="rotate(-10 96 52)" stroke="#C4B5FD" strokeWidth="1.5" />
          <circle cx="88" cy="34" r="5" fill="#A855F7" />
          {/* 刘海 */}
          <path d="M58 80 Q80 56 105 64 Q128 58 143 80 C138 66 64 66 58 80 Z" fill="#1E1B4B" />
          {/* 粗黑圆框眼镜 */}
          <circle cx="77" cy="95" r="16" fill="rgba(168,85,247,0.1)" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="123" cy="95" r="16" fill="rgba(168,85,247,0.1)" stroke="#0F172A" strokeWidth="3.5" />
          <line x1="93" y1="94" x2="107" y2="94" stroke="#0F172A" strokeWidth="3.5" />
        </g>
      )}

      {/* 动态表情 */}
      {renderFaceExpression()}

      {/* 彻底破防裂纹特效 */}
      {emotion === 'shocked' && (
        <g className="shock-crack">
          <path d="M22 30 L48 56 L38 74 L60 92" stroke="#00E5FF" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M178 40 L152 64 L164 82 L144 102" stroke="#FF3B5C" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M168 18 L174 30 L186 24" stroke="#FFB800" strokeWidth="2.5" fill="none" strokeLinecap="round" />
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
  const meta = EMOTION_META[emotion] || EMOTION_META.smug;

  const sizeClass =
    size === 'sm'
      ? 'w-20 h-20 rounded-2xl'
      : 'w-44 h-48 sm:w-56 sm:h-60 rounded-3xl';

  const isShockHit = shockTrigger > 0 && emotion === 'shocked';
  const motionClass = isShockHit
    ? 'animate-shock-stagger'
    : hitTrigger > 0
    ? 'animate-hit-shake'
    : 'animate-breath';

  return (
    <div
      key={`${scene}-${emotion}-${hitTrigger}-${shockTrigger}`}
      className={`relative ${sizeClass} overflow-hidden border-2 bg-gradient-to-b ${meta.bg} flex items-center justify-center transition-colors duration-300 ${motionClass}`}
      style={{
        borderColor: isCriticalHit && hitTrigger > 0 ? '#FF3B5C' : meta.ring,
        boxShadow:
          isCriticalHit && hitTrigger > 0
            ? '0 0 42px rgba(255, 59, 92, 0.78), inset 0 0 28px rgba(255, 59, 92, 0.28)'
            : `0 0 32px ${meta.glow}, inset 0 0 28px rgba(0,0,0,0.45)`,
      }}
    >
      {/* 细微角落科技准星 */}
      <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t-2 border-l-2 border-white/40 z-20 pointer-events-none" />
      <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t-2 border-r-2 border-white/40 z-20 pointer-events-none" />
      <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b-2 border-l-2 border-white/40 z-20 pointer-events-none" />
      <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b-2 border-r-2 border-white/40 z-20 pointer-events-none" />

      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={`${scene} ${emotion}`}
          className="w-full h-full object-cover z-10"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div className="w-full h-full p-2 z-10 flex items-center justify-center">
          <StylizedVillainSvg scene={scene} emotion={emotion} />
        </div>
      )}

      {/* 受击闪红叠加层（暴击强化猩红） */}
      {hitTrigger > 0 && !isShockHit && (
        <div
          className={`absolute inset-0 animate-hit-flash pointer-events-none z-30 ${
            isCriticalHit
              ? 'bg-gradient-to-tr from-[#FF3B5C]/70 via-white/45 to-[#FF1744]/60'
              : 'bg-gradient-to-tr from-[#FF3B5C]/45 via-white/30 to-[#00E5FF]/35'
          }`}
        />
      )}

      {/* shocked 专属锐利纯白闪光瞬态 */}
      {isShockHit && (
        <div className="absolute inset-0 bg-white animate-shock-white-flash pointer-events-none z-40" />
      )}

      {/* 底部情绪胶囊（仅大图模式显示） */}
      {size === 'lg' && label && (
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-full bg-[#0B0F19]/85 border border-white/15 backdrop-blur-md whitespace-nowrap">
          <span
            className="text-[11px] font-mono font-bold tracking-wider uppercase"
            style={{ color: meta.ring }}
          >
            ● {label}
          </span>
        </div>
      )}
    </div>
  );
}
