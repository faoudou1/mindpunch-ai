// 本地存储工具层：统一管理偏好设置、API 配置与历史战报

const KEYS = {
  SETTINGS: 'mindpunch_settings_v1',
  HISTORY: 'mindpunch_history_v1',
  PREFS: 'mindpunch_prefs_v2',
};

export const DEFAULT_SETTINGS = {
  mode: 'offline', // 'offline' | 'live'
  provider: 'openai', // 'openai' | 'gemini'
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
};

export const DEFAULT_PREFS = {
  lang: 'zh-HK', // 'zh-CN' | 'zh-HK'
  isMuted: false,
  voiceEnabled: true,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // 忽略隐私模式或配额限制异常
  }
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(KEYS.PREFS);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(KEYS.PREFS, JSON.stringify(prefs));
  } catch {
    // 忽略异常
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMatchRecord(record) {
  const existing = loadHistory();
  const next = [record, ...existing].slice(0, 30);
  try {
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(next));
  } catch {
    // 忽略异常
  }
  return next;
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEYS.HISTORY);
  } catch {
    // 忽略异常
  }
  return [];
}
