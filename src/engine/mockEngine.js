// 离线多智能体模拟引擎 (Mock Engine v2)
// 核心升级：
// 1. 7 类精细意图识别（道歉/服从、反问/质疑、讲事实/摆证据、拒绝/划边界、幽默/发疯、情绪骂人、温和太极兜底）
// 2. 动态话题关键词锚点提取 + 原话核心短语引用，直接针对用户输入内容接话反击，避免“各说各话”
// 3. 严格对齐 3-Agent（Trigger / Referee / Coach）JSON Schema 与确定性血量/心态计算公式

import { getScenarioLocalized } from '../data/scenarios.js';

// ============================================================
// 1. 意图词典（覆盖普通话 / 香港粤语 / 英文）
// ============================================================

const INTENT_KEYWORDS = {
  apology_submit: [
    '对不起', '對唔住', '抱歉', '不好意思', '我错了', '我錯咗', '是我的错', '係我錯',
    '算了', '算啦', '好吧', '行吧', '得啦', '都可以', '都得', '随你', '隨你',
    '听你的', '聽你', '我改', '马上改', '即刻改', '今晚改', '这就改', '我这就',
    '通宵做', '熬夜改', '免费做', '免費做', '不要钱', '唔要錢', '我认', '我認',
    '没关系', '冇問題', '行行行', '好好好', '答应', '應承', '照做', '迁就',
    '委屈', '忍一忍', '是我不好', '我不够好', 'sorry', 'my bad', 'okay fine', 'whatever',
  ],
  question_challenge: [
    '为什么', '為甚麼', '點解', '凭什么', '憑咩', '凭啥', '合理吗', '合理咩',
    '依据', '依據', '根据', '根據', '谁拍板', '邊個拍板', '谁决定的', '邊個決定',
    '那你呢', '你呢', '怎么算', '點算', '有啥理由', '有咩理由', '你凭', '你憑',
    '请问凭', '难道', '難道', '怎么可能', '點可能', '哪来的', '邊度嚟', '谁规定',
    'why', 'how come', 'based on what',
  ],
  fact_evidence: [
    '合同', '合約', '条款', '條款', '记录', '紀錄', '聊天记录', '聊天紀錄',
    '邮件', 'email', '截图', '截圖', '飞书', '钉钉', '微信', 'whatsapp',
    '白纸黑字', '白紙黑字', '变更单', '變更單', 'cr', '审批', '批核', '时间线',
    '時間線', '数据', '數據', '劳动法', '勞工法', '证据', '證據', 'scope',
    '留痕', '留底', '书面', '書面', '签字', '簽名', '备案', '備案', '纪要', '紀要',
    '合同写', '合約寫', '法务', '法務', '律师', '律師', '仲裁', '报价单', '報價單',
    'contract', 'evidence', 'proof', 'record', 'written', 'policy', 'po',
  ],
  refuse_boundary: [
    '不行', '唔得', '不做', '唔做', '不能', '唔能', '拒绝', '拒絕', '不背锅', '唔背',
    '不背', '唔揹', '不接受', '唔接受', '没空', '冇空', '没时间', '冇時間',
    '不会', '唔會', '边界', '界线', '界線', '底线', '底線', '原则', '原則',
    '打住', '停一停', '停止', '别说了', '唔好再講', '加班费', '加班費', '补水', '補水',
    '调休', '補假', '加钱', '加錢', '预算', '預算', '优先级', '優先級', '延期', '推遲',
    '二选一', '二選一', '自己决定', '自己決定', '节奏', '節奏', '不想', '唔想',
    '别催', '唔好催', '不约', '唔約', '不嫁', '唔嫁', '不结', '唔結', '关你什么事', '關你咩事',
    '锁定', '鎖死', '等比例', '先确认', '先確認', 'boundar', 'no', 'refuse', "won't", "can't",
  ],
  humor_absurd: [
    '哈哈', '笑死', '发疯', '發癲', '内存', 'ram', '三倍', '十倍', '财神', '財神',
    '宇宙', '外星', '黑洞', '魔法', '发际线', '髮際線', '电竞', '電競', '养老院', '老人院',
    '下辈子', '下世', '彩票', '六合彩', '算命', '画饼', '畫餅', '大饼', '大餅',
    '收费模式', '收費模式', '脑子不够', '個腦唔夠', '升级', '升級', '补丁', '補丁',
    '航母', '竞业', '競業', '免催金牌', '定心丸', '正常黑', 'vip', '门票', '飛',
    '离谱', '離譜', '算法', 'iso', '掉头发', '脫髮', '秃', '禿', '烧香', '燒香',
    '拜堂', '出家', '猫狗', '養貓', '养猫', '单身贵族', '單身貴族', '精神状态',
    '顺便给我', '先给我加', 'lol', 'lmao', 'haha',
  ],
  profanity_anger: [
    '滚', '滾', '闭嘴', '收聲', '收皮', '神经病', '神經病', '傻逼', '傻b', '傻瓜',
    '笨蛋', '蠢', '有病', '烦死', '煩死', '去死', '妈的', '媽的', '草泥马', '卧槽',
    '我操', '屌', '扑街', '垃圾', '混蛋', '无耻', '無恥', '恶心', '噁心', '变态',
    '變態', '你算老几', '你算邊位', '找死', '骂人', '廢物', '废物', '白痴', '智障',
    '狗屎', 'fuck', 'shit', 'bitch', 'shut up', 'idiot', 'stupid', 'damn',
  ],
  diplomatic_taichi: [
    '理解', '明白', '谢谢', '多謝', '感谢', '感激', '辛苦', '珍惜', '信任', '合作',
    '长期', '長期', '质量', '質素', '稳稳', '穩穩', '一起', '同步', '方案', '计划', '計劃',
    '拆解', 'mvp', '一期', '二期', '排期', '核心', '心疼', '陪他们', '陪佢哋', '体检', '體檢',
    '旅游', '旅行', '开心', '開心', '身体', '身體', '健康', '敬您', '敬你', '茶',
    '口碑', '体验', '體驗', '沟通', '溝通', '顺利', '順利', '共赢', '雙贏', '推进', '推進',
    '请问', '請問', '建议', '建議', '觉得', '覺得', '好吗', '好唔好', '方便', '支持', '商量',
  ],
};

