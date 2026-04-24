# GrowthLens AI - Technical Explanation

## 1. Project Overview

GrowthLens AI is a role-based startup intelligence platform built with Next.js, React, TypeScript, and Tailwind CSS.

The application allows startup owners, investors, banks, and admins to interact with startup data through different dashboards. It includes an AI-style analysis layer that performs startup scoring, risk analysis, RAG-style evidence retrieval, agent tracing, and recommendation generation.

The project is currently frontend-first and uses browser localStorage as its persistence layer.

## 2. Tech Stack

### Frontend Framework

- Next.js 14
- React 18
- TypeScript

### Styling

- Tailwind CSS
- Custom global CSS theme overrides
- Responsive layout using utility classes

### Charts

- Recharts

### Icons

- Lucide React

### Storage

- Browser localStorage

### AI Logic

- Custom TypeScript-based AI analysis engine
- RAG-style evidence retrieval
- Agentic reasoning trace
- Explainable scoring
- Counterfactual suggestions

## 3. Folder Structure

Important folders and files:

```txt
src/
  app/
    page.tsx                 Home page
    login/page.tsx           Login page
    signup/page.tsx          Signup page
    startup/page.tsx         Startup owner dashboard
    investor/page.tsx        Investor dashboard
    bank/page.tsx            Bank dashboard
    admin/page.tsx           Admin dashboard
    startups/page.tsx        Startup marketplace
    startups/[id]/page.tsx   Startup detail page
    legal/                   Legal pages

  components/
    Navbar.tsx
    Footer.tsx
    AIChatbot.tsx
    DashboardAI.tsx
    BankAIChatbot.tsx
    Charts.tsx
    StartupImage.tsx

  context/
    AuthContext.tsx

  lib/
    store.ts
    ai.ts
    types.ts
    utils.ts
    images.ts
```

## 4. Application Architecture

The app follows a client-side architecture.

Most pages are marked with:

```ts
"use client";
```

This is because the project uses:

- localStorage
- browser state
- client-side authentication
- client-side dashboards

The main architectural layers are:

```txt
UI Pages
  ↓
Reusable Components
  ↓
Auth Context
  ↓
Local Store Layer
  ↓
AI Analysis Layer
```

## 5. Data Models

The main TypeScript interfaces are defined in:

```txt
src/lib/types.ts
```

### User

```ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  password?: string;
}
```

Supported roles:

```ts
export type UserRole = "investor" | "startup" | "bank" | "admin";
```

### Startup

The Startup model contains business, financial, and status data.

Important fields:

- id
- name
- industry
- description
- founderName
- ownerId
- status
- valuation
- revenue
- turnover
- profitMargin
- burnRate
- customerGrowth
- revenueHistory
- documents

Startup status can be:

```ts
"pending" | "approved" | "rejected"
```

### LoanRequest

Loan requests are created by startup owners and reviewed by bank users.

Loan status can be:

```ts
"pending" | "approved" | "rejected"
```

### AIReport

The AIReport model stores the complete AI output.

It includes:

- investment score
- risk score
- risk level
- risk factors
- recommendation
- confidence
- retrieved evidence
- agent trace
- methodology
- counterfactuals

## 6. State Management

The project uses browser localStorage instead of a backend database.

The storage layer is implemented in:

```txt
src/lib/store.ts
```

Storage keys:

```ts
const STORAGE_KEYS = {
  users: "growthlens_users",
  startups: "growthlens_startups",
  investments: "growthlens_investments",
  loans: "growthlens_loans",
  chats: "growthlens_chats",
  currentUser: "growthlens_current",
};
```

The store exposes helper functions for:

- users
- current user
- startups
- investments
- loans
- chats

Example:

```ts
store.startups.getAll()
store.startups.getApproved()
store.startups.update(id, updates)
store.loans.update(id, status)
store.users.remove(id)
```

## 7. Authentication System

Authentication is handled on the client side through:

```txt
src/context/AuthContext.tsx
```

The auth context provides:

- current user
- signup
- login
- logout

When a user signs up or logs in, their data is stored in localStorage.

Pages check the current user role and redirect if the role is not allowed.

Example:

```ts
if (!user || user.role !== "admin") {
  router.push("/login");
}
```

## 8. Role-Based Dashboards

### Startup Dashboard

File:

```txt
src/app/startup/page.tsx
```

Responsibilities:

- register startup
- list startups owned by current user
- add metrics
- apply for loan
- view loan status
- use AI assistant

### Admin Dashboard

File:

```txt
src/app/admin/page.tsx
```

Responsibilities:

- view all users
- remove users
- view all startups
- approve or reject pending startups
- view platform statistics

Important:

Only admin-approved startups appear in the investor marketplace.

### Investor Dashboard

File:

```txt
src/app/investor/page.tsx
```

Responsibilities:

- view approved startups
- see AI-ranked startups
- invest sample amounts
- view portfolio
- use AI assistant

### Bank Dashboard

File:

```txt
src/app/bank/page.tsx
```

Responsibilities:

- view pending loan requests
- approve or reject loans
- inspect startup details
- use bank AI chatbot
- chat with startup founders

## 9. Approval Logic

The project has two separate approval workflows.

### Startup Approval

Startup owner creates a startup.

Default status:

```ts
status: "pending"
```

Admin approves it:

```ts
store.startups.update(id, { status: "approved" });
```

Investor marketplace fetches only approved startups:

