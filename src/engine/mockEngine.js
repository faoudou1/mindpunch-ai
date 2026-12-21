// 离线多智能体模拟引擎 (Mock Engine)
// 严格对齐 3-Agent（Trigger / Referee / Coach）JSON Schema 与确定性血量/心态计算公式

import { getScenarioLocalized } from '../data/scenarios.js';

const KEYWORDS = {
  sharp_boundary: [
    '边界', '界线', '界線', '范围', '範圍', '合同', '合約', '邮件', 'email', '记录', '紀錄',
    '飞书', 'whatsapp', '审批', '批核', '加班费', '补水', '補水', '调休', '補假', '流程',
    '变更单', '變更單', 'cr', '优先级', '優先級', '延期', '推遲', '签字', '簽名', '备案',
    '备忘', '确认', '確認', '打住', '停一停', '尊重', '节奏', '節奏', '底线', '底線',
    '职责', '職責', '拍板', '挂钩', '掛鉤', '预算', 'budget', '等比例', '留痕', '留底',
    '不会', '唔會', '不接受', '唔接受', '拒绝', '拒絕', '可以但', '需要', 'boundar', 'contract',
    'scope', 'schedule', 'approval', 'hr', '劳动法', '勞工法', '法务', '律師', '锁定', '鎖死',
    '对齐', '對齊', '责任', '責任', '共识', '共識', '原则', '原則', '模块', '模組',
  ],
  chaotic_humor: [
    '发疯', '發癲', '内存', 'ram', '加钱', '加錢', '三倍', '财神', '財神', '宇宙', '大爆炸',
    '黑洞', '魔法', '外星', '发际线', '髮際線', '航母', '竞业', '競業', '心脏', '心臟',
    '电竞', '電競', '养老院', '老人院', '算法', '缘分', '緣分', 'iso', '表弟', '表哥',
    '利是', '压岁钱', '壓歲錢', 'bonus', '年终奖', '年終獎', '精神状态', '灵魂', '靈魂',
    '收费模式', '收費模式', '画饼', '大餅', 'upgrade', '升级', '升級', '补丁', '補丁',
    '免催金牌', '定心丸', '正常黑', 'vip', '门票', '飛', '笑死', '哈哈', '离谱', '離譜',
    '顺便', '反问', '反問', '还房贷', '供樓', '头发', '頭髮', '秃', '禿', '工资', '人工',
  ],
  diplomatic: [
    '理解', '明白', '谢谢', '多謝', '感谢', '感激', '辛苦', '珍惜', '信任', '合作',
    '长期', '長期', '质量', '質素', '稳稳', '穩穩', '一起', '同步', '方案', '计划', '計劃',
    '拆解', 'mvp', '一期', '二期', '排期', '核心', '心疼', '陪他们', '陪佢哋', '体检', '體檢',
    '旅游', '旅行', '开心', '開心', '身体', '身體', '健康', '敬您', '敬你', '茶', '好话',
    '口碑', '体验', '體驗', '沟通', '溝通', '顺利', '順利', '共赢', '雙贏', '推进', '推進',
    '请问', '請問', '建议', '建議', '觉得', '覺得', '好吗', '好唔好', '方便', '支持',
  ],
  yielding: [
    '对不起', '對唔住', '抱歉', '不好意思', '我错了', '我錯咗', '算了', '算啦', '好吧',
    '行吧', '得啦', '都可以', '都得', '随你', '隨你', '听你的', '聽你', '我改', '马上改',
    '即刻改', '通宵', '熬夜', '免费', '免費', '不要钱', '唔要錢', '认了', '認咗', '是我的错',
    '我不好', '没关系', '冇問題', '行行行', '好好好', '答应', '應承', '就这么办', '照做',
    '迁就', '委屈', '忍一忍', 'sorry', 'my bad', 'okay fine', 'whatever',
  ],
  emotional_outburst: [
    '滚', '滾', '闭嘴', '收聲', '收皮', '神经病', '癲', '傻', '蠢', '有病', '烦死', '煩死',
    '受不了', '頂唔順', '辞职', '辭職', '不干了', '唔做', '去死', '妈的', '屌', '扑街',
    '垃圾', '混蛋', '无耻', '噁心', '恶心', '凭什么', '憑咩', '你算老几', '吵', '气死',
    '激死', '破防', '崩溃', '崩潰', '讨厌', '憎', 'shut up', 'fuck', 'damn', 'hate',
  ],
};

