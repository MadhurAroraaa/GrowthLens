# GrowthLens AI - Technical Explanation (Updated)

This document explains the system in simple language while still covering technical details.

---

## 1) What This Project Does

GrowthLens AI is a web platform where four types of users interact with startup data:

- Startup Owner: creates startup profile, updates metrics, applies for loans
- Investor: reviews approved startups and invests
- Bank: reviews loan requests and approves/rejects
- Admin: moderates users and approves startup listings

The platform also includes AI features that:

- score startup quality and risk
- explain why the score was given
- answer user questions with evidence

---

## 2) Tech Stack

### Frontend
- Next.js 14 (App Router)
- React + TypeScript
- Tailwind CSS
- Recharts (charts)

### Backend
- Next.js API Routes (`src/app/api/**`)
- Zod validation for request payloads
- Role checks and auth checks on server side

### Database
- Supabase PostgreSQL
- Accessed with `@supabase/supabase-js`

### Auth and Security
- Password hash: `bcryptjs`
- Session token: JWT (`jose`)
- Storage: HttpOnly cookie
- Rate limiting on sensitive endpoints (login/AI ask)

### AI
- Internal scoring logic in `src/lib/ai.ts`
- RAG-style retrieval in `src/lib/server/ai.ts`
- LLM provider switch:
  - Groq
  - OpenAI

---

## 3) Current Architecture

```txt
Browser UI
   ->
Next.js API Routes
   ->
Supabase PostgreSQL
   ->
AI layer (scoring + retrieval + LLM answer)
```

Key point:
- UI does not directly control permissions.
- API routes are the trusted layer.

---

## 4) Main Code Areas

```txt
src/app/api/           API endpoints
src/lib/server/        server utilities (db, auth, supabase, ai)
src/lib/apiClient.ts   frontend API wrapper
src/lib/types.ts       shared TS models
src/components/        UI components and chatbots
src/app/*              role dashboards and pages
```

---

## 5) Data Model Summary

Tables in Supabase:

- `users`
- `startups`
- `loans`
- `investments`
- `chats`

Schema file:

- `supabase/schema.sql`

Design:

- UUID IDs
- `created_at` timestamps
- Foreign keys for ownership and relationships
- JSON fields for flexible arrays (`documents`, `revenue_history`)

---

## 6) Authentication Flow

### Signup
1. User submits email/password/name/role
2. Password is hashed
3. User row inserted into `users` table
4. JWT session created
5. JWT stored in HttpOnly cookie

### Login
1. User submits email/password
2. Password is verified against hash
3. New JWT is issued and stored in cookie

### Session
- `/api/auth/me` reads the cookie token and returns current user identity

---

## 7) Authorization (Role-Based)

Server-side route checks:

- Admin-only: user management, startup approval/rejection
- Bank-only: loan decision endpoint
- Startup-only: startup create, loan create
- Investor-only: investment create

This prevents client-side role tampering.

---

## 8) AI System (Practical View)

### A) Explainable scoring
`analyzeStartup(startup)` computes:

- score (0-100)
- risk score
- risk factors
- confidence
- growth prediction
- recommendation
- counterfactual improvements
- agent trace

### B) Retrieval
Startup data is split into evidence chunks:

- profile
- financial metrics
- unit economics
- revenue history
- documents

Retrieval mode:

- OpenAI mode: embedding similarity
- Groq/free mode: lexical similarity fallback

### C) Answer generation
`/api/ai/ask` sends:

- question
- selected evidence
- scoring context

to LLM provider and returns grounded answer.

---

## 9) Important User Flows

### Startup Listing Flow

Startup owner creates startup -> status = `pending` -> admin approves -> visible to investors.

### Loan Flow

Startup owner applies for loan -> bank reviews -> bank approves/rejects.

### Investment Flow

Investor opens approved startup -> sees AI analysis -> enters amount -> investment saved.

### Chat Flow

Users exchange messages through `/api/chats` with sender/receiver IDs.

---

## 10) Deployment Setup (Vercel + Supabase)

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `AI_PROVIDER`
- `GROQ_API_KEY` (if provider is Groq)
- `OPENAI_API_KEY` (if provider is OpenAI)

Deployment steps:

1. Create Supabase project
2. Run `supabase/schema.sql`
3. Add env vars in Vercel
4. Deploy
5. Optional demo seed: `npm run seed`

---

## 11) One-Line Technical Summary

GrowthLens AI is a full-stack Next.js application with server-validated role workflows, Supabase cloud persistence, secure JWT-cookie auth, and explainable AI analysis with RAG-style chatbot answers.
