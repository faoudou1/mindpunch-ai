# MindPunch AI: The Stress-Inoculation Lab (破防实验室)

> *"We don't pamper you—we vaccinate your mindset against toxic conversations."*

**Hong Kong AI Agents Challenge — Open Track (Student Division)**  
A zero-backend, gamified **Multi-Agent adversarial emotional desensitization and boundary-setting trainer** built with **Vite + React + Tailwind CSS**.

---

## Project Overview

Most mainstream wellness and AI companion chatbots are optimized for **agreeableness**: they soothe users *after* conflict occurs, but rarely train users to withstand real-time passive-aggression, blame-shifting, or emotional blackmail.

**MindPunch AI** flips the paradigm into a **"Psychological Vaccine"** grounded in **Stress Inoculation Training (SIT)** and **Cognitive Behavioral Therapy (CBT)** principles:
- Users enter a safe, 5-round cyber-arcade laboratory to spar against three high-pressure NPC archetypes:
  1. **Blame-Shifting Boss** (*卸膊老細 / 甩锅老板*) — Gaslighting, credit-stealing, unpaid overtime
  2. **Matchmaking Relative** (*催婚親戚 / 催婚亲戚*) — Guilt-tripping, peer comparison, emotional blackmail
  3. **Impossible Client** (*無理甲方 / 无理甲方*) — Scope creep, budget halving, moving goalposts
- Every turn is orchestrated by a **3-Agent Closed Loop** (`Trigger Agent`, `Referee Agent`, and `Coach Agent`) paired with **deterministic state-machine math** so LLM outputs can never hallucinate unfair HP/MP updates.

---

## Key Innovations

1. **Decoupled 3-Agent Architecture with Deterministic Guardrails**
   - **`Trigger Agent`** (`prompts/trigger_agent.md`) adapts villain pressure and emotional state (`smug`, `cold`, `angry`, `shocked`) dynamically to the user's phrasing while enforcing strict anti-abuse safety rules.
   - **`Referee Agent`** (`prompts/referee_agent.md`) runs in parallel as an objective CBT and workplace-negotiation scorer, outputting structured damage, `inner_friction_risk`, `boundary_score`, detected manipulation trap, and crisp arcade danmaku commentary.
   - **`Coach Agent`** (`prompts/coach_agent.md`) synthesizes the full transcript at match end into a sharp, non-cheesy diagnosis, earned title badge, and 3 actionable counter-strike cards (*Diplomatic Tai-Chi*, *Sharp Boundary*, *Chaotic Humor*).
   - All HP/MP mutations execute deterministically in client code—never entrusted to raw LLM arithmetic.

2. **Hyper-Localized Hong Kong Bilingual Experience**
   - Live global toggle between **Mandarin (`zh-CN`)** and authentic **Hong Kong Cantonese (`zh-HK`)**, updating all UI copy, quick replies, villain dialogue, danmaku, and debrief prescriptions in real time (e.g., *"唔好咁計較"*, *"你睇人哋…"*, *"呢個鍋我唔背"*, *"白紙黑字批核"*).

3. **Judge-Proof Engineering & Observability**
   - **Zero-Key Offline Demo Mode** works instantaneously out of the box—no API key, backend server, or login required.
   - **Live API Mode (BYOK)** supports any OpenAI-compatible endpoint (OpenAI, DeepSeek, OpenRouter, local Ollama) plus Google Gemini REST API, with keys stored solely in browser `localStorage`.
   - **12-second timeout + 1 automatic retry + seamless fallback** to the local Mock Engine with a non-blocking toast alert—ensuring live stage demos never freeze or crash.
   - **Collapsible `Live Agent Telemetry (JSON)` drawer** in both Arena and Report views lets technical judges inspect raw structured JSON and verify the deterministic state formulas live.

4. **Arcade-Grade Game Feel & Research Export**
   - **Procedural Web Audio API SFX** (reply launch, hit, critical hit at `damage >= 20`, villain shield shatter at `HP <= 0`, victory/defeat fanfares) with zero external audio assets and a global Mute toggle.
   - **Hit-feedback micro-animations**: screen shake and glowing crimson `CRIT!` numbers (`damage >= 20`), plus sharp white flash and stagger animation when the villain transitions to `shocked`.
   - **One-click exports**: high-resolution `1080×1350` PNG Report Card via native HTML5 Canvas 2D and **UTF-8 BOM Playtest Metrics CSV** (`Export CSV` in the History Drawer) ready for Excel and Business Plan analytics.

