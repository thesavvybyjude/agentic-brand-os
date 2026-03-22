# 🌐 Command Hub: Agentic Brand OS

Welcome to the **Agentic Brand OS** — a fully autonomous, enterprise-grade AI social media orchestration engine. This project represents the bleeding edge of agentic workflows, moving beyond simple "scheduling tools" into a proactive, context-aware 15-Agent swarm that writes, designs, engages, and protects your personal brand across all major social networks simultaneously.

---

## 🚀 System Overview

The legacy approach to social media automation relies on "Post and Pray" scheduling grids. **Agentic Brand OS** disrupts this by utilizing a massive network of LLM-powered nodes (via **n8n**) that proactively patrol network algorithms, A/B test their own hooks, intelligently triage inbound inbox messages, and automatically deploy out-bound engagement safely guarded by a massive architectural **Human-In-The-Loop (HITL)** Command Hub Dashboard (Next.js).

### ✨ Core Innovations
1. **Outbound Growth Engine**: Stop waiting for followers. The OS actively polls the RSS feeds of giant creators in your specific niche, parses their newest posts, and auto-drafts highly technical, engaging "Value-Add" comments within 2 minutes of them posting, hijacking their algorithmic reach.
2. **A/B Hook Testing Matrix**: Single hooks fail. The Content Strategist agent forcefully generates an array of 5 distinct, highly-analytical intro-hooks per post idea. Your dashboard automatically presents them with predicted CTRs for easy curation.
3. **Global Error Recovery Pipeline**: APIs fail constantly. If a publisher workflow errors out due to a broken token or rate limit, a global trigger catches the error, sends a Slack alert, and secretly pulls a proven **Evergreen Post** from your Postgres database to publish instead, ensuring your daily timeline dominance halts for no man.
4. **The Frictionless Inbox**: Inbound replies are pre-processed by sentiment analysis. Hostile comments are tagged as "High Risk," while positive engagement threads are surfaced with pre-written, highly contextual OpenAI drafts ready to be fired with a single click.

---

## 🏗 Architectural Stack

The system is decoupled into three robust layers: Execution, Memory, and Interface.

1. **The Brain (n8n Advanced AI Workflows)**  
   *Located entirely in the `/n8n` deployment folder.*  
   Replacing custom Node.js Temporal workers, we utilize **n8n's LangChain nodes** to natively model our 15 Agents. Webhooks and internal crons route the digital data-flows asynchronously, while **n8n Wait Nodes** suspend workflows infinitely until the frontend provides manual human approval.
   
2. **The Command Hub (Next.js 14 + React)**  
   *Located entirely in the `/dashboard` workspace.*  
   Your mission-control interface. Built adhering strictly to the custom "Command Hub v2 Design System" prioritizing dark glassmorphic UI, compressed CSS grids (`.g2`, `.g3`), and micro-interactions. It exposes Analytics, Financial sponsorship tracking, System Health sweeps, and the core Swipe-Approval HITL queue.
   
3. **The Memory Bank (Supabase / Postgres)**  
   *Located via `/database/schema.sql`.*  
   Provides the static state required to track everything. The frontend subscribes to real-time table mutations (e.g. `content_items`, `engagement_queue`, `evergreen_content`) so exactly when an n8n background agent finishes an intense thinking loop, it pops onto your dashboard without a page refresh.

---

## 🤖 The 15-Agent Swarm

The system delegates extreme context handling across an entire autonomous "corporation" of AI roles.