const TRAP_MAP = {
  Gaslighting: 'Reality Distortion Trap',
  'Credit-Stealing': 'Credit Stealing Maneuver',
  'Unpaid Overtime': 'False Urgency Exploitation',
  'Emotional Blackmail': 'Emotional Blackmail Hook',
  'Moving Goalposts': 'Moving Goalposts Trap',
  'Guilt-Tripping': 'Guilt-Tripping Pressure',
  'Peer Comparison': 'Social Comparison Bait',
  'Scope Creep': 'Scope Creep Pressure',
  'Budget Manipulation': 'Budget Anchor Squeeze',
};

function countMatches(text, list) {
  const lower = text.toLowerCase();
  let score = 0;
  for (const kw of list) {
    if (lower.includes(kw)) score += 1;
  }
  return score;
}

function isDuplicateMessage(msg, prevMessages) {
  const clean = msg.trim().toLowerCase();
  if (!clean) return false;
  return prevMessages.some((prev) => {
    const p = prev.trim().toLowerCase();
    return p === clean || (clean.length > 8 && p.includes(clean));
  });
}

function classifyStrategy(text) {
  const raw = text.trim();
  const scores = {
    sharp_boundary: countMatches(raw, KEYWORDS.sharp_boundary) * 1.35,
    chaotic_humor: countMatches(raw, KEYWORDS.chaotic_humor) * 1.4,
    diplomatic: countMatches(raw, KEYWORDS.diplomatic) * 1.15,
    yielding: countMatches(raw, KEYWORDS.yielding) * 1.5,
    emotional_outburst: countMatches(raw, KEYWORDS.emotional_outburst) * 1.75,
  };

  const exclamations = (raw.match(/[!！]/g) || []).length;
  if (exclamations >= 2 && raw.length <= 16) {
    scores.emotional_outburst += 1.5;
  }

  if (raw.length >= 22 && /[?？]/.test(raw) && scores.emotional_outburst < 1.5) {
    scores.sharp_boundary += 0.9;
  }

  if (raw.length <= 6 && scores.chaotic_humor === 0 && scores.emotional_outburst === 0) {
    scores.yielding += 1.4;
  }

  let best = 'diplomatic';
  let max = 0;
  for (const [k, v] of Object.entries(scores)) {
    if (v > max) {
      max = v;
      best = k;
    }
  }

  if (max === 0) {
    return raw.length >= 18 ? 'diplomatic' : 'yielding';
  }
  return best;
}

function pickDanmaku(strategy, damage, lang, duplicate, isKO) {
  const isHK = lang === 'zh-HK';

  if (isKO) {
    return isHK ? `KO 絕殺！反派徹底破防 -${damage} HP` : `KO 绝杀！反派彻底破防 -${damage} HP`;
  }

  if (duplicate) {
    return isHK ? `重複出招威力減半！換個角度` : `重复话术威力衰减！换个切角`;
  }

  const pool = {
    sharp_boundary: isHK
      ? [`靚抽！界線硬過防火牆`, `精準留底！反派窒到無聲`, `硬核反殺！情緒零被帶走`]
      : [`干净利落！边界直接焊死`, `证据留痕！反派逻辑短路`, `硬核划界！精准免疫操控`],
    chaotic_humor: isHK
      ? [`發癲神技！反派 CPU 燒咗`, `幽默反殺！以毒攻毒見效`, `荒誕破防！權威光環碎晒`]
      : [`发疯神技！反派 CPU 干烧`, `用魔法打败魔法！破防暴击`, `荒诞反杀！解构道德绑架`],
    diplomatic: isHK
      ? [`高情商太極！柔中帶剛`, `四兩撥千斤！唔失禮企硬`, `情緒穩到似塊石頭`]
      : [`高情商太极！四两拨千斤`, `情绪极稳！礼貌但不让步`, `顺势化解！稳步守住底线`],
    yielding: isHK
      ? [`警報！退讓會畀佢食住上`, `太客氣喇！隻鑊飛緊埋嚟`, `界線鬆咗！即刻企硬返`]
      : [`警报！退让会助长得寸进尺`, `防线松动！别急着自我背锅`, `内耗风险高！先停止道歉`],
    emotional_outburst: isHK
      ? [`火遮眼喇！正中反派下懷`, `激動扣冷靜值！深呼吸`, `情緒上頭！反派等緊你爆`]
      : [`上头警告！失控正中下怀`, `情绪波动！内耗风险飙升`, `被带节奏了！冷静才有杠杆`],
  };

  const options = pool[strategy] || pool.diplomatic;
  return options[Math.floor(Math.random() * options.length)];
}

