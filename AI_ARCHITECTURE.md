# GrowthLens AI Architecture

GrowthLens uses an agentic RAG pipeline for startup due diligence. The goal is not only to produce an investment score, but also to show the evidence and reasoning path behind that score.

## Techniques Used

### 1. Retrieval-Augmented Generation

Each startup profile is converted into small evidence chunks:

- business profile
- financial metrics
- unit economics
- revenue time series
- submitted documents

When a user asks a question, the system tokenizes the question and ranks these chunks using cosine similarity. The chatbot answer is then generated from the most relevant retrieved evidence instead of only using static keyword replies.

### 2. Agentic AI Workflow

The AI report records multiple specialist agent steps:

- Planner Agent: identifies the due-diligence task
- Retriever Agent: selects relevant startup evidence
- Risk Agent: evaluates burn, runway, margin, and maturity
- Growth Agent: evaluates customer growth and runway
- Valuation Agent: checks valuation against revenue
- Generator Agent: produces the final recommendation

This gives the project an explainable multi-agent workflow rather than a black-box score.

### 3. Explainable ML-Style Scoring

The investment score is computed from weighted features:

- revenue maturity
- profit margin
- customer growth
- estimated runway
- burn penalty
- submitted document confidence

The final report includes risk score, confidence score, evidence chunks, risk factors, and counterfactual improvements.

### 4. Counterfactual Recommendations

The system suggests practical changes that would improve the startup score, such as reducing burn rate, improving profit margin, increasing growth, or uploading stronger documents.

## Why This Is Advanced Compared To Simple Libraries

This is not just a charting or keyword-matching app. The AI layer performs retrieval, vector-style similarity scoring, multi-step agent routing, interpretable scoring, and evidence-grounded response generation directly inside the application.

## Demo Talking Points

- "We use RAG so answers are grounded in each startup's own data."
- "The agent trace shows how the AI decomposes due diligence into retrieval, risk, growth, valuation, and recommendation."
- "The score is explainable because every signal has a financial meaning."
- "The chatbot can answer with evidence and also suggest counterfactual improvements."