// ============================================================
// 2. 动态关键词/话题锚点定义（直接引用用户提到的词）
// ============================================================

const TOPIC_ANCHORS = [
  { key: 'overtime', words: ['加班费', '加班費', '加班', 'ot', '通宵', '熬夜', '下班', '放工', '周末', '週末', '假期', '补假', '補假', '调休'] },
  { key: 'contract', words: ['白纸黑字', '白紙黑字', '变更单', '變更單', '合同', '合約', '条款', '條款', '范围', '範圍', 'scope', '协议', '協議', '报价单', '報價單', 'cr'] },
  { key: 'evidence', words: ['聊天记录', '聊天紀錄', 'whatsapp', '邮件', 'email', '飞书', '钉钉', '微信', '截图', '截圖', '记录', '紀錄', '证据', '證據', '签字', '簽名', '留痕', '留底', '书面', '書面', '时间线', '時間線'] },
  { key: 'money', words: ['房贷', '供樓', '工资', '工資', '人工', '加薪', '涨工资', '加錢', '加钱', '预算', '預算', 'budget', '补水', '補水', '钱', '錢', '费用', '費用', '免费', '免費', '打折', '五折', '首付', '利是', '奖金', 'bonus'] },
  { key: 'busy', words: ['没时间', '冇時間', '没空', '冇空', '太忙', '好忙', '忙', '排期', '延期', '推遲', '赶不及', '趕唔切', '没精力', '冇精力'] },
  { key: 'age_marriage', words: ['年纪', '年紀', '年龄', '年齡', '还小', '仲細', '岁', '歲', '相亲', '相親', '催婚', '结婚', '結婚', '单身', '單身', '拍拖', '对象', '對象', '表姐', '表哥', '爸妈', '阿媽', '阿爸'] },
  { key: 'blame', words: ['不背锅', '唔背', '甩锅', '卸膊', '黑锅', '黒鍋', '鍋', '锅', '鑊', '责任', '責任', '不是我', '唔關我事', '怪我'] },
  { key: 'law_hr', words: ['劳动法', '勞工法', '法务', '法務', '律师', '律師', '仲裁', 'hr', '人事', '投诉', '投訴'] },
  { key: 'quit', words: ['辞职', '辭職', '离职', '離職', '不干了', '唔做', '换供应商', '換人', '跳槽', '转工', '轉工'] },
  { key: 'design_color', words: ['五彩斑斓', '五彩斑斕', '色卡', '色板', '黑洞', '纯黑', '純黑', '黑', '设计', '設計', '方案', '风格', '風格', '留白'] },
];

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
  let count = 0;
  for (const kw of list) {
    if (lower.includes(kw)) count += 1;
  }
  return count;
}

function isDuplicateMessage(msg, prevMessages) {
  const clean = msg.trim().toLowerCase();
  if (!clean) return false;
  return prevMessages.some((prev) => {
    const p = prev.trim().toLowerCase();
    return p === clean || (clean.length > 8 && p.includes(clean));
  });
}