---

## Live Demo Guide (Zero-Key Quickstart for Judges)

> **Offline Demo Mode is enabled by default.** Judges can test the complete 3-view game loop immediately with **zero API keys** and zero external network dependencies.

1. **Lobby & Language Toggle (`Home View`)**
   - Click the top-right language pill (**`普通话` / `香港粵語`**) to verify instant bilingual adaptation across all three scenario cards.
   - Choose a scenario and pressure tier (**Lv.1 Mild / Lv.2 Moderate / Lv.3 Brutal**), then click **`进入对抗舱` / `入艙開波`**.
2. **Combat & Telemetry (`Arena View`)**
   - Click one of the two context-aware **Quick-Reply** buttons (or type your own reply) to fire a turn without needing to type.
   - Watch **Break-Down HP** (red), **Composure MP** (cyan), villain emotion transitions, glowing **`CRIT!`** damage numbers, danmaku pills, and synthesized arcade SFX.
   - Expand **`Live Agent Telemetry (JSON)`** at the bottom of the Arena to inspect raw `Trigger Agent` and `Referee Agent` JSON payloads alongside the live **Deterministic Math** verification strip.
3. **Debrief & Export (`Report View` & `History Drawer`)**
   - Finish a match (`villain_hp <= 0`, `user_mp <= 0`, or `round >= 5`) to inspect the earned title badge, boundary score ring, diagnosis, round-by-round chart, and 3 **Counter-Strike Cards** with **Copy** buttons and **why-it-works** rationales.
   - Click **`Download Report Card (PNG)`** to generate a crisp shareable card.
   - Open the **`戰報` / `战报` History Drawer** to review aggregate playtest metrics and click **`Export CSV`**.
4. **Optional Live API Testing (BYOK)**
   - Click the top-right **Settings** gear icon, select **Live API Mode**, pick a preset (`OpenAI`, `DeepSeek`, `OpenRouter`, or `Gemini`), and enter your own `Base URL`, `API Key`, and `Model Name`. Credentials never leave your browser except to call your configured endpoint directly.

---

## Local Setup & Build

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Build optimized static bundle (outputs to dist/)
npm run build

