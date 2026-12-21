# MindPunch AI — 3-Minute Live Pitch & Demo Script

**Target Event:** Hong Kong AI Agents Challenge (Open Track — Student Division)  
**Total Runtime:** `3:00` (180 seconds)  
**Golden Rule:** Stay calm, energetic, and let the **live product + sound effects + JSON telemetry** do the heavy lifting.

---

## Pre-Pitch 30-Second Setup Checklist

- Open the deployed URL (or `http://localhost:5173`) in Chrome at **100% zoom (`1280×800` or `1440×900`)**.
- Confirm top-right mode badge shows **`DEMO`** (Offline Demo Mode — guaranteed zero latency, zero Wi-Fi risk).
- Ensure top-right **Audio Mute icon is UNMUTED** so judges hear the crisp procedural Web Audio SFX (verify venue projector audio).
- Clear or seed **1–2 sample matches** in the History Drawer so `Export CSV` demonstrates real playtest metrics cleanly.
- Keep `docs/ARCHITECTURE.md` open in a background tab only as backup for Q&A.

---

## Second-by-Second Script (`0:00 – 3:00`)

### `0:00 – 0:25` | Hook & Pain Point (25s)
- **Screen Cue:** Start on **Home View** (logo & tagline visible). Do not click yet.
- **Spoken Lines:**
  > "Judges, when your boss dumps blame on you at 8 PM saying *'don't be so calculating'*, what does a normal AI wellness chatbot say? It comforts you: *'Take a deep breath, you deserve better.'*  
  > That feels nice—until the next morning, when you freeze again.  
  > **MindPunch AI doesn't pamper you—we vaccinate your mindset against toxic conversations.**"

### `0:25 – 0:50` | Solution & Hong Kong Localization (25s)
- **Screen Cue:**
  1. Point at the **Multi-Agent pipeline strip** (`Villain Agent ↔ Subject ↔ Referee Agent`).
  2. At **`0:35`**, click the top-right language toggle from **`普通话`** to **`香港粵語`**.
  3. Hover briefly across the 3 scenario cards (*卸膊老細*, *催婚親戚*, *無理甲方*).
- **Spoken Lines:**
  > "Inspired by CBT Stress Inoculation Training, MindPunch AI is a 5-round adversarial sparring lab powered by **three decoupled AI agents**.  
  > With one click, everything—UI, dialogue, quick replies, and debrief prescriptions—switches to **authentic Hong Kong Cantonese**: the **blame-shifting boss** saying *'唔好咁計較'*, the **matchmaking relative** saying *'你睇人哋…'*, and the **impossible client** halving the budget while asking for *'colorful black'*."

### `0:50 – 1:25` | Live Combat & Critical Hit Juice (35s)
- **Screen Cue:**
  1. On **卸膊老細 (Blame-Shifting Boss)**, select **`Lv.2`** and click **`入艙開波`**.
  2. At **`1:00`**, click the first Quick-Reply button (**`硬核對數`** — *"呢個鍋我唔背…我有 WhatsApp 紀錄"*).
  3. Let judges **hear the critical SFX**, **see the screen shake + glowing crimson `CRIT!` damage number**, and **see the villain flip to `shocked` with a white flash**.
- **Spoken Lines:**
  > "Let's enter Lv.2 against our blame-shifting boss. Notice the tactic badge—and judges, watch the villain's face when I push back with facts and written records: *'呢個鍋我唔背 — I'm not taking this blame.'*"  
  > *(Pause 1.5 seconds as `CRIT!` sound, screen shake, and `shocked` flash fire!)*  
  > "Boom—a **critical hit** over 20 damage! The boss switches to `shocked` with procedural Web Audio SFX built purely in code—zero external audio files."

### `1:25 – 1:55` | The Technical Reveal — Expand Telemetry Drawer (30s)
- **Screen Cue:**
  1. At **`1:26`**, scroll slightly down and click **`Live Agent Telemetry (JSON)`** to **expand** the collapsed-by-default drawer.
  2. Show **`Trigger Agent`** JSON (`reply`, `emotion`, `tactic`) for ~8 seconds.
  3. At **`1:40`**, click the **`Referee Agent`** tab and point straight at the **`Deterministic Math`** strip (`villain_hp = max(0, prev - dmg)`, `user_mp = max(0, prev - round(risk * 0.25))`).