// 从用户输入中提取最精准的话题锚点与原始命中词
function extractTopicAnchor(text) {
  const raw = text.trim();
  const lower = raw.toLowerCase();

  for (const group of TOPIC_ANCHORS) {
    // 按长度降序优先匹配更具体的词（如先匹配“加班费”再匹配“加班”）
    const sorted = [...group.words].sort((a, b) => b.length - a.length);
    for (const w of sorted) {
      const idx = lower.indexOf(w);
      if (idx !== -1) {
        return {
          key: group.key,
          matchedWord: raw.slice(idx, idx + w.length),
          allHits: sorted.filter((item) => lower.includes(item)).slice(0, 2),
        };
      }
    }
  }

  // 未命中预置词表时，提取干净的原话核心短语作为动态锚点
  const cleaned = raw
    .replace(/[，。！？!?,.；;：:“”"'（）()\[\]]+/g, ' ')
    .replace(/^(我觉得|我覺得|其实|其實|那个|那個|就是|然后|然後|老板|老細|二姨|甲方|你|我)+/g, '')
    .trim();

  if (cleaned.length >= 2) {
    const snippet = cleaned.slice(0, 8).trim();
    return { key: 'custom', matchedWord: snippet, allHits: [snippet] };
  }

  return { key: 'generic', matchedWord: '', allHits: [] };
}

// 7 类精细意图分类
function classifyIntent(text) {
  const raw = text.trim();
  const scores = {
    apology_submit: countMatches(raw, INTENT_KEYWORDS.apology_submit) * 1.55,
    question_challenge: countMatches(raw, INTENT_KEYWORDS.question_challenge) * 1.45,
    fact_evidence: countMatches(raw, INTENT_KEYWORDS.fact_evidence) * 1.5,
    refuse_boundary: countMatches(raw, INTENT_KEYWORDS.refuse_boundary) * 1.4,
    humor_absurd: countMatches(raw, INTENT_KEYWORDS.humor_absurd) * 1.6,
    profanity_anger: countMatches(raw, INTENT_KEYWORDS.profanity_anger) * 2.1,
    diplomatic_taichi: countMatches(raw, INTENT_KEYWORDS.diplomatic_taichi) * 1.15,
  };

  // 纯感叹号情绪爆发
  const exclamations = (raw.match(/[!！]/g) || []).length;
  if (exclamations >= 2 && raw.length <= 18 && scores.humor_absurd === 0) {
    scores.profanity_anger += 1.6;
  }

  // 若含明确粗口骂人词，优先判为情绪失控
  if (scores.profanity_anger >= 2.0) {
    return 'profanity_anger';
  }

  // 含问号且无道歉/幽默倾向时加权反问质疑
  if (/[?？]/.test(raw) && scores.apology_submit === 0 && scores.humor_absurd === 0) {
    scores.question_challenge += 1.1;
  }

  // 超短无力敷衍倾向道歉/服从
  if (raw.length <= 5 && scores.refuse_boundary === 0 && scores.humor_absurd === 0 && scores.profanity_anger === 0 && scores.question_challenge === 0) {
    scores.apology_submit += 1.5;
  }

  let best = 'diplomatic_taichi';
  let max = 0;
  for (const [k, v] of Object.entries(scores)) {
    if (v > max) {
      max = v;
      best = k;
    }
  }

  if (max === 0) {
    return raw.length >= 16 ? 'diplomatic_taichi' : 'apology_submit';
  }
  return best;
}

// 动态引用用户关键词与意图生成不割裂的反派回应
function composeDynamicVillainReply({ scenarioId, lang, intent, anchor, round, history }) {
  const isHK = lang === 'zh-HK';
  const kw = anchor.matchedWord || (isHK ? '呢樣嘢' : '这个说法');
  const prevReplies = new Set((history || []).map((h) => h.villainReply).filter(Boolean));

  const pickNonRepeat = (candidates) => {
    const fresh = candidates.filter((line) => !prevReplies.has(line));
    const pool = fresh.length > 0 ? fresh : candidates;
    return pool[(round + Math.floor(Math.random() * pool.length)) % pool.length];
  };

  // 普通话动态响应矩阵（按场景 × 意图 × 锚点词）
  const cn = {
    boss: {
      apology_submit: [
        `哼，你现在终于肯承认问题、说「${kw}」了？早这么配合不就完了。今晚把我的汇报页也顺手重做了吧。`,
        `行，既然你都主动表态要搞定「${kw}」了，那这次复盘纪要你就自己把责任认下来，我对大老板也有交代。`,
        `态度还算老实！光嘴上说「${kw}」不够，明天九点我要看到最终版，别提什么休息。`,
      ],
      question_challenge: [
        `你现在还敢反问我「${kw}」？我在公司待了这么多年，需要跟你逐条解释吗？先去把活干完再谈！`,
        `怎么，跟我咬文嚼字质疑「${kw}」了？大老板只看结果不听你辩解，你别把聪明用错地方。`,
        `问这么多「${kw}」干嘛？你拿工资是来解决问题的，不是来给我出选择题的！`,
      ],
      fact_evidence: [
        `……等一下，你连「${kw}」都留着？行啊，平时看着挺老实，一到关键时刻跟我玩留痕这套是吧！`,
        `别、别动不动就把「${kw}」甩群里！当初那句话我也是急着推进项目，你非要跟我算这么细？`,
        `行行行，算你狠，把「${kw}」都搬出来了！但我告诉你，职场不是只靠证据说话，也得讲点人情！`,
      ],
      refuse_boundary: [
        `哟，跟我谈起「${kw}」划界限了？别人都在抢着表现，就你天天把底线挂嘴边，晋升你别惦记了！`,
        `你一句「${kw}」就把我顶回来了？我好心给你锻炼机会，你倒是把门关得比保险柜还严！`,
        `行，你不接这活、拿「${kw}」当挡箭牌是吧？那我记下了，年底评估咱们再好好聊！`,
      ],
      humor_absurd: [
        `……你刚跟我扯什么「${kw}」？我耳朵都听懵了！少给我演脱口秀，说正经的这版谁来改！`,
        `停停停！别拿「${kw}」这种抽象梗糊弄我，我脑壳嗡嗡响——到底今晚能不能交出来？`,
        `你这精神状态挺超前啊，还「${kw}」？行吧，算我接不住你这个脑洞，明天按正常节奏弄总行了吧！`,
      ],
      profanity_anger: [
        `哟呵，说你两句就急眼飙脏话了？连「${kw}」都喊出来了，一点情绪管理都没有，正好让我抓着把柄！`,
        `你看看你这副样子，还敢冲我拍桌子？骂「${kw}」能解决项目延期吗？HR 那边可都看着呢！`,
        `急了？你越失控就越显得理亏！把「${kw}」那股狠劲省下来去把方案重做吧！`,
      ],
      diplomatic_taichi: [
        `你这套「${kw}」说得倒是滴水不漏，听着挺顾全大局，可嘴上客气没用，今晚到底顶不顶得上？`,
        `少跟我打太极绕「${kw}」了！态度稳归稳，但我只问你一句：这事儿明天早上给不给得出？`,
      ],
    },
    relative: {
      apology_submit: [
        `我就知道你嘴硬心软，这不还是认了「${kw}」嘛！把微信号发二姨，这周六就去见一面！`,
        `肯低头就对了！你早点把「${kw}」听进去，爸妈也不至于天天替你愁得睡不着。`,
        `乖，别跟二姨客气了，既然说到「${kw}」这份上，明天下午我直接拉个相亲群！`,
      ],
      question_challenge: [
        `哎呀你这孩子，怎么还顶嘴反问「${kw}」呢？二姨活了大半辈子，吃的盐比你吃的米还多！`,
        `你还问「${kw}」？你看看人家表姐、隔壁小王，谁像你一样跟长辈讲这么多大道理！`,
        `别拿「${kw}」来堵我嘴！我是为你好才多问两句，怎么搞得像二姨害你一样？`,
      ],
      fact_evidence: [
        `咳咳……你别突然跟我摆什么「${kw}」呀！过年吃顿饭你搞得像在公司开审讯会似的！`,
        `行行行，你还有「${kw}」给你撑腰！现在的年轻人呀，聊个终身大事还要看数据报表……`,
        `好好好，别念「${kw}」了，一桌亲戚都看着呢，我倒像成反派了！`,
      ],
      refuse_boundary: [
        `哟，跟我摆起「${kw}」划清界限了？翅膀硬了连长辈关心都嫌烦，以后年纪大了别后悔今天没听劝！`,
        `一句「${kw}」就把二姨打发了？我好心好意替你牵线，你不领情就算了，还给我脸色看？`,
        `哼，又是「${kw}」！我看你就是挑三拣四，拖到最后好对象全被别人挑光了！`,
      ],
      humor_absurd: [
        `你这孩子胡说什么「${kw}」呢！大过年的快呸呸呸，整桌亲戚都被你逗懵了！`,
        `停停停！再跟我扯「${kw}」我血压都要飙上去了，真拿你这张嘴没办法！`,
        `哎哟我去，还「${kw}」？二姨的 CPU 都被你绕烧了，赶紧夹菜吃饭行不行！`,
      ],
      profanity_anger: [
        `哎哟大家快看看，我说一句就急眼了，连「${kw}」都骂出口！真是好心当驴肝肺，白疼你了！`,
        `怎么还冲长辈发火呢？一提到「${kw}」就炸毛，是不是被我说中痛处心虚了？`,
        `你这么大脾气，哪个好人家敢要你？再喊「${kw}」我明天就找你爸妈评理去！`,
      ],
      diplomatic_taichi: [
        `你话绕得真好听，一直提「${kw}」，可感情这事光靠嘴上规划顶什么用，还是得去见见面！`,
        `少给二姨画大饼扯「${kw}」了，我现在只问你一句：这周末到底空不空得出两小时？`,
      ],
    },
    client: {
      apology_submit: [
        `我就知道你们专业配合！既然你都点头说「${kw}」了，那顺便把二期功能也免费打包一起做了吧！`,
        `早这么爽快说「${kw}」不就好了？预算就按减半算，明天早上八点记得给我发三版初稿！`,
        `太好了！有你这句「${kw}」我就放心了，新加的五个弹窗页面也算原价里哈。`,
      ],
      question_challenge: [
        `你还反过来质问我「${kw}」？我是甲方还是你是甲方？怎么别人家供应商都能搞定，就你事儿多！`,
        `少拿「${kw}」来问我！我们要的是那种“震撼但低调”的感觉，懂不懂商业思维？`,
        `你问「${kw}」有意思吗？合作要讲诚意，预算砍一半是因为考验你们团队的潜力！`,
      ],
      fact_evidence: [
        `行、行吧，别把「${kw}」拍我脸上行不行！我又没说不认账，就是想看你们能不能灵活通融一下……`,
        `……怎么每次都跟我搬「${kw}」啊？搞得我像在欺负乙方似的，先按原版锁死总行了吧！`,
        `好嘛，连「${kw}」都准备好了，算你们风控严密！预算先维持，别再给我发变更函了！`,
      ],
      refuse_boundary: [
        `怎么什么都要谈「${kw}」？咱们不是长期战略合作吗！这次帮我省点，下个百万级大单全给你们！`,
        `一句「${kw}」就想把我拒之门外？信不信我明天就换供应商，还在行业群里说你们很难沟通！`,
        `你拿「${kw}」卡死需求，还想不想赚我们公司的钱了？再想想办法，明天我就要结果！`,
      ],
      humor_absurd: [
        `……等一下，什么叫「${kw}」？你别跟我讲相声！虽然挺好笑，但老板那关我还是过不去啊！`,
        `别再扯「${kw}」了，我刚喝的水差点喷屏幕上！行啦，那个离谱需求我收回去一半还不行吗！`,
        `你这乙方精神状态太超前了，连「${kw}」都能编出来！给正常方案，别整活了！`,
      ],
      profanity_anger: [
        `好啊，这就是你们乙方的服务态度？连「${kw}」都骂出来了，明天我就截屏找你们老板要求退定金！`,
        `急什么呀，一谈需求就崩溃爆粗？你骂「${kw}」就能证明你们交付合格了吗？`,
        `行，截图我已经保存了！你们这么情绪化，我看后续尾款也不用急着结算了！`,
      ],
      diplomatic_taichi: [
        `道理你讲了一堆「${kw}」，听着都对，但老板明天就要看效果！你们到底能不能帮我先顶过去？`,
        `别光跟我温和地扯「${kw}」啦，给个准话：减半预算能保住多少功能？`,
      ],
    },
  };

  // 香港粤语动态响应矩阵（地道港式职场/家庭口语）
  const hk = {
    boss: {
      apology_submit: [
        `哼，依家終於肯認低威講「${kw}」喇？早啲咁配合咪大家都唔使煩囉，今晚順便執埋我嗰份 Deck 啦。`,
        `既然你都肯講「${kw}」應承咗，份 Review 報告你就主動認咗佢，等我好向大老細交差。`,
        `態度總算似返個人樣！唔好淨係得把口講「${kw}」，聽朝九點準時畀到定稿我先算數。`,
      ],
      question_challenge: [
        `嘩，你依家仲敢反問我「${kw}」？我食鹽多過你食米，洗唔洗逐樣向你交代呀？做掂佢先啦！`,
        `學識同我咬文嚼字質疑「${kw}」喇？大老細只係睇結果，唔會聽你慢慢講道理㗎！`,
        `問咁多「${kw}」做乜？公司出糧請你返嚟係拆彈，唔係叫你返嚟開庭盤問老細㗎！`,
      ],
      fact_evidence: [
        `……等陣，你連「${kw}」都留晒底？平時靜靜雞，一到關鍵位就同我玩白紙黑字係咪！`,
        `唔、唔好成日將「${kw}」擺上檯面 CC 晒全組人啦！當初都係趕進度，有必要計到咁盡咩？`,
        `算你狠，連「${kw}」都搬埋出嚟！不過記住呀，打工除咗睇證據，都要識做人㗎！`,
      ],
      refuse_boundary: [
        `嘩，拎「${kw}」同我劃界線喇？人哋拼命嘅時候你同我唔好咁計較，升職加薪唔好諗住我幫你呀！`,
        `一句「${kw}」就想卸走隻鑊？我好心畀機會你表現，你企得仲硬過防火牆！`,
        `得，你唔肯接仲搬「${kw}」做擋箭牌係嘛？我記低咗喇，年底 Appraisal 再慢慢同你傾！`,
      ],
      humor_absurd: [
        `……你頭先噏乜「${kw}」？我個腦即刻 Load 唔切呀！唔好同我棟篤笑，到底邊個改先！`,
        `停呀！唔好再用「${kw}」呢啲抽離比喻窒我，我頭都痛埋，聽日正常交貨得唔得呀！`,
        `你個打工仔精神狀態真係超前，連「${kw}」都講得出口……算我接唔住你招，今晚唔強制 OT 啦！`,
      ],
      profanity_anger: [
        `嘩，話你兩句就火遮眼爆粗喇？連「${kw}」都鬧埋，一啲專業精神都冇，正好捉到你把柄！`,
        `睇下你咩態度，仲敢衝住我發脾氣？鬧「${kw}」可以令個 Project 準時交貨咩？搵 HR 傾呀！`,
        `急喇？愈情緒失控就愈顯得你理虧！留返「${kw}」啲氣力今晚重做份 Plan 啦！`,
      ],
      diplomatic_taichi: [
        `把口繞得幾靚喎，講晒「${kw}」，聽落好似顧全大局，但今晚到底頂唔頂得上先？`,
        `唔好同我打太極扯「${kw}」喇！我淨係問你一句，聽朝九點係咪交到貨？`,
      ],
    },
    relative: {
      apology_submit: [
        `我就知你心入面都急，呢不就認咗「${kw}」囉！快啲畀個 WhatsApp 二姨，下星期六約飲茶！`,
        `肯聽長輩勸就啱啦！你早啲諗通「${kw}」，阿爸阿媽都唔使晚晚擔心到訓唔著。`,
        `乖，唔好再同二姨客氣，既然講到「${kw}」，陣間我即刻拉你入個相親 Group！`,
      ],
      question_challenge: [
        `哎呀你呢個細路，仲敢頂嘴反問「${kw}」？你睇人哋隔離陳師奶個仔，邊似你咁多藉口！`,
        `又問「${kw}」？二姨都係為你好先多口問句啫，唔通我會害你咩？`,
        `唔好拎「${kw}」嚟窒住我啦！成檯親戚聽住，你咁拗點得呀？`,
      ],
      fact_evidence: [
        `咳咳……過年食餐飯咋，唔好突然同我講咩「${kw}」呀，搞到好似喺公司開會咁！`,
        `好啦好啦，原來你連「${kw}」都準備好！依家後生仔拍拖都要講證據計回報率……`,
        `停手呀，唔好再提「${kw}」喇，講到二姨好似個大反派咁，快啲夾餸食飯啦！`,
      ],
      refuse_boundary: [
        `嘩，拎「${kw}」嚟同二姨劃清界線？大個咗連長輩關心都嫌煩，遲啲你唔好後悔今日唔聽勸！`,
        `一句「${kw}」就打發我？我好心幫你介紹，唔好咁計較啦，去飲杯茶蝕底咩？`,
        `哼，又係「${kw}」！你睇人哋表姐第二胎都讀幼稚園，你再拖落去邊有好嘢剩呀！`,
      ],
      humor_absurd: [
        `你講乜鬼嘢「${kw}」呀！大過年大吉利是，成檯親戚畀你笑到噴飯喇！`,
        `停呀！唔好再講「${kw}」喇，激到我血壓都升埋，真係拗唔贏你把口！`,
        `哎呀仲「${kw}」？二姨個腦轉唔切喇，唔好講啦，快啲食飯！`,
      ],
      profanity_anger: [
        `哎呀大家快啲睇，問一句就發脾氣鬧「${kw}」喇！真係好心當驢肝肺，白錫你咁多年！`,
        `做咩衝住長輩大聲夾惡呀？一講「${kw}」就爆，係咪畀我講中咗心事？`,
        `脾氣咁燥，邊個敢同你過人世呀？再講「${kw}」我陣間同你阿媽投訴！`,
      ],
      diplomatic_taichi: [
        `講就好聽，成口「${kw}」，但感情邊有得靠個口計劃㗎，去見一面先算啦！`,
        `唔好再同二姨耍太極講「${kw}」喇，我只問你呢個週末抽唔抽到兩個鐘飲茶？`,
      ],
    },
    client: {
      apology_submit: [
        `我就知你哋乙方夠配合！既然你都話「${kw}」得，咁順便免費幫我整埋二期嗰三個頁面啦！`,
        `早啲咁爽快應承「${kw}」咪好囉！Budget 照砍一半，聽朝八點我要見到三版 Draft！`,
        `掂喇！有你呢句「${kw}」我就安心，聽日多加個 Popup 同 App 版都計返原價啦。`,
      ],
      question_challenge: [
        `嘩，你反過嚟質詢我「${kw}」？我畀錢定你畀錢呀？出面大把 Vendor 肯做，係你哋多要求！`,
        `唔好問我「${kw}」啦！我要嗰種「低調得嚟又震撼」嘅感覺，你哋做唔做到先？`,
        `拗「${kw}」有咩意義？做生意要睇長線，唔好咁計較呢單減價啦！`,
      ],
      fact_evidence: [
        `好啦好啦，唔好再拎「${kw}」篤住我啦！我都冇話唔認數，淨係想問下有冇得通融少少啫……`,
        `……次次都搬「${kw}」出嚟，搞到我好似恰緊你哋咁！照返原合約 Scope 鎖死囉！`,
        `服咗你哋，連「${kw}」都留晒底！我即刻叫 Finance 睇返數，唔好再出變更函嚇我！`,
      ],
      refuse_boundary: [
        `點解樣樣都要講「${kw}」？我哋係長期戰略夥伴㗎嘛！今次蝕少少，下個大單唔會臨尾轉軚㗎！`,
        `一句「${kw}」就擋我門外？信唔信聽日我就換 Vendor 再上網唱衰你哋難溝通！`,
        `拎「${kw}」卡住我，仲想唔想做我哋生意？快啲諗掂個方法，聽日我要睇結果！`,
      ],
      humor_absurd: [
        `……等陣，咩叫「${kw}」呀？雖然真係幾好笑，但我點向大老細交代呀！`,
        `唔好再講「${kw}」喇，我飲緊水差啲噴落個 Mon 度！好啦，個需求我收返一半得未！`,
        `你個設計師真係鬼馬，連「${kw}」都諗得到！畀返兩版正常少少嘅我揀啦！`,
      ],
      profanity_anger: [
        `好呀，呢啲就係你哋嘅服務態度？連「${kw}」都鬧出口，聽日我就 Cap 圖搵你哋老細退訂！`,
        `咁激動做乜呀？鬧「${kw}」就可以當自己交咗貨咩？`,
        `好，我錄低晒喇！你哋咁情緒化，啲尾數唔洗急住找住啦！`,
      ],
      diplomatic_taichi: [
        `你講晒「${kw}」係幾有道理，但老細聽日就要睇野！可唔可以先幫我頂一頂過咗呢關先？`,
        `唔好淨係咁客氣講「${kw}」，直接覆我一句：減半 Budget 保到幾多核心功能？`,
      ],
    },
  };

  const bank = isHK ? hk : cn;
  const scenarioBank = bank[scenarioId] || bank.boss;
  const list = scenarioBank[intent] || scenarioBank.diplomatic_taichi;
  return pickNonRepeat(list);
}

// 生成动态融合意图与关键词锚点的裁判弹幕
function buildDynamicDanmaku({ intent, anchor, damage, lang, duplicate, isKO }) {
  const isHK = lang === 'zh-HK';
  const tag = anchor.matchedWord ? `「${anchor.matchedWord}」` : '';

  if (isKO) {
    return isHK
      ? `KO 絕殺！${tag}直接擊穿反派防線 -${damage} HP`
      : `KO 绝杀！${tag}直接击穿反派防线 -${damage} HP`;
  }

  if (duplicate) {
    return isHK ? `重複出招威力減半！試下換個論點` : `重复话术威力衰减！换个切角反击`;
  }

  const mapCN = {
    fact_evidence: `甩出${tag || '关键证据'}！逻辑锁死暴击 -${damage} HP`,
    refuse_boundary: `${tag || '边界'}划得干脆！反派被迫破防 -${damage} HP`,
    humor_absurd: `神级荒诞${tag}！反派 CPU 干烧 -${damage} HP`,
    question_challenge: `犀利反问${tag}！拿回对话主导权 -${damage} HP`,
    diplomatic_taichi: `稳健太极${tag}！情绪极稳不接锅 -${damage} HP`,
    apology_submit: `警报！低头顺从${tag}会助长施压`,
    profanity_anger: `上头失控${tag}！正中对方激将法`,
  };

  const mapHK = {
    fact_evidence: `搬出${tag || '白紙黑字'}！直接爆擊反派 -${damage} HP`,
    refuse_boundary: `${tag || '界線'}企得好硬！反派頂唔順 -${damage} HP`,
    humor_absurd: `發癲神技${tag}！反派個腦燒咗 -${damage} HP`,
    question_challenge: `靚反問${tag}！搶返晒主導權 -${damage} HP`,
    diplomatic_taichi: `高情商太極${tag}！唔失禮又企穩 -${damage} HP`,
    apology_submit: `警報！認低威講${tag}會畀佢食住上`,
    profanity_anger: `火遮眼${tag}！正中反派激將法`,
  };

  const chosen = (isHK ? mapHK : mapCN)[intent];
  return chosen || (isHK ? `回合結算 -${damage} HP` : `回合结算 -${damage} HP`);
}

function clampInt(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(val) || 0)));
}

