# GrowthLens AI Architecture (Simple Version)

This document explains the current architecture in plain language.

---

## 1) What GrowthLens AI Is

GrowthLens AI is a startup analysis platform with 4 user roles:

- Startup Owner
- Investor
- Bank
- Admin

Each role gets a separate dashboard, but all dashboards use the same backend APIs and database.

---

## 2) High-Level System Design

```txt
Browser (Next.js UI)
   ->
Next.js API Routes (server logic + auth checks)
   ->
Supabase PostgreSQL (cloud database)
   ->
AI Layer (Groq/OpenAI for responses + scoring engine)
```

Important idea:
- UI is for display and user actions.
- Server APIs are the "trusted layer".
- Database is cloud-hosted (Supabase), so it works on Vercel and across users/devices.

---

## 3) Main Architecture Layers

### Frontend Layer
- Next.js App Router pages
- React components
- Tailwind styling
- Charts for revenue/burn/portfolio

### API Layer
- Next.js route handlers in `src/app/api`
- Performs:
  - request validation (Zod)
  - authentication checks
  - role-based authorization
  - DB read/write logic calls

### Data Layer
- Supabase PostgreSQL
- Tables:
  - `users`
  - `startups`
  - `loans`
  - `investments`
  - `chats`

### AI Layer
- Explainable scoring engine (deterministic financial scoring)
- RAG-style retrieval from startup evidence chunks
- LLM answer generation via provider switch:
  - OpenAI
  - Groq

---

## 4) Authentication and Security

- Passwords are hashed (`bcryptjs`).
- JWT session stored in HttpOnly cookie.
- API routes enforce role permissions server-side.
- Supabase service role key is server-only (never sent to browser).
- AI and login endpoints include basic rate limiting.

---

## 5) AI Pipeline (Current)

When user asks AI a question:

1. Startup data is converted into evidence chunks.
2. Retrieval selects most relevant chunks.
   - OpenAI mode: embedding-based retrieval.
   - Free-tier mode: lexical fallback retrieval.
3. Scoring report is generated (risk, score, confidence, factors).
4. LLM returns response grounded in selected evidence.
5. Agent trace is shown for explainability.

---

## 6) Why This Is Better Than the Old Version

Old version:
- local browser storage only
- no real backend trust boundary
- single-device state

Current version:
- cloud database (Supabase)
- API-first architecture
- deployable on Vercel
- multi-user and persistent across devices

---

## 7) Environment Variables

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `AI_PROVIDER` (`groq` or `openai`)
- `GROQ_API_KEY` (if using Groq)
- `OPENAI_API_KEY` (if using OpenAI)

---

## 8) Deployment Summary

To deploy on Vercel:

1. Create Supabase project.
2. Run SQL schema in `supabase/schema.sql`.
3. Add env vars in Vercel.
4. Deploy.

System is now cloud-backed, multi-user, and production-like for academic/demo use.
