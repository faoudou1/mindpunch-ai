// 双语语音合成模块：
// - 香港粤语（zh-HK）与普通话（zh-CN）：离线演示模式均优先播放预生成的微软神经语音静态 MP3（跨浏览器 100% 真人感配音）
// - Live API 自由文本或音频加载失败：自动无缝回退至浏览器原生 Web Speech API（零外部付费 API）

import hkAudioManifest from '../data/hkAudioManifest.json';
import cnAudioManifest from '../data/cnAudioManifest.json';

export type VoiceLang = 'zh-CN' | 'zh-HK';
export type ScenarioId = 'boss' | 'relative' | 'client';

interface StaticAudioManifestEntry {
  id: string;
  scenario: string;
  file: string;
  normalizedKey: string;
  matchMode: 'exact' | 'endsWith';
}

export interface CharacterVoiceProfile {
  rate: number;
  pitch: number;
  label: string;
}

export const CHARACTER_VOICE_PROFILES: Record<ScenarioId, CharacterVoiceProfile> = {
  // 甩锅老板：语速偏快、低沉压迫感
  boss: { rate: 1.08, pitch: 0.85, label: 'Brisk & Pressuring' },
  // 催婚亲戚：音调偏高、唠叨感
  relative: { rate: 1.02, pitch: 1.18, label: 'Higher-Pitched & Nagging' },
  // 无理甲方：急促不耐烦、挑剔感
  client: { rate: 1.16, pitch: 1.0, label: 'Snappy & Impatient' },
};

export interface SpeakOptions {
  text: string;
  lang: VoiceLang;
  scenarioId: ScenarioId | string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
  onCantoneseFallback?: (isFallback: boolean) => void;
}

export interface SpeakResult {
  spoken: boolean;
  usedCantoneseFallback: boolean;
  voiceName?: string;
}

const STATIC_MANIFESTS: Record<
  VoiceLang,
  { folder: string; entries: StaticAudioManifestEntry[]; label: string }
> = {
  'zh-HK': {
    folder: 'audio/hk',
    entries: hkAudioManifest as StaticAudioManifestEntry[],
    label: 'Static HK Neural MP3',
  },
  'zh-CN': {
    folder: 'audio/cn',
    entries: cnAudioManifest as StaticAudioManifestEntry[],
    label: 'Static CN Neural MP3',
  },
};

let speakSeq = 0;
// 保留当前 utterance 与 audio 引用，避免垃圾回收提前截断结束回调
let activeUtterance: SpeechSynthesisUtterance | null = null;
let activeAudio: HTMLAudioElement | null = null;

/** 检测当前浏览器是否支持原生 Web Speech API 语音合成 */
export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * 与 scripts/generate_hk_audio.mjs 和 scripts/generate_cn_audio.mjs 保持完全一致的标准化函数：
 * 去除外层引号、合并空白，并将「关键词」占位统一替换成「*」以稳定匹配动态台词。
 */