| Unit/Agent | Operational Responsibility |
| :--- | :--- |
| **Audience Intel Agent** | Sweeps engagement streams to track demographics, sentiment shifts, and cultural nuances. |
| **Learning Manager** | Ingests macro trends via Apify/RSS and cross-references historical post performance. |
| **Content Strategist** | Absorbs the brief and dictates the campaign format. Now generates complex top-of-funnel Hook Arrays. |
| **Designer Agent** | Orchestrates visual asset creation (Images, Carousel structures, Short video storyboarding). |
| **Repurposing Agent** | Takes an old, highly successful LinkedIn thread and structurally morphs it into an X thread. |
| **Campaign Coordinator** | Groups seemingly random daily posts into large cohesive launch engines (E.g. Book launch timelines). |
| **Event Coordinator** | Polls LinkedIn/Luma arrays to track real world meet-up registration conversions. |
| **Publisher** | The edge-node bridging n8n safely to raw social apis via Ayrshare or direct OAuth blocks. |
| **Engagement Manager** | Triages your inbox, parsing intent, dropping spam, and drafting reply context perfectly. |
| **🚀 Outbound Growth** | The aggressive sniper watching specific big creators and drafting hyper-relevant replies automatically. |
| **Performance Analyst** | Feeds post-mortem network metrics directly back into the Knowledge Base vector tables. |
| **Safety & Compliance** | The gatekeeper running rigorous brand-safety, hallucination, and plagiarism checks. |
| **Collaboration Agent** | Coordinates and generates outreach DMs mapping external influencer collaborations. |
| **Health Monitor** | Visualizes Exponential Backoff counters, rate-limits, and powers the massive "Emergency Stop" button. |
| **🛡 Global Error Handler** | System-wide safety net catching token expires, deploying evergreen loops if a workflow craters. |

---

## 📂 Project Structure

```bash
📦 Brand-OS
 ┣ 📂 n8n                   # Massive JSON files representing the raw agent AI structures to be imported into n8n.
 ┃ ┣ 📜 01_Master_Orchestrator.json
 ┃ ┣ 📜 ...
 ┃ ┗ 📜 06_AB_Hook_Testing_Engine.json
 ┣ 📂 dashboard             # The Next.js Command Hub HITL Frontend Application
 ┃ ┣ 📂 app
 ┃ ┃ ┣ 📂 analytics         # Follower projection & Engagement CTR graphs
 ┃ ┃ ┣ 📂 engagement        # Outbound Opportunity Triage Inbox
 ┃ ┃ ┣ 📂 finance           # Sponsorship Pipeline block UI
 ┃ ┃ ┣ 📂 review            # The massive Swipe/Approve HITL Inline editor
 ┃ ┃ ┗ 📜 layout.tsx        # Global dark-mode Sidebar architectural frame
 ┃ ┗ 📜 globals.css         # Minified UX Design Tokens (.c, .g2, .btn-p)
 ┣ 📂 database              
 ┃ ┗ 📜 schema.sql          # Postgres Supabase initialization vectors mapping enums, queues, and logic limits.
 ┣ 📜 docker-compose.yml    # Legacy container infrastructure mappings
 ┣ 📜 .env.example          # Extensible master configuration
 ┗ 📜 README.md             # This document.
```

---

## ⚡ Deployment & Getting Started

### ⏱️ 1-Minute Quickstart (CLI Wizard)
To instantly configure your environment variables and inject your global brand identity matrix into the swarm, simply run our zero-dependency process:
```bash
npm run setup
```
*The wizard will softly prompt you for your OPENAI_API_KEY, your Supabase database parameters, and exactly how you want your brand to sound across the internet.*

### 1. The Database
1. Copy `.env.example` to `.env`.
2. Spin up a new Supabase Project. Paste your DB connection string into `.env` at `DATABASE_URL`.
3. Feed `database/schema.sql` into the Supabase SQL editor to create the `content_items`, `evergreen_content`, and related data queues.

### 2. The Orchestration (n8n)
1. Run a local instance of n8n v1.0+ (requires LangChain components).
2. Inside n8n, go to Workflows -> Import from File.
3. Import the 6 massive files residing in `/n8n` starting with the Master Orchestrator. 
4. Connect your OpenAI credentials and webhook links inside the specific Langchain AI Agent Nodes.

### 3. The Command Hub (Next.js)
1. `cd dashboard`
2. `npm install`
3. `npm run dev`
4. Visit `http://localhost:3000` to interact strictly with your 15-Agent Swarm, safely hidden behind your beautiful approval buttons.

---
> *Architected for dominance. Deployed for exponential multi-network leverage.*

