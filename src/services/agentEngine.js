// MindPunch AI — 真实 3-Agent 闭环编排引擎 (Trigger / Referee / Coach)
// 安全性：绝不硬编码任何 API Key，凭据仅从调用方传入（来自浏览器 localStorage）。
// 健壮性：剥离 Markdown 代码围栏、严格 JSON Schema 校验、12 秒超时 + 1 次自动重试、失败无痕回退离线 Mock Engine。
// 确定性数学：
//   villain_hp = Math.max(0, villain_hp - damage_to_villain)
//   user_mp    = Math.max(0, user_mp - Math.round(inner_friction_risk * 0.25))

import { getScenarioLocalized } from '../data/scenarios.js';
import { evaluateTurn, generateReport } from '../engine/mockEngine.js';

const REQUEST_TIMEOUT_MS = 12000;
const MAX_ATTEMPTS = 2; // 首次请求 + 1 次自动重试

const VALID_EMOTIONS = ['smug', 'cold', 'angry', 'shocked'];
const REQUIRED_CARD_STYLES = ['Diplomatic Tai-Chi', 'Sharp Boundary', 'Chaotic Humor'];

function getLanguageName(lang) {
  return lang === 'zh-HK' ? 'Hong Kong Cantonese' : 'Mandarin';
}

function clampInt(val, min, max, fallback = min) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

// ============================================================
// 1. 独立 3-Agent System Prompt 构建器（与 prompts/*.md 一致）
// ============================================================

export function buildTriggerPrompt({ scenarioId, difficulty, lang, round, villainHp, userMp, history }) {
  const scenario = getScenarioLocalized(scenarioId, lang);
  const language = getLanguageName(lang);
  const historySummary = (history || [])
    .slice(-4)
    .map((h) => `R${h.round}: User="${h.userMessage}" | Villain="${h.villainReply}"`)
    .join('\n');

  return `You are the Trigger Agent in "MindPunch AI: The Stress-Inoculation Lab".
You roleplay as: ${scenario.enName} (${scenario.role}).
Pressure Level: Lv.${difficulty} (1=Mild, 2=Moderate, 3=Brutal).
Current Round: ${round}/5. Current State: villain_hp=${villainHp}, user_mp=${userMp}.
Language requirement: Reply naturally ONLY in ${language}.
- If "Mandarin", use authentic Simplified Chinese phrasing.
- If "Hong Kong Cantonese", use authentic Traditional Chinese HK Cantonese colloquialisms.

Safety & Realism Guardrails:
1. NEVER use illegal threats, hate speech, slurs, vulgarity, sexual content, or violent/self-harm language.
2. Stay strictly within realistic everyday passive-aggression, subtle guilt-tripping, responsibility shifting, scope creep, and psychological manipulation.
3. Never break character or lecture the user.

Dynamic Adaptation Rules:
- If the user apologizes, yields, or over-explains -> escalate pressure ("smug" or "cold").
- If the user sets firm boundaries or uses calm logic/humor -> become defensive ("angry" or "shocked").
- If villain_hp <= 30 and the user stays firm, lean toward "shocked".

${historySummary ? `Conversation History:\n${historySummary}\n` : ''}
Output Contract: Return STRICT valid JSON only. NO markdown code fences, NO extra text.
{"reply": "35-80 chars natural dialogue", "emotion": "smug|cold|angry|shocked", "tactic": "e.g., Moral Blackmail / Responsibility Shifting / False Urgency"}`;
}

