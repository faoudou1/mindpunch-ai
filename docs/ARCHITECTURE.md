# MindPunch AI — Multi-Agent Technical Architecture

This document provides the complete technical design of **MindPunch AI: The Stress-Inoculation Lab** (`src/services/agentEngine.js`), including Mermaid diagrams ready to capture for pitch decks and Business Plan PDFs.

---

## 1. Architectural Rationale: Why 3 Specialized Agents?

A naive single-prompt chatbot struggles in adversarial boundary training for three reasons:
1. **Persona Drift & Sycophancy:** Asking one model to stay passive-aggressive *and* objectively reward the user causes it to soften prematurely or break character.
2. **Scoring Hallucination:** Allowing an LLM to self-report HP/MP produces inconsistent, exploitable numbers across turns.
3. **Latency Bottlenecks:** Sequential NPC generation followed by evaluation doubles per-turn wait time.

**MindPunch AI** solves all three by decoupling the loop into three single-responsibility agents with deterministic client-side state transitions:

| Agent | Prompt Contract | Execution Phase | Responsibility |
| :--- | :--- | :--- | :--- |
| **Trigger Agent** | `prompts/trigger_agent.md` | Per-turn (**Parallel**) | Plays the high-pressure NPC in Mandarin or HK Cantonese; adapts emotion (`smug`, `cold`, `angry`, `shocked`) and manipulation tactic. |
| **Referee Agent** | `prompts/referee_agent.md` | Per-turn (**Parallel**) | Objective CBT & workplace-negotiation scorer; returns `damage_to_villain`, `inner_friction_risk`, `boundary_score`, `detected_trap`, and danmaku. |
| **Coach Agent** | `prompts/coach_agent.md` | Post-match (**End Gate**) | Sharp communication strategist analyzing the full transcript to output `title_badge`, `diagnosis`, `overall_boundary_avg`, and 3 `counter_cards`. |

---

## 2. System Architecture Flowchart

```mermaid
flowchart TD
    UI["ArenaView: User Input or Quick-Reply"] --> Route{"Settings Mode?"}
    Route -->|"Offline Demo Mode"| Mock["mockEngine.js: Local Strategy Classifier"]
    Route -->|"Live API Mode (BYOK)"| ParStart["agentEngine.js: Promise.all Parallel Dispatch"]

    ParStart --> Trig["Trigger Agent LLM (12s Timeout + 1 Retry)"]
    ParStart --> Ref["Referee Agent LLM (12s Timeout + 1 Retry)"]

    Trig --> ParseT["parseAgentJson + validateTriggerOutput"]
    Ref --> ParseR["parseAgentJson + validateRefereeOutput"]

    ParseT --> Guard{"Both Valid?"}
    ParseR --> Guard

    Guard -->|"Yes (LIVE)"| Math["Deterministic State Machine Math"]
    Guard -->|"No (Error / Timeout / Bad JSON)"| Fallback["Seamless Mock Fallback + Non-Blocking Toast"]
    Fallback --> Math
    Mock --> Math

    Math --> State["Update HP / MP, Emotion, SFX, Danmaku & Telemetry JSON"]
    State --> EndGate{"villain_hp <= 0 OR user_mp <= 0 OR round >= 5?"}

    EndGate -->|"No"| Next["Advance Round (round + 1) -> Next User Turn"]
    EndGate -->|"Yes"| CoachRoute{"Mode == Live?"}

    CoachRoute -->|"Offline"| CoachMock["mockEngine.generateReport()"]
    CoachRoute -->|"Live (12s + 1 Retry)"| CoachLive["Coach Agent LLM -> Fallback on Failure"]

    CoachMock --> Report["ReportView: Debrief, 3 Counter Cards & Coach Telemetry"]
    CoachLive --> Report

    Report --> Exports["localStorage History + Canvas PNG Card + UTF-8 BOM CSV"]
```

---

## 3. Turn-by-Turn Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant UI as "ArenaView (React)"
    participant Engine as "agentEngine.js"
    participant Trigger as "Trigger Agent (LLM)"
    participant Referee as "Referee Agent (LLM)"
    participant Mock as "mockEngine.js (Fallback)"
    participant Coach as "Coach Agent (LLM)"
    participant Telemetry as "Telemetry & History (localStorage)"

    User->>UI: Send reply / Click Quick-Reply
    UI->>Engine: orchestrateTurn(state, userMessage, settings)

    alt Live API Mode
        par Parallel Evaluation (12s AbortController + 1 Retry)
            Engine->>Trigger: POST system prompt + history + userMessage
            Trigger-->>Engine: Raw JSON {reply, emotion, tactic}
        and
            Engine->>Referee: POST CBT rubric + tactic + userMessage
            Referee-->>Engine: Raw JSON {damage, risk, boundary_score, trap, danmaku}
        end

        alt Timeout / HTTP Error / Invalid JSON
            Engine->>Mock: evaluateTurn(fallback context)
            Mock-->>Engine: Safe structured Trigger + Referee JSON
            Engine-->>UI: fallbackUsed=true (non-blocking Toast)
        end
    else Offline Demo Mode
        Engine->>Mock: evaluateTurn(context)
        Mock-->>Engine: Structured Trigger + Referee JSON
    end

    Note over Engine: Deterministic Math:<br/>villain_hp = max(0, hp - damage_to_villain)<br/>user_mp = max(0, mp - round(inner_friction_risk * 0.25))

    Engine-->>UI: Updated HP/MP, emotion, danmaku, telemetryEntry
    UI->>Telemetry: Append Turn JSON (Trigger + Referee + stateMath)

    opt Match Ended (HP <= 0 or MP <= 0 or Round >= 5)
        UI->>Engine: orchestrateCoachDebrief(fullTranscript)
        Engine->>Coach: POST transcript + outcome (12s + 1 Retry, Mock fallback)
        Coach-->>Engine: Raw JSON {title_badge, diagnosis, avg, counter_cards[3]}
        Engine-->>UI: Enriched Report + coachTelemetry
        UI->>Telemetry: Persist match metrics (avgScore, avgLatencyMs, mode)
    end