```ts
store.startups.getApproved()
```

### Loan Approval

Startup owner creates a loan request.

Default status:

```ts
status: "pending"
```

Bank approves it:

```ts
store.loans.update(id, "approved");
```

Loan approval does not approve the startup. These are intentionally separate.

## 10. AI Engine

The AI engine is implemented in:

```txt
src/lib/ai.ts
```

Main exported functions:

```ts
analyzeStartup(startup)
answerAIQuestion(question, startup, report)
answerBankAIQuestion(question, loan, startup)
```

## 11. RAG-Style Retrieval

The system converts startup data into evidence chunks.

Evidence chunks include:

- Business Profile
- Financial Metrics
- Unit Economics
- Revenue Time Series
- Submitted Documents

These chunks are created by:

```ts
buildStartupKnowledgeBase(startup)
```

When a user asks a question, the query is tokenized and compared with each evidence chunk.

Important functions:

```ts
tokenize(text)
termFrequency(tokens)
cosineSimilarity(a, b)
retrieveEvidence(startup, question, limit)
```

This simulates a lightweight RAG pipeline inside the frontend.

## 12. Tokenization

The AI system tokenizes input by:

- converting text to lowercase
- removing special characters
- splitting text into words
- removing stop words

Example:

```ts
function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.%]+/g, " ")
    .split(" ")
    .map((x) => x.trim())
    .filter((x) => x.length > 1 && !STOP_WORDS.has(x));
}
```

## 13. Cosine Similarity

Cosine similarity is used to compare the user question with startup evidence chunks.

In simple terms, it checks how similar two pieces of text are based on shared important words.

This is used to retrieve the most relevant evidence before generating an answer.

## 14. Agentic AI Workflow

The AI report contains an agent trace.

Implemented by:

```ts
buildAgentTrace(startup, evidence, score, riskScore)
```

Agents include:

- Planner Agent
- Retriever Agent
- Risk Agent
- Growth Agent
- Valuation Agent
- Generator Agent

Each agent produces a small explanation of its step.

This makes the AI output more transparent and easier to explain during viva.

## 15. Explainable Scoring

The investment score is calculated using weighted financial signals.

Signals include:

- revenue maturity
- profit margin
- customer growth
- runway
- burn penalty
- document score

The score is clamped between 0 and 100.

Risk score is calculated from:

- burn vs revenue
- negative profit margin
- low customer growth
- no revenue
- low runway
- missing documents

This means the score is explainable, not random.

## 16. Confidence Score

Confidence is calculated based on data completeness.

Higher confidence is given when:

- documents are provided
- revenue history exists
- revenue is present
- turnover is present
- description is detailed

Implemented by:

```ts
getConfidence(startup)
```

## 17. Counterfactual Recommendations

Counterfactuals explain how a startup can improve its score.

Examples:

- improve profit margin
- increase customer growth
- reduce burn rate
- upload more documents

These are included in the AI report and shown on the startup detail page.

## 18. AI Chatbot

The startup chatbot is implemented in:

```txt
src/components/AIChatbot.tsx
```

It calls:

```ts
answerAIQuestion(question, startup, report)
```

The chatbot can answer:

- investment questions
- risk questions
- valuation questions
- growth questions
- profitability questions
- improvement questions
- evidence questions

## 19. Bank AI Chatbot

The bank chatbot is implemented in:

```txt
src/components/BankAIChatbot.tsx
```

It calls:

```ts
answerBankAIQuestion(question, loan, startup)
```

It helps banks understand:

- loan risk
- revenue vs loan amount
- repayment capacity
- approval recommendation
- creditworthiness

## 20. Charts

Charts are implemented in:

```txt
src/components/Charts.tsx
```

The project uses Recharts for:

- revenue trend
- burn vs revenue
- metrics pie chart
- portfolio chart

Charts make the financial data easier to understand visually.

## 21. User Removal Feature

Admins can remove users from the Admin Dashboard.

Implemented in:

```txt
src/lib/store.ts
src/app/admin/page.tsx
```

The remove function:

- removes the user
- removes their investments
- removes their chats
- rejects startups owned by that user

The current logged-in admin cannot remove themselves.

This prevents accidental lockout.

## 22. Deployment

The app can be deployed easily on Vercel.

Build command:

```bash
npm run build
```

Start command:

```bash
npm run start
```

Because the app uses localStorage, deployed data is browser-specific.

For a real production app, localStorage should be replaced by a backend database.

## 23. Production Improvements

Future improvements can include:

- real backend API
- database integration
- JWT authentication
- password hashing
- file uploads
- real LLM API integration
- vector database for real RAG
- admin audit logs
- role permissions from server
- email verification
- payment gateway integration

## 24. Technical One-Line Summary

GrowthLens AI is a client-side Next.js application with role-based dashboards, localStorage persistence, explainable startup scoring, lightweight RAG-style evidence retrieval, agentic AI traces, chart-based analytics, and startup/loan approval workflows.

## 25. Technical Viva Answer

If asked to explain technically, say:

```txt
GrowthLens AI is built using Next.js, React, TypeScript, Tailwind CSS, Recharts, and localStorage. The system has role-based dashboards for startup owners, admins, investors, and banks. Startup data is analyzed using a custom AI engine that performs RAG-style evidence retrieval using tokenization and cosine similarity. It then generates an explainable investment score, risk score, confidence score, risk factors, agent trace, and counterfactual recommendations.
```