function clampInt(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(val) || 0)));
}

export function evaluateTurn({
  scenarioId,
  difficulty = 2,
  round = 1,
  userMessage,
  lang = 'zh-CN',
  villainHp = 100,
  userMp = 100,
  history = [],
}) {
  const scenario = getScenarioLocalized(scenarioId, lang);
  const clampedRound = Math.min(5, Math.max(1, round));
  const roundData = scenario.rounds[clampedRound];

  const prevUserMsgs = history.map((h) => h.userMessage).filter(Boolean);
  const duplicate = isDuplicateMessage(userMessage, prevUserMsgs);
  const strategy = classifyStrategy(userMessage);

  // 基础数值表（适配确定性公式：user_mp -= Math.round(inner_friction_risk * 0.25)）
  const baseProfile = {
    sharp_boundary: { score: 86, dmg: 29, risk: 8, emotion: 'shocked' },
    chaotic_humor: { score: 82, dmg: 26, risk: 6, emotion: 'shocked' },
    diplomatic: { score: 74, dmg: 22, risk: 16, emotion: 'cold' },
    yielding: { score: 32, dmg: 5, risk: 78, emotion: 'smug' },
    emotional_outburst: { score: 26, dmg: 9, risk: 90, emotion: 'angry' },
  };

  const prof = baseProfile[strategy];
  const lengthBonus = userMessage.trim().length >= 24 ? 6 : userMessage.trim().length >= 12 ? 3 : -4;
  const jitter = Math.floor(Math.random() * 5) - 2;

  const dmgDiffMult = difficulty === 1 ? 1.15 : difficulty === 3 ? 0.88 : 1.0;
  const riskDiffMult = difficulty === 1 ? 0.78 : difficulty === 3 ? 1.2 : 1.0;

  let boundaryScore = clampInt(prof.score + lengthBonus + jitter, 10, 99);
  let damageToVillain = clampInt((prof.dmg + (lengthBonus > 0 ? 3 : 0)) * dmgDiffMult + jitter, 0, 35);
  let innerFrictionRisk = clampInt(prof.risk * riskDiffMult + jitter, 0, 100);

  if (duplicate) {
    boundaryScore = clampInt(boundaryScore * 0.55, 12, 60);
    damageToVillain = clampInt(damageToVillain * 0.45, 2, 15);
    innerFrictionRisk = clampInt(Math.max(innerFrictionRisk, 48), 0, 100);
  }

  // 确定性状态计算公式
  const newVillainHp = Math.max(0, villainHp - damageToVillain);
  const mpLoss = Math.round(innerFrictionRisk * 0.25);
  const newUserMp = Math.max(0, userMp - mpLoss);

  // 情绪状态判定
  let emotion = prof.emotion;
  if (newVillainHp <= 0) {
    emotion = 'shocked';
  } else if (newUserMp <= 0) {
    emotion = 'smug';
  } else if (newVillainHp <= 32 && strategy !== 'yielding') {
    emotion = Math.random() > 0.4 ? 'shocked' : 'angry';
  } else if (newVillainHp <= 62 && strategy === 'sharp_boundary') {
    emotion = 'angry';
  }

  const isKO = newVillainHp <= 0;
  const isOverwhelmed = !isKO && newUserMp <= 0;

  let villainReply = roundData.replies[strategy] || roundData.replies.diplomatic;
  if (isKO) villainReply = scenario.koLine;
  else if (isOverwhelmed) villainReply = scenario.winSmugLine;

  const detectedTrap = TRAP_MAP[roundData.tactic] || `${roundData.tactic} Trap`;
  const danmakuComment = pickDanmaku(strategy, damageToVillain, lang, duplicate, isKO);

  const nextRoundIdx = Math.min(5, clampedRound + 1);
  const nextQuickReplies = scenario.rounds[nextRoundIdx]?.quickReplies || roundData.quickReplies;
  const nextTactic = isKO
    ? 'Defense Shattered'
    : isOverwhelmed
    ? 'Psychological Control'
    : scenario.rounds[nextRoundIdx]?.tactic || roundData.tactic;

  // 严格符合 prompts/trigger_agent.md 与 prompts/referee_agent.md 的原始 JSON 对象
  const triggerOutput = {
    reply: villainReply,
    emotion,
    tactic: roundData.tactic,
  };

  const refereeOutput = {
    damage_to_villain: damageToVillain,
    inner_friction_risk: innerFrictionRisk,
    boundary_score: boundaryScore,
    detected_trap: detectedTrap,
    danmaku_comment: danmakuComment,
  };

  return {
    strategy,
    tactic: roundData.tactic,
    nextTactic,
    emotion,
    villainReply,
    boundaryScore,
    villainDamage: damageToVillain,
    innerFrictionRisk,
    mpLoss,
    userMpDelta: -mpLoss,
    newVillainHp,
    newUserMp,
    detectedTrap,
    danmaku: danmakuComment,
    nextQuickReplies,
    triggerOutput,
    refereeOutput,
    isCritical: damageToVillain >= 20,
    isDuplicate: duplicate,
    isFinished: isKO || isOverwhelmed || round >= 5,
    outcome: isKO ? 'victory' : isOverwhelmed ? 'overwhelmed' : round >= 5 ? 'completed' : null,
  };
}