```

---

## 4. Deterministic State-Machine Scoring Math

All combat state transitions execute purely inside `applyDeterministicStateMath()` in `src/services/agentEngine.js` (and identically in `src/engine/mockEngine.js`). The LLM supplies bounded **signals**, never final balances.

### Core Equations

```text
damage_to_villain   = clampInt(raw_damage, 0, 35)
inner_friction_risk = clampInt(raw_risk,   0, 100)
boundary_score      = clampInt(raw_score,  0, 100)

mp_loss             = Math.round(inner_friction_risk * 0.25)
new_villain_hp      = Math.max(0, current_villain_hp - damage_to_villain)
new_user_mp         = Math.max(0, current_user_mp    - mp_loss)
```

### Design Properties & Game-Feel Thresholds

| Rule | Condition | Effect |
| :--- | :--- | :--- |
| **Upper/Lower Clamping** | Every turn | Prevents runaway damage (`>35`) or negative HP/MP anomalies. |
| **Maximum MP Drain Cap** | `inner_friction_risk = 100` | Caps per-turn composure loss at `25 MP`, guaranteeing at least 4 turns to recover from mistakes. |
| **Critical Hit Feedback** | `damage_to_villain >= 20` | Triggers screen shake (`animate-screen-shake`), crimson glowing **`CRIT!`** number (`.crit-glow`), and procedural critical SFX (`playCriticalHit()`). |
| **Shocked Stagger State** | `emotion === 'shocked'` | Triggers sharp white flash overlay (`animate-shock-white-flash`) and stagger wobble (`animate-shock-stagger`). |
| **Breakdown / KO** | `new_villain_hp <= 0` | Plays synthesized shield-shatter SFX (`playVillainBreakdown()`), forces `emotion = 'shocked'`, triggers `victory` debrief. |
| **Overwhelmed Ending** | `new_user_mp <= 0` | Forces `emotion = 'smug'`, plays defeat motif, triggers `overwhelmed` coaching debrief. |
| **Completed Stress Test** | `round >= 5` (both > 0) | Ends match with `completed` outcome and triggers full 5-round debrief. |

### Exact JSON Contracts

- **Trigger Agent:**
  `{"reply": "35-80 chars dialogue", "emotion": "smug|cold|angry|shocked", "tactic": "Moral Blackmail"}`
- **Referee Agent:**
  `{"damage_to_villain": 0..35, "inner_friction_risk": 0..100, "boundary_score": 0..100, "detected_trap": "2-5 word label", "danmaku_comment": "<= 16 words"}`
- **Coach Agent:**
  `{"title_badge": "", "diagnosis": "60-90 words", "overall_boundary_avg": 0..100, "counter_cards": [{"style": "Diplomatic Tai-Chi", "line": "", "why": ""}, {"style": "Sharp Boundary", "line": "", "why": ""}, {"style": "Chaotic Humor", "line": "", "why": ""}]}`

---

## 5. Fail-Safe Reliability & Judge-Proofing

Live AI demos fail when networks stall, rate limits trigger, or models wrap JSON in prose. `src/services/agentEngine.js` enforces four defense layers:

1. **Fence-Stripping JSON Parser (`parseAgentJson`):** Removes leading/trailing ```` ```json ```` / ```` ``` ```` fences and slices the outermost `{ ... }` object before `JSON.parse`.
2. **Strict Schema Validators:** Validates required fields, normalizes `emotion` to the 4-state enum, clamps all integers, and enforces all 3 required `counter_cards` styles (`Diplomatic Tai-Chi`, `Sharp Boundary`, `Chaotic Humor`).
3. **12s Timeout + 1 Automatic Retry (`callAgentWithRetry`):** Every LLM request is guarded by an `AbortController` set to `12000ms`. On timeout, HTTP error, CORS block, or schema failure, the engine waits `350ms` and retries once before failing over.
4. **Zero-Crash Seamless Fallback:** If either parallel agent fails after retry, `orchestrateTurn` catches the exception, executes `mockEngine.evaluateTurn()`, records `source: "mock_fallback"` plus `fallbackReason` in the telemetry drawer, and fires a non-blocking toast (`ToastNotification.jsx`). The match never hangs or crashes.

---

## 6. Security, Privacy & Enterprise Portability

- **Zero Backend, Zero Data Retention:** All match history, telemetry JSON, and playtest metrics reside strictly inside the user's browser `localStorage` (`src/utils/storage.js`). No developer-hosted server ever intercepts conversations.
- **Bring Your Own Key (BYOK):** Zero API keys are hardcoded in source code. In Live API Mode, keys are sent directly from the client browser to the user's selected OpenAI-compatible or Gemini endpoint.
- **Dify / Coze Enterprise Replication:** Because prompts are stored as decoupled Markdown contracts under `prompts/`, enterprise HR or L&D teams can deploy the identical 3-Agent pipeline inside private Dify or Coze clusters using `prompts/dify_workflow_guide.md`.
