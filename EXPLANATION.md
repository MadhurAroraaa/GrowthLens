# GrowthLens AI - Beginner Friendly Project Explanation

## 1. What Is This Project?

GrowthLens AI is a web application that helps people analyze startups before investing in them.

Think of it like a startup investment platform where:

- startup owners can register their startups
- admins can approve startups
- investors can view approved startups
- banks can review startup loan requests
- AI helps everyone understand risk, growth, valuation, and investment quality

The main purpose of the project is to make startup evaluation easier, faster, and more explainable.

## 2. Why This Project Is Needed

Investing in startups is risky because investors often do not know:

- whether the startup is financially healthy
- whether the valuation is fair
- whether the startup is growing
- whether the startup has high burn rate
- whether it can repay loans
- whether the documents and metrics are reliable

GrowthLens AI solves this by collecting startup data and using an AI-based analysis system to generate scores, risk factors, evidence, and recommendations.

## 3. Main Users In The System

### Startup Owner

A startup owner can:

- create an account
- register a startup
- add business details
- add financial metrics
- upload document descriptions
- apply for a loan
- chat with investors or banks

Example:

A founder registers "NovaPay Analytics" with revenue, valuation, burn rate, profit margin, and customer growth.

### Admin

An admin can:

- view pending startups
- check submitted details
- approve or reject startups

Only approved startups are visible to investors.

This is important because it prevents random or incomplete startups from appearing in the investor marketplace.

### Investor

An investor can:

- view approved startups
- see AI investment scores
- check risk factors
- ask questions to the AI chatbot
- invest a sample amount
- track portfolio

### Bank

A bank user can:

- view loan requests
- approve or reject loans
- check startup financials
- use AI loan analysis
- chat with startup founders

## 4. Important Workflow

The project has two approval systems.

### Startup Approval

Startup owner submits startup.

Then:

```txt
Startup Owner -> Register Startup -> Status: pending
Admin -> Approves Startup -> Status: approved
Investor -> Can now see startup
```

If the startup is still pending, it will not appear in the investor marketplace.

### Loan Approval

Startup owner applies for loan.

Then:

```txt
Startup Owner -> Apply for Loan -> Loan Status: pending
Bank -> Approves Loan -> Loan Status: approved
```

Approving a loan does not approve the startup. These are separate things.

## 5. Pages In The Project

### Home Page

The home page introduces GrowthLens AI as an AI-powered startup deal room.

It explains that the platform uses AI to analyze startup risk and investment quality.

### Startup Dashboard

This page is for startup owners.

Here, they can:

- register a startup
- view their submitted startups
- add metrics
- apply for loans
- see loan status

### Admin Dashboard

This page is for admins.

Here, admins can:

- see pending startups
- review startup details
- approve or reject startups

### Investor Dashboard

This page is for investors.

Here, investors can:

- view approved startups
- see top startups by AI score
- see portfolio information
- use the AI assistant

### Startup Details Page

This is one of the most important pages.

It shows:

- startup profile
- investment score
- risk score
- AI recommendation
- risk factors
- revenue charts
- burn vs revenue charts
- AI evidence
- AI agent trace
- chatbot

### Bank Dashboard

This page is for banks.

Here, banks can:

- view pending loan requests
- approve or reject loans
- see startup details
- use AI loan analyst

## 6. What Data Does A Startup Have?

Each startup contains details like:

- name
- industry
- founder name
- description
- valuation
- funding round
- investment required
- equity offered
- revenue
- turnover
- profit margin
- burn rate
- customer growth
- funding raised
- revenue history
- documents
- approval status

These values are used by the AI system to calculate scores and recommendations.

## 7. What Is The AI Part?

The AI part is the most important technical feature of the project.

This project does not only show charts or store forms. It also analyzes startup data using an advanced AI-style pipeline.

The AI system is built around:

- RAG
- agentic workflow
- explainable scoring
- counterfactual recommendations

## 8. What Is RAG?

RAG means Retrieval-Augmented Generation.

In simple words:

Before answering a question, the AI first searches for relevant information from the startup data.

Example:

If the user asks:

```txt
Is this startup risky?
```

The system retrieves useful evidence such as:

- revenue
- profit margin
- burn rate
- customer growth
- documents

Then it generates an answer using that evidence.

This makes the answer more trustworthy because it is based on actual startup data.

## 9. What Is Agentic AI?

Agentic AI means the AI behaves like a group of small expert agents.

In this project, the AI report shows different agents:

- Planner Agent
- Retriever Agent
- Risk Agent
- Growth Agent
- Valuation Agent
- Generator Agent

Each agent has a different job.

