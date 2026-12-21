# Dify / Coze 3-Agent 闭环工作流复现指南

本文档说明如何在 **Dify**（Workflow / Chatflow）或 **Coze**（Workflow）中，1:1 复现 **MindPunch AI: The Stress-Inoculation Lab** 的三智能体闭环架构。

## 整体拓扑图

```mermaid
flowchart TD
    Start["Start Node: scenario, language, difficulty, round, villain_hp, user_mp, user_input, history"]
    Trigger["LLM Node: Trigger Agent (prompts/trigger_agent.md)"]
    Referee["LLM Node: Referee Agent (prompts/referee_agent.md)"]
    Code["Code Node: Deterministic State Math"]
    Check{"IF/ELSE: villain_hp <= 0 OR user_mp <= 0 OR round >= 5?"}
    Continue["End Node (Turn Response): trigger_json + referee_json + new_state"]
    Coach["LLM Node: Coach Agent (prompts/coach_agent.md)"]
    Debrief["End Node (Match Debrief): trigger_json + referee_json + coach_json + outcome"]

    Start --> Trigger
    Start --> Referee
    Trigger --> Code
    Referee --> Code
    Code --> Check
    Check -->|No| Continue
    Check -->|Yes| Coach
    Coach --> Debrief
```

## 1. 输入变量配置（Start Node）

| 变量名 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `scenario` | String | 是 | `Blame-Shifting Boss` / `Matchmaking Relative` / `Impossible Client` |
| `language` | String | 是 | `Mandarin` / `Hong Kong Cantonese` |
| `difficulty` | Number | 是 | `1` / `2` / `3` |
| `round` | Number | 是 | 当前回合 `1..5` |
| `villain_hp` | Number | 是 | 当前反派血量 `0..100` |
| `user_mp` | Number | 是 | 当前用户心态值 `0..100` |
| `user_input` | String | 是 | 用户本回合输入文本 |
| `history` | String | 否 | 历史对话摘要 JSON 字符串 |

## 2. 并行双智能体节点配置

- **Trigger Agent 节点**
  - 复制 [`prompts/trigger_agent.md`](./trigger_agent.md) 中的 System Prompt。
  - 模型建议：`gpt-4o-mini` / `deepseek-chat` / `gemini-2.0-flash`（`temperature: 0.75`）。
  - 在 Dify 中开启 **Structured Output** 或设置 `response_format: json_object`；在 Coze 中设置输出类型为 JSON 对象，字段：`reply`, `emotion`, `tactic`。
- **Referee Agent 节点**
  - 复制 [`prompts/referee_agent.md`](./referee_agent.md) 中的 System Prompt。
  - 模型建议：`temperature: 0.25`（保证评分稳定性与客观性）。
  - 输出字段：`damage_to_villain`, `inner_friction_risk`, `boundary_score`, `detected_trap`, `danmaku_comment`。

> 并行执行可显著降低单回合端到端延迟，与前端 `src/services/agentEngine.js` 中的 `Promise.allSettled` 并行编排保持完全一致。

## 3. Code 节点：确定性状态机公式（Python 示例）

永远不要让 LLM 直接心算血条——使用确定性 Code 节点保证数值 100% 可复现、不可越界：

```python
import json, re

def strip_fences(raw: str) -> str:
    text = (raw or "").strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.I)
    text = re.sub(r"\s*```$", "", text)
    s, e = text.find("{"), text.rfind("}")
    if s == -1 or e == -1:
        raise ValueError("No JSON object found")
    return text[s:e + 1]

def main(trigger_raw: str, referee_raw: str, villain_hp: int, user_mp: int, round_num: int):
    trigger = json.loads(strip_fences(trigger_raw))
    referee = json.loads(strip_fences(referee_raw))

    dmg = max(0, min(35, int(round(float(referee.get("damage_to_villain", 10))))))
    risk = max(0, min(100, int(round(float(referee.get("inner_friction_risk", 20))))))
    b_score = max(0, min(100, int(round(float(referee.get("boundary_score", 60))))))

    new_villain_hp = max(0, int(villain_hp) - dmg)
    mp_loss = int(round(risk * 0.25))
    new_user_mp = max(0, int(user_mp) - mp_loss)

    is_finished = new_villain_hp <= 0 or new_user_mp <= 0 or int(round_num) >= 5
    outcome = "victory" if new_villain_hp <= 0 else ("overwhelmed" if new_user_mp <= 0 else ("completed" if int(round_num) >= 5 else "ongoing"))

    return {
        "new_villain_hp": new_villain_hp,
        "new_user_mp": new_user_mp,
        "mp_loss": mp_loss,
        "damage_to_villain": dmg,
        "inner_friction_risk": risk,
        "boundary_score": b_score,
        "is_finished": is_finished,
        "outcome": outcome,
        "trigger_json": json.dumps(trigger, ensure_ascii=False),
        "referee_json": json.dumps(referee, ensure_ascii=False),
    }
```

## 4. 条件分支（IF/ELSE）与 Coach Agent

- 条件：`is_finished == true`（即 `new_villain_hp <= 0` 或 `new_user_mp <= 0` 或 `round >= 5`）。
- **False 分支**：直接返回本回合 `trigger_json`、`referee_json` 与更新后的 `new_villain_hp` / `new_user_mp`。
- **True 分支**：进入 **Coach Agent LLM 节点**（复制 [`prompts/coach_agent.md`](./coach_agent.md)），传入完整 `transcript` 与 `outcome`，输出 `title_badge`、`diagnosis`、`overall_boundary_avg` 与 3 张 `counter_cards`。

## 5. 容错与安全最佳实践（Judge-Proofing）

1. **剥离 Markdown 代码围栏**：即使开启 JSON Mode，部分兼容模型仍可能包裹 ```` ```json ... ``` ````，务必在 Code 节点或前端解析前剥离。
2. **超时与重试**：为每个 LLM 节点设置 **12 秒超时 + 1 次自动重试**。
3. **优雅降级**：在 Dify / Coze 中为 LLM 节点配置 Fallback 分支（或由前端接管），在 API 失败或限流时无缝切换至离线 Mock Engine，绝不阻塞评委演示。
4. **密钥隔离**：生产环境请将 API Key 存于 Dify/Coze 环境变量或前端用户的浏览器 `localStorage`，严禁硬编码进公开仓库。