// ============================================================
// 3. 单回合评估主入口（Trigger + Referee 严格 JSON Schema）
// ============================================================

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
  const intent = classifyIntent(userMessage);
  const anchor = extractTopicAnchor(userMessage);

  // 不同意图对应明显区隔的评分、伤害、内耗风险与反派情绪
  const intentProfiles = {
    fact_evidence: { score: 90, dmg: 31, risk: 6, emotion: 'shocked' },
    refuse_boundary: { score: 85, dmg: 27, risk: 10, emotion: 'angry' },
    humor_absurd: { score: 84, dmg: 26, risk: 6, emotion: 'shocked' },
    question_challenge: { score: 75, dmg: 21, risk: 18, emotion: 'cold' },
    diplomatic_taichi: { score: 71, dmg: 18, risk: 16, emotion: 'cold' },
    apology_submit: { score: 28, dmg: 4, risk: 82, emotion: 'smug' },
    profanity_anger: { score: 24, dmg: 8, risk: 88, emotion: 'angry' },
  };

  const prof = intentProfiles[intent] || intentProfiles.diplomatic_taichi;
  const trimmedLen = userMessage.trim().length;
  const lengthBonus = trimmedLen >= 22 ? 5 : trimmedLen >= 10 ? 2 : -4;
  const jitter = Math.floor(Math.random() * 5) - 2;

  const dmgDiffMult = difficulty === 1 ? 1.15 : difficulty === 3 ? 0.88 : 1.0;
  const riskDiffMult = difficulty === 1 ? 0.78 : difficulty === 3 ? 1.2 : 1.0;

  let boundaryScore = clampInt(prof.score + lengthBonus + jitter, 10, 99);
  let damageToVillain = clampInt((prof.dmg + (lengthBonus > 0 ? 2 : 0)) * dmgDiffMult + jitter, 0, 35);
  let innerFrictionRisk = clampInt(prof.risk * riskDiffMult + jitter, 0, 100);

  if (duplicate) {
    boundaryScore = clampInt(boundaryScore * 0.55, 12, 60);
    damageToVillain = clampInt(damageToVillain * 0.45, 2, 14);
    innerFrictionRisk = clampInt(Math.max(innerFrictionRisk, 52), 0, 100);
  }

  // 确定性状态计算公式
  const newVillainHp = Math.max(0, villainHp - damageToVillain);
  const mpLoss = Math.round(innerFrictionRisk * 0.25);
  const newUserMp = Math.max(0, userMp - mpLoss);

  // 情绪状态判定（保证不同意图有明显表情反馈）
  let emotion = prof.emotion;
  if (intent === 'refuse_boundary' && damageToVillain >= 26) {
    emotion = 'shocked';
  }
  if (intent === 'profanity_anger' && Math.random() < 0.4) {
    emotion = 'smug';
  }
  if (intent === 'question_challenge' && newVillainHp <= 55) {
    emotion = 'angry';
  }
  if (newVillainHp <= 0) {
    emotion = 'shocked';
  } else if (newUserMp <= 0) {
    emotion = 'smug';
  }

  const isKO = newVillainHp <= 0;
  const isOverwhelmed = !isKO && newUserMp <= 0;

  let villainReply = composeDynamicVillainReply({
    scenarioId,
    lang,
    intent,
    anchor,
    round: clampedRound,
    history,
  });

  if (isKO) {
    const kwNote = anchor.matchedWord
      ? lang === 'zh-HK'
        ? `你連「${anchor.matchedWord}」都攞埋出嚟，我真係服咗你……`
        : `你连「${anchor.matchedWord}」都搬出来了，我真是服了……`
      : '';
    villainReply = `${kwNote}${scenario.koLine}`;
  } else if (isOverwhelmed) {
    villainReply = scenario.winSmugLine;
  }

  const detectedTrap = TRAP_MAP[roundData.tactic] || `${roundData.tactic} Trap`;
  const danmakuComment = buildDynamicDanmaku({
    intent,
    anchor,
    damage: damageToVillain,
    lang,
    duplicate,
    isKO,
  });

  const nextRoundIdx = Math.min(5, clampedRound + 1);
  const nextQuickReplies = scenario.rounds[nextRoundIdx]?.quickReplies || roundData.quickReplies;
  const nextTactic = isKO
    ? 'Defense Shattered'
    : isOverwhelmed
    ? 'Psychological Control'
    : scenario.rounds[nextRoundIdx]?.tactic || roundData.tactic;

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
    strategy: intent,
    intent,
    topicAnchor: anchor.matchedWord || null,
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

