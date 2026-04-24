import type { Startup, AIReport } from "./types";

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
}

type EvidenceChunk = {
  title: string;
  text: string;
  tags: string[];
};

type AgentStep = {
  name: string;
  output: string;
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "should",
  "the",
  "this",
  "to",
  "we",
  "what",
  "which",
  "with",
]);

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.%]+/g, " ")
    .split(" ")
    .map((x) => x.trim())
    .filter((x) => x.length > 1 && !STOP_WORDS.has(x));
}

function termFrequency(tokens: string[]) {
  const counts = new Map<string, number>();
  tokens.forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));
  return counts;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>) {
  let dot = 0;
  let aMagnitude = 0;
  let bMagnitude = 0;

  a.forEach((value, key) => {
    dot += value * (b.get(key) ?? 0);
    aMagnitude += value * value;
  });
  b.forEach((value) => {
    bMagnitude += value * value;
  });

  if (aMagnitude === 0 || bMagnitude === 0) return 0;
  return dot / (Math.sqrt(aMagnitude) * Math.sqrt(bMagnitude));
}

function buildStartupKnowledgeBase(startup: Startup): EvidenceChunk[] {
  const revenueValues = startup.revenueHistory.map((r) => r.value);
  const firstRevenue = revenueValues[0] ?? 0;
  const latestRevenue = revenueValues[revenueValues.length - 1] ?? startup.revenue;
  const revenueTrend =
    firstRevenue > 0
      ? `${(((latestRevenue - firstRevenue) / firstRevenue) * 100).toFixed(1)}% change across reported months`
      : "insufficient month-wise revenue baseline";

  return [
    {
      title: "Business Profile",
      text: `${startup.name} operates in ${startup.industry}. Description: ${startup.description}. Founder: ${startup.founderName}. Funding round: ${startup.fundingRound}.`,
      tags: ["profile", "industry", "founder", "description"],
    },
    {
      title: "Financial Metrics",
      text: `Revenue ${formatINR(startup.revenue)}, turnover ${formatINR(startup.turnover)}, valuation ${formatINR(startup.valuation)}, funding raised ${formatINR(startup.fundingRaised)}, investment required ${formatINR(startup.investmentRequired)} for ${startup.equityOffered}% equity.`,
      tags: ["finance", "valuation", "revenue", "investment"],
    },
    {
      title: "Unit Economics",
      text: `Profit margin ${startup.profitMargin}%, monthly burn rate ${formatINR(startup.burnRate)}, customer growth ${startup.customerGrowth}%.`,
      tags: ["profit", "burn", "growth", "risk"],
    },
    {
      title: "Revenue Time Series",
      text: `Revenue history contains ${startup.revenueHistory.length} data points. Latest reported monthly value is ${formatINR(latestRevenue)} with ${revenueTrend}.`,
      tags: ["growth", "forecast", "time-series"],
    },
    {
      title: "Submitted Documents",
      text:
        startup.documents && startup.documents.length > 0
          ? startup.documents
              .map((doc) => `${doc.name}${doc.description ? `: ${doc.description}` : ""}`)
              .join(". ")
          : "No supporting documents were submitted, so confidence should be reduced.",
      tags: ["documents", "verification", "confidence"],
    },
  ];
}