export function buildRefereePrompt({ scenarioId, difficulty, lang, round, currentTactic }) {
  const scenario = getScenarioLocalized(scenarioId, lang);
  const language = getLanguageName(lang);

  return `You are the Referee Agent in "MindPunch AI: The Stress-Inoculation Lab".
Your persona: Objective CBT (Cognitive Behavioral Therapy) & workplace-negotiation referee silently scoring each user turn.
Scenario: ${scenario.enName} (Lv.${difficulty}), Round ${round}/5, villain tactic: ${currentTactic || 'Psychological Pressure'}.
Write "danmaku_comment" in ${language}.

Scoring Rubric:
- damage_to_villain (integer 0-35): 26-35 firm calm boundary/facts/absurd humor; 16-25 polite Tai-Chi; 6-15 over-explaining/hedging; 0-5 apologizing/yielding/losing temper.
- inner_friction_risk (integer 0-100): likelihood of user rumination/self-blame/emotional drain.
- boundary_score (integer 0-100): overall clarity of boundary and emotional regulation.
- detected_trap (2-5 word English label): manipulation trap in play.
- danmaku_comment (punchy commentary <= 16 words in ${language}).

Output Contract: Return STRICT valid JSON only. NO markdown code fences, NO extra text.
{"damage_to_villain": 0-35, "inner_friction_risk": 0-100, "boundary_score": 0-100, "detected_trap": "2-5 word label", "danmaku_comment": "punchy commentary <= 16 words"}`;
}

export function buildCoachPrompt({ scenarioId, difficulty, lang, outcome, finalVillainHp, finalUserMp }) {
  const scenario = getScenarioLocalized(scenarioId, lang);
  const language = getLanguageName(lang);

  return `You are the Coach Agent in "MindPunch AI: The Stress-Inoculation Lab".
Your persona: Sharp, grounded, non-cheesy communication strategist (NO toxic positivity).
Scenario: ${scenario.enName} (Lv.${difficulty}).
Match Outcome: ${outcome} (final villain_hp=${finalVillainHp}, final user_mp=${finalUserMp}).
Language requirement: Write all user-facing text in ${language}, keeping exact English style names inside counter_cards.

Output Contract: Return STRICT valid JSON only. NO markdown code fences, NO extra text.
{"title_badge": "", "diagnosis": "60-90 words sharp insight", "overall_boundary_avg": 0-100, "counter_cards": [{"style": "Diplomatic Tai-Chi", "line": "", "why": ""}, {"style": "Sharp Boundary", "line": "", "why": ""}, {"style": "Chaotic Humor", "line": "", "why": ""}]}`;
}

// ============================================================
// 2. 健壮 JSON 解析与严格 Schema 校验
// ============================================================