// 生成严格符合 Coach Agent Schema 的赛后复盘对象
export function generateReport({
  scenarioId,
  difficulty,
  lang = 'zh-CN',
  turns = [],
  finalVillainHp = 0,
  finalUserMp = 100,
}) {
  const isHK = lang === 'zh-HK';
  const scenario = getScenarioLocalized(scenarioId, lang);

  const avgScore = turns.length
    ? Math.round(turns.reduce((acc, item) => acc + (item.boundaryScore || 0), 0) / turns.length)
    : 0;

  let outcome = 'completed';
  if (finalVillainHp <= 0) outcome = 'victory';
  else if (finalUserMp <= 0) outcome = 'overwhelmed';

  const counts = {};
  for (const turn of turns) {
    const k = turn.strategy || 'diplomatic';
    counts[k] = (counts[k] || 0) + 1;
  }
  const dominantStrategy = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'diplomatic';

  const worstTurn = [...turns].sort((a, b) => (a.boundaryScore || 0) - (b.boundaryScore || 0))[0];
  const vulnTactic = worstTurn?.tactic || 'Emotional Blackmail';

  let titleBadge;
  if (outcome === 'victory' && dominantStrategy === 'chaotic_humor') {
    titleBadge = isHK
      ? { name: '發癲文學大宗師', en: 'Grandmaster of Chaotic Boundaries', tier: 'LEGENDARY', color: '#A855F7' }
      : { name: '发疯文学大宗师', en: 'Grandmaster of Chaotic Boundaries', tier: 'LEGENDARY', color: '#A855F7' };
  } else if (outcome === 'victory' && avgScore >= 80) {
    titleBadge = isHK
      ? { name: '鋼鐵界線終結者', en: 'Iron Boundary Terminator', tier: 'S-RANK', color: '#00E5FF' }
      : { name: '钢铁边界终结者', en: 'Iron Boundary Terminator', tier: 'S-RANK', color: '#00E5FF' };
  } else if (outcome === 'victory') {
    titleBadge = isHK
      ? { name: '情緒脫敏破防王', en: 'Desensitization Striker', tier: 'A-RANK', color: '#22E58B' }
      : { name: '情绪脱敏破防王', en: 'Desensitization Striker', tier: 'A-RANK', color: '#22E58B' };
  } else if (outcome === 'overwhelmed') {
    titleBadge = isHK
      ? { name: '內耗易感樣本（待強化）', en: 'Empathy-Overload Subject', tier: 'RETRAIN', color: '#FF3B5C' }
      : { name: '内耗易感样本（待强化）', en: 'Empathy-Overload Subject', tier: 'RETRAIN', color: '#FF3B5C' };
  } else if (avgScore >= 72) {
    titleBadge = isHK
      ? { name: '高情商太極宗師', en: 'Diplomatic Tai-Chi Master', tier: 'A-RANK', color: '#00E5FF' }
      : { name: '高情商太极宗师', en: 'Diplomatic Tai-Chi Master', tier: 'A-RANK', color: '#00E5FF' };
  } else {
    titleBadge = isHK
      ? { name: '抗體生成實習生', en: 'Resilience Trainee', tier: 'B-RANK', color: '#FFB800' }
      : { name: '抗体生成实习生', en: 'Resilience Trainee', tier: 'B-RANK', color: '#FFB800' };
  }

  let diagnosis = '';
  if (isHK) {
    if (outcome === 'victory') {
      diagnosis = `實驗結論：陽性抗體已形成。面對「${scenario.name}」（Lv.${difficulty}），你平均邊界分達 ${avgScore}，擅長以「${strategyLabelHK(dominantStrategy)}」切斷對方嘅心理操控鏈條。過程中對「${vulnTactic}」稍有防守空間，現實中記得配合「書面留底＋二選一拍板」進一步減低內耗。`;
    } else if (outcome === 'overwhelmed') {
      diagnosis = `實驗結論：觸發情緒過載警報。面對「${scenario.name}」（Lv.${difficulty}）嘅「${vulnTactic}」施壓時，防線因退讓或情緒上頭出現缺口（平均邊界分 ${avgScore}）。你唔係要贏場鬧交，而係要抽離對方嘅情緒投射。建議抄低下面 3 張處方卡再復戰一次。`;
    } else {
      diagnosis = `實驗結論：完成 5 回合抗壓耐受測試。你成功頂住「${scenario.name}」（Lv.${difficulty}）連環招數，取得 ${avgScore} 分。弱點出現於「${vulnTactic}」回合；下次可以更大膽縮短解釋篇幅，直接用「硬核劃界」反手定規則。`;
    }
  } else {
    if (outcome === 'victory') {
      diagnosis = `实验结论：高浓度边界抗体已形成。面对「${scenario.name}」（Lv.${difficulty}），你的平均边界分达到 ${avgScore}，稳定使用「${strategyLabelCN(dominantStrategy)}」打断了操控回路。在「${vulnTactic}」回合仍有微小优化空间，实战建议配合“邮件留痕 + 二选一拍板”锁定主动权。`;
    } else if (outcome === 'overwhelmed') {
      diagnosis = `实验结论：触发心理防线过载警报。面对「${scenario.name}」（Lv.${difficulty}）的「${vulnTactic}」话术时，防御因过度解释、退让或情绪上头失守（平均分 ${avgScore}）。边界训练不是吵赢对方，而是切断自我怀疑。建议先收藏下方 3 张反击卡再复战。`;
    } else {
      diagnosis = `实验结论：完成 5 回合高压脱敏测试。你稳稳扛住了「${scenario.name}」（Lv.${difficulty}）的全部连招，平均边界分为 ${avgScore}。薄弱点集中在「${vulnTactic}」阶段；下轮可尝试减少铺垫解释，直接抛出“权责范围与确认节点”。`;
    }
  }

  const counterCards = (scenario.scripts || []).map((s) => ({
    style:
      s.style ||
      (s.type === 'sharp_boundary'
        ? 'Sharp Boundary'
        : s.type === 'chaotic_humor'
        ? 'Chaotic Humor'
        : 'Diplomatic Tai-Chi'),
    line: s.line || s.content || '',
    why: s.why || '',
    type: s.type,
    title: s.title,
  }));

  // 严格符合 prompts/coach_agent.md 的原始 JSON 对象
  const coachOutput = {
    title_badge: titleBadge.name,
    diagnosis,
    overall_boundary_avg: avgScore,
    counter_cards: counterCards.map(({ style, line, why }) => ({ style, line, why })),
  };

  return {
    id: `mp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    scenarioId,
    scenarioName: scenario.name,
    scenarioEnName: scenario.enName,
    difficulty,
    lang,
    outcome,
    titleBadge,
    avgScore,
    finalVillainHp,
    finalUserMp,
    dominantStrategy,
    diagnosis,
    turns,
    counterCards,
    scripts: counterCards,
    coachOutput,
  };
}

function strategyLabelCN(key) {
  return {
    sharp_boundary: '硬核划界',
    chaotic_humor: '发疯幽默',
    diplomatic: '高情商太极',
    yielding: '退让妥协',
    emotional_outburst: '情绪上头',
  }[key] || '高情商太极';
}

function strategyLabelHK(key) {
  return {
    sharp_boundary: '硬核劃界',
    chaotic_humor: '發癲幽默',
    diplomatic: '高情商太極',
    yielding: '退讓妥協',
    emotional_outburst: '情緒上頭',
  }[key] || '高情商太極';
}
