# Campus Innovation — Agentic AI Campus Issue Resolution, Workflow Automation & Civic Engagement Platform

> *Live Demo:* https://campus-innovation-theta.vercel.app
> *Repository:* https://github.com/Sunidh404/Campus-Innovation
> *Team:* Prompt Paradox | *Leader:* Ishita Sharma
> *Tracks Covered:* Track 01 (Campus Innovation) • Track 02 (Automation) • Track 03 (Gamification)

---

## Problem Statement

College campuses generate hundreds of fragmented student complaints across hostels, dining messes, exam cells, IT networks, and academic labs every week. Issues get lost in WhatsApp groups or unmonitored emails, duplicate tickets flood staff queues, critical safety hazards lack automated SLA enforcement, lab bookings collide manually, and students receive zero feedback or incentive to verify resolved fixes.

**Campus Innovation** solves this with a transparent, zero-failure **5-Step Hybrid Agentic Pipeline**, automated SLA watchdog & formal document generation, clash-aware smart resource booking, and a Civic Karma gamification loop.

---

## Tracks Covered

| Track | Focus | Campus Innovation Implementation |
| --- | --- | --- |
| **Track 01** | Campus Innovation | Natural-language AI intake, transparent Transparency Dashboard, Recharts analytics, Smart Campus Lab & Room Booking with clash detection, and community fix verification. |
| **Track 02** | Automation | Editable IF/THEN rule engine (`RULE-001`–`RULE-007`), Dry-Run Rule Tester, live SLA Clock Simulator (`+6h` / `+24h`), automated escalation chains, notification dispatch logs, and printable formal memos/requisition slips. |
| **Track 03** | Gamification | Civic Karma XP progression (`Freshman` → `Campus Scout` → `Steward` → `Campus Lead`), 6 unlockable badges, interactive daily/weekly quests, and dynamic Hostel & Branch Leaderboard. |

---

## Architecture & Agentic Workflow

```mermaid
flowchart LR
    A[Student Natural-Language Intake] --> B[Step 1: Intake Parser]
    B --> C[Step 2: Jaccard Duplicate Detector >= 0.35]
    C -->|Duplicate Found| D[Merge & Upvote +25 XP]
    C -->|Unique Issue| E[Step 3: IF/THEN Rule & SLA Router]
    E --> F[Step 4: Automated Dispatch & SLA Watchdog]
    F --> G[Step 5: Formal Memo Generator / Print PDF]
    F -->|SLA Breached| H[Auto-Escalate Authority + Escalation Memo]
    G --> I[Student Verifies Fix +30 XP]
```

### 5-Step Pipeline (`src/lib/agentEngine.js`)
1. **Intake Parser:** Extracts category (`Safety`, `Exam & Academics`, `Mess`, `Labs & Infra`, `Wi-Fi & IT`, `Hostel`), building/location, urgency signals, sentiment, and concise summary.
2. **Duplicate Detector:** Computes token Jaccard similarity against open issues; if similarity `>= 0.35`, prompts the user to **Merge & Upvote (+25 XP)** instead of spamming duplicate tickets.
3. **Rule-Based Decision & SLA Router:** Applies explicit, inspectable IF/THEN rules (`RULE-001` through `RULE-007`) to assign Priority (`P1`–`P4`), SLA deadline hours, responsible department/role, and multi-tier escalation chain.
4. **Auto-Notification Log:** Generates student receipt confirmation, department dispatch alert, and escalation watchdog records.
5. **Automated Document Generator:** Produces formal, editable-institution **Complaint Letters**, **Escalation Memos**, and **Lab Requisition Slips** with **Copy Text**, **Download `.txt`**, and **Print / Save as PDF** (`@media print`).

---

## Hybrid AI Integration (`api/triage.js` + `agentEngine.js` Fallback)

- **Vercel Serverless Endpoint (`api/triage.js`):** Standard Web Request/Response handler (`POST /api/triage`) reading server-side `process.env.GEMINI_API_KEY` (never exposed via `VITE_`) and calling Gemini REST API `generateContent` with model `gemini-3.5-flash-lite` to enrich Step 1 semantic intake parsing and Step 5 formal memorandum wording in JSON.
- **Zero-Failure Live Demo Fallback:** On submission, the frontend calls `/api/triage` with a 6-second timeout. If running locally without `GEMINI_API_KEY` or if the endpoint times out/errors, it seamlessly falls back to `src/lib/agentEngine.js` with zero errors and honestly labels the active mode (`Hybrid: Gemini + Rules` vs `Deterministic Rule Engine`).

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, `lucide-react`, `recharts`
- **State Persistence:** Browser `localStorage` (`campus_innovation_state_v1`) with 1-click **Reset Demo Data**
- **Serverless AI Enhancement:** Vercel Web Handler (`api/triage.js`) + Gemini `gemini-3.5-flash-lite`
- **Hosting & SPA Routing:** Vercel (`vercel.json` SPA rewrites excluding `/api/*`)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local Vite dev server (runs cleanly with Deterministic Rule Engine)
npm run dev

# 3. Optional: Run full-stack locally with Vercel CLI & GEMINI_API_KEY
vercel dev

# 4. Production build check
npm run build
```

---

## Environment Variables

| Variable | Scope | Required? | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Server-side only (`api/triage.js`) | Optional | Google AI Studio / Gemini API key for `gemini-3.5-flash-lite` hybrid enhancement. Never prefix with `VITE_`. |

---

## Deployment Guide (Vercel)

1. Push this repository to GitHub/GitLab/Bitbucket or run `vercel` from the project root.
2. Framework Preset: **Vite** (Build command: `npm run build`, Output directory: `dist`).
3. Optional: Add `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** to enable `Hybrid: Gemini + Rules` mode in production.
4. `vercel.json` automatically handles `/api/*` routes and SPA fallback rewrites to `/index.html`.