- **Spoken Lines:**
  > "For our technical judges—let's open **`Live Agent Telemetry`**.  
  > Every turn runs **Trigger Agent** and **Referee Agent** in parallel. Here is Trigger's strict JSON controlling emotion and tactic.  
  > Switch to **Referee Agent**—our CBT scorer outputs `damage_to_villain` and `inner_friction_risk`, and **deterministic client math** updates HP and MP so the LLM can *never* hallucinate unfair scores.  
  > In Live API Mode, we wrap every call with fence-stripping JSON parsing, a **12-second timeout, 1 automatic retry, and instant Mock fallback**—so a flaky network never kills the demo."

### `1:55 – 2:25` | KO, Debrief Cards & Exports (30s)
- **Screen Cue:**
  1. Collapse telemetry (or scroll up), rapidly click Quick-Replies until **HP hits `0`** (triggers shield-shatter KO sound and transitions to **Report View**).
  2. Point at the **Title Badge**, **Score Ring**, and **3 Counter-Strike Cards** (*Diplomatic Tai-Chi*, *Sharp Boundary*, *Chaotic Humor*) with their **`起效原理` (why-it-works)** note.
  3. Click **`複製話術`** on one card (shows `已複製`) and click **`下載戰報卡片 (PNG)`**.
- **Spoken Lines:**
  > "Finish the match and **Coach Agent** generates a sharp, non-cheesy debrief: an earned badge, clinical diagnosis, round-by-round boundary score chart, and **three copy-ready counter-strike scripts**—Diplomatic Tai-Chi, Sharp Boundary, and Chaotic Humor—each explaining *why* it breaks the manipulation loop, plus a one-click **PNG report card** built with native HTML5 Canvas."

### `2:25 – 2:45` | Playtest Metrics & Dual Monetization (20s)
- **Screen Cue:**
  1. Click the top-right **`戰報`** button to open the **History Drawer**.
  2. Highlight the 3-cell summary bar (`對局數` / `均分` / `均延遲 ms`) and point at **`Export CSV`**.
- **Spoken Lines:**
  > "Every completed session is saved locally with **average boundary score and latency**, and exports cleanly as **CSV** for playtest validation.  
  > Commercially, **B2C Freemium** drives viral social sharing, while **B2B SaaS** serves corporate HR anti-burnout workshops, banking and customer-service escalation drills, and Hong Kong university resilience centers—portable straight to **Dify or Coze**."

### `2:45 – 3:00` | Safety, Compliance & Strong Close (15s)
- **Screen Cue:** Close drawer, click **`MindPunch AI`** logo to return to **Home View**, highlighting the bottom disclaimer.
- **Spoken Lines:**
  > "We are strictly **non-medical**, zero-backend, privacy-first, and ready for any judge to test right now with **zero API keys**.  
  > Thank you—we are **MindPunch AI**. Don't just recover from toxic conversations. **Build immunity.**"

---

## Judge Q&A Rapid-Fire Cheat Sheet (~20s Each)

1. **"Why 3 separate agents instead of one strong prompt?"**
   - *"Separation prevents persona drift. When one prompt plays a hostile boss and also grades the user, it gets too agreeable. Running Trigger and Referee in parallel cuts latency while keeping scoring objective and deterministic."*
2. **"How do you ensure safety and prevent abusive AI outputs?"**
   - *"Trigger Agent prompts explicitly ban threats, hate speech, slurs, vulgarity, and self-harm—staying strictly inside everyday passive-aggression. We also enforce a persistent non-medical disclaimer and keep all user logs and BYOK keys strictly in browser `localStorage`."*
3. **"Can this work in live production without breaking on bad LLM JSON?"**
   - *"Yes. `agentEngine.js` strips Markdown fences, validates strict schemas, clamps all numeric ranges, applies a 12-second timeout with 1 automatic retry, and falls back smoothly to the local Mock Engine with a non-blocking toast."*
4. **"What makes your business model defensible?"**
   - *"Two moats: deeply localized Hong Kong Cantonese workplace and family scenarios, plus our modular Dify/Coze-ready 3-Agent pipeline that enterprises can self-host for HR onboarding and frontline escalation drills."*