### Planner Agent

Understands the user question and decides what kind of analysis is needed.

### Retriever Agent

Finds useful startup evidence.

### Risk Agent

Checks risk factors like burn rate, low revenue, negative margin, and poor growth.

### Growth Agent

Checks whether the startup is growing based on customer growth and revenue history.

### Valuation Agent

Checks whether the valuation looks reasonable compared to revenue.

### Generator Agent

Combines all results and generates the final recommendation.

## 10. What Is Explainable Scoring?

Explainable scoring means the AI score is not random.

The system calculates the score using understandable financial signals.

The investment score depends on:

- revenue maturity
- profit margin
- customer growth
- runway
- burn rate
- documents

The risk score depends on:

- whether burn rate is too high
- whether revenue exists
- whether profit margin is negative
- whether customer growth is low
- whether documents are missing

This is useful because the user can understand why a startup received a high or low score.

## 11. What Are Risk Factors?

Risk factors are warnings generated by the AI.

Examples:

- Burn rate exceeds revenue
- Negative profit margin
- Low customer growth
- No revenue yet
- No supporting documents submitted

These warnings help investors and banks make better decisions.

## 12. What Are Counterfactual Improvements?

Counterfactual improvements are suggestions that tell the startup how to improve its score.

Example:

If a startup has low profit margin, the AI may suggest:

```txt
Improve profit margin above 10% to lift the investment score.
```

If burn rate is high, the AI may suggest:

```txt
Reduce burn below 50% of revenue to lower runway risk.
```

This makes the system useful not only for investors, but also for startup founders.

## 13. What Is The Chatbot?

The chatbot allows users to ask questions about a startup.

Example questions:

- Should I invest?
- What are the main risks?
- Is this startup profitable?
- Explain with evidence.
- How can this startup improve?
- What is the valuation?

The chatbot answers using the same AI analysis system.

## 14. What Charts Are Used?

The project uses charts to make startup data easier to understand.

Charts include:

- revenue trend
- burn vs revenue
- metrics distribution
- portfolio allocation

Charts help users visually understand financial performance.

## 15. Where Is Data Stored?

Currently, the project uses browser localStorage.

This means data is stored in the browser, not in a real backend database.

For a minor project, this is acceptable because the focus is on:

- frontend development
- role-based workflow
- AI logic
- startup analysis
- dashboard experience

But in a real production system, this should be replaced with a backend database like:

- MongoDB
- PostgreSQL
- Firebase
- Supabase

## 16. Tech Stack Used

The project uses:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React icons
- Browser localStorage
- Custom AI analysis logic

## 17. How To Demo This Project

Use this order during demo:

### Step 1: Startup Owner

Sign up as Startup Owner.

Register a startup with sample data.

Startup status will be:

```txt
pending
```

### Step 2: Admin

Logout and sign up as Admin.

Go to Admin Dashboard.

Approve the startup.

Startup status becomes:

```txt
approved
```

### Step 3: Investor

Logout and sign up as Investor.

Go to Deals or Investor Dashboard.

Now the approved startup will appear.

Open the startup and show:

- AI score
- risk score
- recommendation
- RAG evidence
- agent trace
- chatbot
- charts

### Step 4: Bank

Login as Startup Owner again and apply for a loan.

Then login as Bank.

Approve or reject the loan request.

## 18. Common Confusions

### Why is my startup not visible to investors?

Because the startup is still pending.

Only admin-approved startups appear to investors.

### Why is my loan still pending?

Because only a bank user can approve or reject loans.

### Does bank loan approval make the startup visible to investors?

No.

Startup approval and loan approval are separate.

Admin approves startups.

Bank approves loans.

## 19. One-Line Project Summary

GrowthLens AI is an AI-powered startup investment and loan analysis platform that uses agentic RAG, explainable scoring, charts, and role-based dashboards to help investors, startups, admins, and banks make better decisions.

## 20. Viva Explanation

If someone asks what your project does, say:

```txt
GrowthLens AI is a startup intelligence platform. Startup owners can register their startups, admins approve them, investors analyze approved startups, and banks review loan requests. The project uses an agentic RAG-based AI system that retrieves startup evidence, calculates explainable risk and investment scores, and provides recommendations through an AI chatbot.
```

If someone asks what advanced AI is used, say:

```txt
The project uses Retrieval-Augmented Generation, agentic AI workflow, explainable ML-style scoring, evidence-based recommendations, and counterfactual improvement suggestions.
```

If someone asks why this is useful, say:

```txt
It helps investors and banks quickly understand whether a startup looks financially strong, risky, profitable, or suitable for investment or loan approval.
```