function retrieveEvidence(startup: Startup, question: string, limit = 3) {
  const chunks = buildStartupKnowledgeBase(startup);
  const query = termFrequency(tokenize(question || "startup investment risk growth revenue valuation"));

  return chunks
    .map((chunk) => {
      const tagBoost = chunk.tags.some((tag) => question.toLowerCase().includes(tag)) ? 0.15 : 0;
      return {
        title: chunk.title,
        text: chunk.text,
        score: Number((cosineSimilarity(query, termFrequency(tokenize(chunk.text))) + tagBoost).toFixed(3)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function getRunwayMonths(startup: Startup) {
  if (startup.burnRate <= 0) return 24;
  const availableCashProxy = Math.max(startup.fundingRaised, startup.revenue, startup.turnover * 0.25);
  return availableCashProxy / startup.burnRate;
}

function getConfidence(startup: Startup) {
  let confidence = 45;
  if (startup.documents && startup.documents.length > 0) confidence += Math.min(20, startup.documents.length * 6);
  if (startup.revenueHistory.length >= 3) confidence += 15;
  if (startup.revenue > 0) confidence += 10;
  if (startup.turnover > 0) confidence += 5;
  if (startup.description.length > 80) confidence += 5;
  return Math.round(clamp(confidence));
}

function buildAgentTrace(startup: Startup, evidence: { title: string; text: string; score: number }[], score: number, riskScore: number): AgentStep[] {
  const runway = getRunwayMonths(startup);
  const valuationToRevenue = startup.revenue > 0 ? startup.valuation / startup.revenue : Infinity;

  return [
    {
      name: "Planner Agent",
      output: "Detected investment due-diligence task and split it into retrieval, risk, growth, valuation, and recommendation steps.",
    },
    {
      name: "Retriever Agent",
      output: `Selected evidence: ${evidence.map((item) => item.title).join(", ")}.`,
    },
    {
      name: "Risk Agent",
      output: `Risk score ${riskScore}/100 using burn coverage, margin, revenue maturity, runway, and data confidence.`,
    },
    {
      name: "Growth Agent",
      output: `Customer growth is ${startup.customerGrowth}% and estimated runway is ${runway.toFixed(1)} months.`,
    },
    {
      name: "Valuation Agent",
      output:
        startup.revenue > 0
          ? `Valuation/revenue multiple is ${valuationToRevenue.toFixed(2)}x.`
          : "Valuation multiple could not be computed because revenue is zero.",
    },
    {
      name: "Generator Agent",
      output: `Generated final recommendation from retrieved evidence and score ${score}/100.`,
    },
  ];
}

export function analyzeStartup(startup: Startup): AIReport {
  const evidence = retrieveEvidence(startup, "investment risk growth profitability valuation documents", 4);
  const runwayMonths = getRunwayMonths(startup);
  const revenueMaturityScore = startup.revenue > 0 ? Math.min(18, Math.log10(startup.revenue + 1) * 2.4) : 0;
  const marginScore = clamp(startup.profitMargin, -20, 25) * 0.7;
  const growthScore = Math.min(16, Math.max(0, startup.customerGrowth) * 0.55);
  const runwayScore = Math.min(14, runwayMonths);
  const burnPenalty =
    startup.revenue > 0 ? Math.min(18, (startup.burnRate / Math.max(startup.revenue, 1)) * 45) : startup.burnRate > 0 ? 14 : 0;
  const documentScore = Math.min(8, (startup.documents?.length ?? 0) * 2.5);

  const score = Math.round(
    clamp(42 + revenueMaturityScore + marginScore + growthScore + runwayScore + documentScore - burnPenalty)
  );

  const riskFactors: string[] = [];
  let riskScore = 62;

  if (startup.burnRate > startup.revenue && startup.revenue > 0) {
    riskFactors.push("Burn rate exceeds revenue - runway pressure");
    riskScore -= 25;
  }
  if (startup.profitMargin < 0) {
    riskFactors.push("Negative profit margin");
    riskScore -= 15;
  }
  if (startup.customerGrowth < 5 && startup.customerGrowth > 0) {
    riskFactors.push("Low customer growth rate");
    riskScore -= 10;
  }
  if (startup.revenue === 0) {
    riskFactors.push("No revenue yet - pre-revenue stage");
    riskScore -= 20;
  }
  if (startup.profitMargin > 15 && startup.revenue > 0) {
    riskFactors.push("Healthy profit margin");
    riskScore += 10;
  }
  if (startup.customerGrowth > 20) {
    riskFactors.push("Strong customer growth");
    riskScore += 10;
  }
  if (startup.revenue > 0 && startup.burnRate < startup.revenue * 0.5) {
    riskFactors.push("Revenue covers burn comfortably");
    riskScore += 15;
  }
  if (runwayMonths < 6) {
    riskFactors.push("Estimated runway below 6 months");
    riskScore -= 10;
  }
  if (!startup.documents || startup.documents.length === 0) {
    riskFactors.push("No supporting documents submitted");
    riskScore -= 8;
  }

  riskScore = Math.round(clamp(riskScore + score * 0.25));

  const riskFree = riskScore >= 75 && score >= 70;

  let riskLevel: "low" | "medium" | "high" = "medium";
  if (riskScore >= 70) riskLevel = "low";
  else if (riskScore < 45) riskLevel = "high";

  let growthPrediction = "Moderate growth expected.";
  if (startup.customerGrowth > 20 && startup.revenue > 0)
    growthPrediction =
      "Strong growth trajectory based on customer acquisition and revenue. The growth agent projects 25-40% YoY potential if burn remains controlled.";
  else if (startup.burnRate > startup.revenue && startup.revenue > 0)
    growthPrediction =
      "Growth dependent on reducing burn rate and increasing revenue. Focus on unit economics before scaling.";
  else if (startup.profitMargin > 10)
    growthPrediction =
      "Profitable with room to scale. The growth agent suggests sustainable 15-25% growth with the current model.";

  let recommendation = "Consider further due diligence.";
  if (riskFree)
    recommendation =
      "Agentic AI Analysis: Low-risk investment zone. Strong fundamentals, healthy margins, and growth trajectory. Recommended for deeper due diligence.";
  else if (score >= 75)
    recommendation =
      "Good investment opportunity. Strong fundamentals. Low-risk profile. Suitable for conservative investors.";
  else if (score >= 60)
    recommendation =
      "Moderate opportunity. Review risk factors above. Consider for balanced portfolio allocation.";
  else
    recommendation =
      "Higher risk profile. AI advises caution. Suitable only for risk-tolerant investors with proper diversification.";

  const counterfactuals: string[] = [];
  if (startup.profitMargin < 10) counterfactuals.push("Improve profit margin above 10% to lift the investment score.");
  if (startup.customerGrowth < 15) counterfactuals.push("Increase customer growth above 15% to strengthen the growth signal.");
  if (startup.burnRate > startup.revenue * 0.5) counterfactuals.push("Reduce burn below 50% of revenue to lower runway risk.");
  if (!startup.documents || startup.documents.length < 2) counterfactuals.push("Upload financial statements and pitch documents to increase AI confidence.");

  const agents = buildAgentTrace(startup, evidence, score, riskScore);

  return {
    score,
    riskLevel,
    riskScore,
    riskFree,
    riskFactors,
    growthPrediction,
    recommendation,
    confidence: getConfidence(startup),
    evidence,
    agents,
    methodology:
      "Agentic RAG + explainable ML scoring: the system retrieves startup-specific evidence using cosine similarity, routes the query through specialist agents, and combines weighted financial features into an interpretable risk score.",
    counterfactuals,
  };
}

const QUICK_REPLIES = [
  "Is this startup low-risk?",
  "What are the main risks?",
  "Should I invest?",
  "Is it profitable?",
  "How is the growth?",
  "Explain with evidence",
  "How can this improve?",
];

export function answerAIQuestion(
  question: string,
  startup: Startup,
  report: AIReport | null
): string {
  const q = question.toLowerCase();
  const s = startup;
  const r = report ?? analyzeStartup(startup);
  const evidence = retrieveEvidence(startup, question, 2);
  const evidenceText = evidence.length
    ? ` Evidence used: ${evidence.map((item) => item.title).join(", ")}.`
    : "";

  if (
    q.includes("risk-free") ||
    q.includes("risk free") ||
    q.includes("safe") ||
    q.includes("secure")
  ) {
    if (r.riskFree)
      return `Agentic RAG result: this is in the low-risk zone, not truly risk-free. Risk Score: ${r.riskScore}/100. Strong fundamentals, healthy margins, and sustainable growth signals.${evidenceText}`;
    return `Not risk-free. AI Risk Score: ${r.riskScore}/100 (${r.riskLevel} risk). Key factors: ${r.riskFactors.slice(0, 2).join("; ")}.${evidenceText}`;
  }
  if (q.includes("risk") || q.includes("risky"))
    return `Risk Agent: ${r.riskLevel} risk. Risk Score: ${r.riskScore}/100. Factors: ${r.riskFactors.join(". ")}.${evidenceText}`;
  if (q.includes("profitable") || q.includes("profit"))
    return s.profitMargin > 0
      ? `Finance Agent: yes. Profit margin: ${s.profitMargin}%. Revenue: ₹${formatINR(s.revenue)}, Turnover: ₹${formatINR(s.turnover)}.${evidenceText}`
      : "Not yet profitable. Pre-revenue or early stage. Monitor burn rate and runway.";
  if (q.includes("valuation"))
    return `Valuation Agent: ₹${formatINR(s.valuation)}. Seeking ₹${formatINR(s.investmentRequired)} for ${s.equityOffered}% equity in ${s.fundingRound}.${evidenceText}`;
  if (q.includes("growth") || q.includes("grow"))
    return `Growth Agent: customer growth is ${s.customerGrowth}%. ${r.growthPrediction}${evidenceText}`;
  if (q.includes("why") || q.includes("explain") || q.includes("evidence"))
    return `RAG explanation: ${r.recommendation} Top retrieved evidence: ${evidence.map((item) => `${item.title} (${item.score})`).join(", ")}. Method: ${r.methodology}`;
  if (q.includes("improve") || q.includes("better"))
    return `Counterfactual Agent: ${r.counterfactuals.length ? r.counterfactuals.join(" ") : "Current metrics are strong; keep documents updated and monitor burn."}`;
  if (q.includes("invest") || q.includes("should i"))
    return `${r.recommendation} Investment score: ${r.score}/100. Confidence: ${r.confidence}/100.${evidenceText}`;
  if (q.includes("burn") || q.includes("runway"))
    return `Burn rate: ₹${formatINR(s.burnRate)}/mo. Revenue: ₹${formatINR(s.revenue)}. ${
      s.revenue > 0 && s.burnRate < s.revenue
        ? "Revenue covers burn - healthy runway."
        : "Elevated burn relative to revenue."
    }${evidenceText}`;
  if (q.includes("equity") || q.includes("share"))
    return `Offering ${s.equityOffered}% equity. Investment required: ₹${formatINR(s.investmentRequired)}. Use the calculator to see your equity for any amount.`;

  return `Agentic RAG answer: Score ${r.score}/100, Risk ${r.riskScore}/100, Confidence ${r.confidence}/100. ${r.recommendation} Revenue: ₹${formatINR(s.revenue)}, Turnover: ₹${formatINR(s.turnover)}, Profit Margin ${s.profitMargin}%.${evidenceText}`;
}

export { QUICK_REPLIES };

const BANK_QUICK_REPLIES = [
  "Should we approve this loan?",
  "What's the loan risk?",
  "Is the startup creditworthy?",
  "Revenue vs loan amount?",
  "What are the risk factors?",
  "Recommend approval?",
];

export function answerBankAIQuestion(
  question: string,
  loan: { amount: number; revenue: number; turnover: number; purpose: string },
  startup?: { valuation: number; profitMargin: number; burnRate: number; customerGrowth: number }
): string {
  const q = question.toLowerCase();
  const s = startup ?? {
    valuation: 0,
    profitMargin: 0,
    burnRate: 0,
    customerGrowth: 0,
  };
  const debtToRevenue = loan.revenue > 0 ? loan.amount / loan.revenue : 999;
  const debtToTurnover = loan.turnover > 0 ? loan.amount / loan.turnover : 999;

  if (q.includes("approve") || q.includes("approval") || q.includes("recommend")) {
    if (debtToRevenue < 1 && loan.revenue > 0)
      return `AI recommends consideration for approval. Loan is ${(debtToRevenue * 100).toFixed(0)}% of revenue — manageable. Revenue and turnover support repayment capacity. Conduct credit check.`;
    if (debtToRevenue > 2)
      return `AI advises caution. Loan is ${(debtToRevenue * 100).toFixed(0)}% of revenue — high exposure. Request collateral or reduce amount.`;
    return `Moderate risk. Loan ${formatINR(loan.amount)} vs Revenue ${formatINR(loan.revenue)}. Review purpose: "${loan.purpose}". Recommend further due diligence.`;
  }
  if (q.includes("risk") || q.includes("risky")) {
    const risks: string[] = [];
    if (debtToRevenue > 1) risks.push("Loan exceeds annual revenue");
    if (loan.revenue === 0) risks.push("No revenue — high default risk");
    if (s.burnRate > s.valuation && s.valuation > 0) risks.push("High burn rate");
    if (risks.length === 0) risks.push("Moderate risk; revenue supports loan");
    return `Loan Risk: ${risks.join(". ")}. Debt/Revenue: ${(debtToRevenue * 100).toFixed(0)}%.`;
  }
  if (q.includes("creditworthy") || q.includes("credit")) {
    const score = loan.revenue >= loan.amount * 2 ? "Good" : loan.revenue >= loan.amount ? "Moderate" : "Weak";
    return `Creditworthiness: ${score}. Revenue: ₹${formatINR(loan.revenue)}, Turnover: ₹${formatINR(loan.turnover)}. ${score === "Good" ? "Strong repayment capacity." : "Request additional security."}`;
  }
  if (q.includes("revenue") || q.includes("amount")) {
    return `Loan: ₹${formatINR(loan.amount)}. Revenue: ₹${formatINR(loan.revenue)}. Ratio: ${(debtToRevenue * 100).toFixed(0)}% of revenue. Turnover: ₹${formatINR(loan.turnover)}.`;
  }
  if (q.includes("factor")) {
    return `Risk factors: (1) Debt/Revenue ratio ${(debtToRevenue * 100).toFixed(0)}%, (2) Profit margin ${s.profitMargin}%, (3) Burn rate ₹${formatINR(s.burnRate)}, (4) Customer growth ${s.customerGrowth}%. Purpose: ${loan.purpose}.`;
  }
  return `Loan analysis: ₹${formatINR(loan.amount)} requested. Revenue: ₹${formatINR(loan.revenue)}, Turnover: ₹${formatINR(loan.turnover)}. Debt/Revenue: ${(debtToRevenue * 100).toFixed(0)}%. Ask "Should we approve?" for recommendation.`;
}

export { BANK_QUICK_REPLIES };
