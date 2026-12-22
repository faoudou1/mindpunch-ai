// 香港纸本杂志 / 档案 Zine 编辑粗野主义配色映射（纯 UI 视觉辅助，不改动业务数据与逻辑）

export const EDITORIAL_SCENARIOS = {
  boss: {
    caseCode: 'CASE 01',
    accent: '#D9381E', // 复古朱砂红
    onAccent: '#FFFFFF',
    tint: '#FBEAE6',
    label: 'VERMILION RED',
  },
  relative: {
    caseCode: 'CASE 02',
    accent: '#F5B700', // 香港的士黄
    onAccent: '#141414',
    tint: '#FEF5D6',
    label: 'HK TAXI YELLOW',
  },
  client: {
    caseCode: 'CASE 03',
    accent: '#0F6A4F', // 港铁墨绿
    onAccent: '#FFFFFF',
    tint: '#E6F2EE',
    label: 'MTR DARK GREEN',
  },
};

export function getScenarioTheme(scenarioId) {
  return EDITORIAL_SCENARIOS[scenarioId] || EDITORIAL_SCENARIOS.boss;
}

export function getOutcomeTheme(outcome) {
  if (outcome === 'victory') {
    return { bg: '#0F6A4F', fg: '#FFFFFF', tint: '#E6F2EE', border: '#0F6A4F', stamp: 'CASE CLOSED · CLEAR' };
  }
  if (outcome === 'overwhelmed') {
    return { bg: '#D9381E', fg: '#FFFFFF', tint: '#FBEAE6', border: '#D9381E', stamp: 'ALERT · OVERLOADED' };
  }
  return { bg: '#141414', fg: '#F5B700', tint: '#FEF5D6', border: '#141414', stamp: 'ARCHIVED · COMPLETED' };
}

export function getScriptStyleTheme(typeOrStyle) {
  if (typeOrStyle === 'sharp_boundary' || typeOrStyle === 'Sharp Boundary') {
    return { bg: '#D9381E', fg: '#FFFFFF', tint: '#FBEAE6', code: 'RX-02' };
  }
  if (typeOrStyle === 'chaotic_humor' || typeOrStyle === 'Chaotic Humor') {
    return { bg: '#F5B700', fg: '#141414', tint: '#FEF5D6', code: 'RX-03' };
  }
  return { bg: '#0F6A4F', fg: '#FFFFFF', tint: '#E6F2EE', code: 'RX-01' };
}

// 情绪状态扁平色映射
export const EMOTION_THEME = {
  smug: { bg: '#F5B700', fg: '#141414', frameTint: '#FEF5D6', badgeText: 'SMUG' },
  cold: { bg: '#141414', fg: '#FFFFFF', frameTint: '#EAE5D9', badgeText: 'COLD' },
  angry: { bg: '#D9381E', fg: '#FFFFFF', frameTint: '#FBEAE6', badgeText: 'ANGRY' },
  shocked: { bg: '#0F6A4F', fg: '#FFFFFF', frameTint: '#E6F2EE', badgeText: 'BROKEN' },
};

export function getEmotionTheme(emotion) {
  return EMOTION_THEME[emotion] || EMOTION_THEME.smug;
}

export function getScoreColor(score) {
  if (score >= 75) return '#0F6A4F';
  if (score >= 50) return '#F5B700';
  return '#D9381E';
}