export function normalizeForStaticAudioKey(rawText: string): string {
  return String(rawText || '')
    .trim()
    .replace(/^[“”"'「」『』]+|[“”"'「」『』]+$/g, '')
    .replace(/\s+/g, ' ')
    .replace(/「[^」]{1,24}」/g, '「*」')
    .trim();
}

// 兼容既有命名导出
export const normalizeForHkAudioKey = normalizeForStaticAudioKey;

/** 在对应语言的预生成静态神经语音清单中查找匹配 MP3 地址 */
function findStaticAudioUrl(
  lang: VoiceLang,
  scenarioId: string,
  rawText: string
): { url: string; label: string } | null {
  const bank = STATIC_MANIFESTS[lang];
  if (!bank) return null;

  const norm = normalizeForStaticAudioKey(rawText);
  if (!norm) return null;

  const candidates = bank.entries.filter((entry) => entry.scenario === scenarioId);

  const exactMatch = candidates.find(
    (entry) => entry.matchMode === 'exact' && entry.normalizedKey === norm
  );
  if (exactMatch) {
    return {
      url: `${import.meta.env.BASE_URL}${bank.folder}/${exactMatch.file}`,
      label: bank.label,
    };
  }

  const endsWithMatch = candidates.find(
    (entry) => entry.matchMode === 'endsWith' && norm.endsWith(entry.normalizedKey)
  );
  if (endsWithMatch) {
    return {
      url: `${import.meta.env.BASE_URL}${bank.folder}/${endsWithMatch.file}`,
      label: bank.label,
    };
  }

  return null;
}

/**
 * 清洗朗读文本：移除 Markdown 语法、括号舞台/动作提示、Emoji 及外层装饰引号，
 * 确保 Web Speech API 只朗读干净自然的口语台词。
 */
export function sanitizeTextForSpeech(rawText: string): string {
  if (!rawText) return '';

  let cleaned = String(rawText);

  // 移除代码块与行内反引号
  cleaned = cleaned.replace(/```[\s\S]*?```/g, ' ');
  cleaned = cleaned.replace(/`([^`]*)`/g, '$1');

  // 移除 Markdown 图片语法；将链接 [文本](url) 保留为纯文本
  cleaned = cleaned.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

  // 移除括号内的舞台指示/动作旁白（支持全角、半角、方括号与六角括号）
  cleaned = cleaned.replace(/（[^）]*）/g, ' ');
  cleaned = cleaned.replace(/\([^)]*\)/g, ' ');
  cleaned = cleaned.replace(/【[^】]*】/g, ' ');
  cleaned = cleaned.replace(/\[[^\]]*\]/g, ' ');
  cleaned = cleaned.replace(/〔[^〕]*〕/g, ' ');

  // 移除常见 Markdown 标题、引用、列表与强调符号
  cleaned = cleaned.replace(/^[#>\-*+]\s+/gm, ' ');
  cleaned = cleaned.replace(/[*_~#>|]+/g, '');

  // 移除 Emoji 与变体选择符
  try {
    cleaned = cleaned.replace(/\p{Extended_Pictographic}/gu, '');
  } catch {
    cleaned = cleaned.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
  }
  cleaned = cleaned.replace(/[\uFE0F\u200D]/g, '');

  // 合并空白并剥离最外层装饰引号
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  cleaned = cleaned.replace(/^[“”"'「」『』]+|[“”"'「」『』]+$/g, '').trim();

  return cleaned;
}

/** 等待浏览器语音包列表就绪（带 350ms 超时兜底） */
function ensureVoicesLoaded(): Promise<SpeechSynthesisVoice[]> {
  if (!isTtsSupported()) return Promise.resolve([]);

  const synth = window.speechSynthesis;
  const existing = synth.getVoices();
  if (existing && existing.length > 0) {
    return Promise.resolve(existing);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      window.clearTimeout(timer);
      resolve(synth.getVoices() || []);
    };
    const handleVoicesChanged = () => {
      if ((synth.getVoices() || []).length > 0) finish();
    };
    const timer = window.setTimeout(finish, 350);
    synth.addEventListener('voiceschanged', handleVoicesChanged);
  });
}

function voiceQualityScore(voice: SpeechSynthesisVoice): number {
  const name = (voice.name || '').toLowerCase();
  let score = 0;
  if (/natural|neural|online/.test(name)) score += 30;
  if (/microsoft/.test(name)) score += 15;
  if (/sinji|hiugaai|hiumaan|wanlung|xiaoxiao|xiaoyi|yunxi|yunjian|yunyang/.test(name)) score += 12;
  if (/google/.test(name)) score += 10;
  if (voice.localService) score += 2;
  return score;
}

function selectVoice(
  lang: VoiceLang,
  voices: SpeechSynthesisVoice[]
): { voice: SpeechSynthesisVoice | null; usedCantoneseFallback: boolean } {
  if (!voices.length) {
    return {
      voice: null,
      usedCantoneseFallback: lang === 'zh-HK',
    };
  }

  const byQuality = (a: SpeechSynthesisVoice, b: SpeechSynthesisVoice) =>
    voiceQualityScore(b) - voiceQualityScore(a);

  if (lang === 'zh-HK') {
    const cantoneseVoices = voices
      .filter((v) => {
        const l = (v.lang || '').toLowerCase();
        const n = (v.name || '').toLowerCase();
        return (
          /^(zh[-_]hk|yue([-_]hk)?|zh[-_]yue)$/.test(l) ||
          /cantonese|粵語|粤语|hong\s*kong|hiugaai|hiumaan|wanlung|sinji/.test(n)
        );
      })
      .sort(byQuality);

    if (cantoneseVoices.length > 0) {
      return { voice: cantoneseVoices[0], usedCantoneseFallback: false };
    }

    const fallbackZh = voices
      .filter((v) => /^(zh|cmn)/i.test(v.lang || '') || /chinese|中文|mandarin|普通话/i.test(v.name || ''))
      .sort(byQuality);

    return {
      voice: fallbackZh[0] || null,
      usedCantoneseFallback: true,
    };
  }

  const mandarinVoices = voices
    .filter((v) => {
      const l = (v.lang || '').toLowerCase();
      return /^(zh[-_]cn|cmn[-_]hans|zh[-_]hans)/.test(l);
    })
    .sort(byQuality);

  if (mandarinVoices.length > 0) {
    return { voice: mandarinVoices[0], usedCantoneseFallback: false };
  }

  const anyZh = voices
    .filter((v) => /^(zh|cmn)/i.test(v.lang || '') || /chinese|中文|mandarin|普通话/i.test(v.name || ''))
    .sort(byQuality);

  return { voice: anyZh[0] || null, usedCantoneseFallback: false };
}

function stopActiveAudioElement(): void {
  if (!activeAudio) return;
  const audio = activeAudio;
  activeAudio = null;
  try {
    audio.onplay = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.currentTime = 0;
    audio.src = '';
  } catch {
    // 忽略元素销毁异常
  }
}

/** 立即停止并清空静态音频与 Web Speech API 语音队列，防止多段台词重叠播报 */
export function stopSpeech(): void {
  speakSeq += 1;
  activeUtterance = null;
  stopActiveAudioElement();
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // 忽略部分无头环境异常
  }
}

/** 使用浏览器原生 Web Speech API 播报（Live API 自由回复或静态音频回退） */
async function speakWithWebSpeech(
  mySeq: number,
  options: SpeakOptions
): Promise<SpeakResult> {
  const { text, lang, scenarioId, onStart, onEnd, onError, onCantoneseFallback } = options;

  const cleanText = sanitizeTextForSpeech(text);
  if (!cleanText || !isTtsSupported()) {
    onEnd?.();
    return { spoken: false, usedCantoneseFallback: false };
  }

  const voices = await ensureVoicesLoaded();
  if (mySeq !== speakSeq) {
    return { spoken: false, usedCantoneseFallback: false };
  }

  const { voice, usedCantoneseFallback } = selectVoice(lang, voices);
  onCantoneseFallback?.(usedCantoneseFallback);

  const profile =
    CHARACTER_VOICE_PROFILES[scenarioId as ScenarioId] || CHARACTER_VOICE_PROFILES.boss;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = profile.rate;
  utterance.pitch = profile.pitch;
  utterance.lang = voice?.lang || (lang === 'zh-HK' ? 'zh-HK' : 'zh-CN');
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => {
    if (mySeq !== speakSeq) return;
    onStart?.();
  };

  utterance.onend = () => {
    if (mySeq !== speakSeq) return;
    activeUtterance = null;
    onEnd?.();
  };

  utterance.onerror = (event) => {
    if (mySeq !== speakSeq) return;
    activeUtterance = null;
    const errCode = event?.error || 'unknown';
    if (errCode !== 'interrupted' && errCode !== 'canceled') {
      onError?.(errCode);
    }
    onEnd?.();
  };

  activeUtterance = utterance;

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    activeUtterance = null;
    onError?.('speak_failed');
    onEnd?.();
    return { spoken: false, usedCantoneseFallback };
  }

  return {
    spoken: true,
    usedCantoneseFallback,
    voiceName: voice?.name,
  };
}

/**
 * 朗读指定反派台词：
 * - 香港粤语（zh-HK）与普通话（zh-CN）均优先命中内置微软神经语音静态 MP3（零依赖浏览器语音包）
 * - 失败或未命中（如 Live API 动态回复）自动无缝回退至 Web Speech API
 */
export async function speakVillainLine(options: SpeakOptions): Promise<SpeakResult> {
  const { text, lang, scenarioId, onStart, onEnd, onCantoneseFallback } = options;

  stopSpeech();
  const mySeq = speakSeq;

  if (!text?.trim()) {
    onEnd?.();
    return { spoken: false, usedCantoneseFallback: false };
  }

  if (typeof Audio !== 'undefined') {
    const match = findStaticAudioUrl(lang, scenarioId, text);
    if (match) {
      onCantoneseFallback?.(false);

      const audio = new Audio(match.url);
      audio.preload = 'auto';
      activeAudio = audio;

      let fellBack = false;
      const fallbackToSpeech = () => {
        if (fellBack || mySeq !== speakSeq) return;
        fellBack = true;
        stopActiveAudioElement();
        void speakWithWebSpeech(mySeq, options);
      };

      audio.onplay = () => {
        if (mySeq !== speakSeq) return;
        onStart?.();
      };

      audio.onended = () => {
        if (mySeq !== speakSeq) return;
        stopActiveAudioElement();
        onEnd?.();
      };

      audio.onerror = () => {
        fallbackToSpeech();
      };

      try {
        await audio.play();
        return {
          spoken: true,
          usedCantoneseFallback: false,
          voiceName: match.label,
        };
      } catch (err: unknown) {
        if (mySeq !== speakSeq) {
          return { spoken: false, usedCantoneseFallback: false };
        }
        const errName = err instanceof Error ? err.name : '';
        // 浏览器自动播放限制时不回退以免重复报空错，交由用户点击「重听 / 重聽」播放
        if (errName === 'NotAllowedError') {
          stopActiveAudioElement();
          onEnd?.();
          return { spoken: false, usedCantoneseFallback: false };
        }
        fallbackToSpeech();
        return {
          spoken: true,
          usedCantoneseFallback: false,
          voiceName: 'Web Speech Fallback',
        };
      }
    }
  }

  return speakWithWebSpeech(mySeq, options);
}
