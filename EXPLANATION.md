# GrowthLens AI - Beginner Friendly Explanation (Updated)

This guide is for non-engineers.
If you can use web apps, you can understand this system.

---

## 1) What is GrowthLens AI?

GrowthLens AI is a startup analysis platform.

It helps answer questions like:

- Is this startup risky?
- Is this startup worth investing in?
- Should the bank approve this loan request?
- What should founders improve to become investment-ready?

---

## 2) Who uses it?

### Startup Owner
- Creates startup profile
- Adds business and financial details
- Applies for loans

### Investor
- Views approved startups
- Sees AI score, risk, and recommendations
- Invests in startups

### Bank
- Reviews loan requests
- Uses AI loan assistant
- Approves or rejects loans

### Admin
- Reviews and approves startup submissions
- Manages users
- Monitors platform health

---

## 3) What does AI do here?

The AI does four practical things:

1. **Scoring**  
   Gives a startup score and risk score based on metrics.

2. **Evidence retrieval**  
   Picks the most relevant startup information before answering.

3. **Explainability**  
   Shows risk factors and “agent trace” steps so users can understand why.

4. **Suggestions**  
   Gives counterfactual advice like:
   - improve profit margin
   - reduce burn
   - upload better documents

---

## 4) How the app works (simple flow)

```txt
User clicks in UI
-> API route checks user role + validates request
-> Data is read/written in Supabase cloud database
-> AI logic runs (if needed)
-> Response shown in dashboard/chatbot
```

---

## 5) Important workflows

### Startup approval workflow

1. Startup owner submits startup (status: pending)
2. Admin reviews and approves/rejects
3. Only approved startups appear to investors

### Loan workflow

1. Startup owner applies for loan (status: pending)
2. Bank reviews and approves/rejects

These two workflows are separate by design.

---

## 6) Is data local or cloud?

Now it is cloud-backed:

- Database: Supabase PostgreSQL
- Data is shared across users and devices
- Works with Vercel deployment

`data/db.json` is no longer the active runtime database.

---

## 7) Security in plain words

- Passwords are not stored as plain text.
- Login uses secure session cookies.
- User roles are checked on backend (not only in browser).
- Sensitive database key is server-only.

---

## 8) What you need to run it

Set environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `AI_PROVIDER` (`groq` or `openai`)
- `GROQ_API_KEY` or `OPENAI_API_KEY`

Optional demo data:

- run `npm run seed`

---

## 9) How to explain this project in viva/interview

Use this short explanation:

> GrowthLens AI is a full-stack role-based startup evaluation platform.  
> It has secure backend APIs, Supabase cloud database, and AI-powered scoring + evidence-based chatbot answers.  
> Startup, investor, bank, and admin users each get role-specific workflows for approvals, investments, and loan decisions.

---

## 10) What makes this better than a basic college demo

- Real backend APIs
- Cloud database (multi-user)
- Secure auth and role checks
- Explainable AI outputs
- Deployment-ready architecture

It is still lightweight, but structured like a production-style web app.
