# Agentic Brand OS

An AI system that runs a brand's social media with a human in the loop. A set of LLM agents (orchestrated in n8n) research, draft, test, publish and respond, and every post waits for approval in a Next.js dashboard before it goes out.

Most social tools are scheduling grids. This one plans and drafts the work itself, then leaves the final call to you.

## What it does

- **Drafts and plans content** — a strategist agent turns a brief into posts, with five alternative opening hooks per idea so you can pick or A/B test.
- **Finds outbound opportunities** — watches RSS feeds of creators in your niche and drafts relevant replies for you to review.
- **Approval before publishing** — n8n wait nodes pause each workflow until you approve, edit or reject in the dashboard.
- **Triages the inbox** — sorts replies by sentiment and intent, flags risky ones and drafts responses.
- **Recovers from failures** — a global error handler catches expired tokens and rate limits, alerts you, and falls back to proven evergreen content.
- **Learns from results** — post performance is written back to the knowledge base the agents draw on.

## Architecture

| Layer | What it is | Where |
|---|---|---|
| Orchestration | n8n workflows using LangChain agent nodes; webhooks and crons drive the agents | `n8n/`, `workflows/` |
| Agents | One TypeScript package per role (strategy, design, engagement, publisher, safety, monitor, …) | `agents/` |
| Dashboard | Next.js 14 review, analytics, calendar, engagement, finance and monitor pages | `dashboard/` |
| Data | Supabase / Postgres, with realtime updates pushed to the dashboard | `database/schema.sql` |
| Shared | Common types and utilities | `shared/` |

### The agents

| Agent | Job |
|---|---|
| Audience Intel | Tracks who is engaging and how sentiment is shifting |
| Learning Manager | Pulls in trends (Apify / RSS) and compares them with past performance |
| Content Strategist | Turns a brief into a format and a set of hooks |
| Designer | Plans images, carousels and short-video storyboards |
| Repurposing | Adapts a post that worked on one network for another |
| Campaign Coordinator | Groups posts into launches and campaigns |
| Event Coordinator | Tracks event and meetup registrations |
| Publisher | Posts to networks via Ayrshare or direct OAuth |
| Engagement Manager | Triages the inbox and drafts replies |
| Outbound Growth | Watches chosen creators and drafts replies to their new posts |
| Performance Analyst | Feeds results back into the knowledge base |
| Safety & Compliance | Checks brand safety, hallucination and plagiarism before approval |
| Collaboration | Drafts outreach for creator collaborations |
| Health Monitor | Shows retries and rate limits; owns the emergency stop |
| Global Error Handler | Catches workflow failures and switches to evergreen content |

## Run it locally

```bash
git clone https://github.com/thesavvybyjude/agentic-brand-os.git
cd agentic-brand-os
npm install
npm run setup        # interactive: API keys, Supabase details, brand voice
```

1. **Database** — create a Supabase project, put its connection string in `.env` as `DATABASE_URL`, then `npm run db:migrate`.
2. **Workflows** — run n8n (v1+, with LangChain nodes), import the six files in `n8n/` starting with `01_Master_Orchestrator.json`, and add your OpenAI credentials and webhook URLs.
3. **Dashboard** — `npm run dev`, then open http://localhost:3000.

## Stack

TypeScript · Next.js 14 · React · n8n (LangChain nodes) · OpenAI · Supabase / Postgres · npm workspaces · Docker Compose

## Status

Prototype. The workflows, agents and dashboard are built; a few typecheck errors in `shared/utils` (logger and Redis typings) are still open.

## Licence

[MIT](LICENSE)

---

Built by [Jude Thompson](https://github.com/thesavvybyjude)