# 4. Preview production build locally
npm run preview
```

> **Windows PowerShell note:** If script execution policy blocks `npm`, invoke `npm.cmd` and `npx.cmd` instead.

---

## Deployment Guide

`vite.config.js` is preconfigured with `base: './'`, ensuring all asset URLs resolve cleanly under any domain or repository subpath.

### Option A: Netlify (Fastest)
1. Run `npm run build` to generate `dist/`.
2. Drag and drop the `dist/` folder onto [Netlify Drop](https://app.netlify.com/drop) — **or** connect your Git repository with:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

### Option B: GitHub Pages
1. Push the repository to GitHub.
2. Under **Settings → Pages**, set **Source** to **GitHub Actions** and add a workflow that runs `npm ci && npm run build` and deploys `./dist` via `actions/deploy-pages@v4`.
3. Because `base: './'` is already set, no additional repository-name path patching is required.

---

## Documentation & Workflow Assets

- **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** — Detailed Multi-Agent architecture, deterministic scoring math, fail-safe design, and Mermaid diagrams (Flowchart + Sequence Diagram).
- **[`docs/BP_CONTENT.md`](./docs/BP_CONTENT.md)** — Slide-by-slide copy for the 12-slide Business Plan (PDF) tailored to the Open Track — Student Division.
- **[`docs/PITCH_SCRIPT.md`](./docs/PITCH_SCRIPT.md)** — Second-by-second 3-minute live pitch & demo script with exact click cues and Q&A cheat sheet.
- **[`prompts/dify_workflow_guide.md`](./prompts/dify_workflow_guide.md)** — Step-by-step guide to replicate the exact 3-Agent closed loop in **Dify** or **Coze**.

---

## Project Structure

```text
MindPunch_AI/
├── README.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── docs/
│   ├── ARCHITECTURE.md           # Technical architecture, math & Mermaid diagrams
│   ├── BP_CONTENT.md             # 12-slide Business Plan copy
│   └── PITCH_SCRIPT.md           # 3-minute live pitch & judge demo script
├── prompts/
│   ├── trigger_agent.md          # Trigger Agent prompt & JSON schema
│   ├── referee_agent.md          # Referee Agent prompt & JSON schema
│   ├── coach_agent.md            # Coach Agent prompt & JSON schema
│   └── dify_workflow_guide.md    # Dify / Coze replication guide
├── public/
│   └── characters/
│       └── README.txt            # Optional custom portrait path guide ({scene}/{emotion}.jpg)
└── src/
    ├── App.jsx                   # Global state, match lifecycle & toast/telemetry routing
    ├── index.css                 # Cyber-lab grid, glassmorphism & hit-feedback CSS
    ├── main.jsx
    ├── components/
    │   ├── AgentTelemetryPanel.jsx  # Collapsed-by-default Live Agent Telemetry (JSON)
    │   ├── ArenaView.jsx            # Combat UI, bars, portraits, quick replies & input
    │   ├── CharacterPortrait.jsx    # JPG loader with animated SVG fallback & shock flash
    │   ├── DanmakuLayer.jsx         # Scrolling referee danmaku & glowing CRIT! numbers
    │   ├── Header.jsx               # Bilingual toggle, mute, history & settings controls
    │   ├── HistoryDrawer.jsx        # Local playtest metrics summary & Export CSV
    │   ├── HomeView.jsx             # Scenario lobby, difficulty selectors & disclaimer
    │   ├── ReportView.jsx           # Debrief badges, diagnosis, chart & counter cards
    │   ├── SettingsModal.jsx        # Offline Demo vs. Live API (BYOK) configuration
    │   └── ToastNotification.jsx    # Non-blocking fallback alert toast
    ├── data/
    │   ├── i18n.js                  # Mandarin (zh-CN) & HK Cantonese (zh-HK) UI dictionary
    │   └── scenarios.js             # 3 scenarios × 2 languages × 5-round branching scripts
    ├── engine/
    │   └── mockEngine.js            # Local keyword classifier & deterministic fallback engine
    ├── services/
    │   └── agentEngine.js           # 3-Agent orchestration, retries, parsing & state math
    └── utils/
        ├── exportCsv.js             # UTF-8 BOM CSV exporter for playtest analytics
        ├── exportReportCard.js      # Native HTML5 Canvas 1080×1350 PNG card renderer
        ├── soundEngine.js           # Procedural Web Audio API arcade SFX synthesizer
        └── storage.js               # localStorage helpers for prefs, settings & history
```

---

## Originality & Third-Party API Disclosure

- **Original Work Created for This Submission**
  - Application architecture, 3-Agent orchestration layer (`src/services/agentEngine.js`), deterministic state-machine math, fail-safe retry/fallback logic, and live JSON telemetry panel.
  - Standalone system prompts, JSON schemas, and Dify/Coze workflow documentation under `prompts/`.
  - All bilingual Mandarin & Hong Kong Cantonese scenario scripts, branching dialogue, quick replies, and counter-strike cards (`src/data/`).
  - Custom animated SVG character portraits (`src/components/CharacterPortrait.jsx`), procedural Web Audio API sound synthesizer (`src/utils/soundEngine.js`), Canvas PNG report card exporter (`src/utils/exportReportCard.js`), and Playtest CSV exporter (`src/utils/exportCsv.js`).
- **Open-Source Dependencies**
  - `react` / `react-dom` (MIT License)
  - `vite` & `@vitejs/plugin-react` (MIT License)
  - `tailwindcss`, `postcss`, `autoprefixer` (MIT License)
  - `lucide-react` (ISC License)
  - Typography loaded optionally from Google Fonts (`Space Grotesk`, `JetBrains Mono`, `Noto Sans SC`, `Noto Sans HK`) with system fallbacks.
- **Optional Third-Party APIs**
  - In **Live API Mode** only, the client sends requests directly to the user's chosen OpenAI-compatible endpoint (e.g., OpenAI, DeepSeek, OpenRouter) or Google Gemini REST API using the user's own API key (BYOK). **Zero API keys are hardcoded or transmitted to any developer-operated server.**
- **Non-Medical Disclaimer**
  - *Simulated resilience training tool only. Not a substitute for professional medical or psychological diagnosis.*