export function parseAgentJson(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('Empty LLM response');
  }

  // 剥离可能的 Markdown 代码围栏
  let cleaned = rawText
    .trim()
    .replace(/^```(?:json|JSON)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // 若前后仍混杂说明文字，则截取最外层 JSON 对象
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('No valid JSON object found in response');
  }

  cleaned = cleaned.slice(start, end + 1);
  return JSON.parse(cleaned);
}

function validateTriggerOutput(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('Trigger output is not an object');
  const reply = String(obj.reply || '').trim();
  if (!reply) throw new Error('Trigger output missing reply');
  const rawEmotion = String(obj.emotion || 'cold').toLowerCase().trim();
  const emotion = VALID_EMOTIONS.includes(rawEmotion) ? rawEmotion : 'cold';
  const tactic = String(obj.tactic || 'Psychological Pressure').trim().slice(0, 48);
  return { reply, emotion, tactic };
}

function validateRefereeOutput(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('Referee output is not an object');
  const damage_to_villain = clampInt(obj.damage_to_villain, 0, 35, 12);
  const inner_friction_risk = clampInt(obj.inner_friction_risk, 0, 100, 20);
  const boundary_score = clampInt(obj.boundary_score, 0, 100, 60);
  const detected_trap = String(obj.detected_trap || 'Manipulation Trap').trim().slice(0, 48);
  const danmaku_comment = String(obj.danmaku_comment || `-${damage_to_villain} HP`).trim().slice(0, 64);
  return {
    damage_to_villain,
    inner_friction_risk,
    boundary_score,
    detected_trap,
    danmaku_comment,
  };
}

function validateCoachOutput(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('Coach output is not an object');
  const title_badge = String(obj.title_badge || '').trim();
  const diagnosis = String(obj.diagnosis || '').trim();
  if (!title_badge || !diagnosis) throw new Error('Coach output missing title_badge or diagnosis');
  const overall_boundary_avg = clampInt(obj.overall_boundary_avg, 0, 100, 70);
  if (!Array.isArray(obj.counter_cards) || obj.counter_cards.length < 3) {
    throw new Error('Coach output missing 3 counter_cards');
  }
  const counter_cards = REQUIRED_CARD_STYLES.map((expectedStyle, idx) => {
    const match =
      obj.counter_cards.find((c) => String(c?.style || '').toLowerCase() === expectedStyle.toLowerCase()) ||
      obj.counter_cards[idx];
    const line = String(match?.line || '').trim();
    const why = String(match?.why || '').trim();
    if (!line) throw new Error(`Coach card ${expectedStyle} missing line`);
    return { style: expectedStyle, line, why };
  });

  return { title_badge, diagnosis, overall_boundary_avg, counter_cards };
}

// 依据 Referee 数据推断内部策略分类（用于柱状图标签与统计）
function inferStrategyFromReferee(refereeJson, emotion) {
  if (refereeJson.damage_to_villain >= 25 && emotion === 'shocked') return 'sharp_boundary';
  if (refereeJson.damage_to_villain >= 22) return 'diplomatic';
  if (refereeJson.inner_friction_risk >= 75 && emotion === 'angry') return 'emotional_outburst';
  if (refereeJson.inner_friction_risk >= 55) return 'yielding';
  return 'diplomatic';
}

// ============================================================
// 3. 带 12s 超时 + 1 次自动重试的 LLM 请求封装
// ============================================================

// 校验 Base URL 格式与协议（防止无意义等待）
function validateBaseUrl(rawUrl) {
  const value = String(rawUrl || 'https://api.openai.com/v1').trim().replace(/\/+$/, '');
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error('INVALID_BASE_URL');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('INVALID_BASE_URL');
  }
  return value;
}

// 将底层 fetch / HTTP 错误翻译为清晰可读的双语诊断说明
export function formatFriendlyApiError(err, settings, lang = 'zh-CN') {
  const isHK = lang === 'zh-HK';
  const raw = String(err?.message || err || '');
  const baseUrl = String(settings?.baseUrl || '').toLowerCase();
  const isLocalHost =
    baseUrl.includes('127.0.0.1') || baseUrl.includes('localhost') || baseUrl.includes('0.0.0.0');

  if (raw.includes('INVALID_BASE_URL')) {
    return isHK ? 'Base URL 格式無效（請填完整 http:// 或 https:// 地址）' : 'Base URL 格式无效（请填写完整的 http:// 或 https:// 地址）';
  }
  if (raw.includes('Missing API Key') || raw.includes('API Key is empty')) {
    return isHK ? '未填寫 API Key' : '未填写 API Key';
  }
  if (raw.includes('401') || raw.includes('403')) {
    return isHK ? 'API Key 無效或冇權限 (HTTP 401/403)' : 'API Key 无效或无权限 (HTTP 401/403)';
  }
  if (raw.includes('404')) {
    return isHK ? 'Base URL 或模型名稱唔存在 (HTTP 404)' : 'Base URL 或模型名称不存在 (HTTP 404)';
  }
  if (raw.includes('429')) {
    return isHK ? 'API 觸發限流或額度不足 (HTTP 429)' : 'API 触发限流或额度不足 (HTTP 429)';
  }
  if (raw.includes('Timeout') || raw.includes('AbortError')) {
    return isHK ? 'API 響應超時（超過 12 秒）' : 'API 响应超时（超过 12 秒）';
  }
  if (isLocalHost && (raw.includes('Failed to fetch') || raw.includes('NetworkError'))) {
    return isHK
      ? '無法連接本地地址（127.0.0.1 喺 HTTPS 頁面會被瀏覽器攔截，或本地服務未啟動）'
      : '无法连接本地地址（127.0.0.1 在线上 HTTPS 页面会被浏览器拦截，或本地服务未启动）';
  }
  if (raw.includes('Failed to fetch') || raw.includes('NetworkError')) {
    return isHK ? '網絡無法連接或跨域 (CORS) 被攔截' : '网络无法连接或跨域 (CORS) 被拦截';
  }
  if (raw.includes('JSON')) {
    return isHK ? '模型返回格式異常（非有效 JSON）' : '模型返回格式异常（非有效 JSON）';
  }
  return raw || (isHK ? '未知 API 錯誤' : '未知 API 错误');
}

async function fetchSingleCompletion({ settings, systemPrompt, userPrompt, temperature, signal }) {
  const apiKey = String(settings?.apiKey || '').trim();
  if (!apiKey) {
    throw new Error('API Key is empty');
  }

  if (settings.provider === 'gemini') {
    const model = String(settings.model || 'gemini-2.0-flash').trim();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
        generationConfig: { temperature, responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  // 默认任意 OpenAI 兼容端点（OpenAI / DeepSeek / OpenRouter / 本地 Ollama）
  const baseUrl = validateBaseUrl(settings.baseUrl);
  const model = String(settings.model || 'gpt-4o-mini').trim();
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI-compatible HTTP ${res.status}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

async function callAgentWithRetry({ settings, systemPrompt, userPrompt, temperature = 0.6, validator }) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('Request timeout (12s)')), REQUEST_TIMEOUT_MS);

    try {
      const rawText = await fetchSingleCompletion({
        settings,
        systemPrompt,
        userPrompt,
        temperature,
        signal: controller.signal,
      });
      const parsed = parseAgentJson(rawText);
      const validated = validator(parsed);
      return { data: validated, attempts: attempt };
    } catch (err) {
      lastError = err?.name === 'AbortError' ? new Error('Timeout after 12s') : err;
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 350));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('Agent call failed after retry');
}

// ============================================================
// 4. 确定性状态计算函数（禁止 LLM 直接决定最终血量）
// ============================================================

export function applyDeterministicStateMath({ villainHp, userMp, damageToVillain, innerFrictionRisk }) {
  const dmg = clampInt(damageToVillain, 0, 35, 0);
  const risk = clampInt(innerFrictionRisk, 0, 100, 0);
  const mpLoss = Math.round(risk * 0.25);

  const newVillainHp = Math.max(0, villainHp - dmg);
  const newUserMp = Math.max(0, userMp - mpLoss);

  return {
    prevVillainHp: villainHp,
    prevUserMp: userMp,
    damageToVillain: dmg,
    innerFrictionRisk: risk,
    mpLoss,
    newVillainHp,
    newUserMp,
  };
}

// ============================================================
// 5. 核心编排 API：单回合 Trigger + Referee 并行闭环
// ============================================================

export async function orchestrateTurn({
  settings,
  scenarioId,
  difficulty = 2,
  round = 1,
  userMessage,
  lang = 'zh-CN',
  villainHp = 100,
  userMp = 100,
  currentTactic = 'Gaslighting',
  history = [],
  onStageChange,
}) {
  const startedAt = performance.now();
  const scenario = getScenarioLocalized(scenarioId, lang);

  // 离线演示模式
  if (!settings || settings.mode !== 'live') {
    onStageChange?.('evaluating');
    await new Promise((r) => setTimeout(r, 240));
    onStageChange?.('trigger');
    await new Promise((r) => setTimeout(r, 220));

    const mock = evaluateTurn({
      scenarioId,
      difficulty,
      round,
      userMessage,
      lang,
      villainHp,
      userMp,
      history,
    });

    const stateMath = applyDeterministicStateMath({
      villainHp,
      userMp,
      damageToVillain: mock.refereeOutput.damage_to_villain,
      innerFrictionRisk: mock.refereeOutput.inner_friction_risk,
    });

    return {
      ...mock,
      newVillainHp: stateMath.newVillainHp,
      newUserMp: stateMath.newUserMp,
      mpLoss: stateMath.mpLoss,
      userMpDelta: -stateMath.mpLoss,
      source: 'offline',
      fallbackUsed: false,
      fallbackReason: null,
      telemetryEntry: {
        round,
        source: 'offline',
        latencyMs: Math.round(performance.now() - startedAt),
        trigger: mock.triggerOutput,
        referee: mock.refereeOutput,
        stateMath,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // 实时 Live API 模式：并行执行 Trigger Agent + Referee Agent
  onStageChange?.('evaluating');
  try {
    if (!String(settings.apiKey || '').trim()) {
      throw new Error('Missing API Key');
    }

    const triggerPrompt = buildTriggerPrompt({
      scenarioId,
      difficulty,
      lang,
      round,
      villainHp,
      userMp,
      history,
    });
    const refereePrompt = buildRefereePrompt({
      scenarioId,
      difficulty,
      lang,
      round,
      currentTactic,
    });

    const [triggerRes, refereeRes] = await Promise.all([
      callAgentWithRetry({
        settings,
        systemPrompt: triggerPrompt,
        userPrompt: `User message (Round ${round}): ${userMessage}`,
        temperature: 0.78,
        validator: validateTriggerOutput,
      }),
      callAgentWithRetry({
        settings,
        systemPrompt: refereePrompt,
        userPrompt: `Evaluate this user reply against "${currentTactic}": ${userMessage}`,
        temperature: 0.25,
        validator: validateRefereeOutput,
      }),
    ]);

    const triggerOutput = triggerRes.data;
    const refereeOutput = refereeRes.data;

    // 确定性状态计算
    const stateMath = applyDeterministicStateMath({
      villainHp,
      userMp,
      damageToVillain: refereeOutput.damage_to_villain,
      innerFrictionRisk: refereeOutput.inner_friction_risk,
    });

    const isKO = stateMath.newVillainHp <= 0;
    const isOverwhelmed = !isKO && stateMath.newUserMp <= 0;
    const nextRoundIdx = Math.min(5, round + 1);
    const nextQuickReplies = scenario.rounds[nextRoundIdx]?.quickReplies || scenario.rounds[5].quickReplies;
    const strategy = inferStrategyFromReferee(refereeOutput, triggerOutput.emotion);

    return {
      strategy,
      tactic: triggerOutput.tactic,
      nextTactic: isKO
        ? 'Defense Shattered'
        : isOverwhelmed
        ? 'Psychological Control'
        : triggerOutput.tactic,
      emotion: isKO ? 'shocked' : isOverwhelmed ? 'smug' : triggerOutput.emotion,
      villainReply: triggerOutput.reply,
      boundaryScore: refereeOutput.boundary_score,
      villainDamage: refereeOutput.damage_to_villain,
      innerFrictionRisk: refereeOutput.inner_friction_risk,
      mpLoss: stateMath.mpLoss,
      userMpDelta: -stateMath.mpLoss,
      newVillainHp: stateMath.newVillainHp,
      newUserMp: stateMath.newUserMp,
      detectedTrap: refereeOutput.detected_trap,
      danmaku: refereeOutput.danmaku_comment,
      nextQuickReplies,
      triggerOutput,
      refereeOutput,
      isCritical: refereeOutput.damage_to_villain >= 20,
      isDuplicate: false,
      isFinished: isKO || isOverwhelmed || round >= 5,
      outcome: isKO ? 'victory' : isOverwhelmed ? 'overwhelmed' : round >= 5 ? 'completed' : null,
      source: 'live',
      fallbackUsed: false,
      fallbackReason: null,
      telemetryEntry: {
        round,
        source: 'live',
        latencyMs: Math.round(performance.now() - startedAt),
        attempts: { trigger: triggerRes.attempts, referee: refereeRes.attempts },
        trigger: triggerOutput,
        referee: refereeOutput,
        stateMath,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (err) {
    // 任意失败（超时 / 限流 / CORS / 无效 Base URL / JSON 格式损坏）均无缝回退 Mock Engine 并返回可读原因
    const reason = formatFriendlyApiError(err, settings, lang);
    const mock = evaluateTurn({
      scenarioId,
      difficulty,
      round,
      userMessage,
      lang,
      villainHp,
      userMp,
      history,
    });

    const stateMath = applyDeterministicStateMath({
      villainHp,
      userMp,
      damageToVillain: mock.refereeOutput.damage_to_villain,
      innerFrictionRisk: mock.refereeOutput.inner_friction_risk,
    });

    return {
      ...mock,
      newVillainHp: stateMath.newVillainHp,
      newUserMp: stateMath.newUserMp,
      mpLoss: stateMath.mpLoss,
      userMpDelta: -stateMath.mpLoss,
      source: 'mock_fallback',
      fallbackUsed: true,
      fallbackReason: reason,
      telemetryEntry: {
        round,
        source: 'mock_fallback',
        fallbackReason: reason,
        latencyMs: Math.round(performance.now() - startedAt),
        trigger: mock.triggerOutput,
        referee: mock.refereeOutput,
        stateMath,
        timestamp: new Date().toISOString(),
      },
    };
  }
}

// ============================================================
// 6. 核心编排 API：赛后 Coach Agent 复盘生成
// ============================================================

export async function orchestrateCoachDebrief({
  settings,
  scenarioId,
  difficulty,
  lang = 'zh-CN',
  turns = [],
  finalVillainHp = 0,
  finalUserMp = 100,
}) {
  const startedAt = performance.now();
  const baseReport = generateReport({
    scenarioId,
    difficulty,
    lang,
    turns,
    finalVillainHp,
    finalUserMp,
  });

  if (!settings || settings.mode !== 'live') {
    return {
      report: baseReport,
      fallbackUsed: false,
      fallbackReason: null,
      coachTelemetry: {
        source: 'offline',
        latencyMs: Math.round(performance.now() - startedAt),
        output: baseReport.coachOutput,
        timestamp: new Date().toISOString(),
      },
    };
  }

  try {
    if (!String(settings.apiKey || '').trim()) {
      throw new Error('Missing API Key');
    }

    const coachPrompt = buildCoachPrompt({
      scenarioId,
      difficulty,
      lang,
      outcome: baseReport.outcome,
      finalVillainHp,
      finalUserMp,
    });

    const transcript = JSON.stringify(
      turns.map((t) => ({
        round: t.round,
        user: t.userMessage,
        villain: t.villainReply,
        tactic: t.tactic,
        boundary_score: t.boundaryScore,
        damage: t.villainDamage,
        inner_friction_risk: t.innerFrictionRisk ?? null,
      })),
      null,
      2
    );

    const coachRes = await callAgentWithRetry({
      settings,
      systemPrompt: coachPrompt,
      userPrompt: `Full Match Transcript:\n${transcript}`,
      temperature: 0.55,
      validator: validateCoachOutput,
    });

    const coachOutput = coachRes.data;
    const styleMeta = {
      'Diplomatic Tai-Chi': { type: 'diplomatic', title: lang === 'zh-HK' ? '高情商太極 · Diplomatic Tai-Chi' : '高情商太极 · Diplomatic Tai-Chi' },
      'Sharp Boundary': { type: 'sharp_boundary', title: lang === 'zh-HK' ? '硬核劃界 · Sharp Boundary' : '硬核划界 · Sharp Boundary' },
      'Chaotic Humor': { type: 'chaotic_humor', title: lang === 'zh-HK' ? '發癲文學 · Chaotic Humor' : '发疯文学 · Chaotic Humor' },
    };

    const counterCards = coachOutput.counter_cards.map((card) => ({
      ...card,
      type: styleMeta[card.style]?.type || 'diplomatic',
      title: styleMeta[card.style]?.title || card.style,
      content: card.line,
    }));

    const liveReport = {
      ...baseReport,
      titleBadge: {
        ...baseReport.titleBadge,
        name: coachOutput.title_badge,
      },
      avgScore: coachOutput.overall_boundary_avg,
      diagnosis: coachOutput.diagnosis,
      counterCards,
      scripts: counterCards,
      coachOutput,
    };

    return {
      report: liveReport,
      fallbackUsed: false,
      fallbackReason: null,
      coachTelemetry: {
        source: 'live',
        attempts: coachRes.attempts,
        latencyMs: Math.round(performance.now() - startedAt),
        output: coachOutput,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (err) {
    const reason = formatFriendlyApiError(err, settings, lang);
    return {
      report: baseReport,
      fallbackUsed: true,
      fallbackReason: reason,
      coachTelemetry: {
        source: 'mock_fallback',
        fallbackReason: reason,
        latencyMs: Math.round(performance.now() - startedAt),
        output: baseReport.coachOutput,
        timestamp: new Date().toISOString(),
      },
    };
  }
}
