// 纯 Web Audio API 程序化街机合成音效引擎（零外部音频依赖，永不 404）
// 全部音效均严格尊重全局 Mute 开关状态，并安全处理浏览器自动播放策略。

let audioCtx = null;
let mutedFlag = false;

function getContext() {
  if (mutedFlag || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function setMuted(muted) {
  mutedFlag = Boolean(muted);
}

export function isAudioMuted() {
  return mutedFlag;
}

function playTone({
  type = 'sine',
  freqStart = 440,
  freqEnd = null,
  duration = 0.12,
  gainPeak = 0.08,
  delay = 0,
}) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
  if (freqEnd !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

// 合成短滤波白噪声（用于打击瞬态与护盾碎裂音效）
function playNoiseBurst({
  duration = 0.12,
  filterType = 'bandpass',
  freqStart = 1800,
  freqEnd = 420,
  q = 1.2,
  gainPeak = 0.09,
  delay = 0,
}) {
  const ctx = getContext();
  if (!ctx) return;

  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const now = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freqStart, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + duration);
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(now);
  source.stop(now + duration + 0.02);
}

// 1. 清脆 UI 按键音
export function playClick() {
  playTone({ type: 'triangle', freqStart: 760, freqEnd: 520, duration: 0.055, gainPeak: 0.04 });
}

// 2. 发送回复发射音（干净利落的上行数字瞬态）
export function playSendReply() {
  playTone({ type: 'sine', freqStart: 380, freqEnd: 820, duration: 0.095, gainPeak: 0.055 });
  playTone({ type: 'triangle', freqStart: 760, freqEnd: 1180, duration: 0.07, gainPeak: 0.032, delay: 0.025 });
}

// 3. 普通命中伤害音（0 < damage < 20）
export function playDamage() {
  playTone({ type: 'sawtooth', freqStart: 220, freqEnd: 68, duration: 0.14, gainPeak: 0.08 });
  playNoiseBurst({ duration: 0.06, filterType: 'bandpass', freqStart: 1400, freqEnd: 500, gainPeak: 0.055 });
}

// 4. 暴击重击音（damage >= 20）：厚重低频冲击 + 霓虹五度扫频
export function playCriticalHit() {
  playTone({ type: 'sawtooth', freqStart: 290, freqEnd: 46, duration: 0.24, gainPeak: 0.125 });
  playNoiseBurst({ duration: 0.11, filterType: 'bandpass', freqStart: 2800, freqEnd: 620, q: 0.9, gainPeak: 0.1 });
  playTone({ type: 'square', freqStart: 587.33, freqEnd: 880, duration: 0.12, gainPeak: 0.055, delay: 0.02 });
  playTone({ type: 'triangle', freqStart: 880, freqEnd: 1318.5, duration: 0.18, gainPeak: 0.065, delay: 0.055 });
}

// 5. 反派彻底破防崩解音（HP <= 0）：赛博玻璃/护盾碎裂 + 低频轰鸣
export function playVillainBreakdown() {
  playTone({ type: 'sawtooth', freqStart: 180, freqEnd: 32, duration: 0.45, gainPeak: 0.14 });
  playNoiseBurst({ duration: 0.28, filterType: 'highpass', freqStart: 3200, freqEnd: 850, q: 0.7, gainPeak: 0.12 });
  playNoiseBurst({ duration: 0.22, filterType: 'bandpass', freqStart: 1600, freqEnd: 320, q: 1.5, gainPeak: 0.1, delay: 0.08 });
  playTone({ type: 'square', freqStart: 980, freqEnd: 260, duration: 0.24, gainPeak: 0.055, delay: 0.04 });
}

// 兼容旧调用别名
export function playVillainHit(critical = false) {
  if (critical) playCriticalHit();
  else playDamage();
}

// 6. 用户心态受损警示音
export function playUserDamaged() {
  playTone({ type: 'sawtooth', freqStart: 195, freqEnd: 94, duration: 0.22, gainPeak: 0.08 });
  playTone({ type: 'square', freqStart: 138, freqEnd: 72, duration: 0.16, gainPeak: 0.045, delay: 0.075 });
}

// 7. 裁判弹幕滑入提示音
export function playDanmaku() {
  playTone({ type: 'sine', freqStart: 660, freqEnd: 990, duration: 0.08, gainPeak: 0.038 });
}

// 8. 对局胜利凯旋街机琶音
export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    playTone({
      type: idx === notes.length - 1 ? 'sine' : 'triangle',
      freqStart: freq,
      freqEnd: freq * 1.01,
      duration: idx === notes.length - 1 ? 0.36 : 0.2,
      gainPeak: 0.075,
      delay: idx * 0.08,
    });
  });
}

// 9. 对局失利下行故障音
export function playDefeat() {
  const notes = [392, 349.23, 293.66, 220, 174.61];
  notes.forEach((freq, idx) => {
    playTone({
      type: 'sawtooth',
      freqStart: freq,
      freqEnd: freq * 0.88,
      duration: 0.2,
      gainPeak: 0.055,
      delay: idx * 0.095,
    });
  });
}