// ============================================================
// 4. 赛后 Coach Agent 复盘生成
// ============================================================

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
    const k = turn.strategy || turn.intent || 'diplomatic_taichi';
    counts[k] = (counts[k] || 0) + 1;
  }
  const dominantStrategy = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'diplomatic_taichi';

  const worstTurn = [...turns].sort((a, b) => (a.boundaryScore || 0) - (b.boundaryScore || 0))[0];
  const vulnTactic = worstTurn?.tactic || 'Emotional Blackmail';

  let titleBadge;
  if (outcome === 'victory' && (dominantStrategy === 'humor_absurd' || dominantStrategy === 'chaotic_humor')) {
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
      diagnosis = `實驗結論：完成 5 回合抗壓耐受測試。你成功頂住「${scenario.name}」（Lv.${difficulty}）連環招數，取得 ${avgScore} 分。弱點出現於「${vulnTactic}」回合；下次可以更大膽縮短解釋篇幅，直接用「講事實擺證據 / 硬核劃界」反手定規則。`;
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
    fact_evidence: '讲事实摆证据',
    refuse_boundary: '拒绝划边界',
    humor_absurd: '幽默发疯反杀',
    question_challenge: '反问质疑',
    diplomatic_taichi: '高情商太极',
    apology_submit: '道歉服从',
    profanity_anger: '情绪骂人',
    sharp_boundary: '硬核划界',
    chaotic_humor: '发疯幽默',
    diplomatic: '高情商太极',
    yielding: '退让妥协',
    emotional_outburst: '情绪上头',
  }[key] || '高情商太极';
}

function strategyLabelHK(key) {
  return {
    fact_evidence: '講事實擺證據',
    refuse_boundary: '拒絕劃界',
    humor_absurd: '幽默發癲反殺',
    question_challenge: '反問質疑',
    diplomatic_taichi: '高情商太極',
    apology_submit: '道歉服從',
    profanity_anger: '情緒鬧人',
    sharp_boundary: '硬核劃界',
    chaotic_humor: '發癲幽默',
    diplomatic: '高情商太極',
    yielding: '退讓妥協',
    emotional_outburst: '情緒上頭',
  }[key] || '高情商太極';
}
