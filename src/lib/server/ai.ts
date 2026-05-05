import OpenAI from "openai";
import type { AIReport, Startup } from "@/lib/types";
import { analyzeStartup } from "@/lib/ai";

type EmbeddedChunk = {
  title: string;
  text: string;
  vector: number[];
};

const memoryIndex = new Map<string, EmbeddedChunk[]>();
const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how", "in", "is", "it", "of", "on", "or", "the", "to", "what", "which", "with",
]);

function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let am = 0;
  let bm = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    dot += av * bv;
    am += av * av;
    bm += bv * bv;
  }
  if (!am || !bm) return 0;
  return dot / (Math.sqrt(am) * Math.sqrt(bm));
}

function buildChunks(startup: Startup) {
  return [
    {
      title: "Business Profile",
      text: `${startup.name} in ${startup.industry}. Founder ${startup.founderName}. ${startup.description}`,
    },
    {
      title: "Financial Metrics",
      text: `Valuation ${startup.valuation}, revenue ${startup.revenue}, turnover ${startup.turnover}, funding raised ${startup.fundingRaised}, investment required ${startup.investmentRequired}, equity offered ${startup.equityOffered}.`,
    },
    {
      title: "Unit Economics",
      text: `Profit margin ${startup.profitMargin}%, burn rate ${startup.burnRate}, customer growth ${startup.customerGrowth}%`,
    },
    {
      title: "Revenue History",
      text: startup.revenueHistory.map((r) => `${r.month}:${r.value}`).join(", ") || "No monthly history",
    },
    {
      title: "Documents",
      text: startup.documents?.map((d) => `${d.name} ${d.description ?? ""} ${d.url ?? ""}`).join(". ") || "No documents submitted",
    },
  ];
}

function getProvider() {
  return (process.env.AI_PROVIDER ?? "openai").toLowerCase();
}

function getClient() {
  const provider = getProvider();
  if (provider === "groq") {
    const key = process.env.GROQ_API_KEY;
    if (!key) return null;
    // Groq supports OpenAI-compatible chat completions.
    return new OpenAI({ apiKey: key, baseURL: "https://api.groq.com/openai/v1" });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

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

function lexicalSimilarity(a: string, b: string) {
  const ta = termFrequency(tokenize(a));
  const tb = termFrequency(tokenize(b));
  let dot = 0;
  let am = 0;
  let bm = 0;
  ta.forEach((v, k) => {
    dot += v * (tb.get(k) ?? 0);
    am += v * v;
  });
  tb.forEach((v) => {
    bm += v * v;
  });
  if (!am || !bm) return 0;
  return dot / (Math.sqrt(am) * Math.sqrt(bm));
}

async function getEmbedding(text: string) {
  if (getProvider() !== "openai") return null;
  const client = getClient();
  if (!client) return null;
  const emb = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return emb.data[0]?.embedding ?? null;
}

export async function retrieveEvidence(startup: Startup, question: string, limit = 3) {
  const existing = memoryIndex.get(startup.id);
  let chunks = existing;
  if (!chunks) {
    const built = buildChunks(startup);
    const withEmbeddings: EmbeddedChunk[] = [];
    for (const chunk of built) {
      const vector = await getEmbedding(chunk.text);
      if (vector) withEmbeddings.push({ ...chunk, vector });
    }
    chunks = withEmbeddings;
    memoryIndex.set(startup.id, chunks);
  }

  const qVec = await getEmbedding(question);
  if (!chunks.length || !qVec) {
    // Fallback retrieval for providers without embedding endpoint configured.
    return buildChunks(startup)
      .map((c) => ({ ...c, score: lexicalSimilarity(question, c.text) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  return chunks
    .map((c) => ({ title: c.title, text: c.text, score: cosineSimilarity(qVec, c.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function normalizeToPointWise(answer: string) {
  const text = answer.trim();
  if (!text) return "## Recommendation\n- No answer generated.";

  if (/^\s*[-*]\s+/m.test(text)) return text;

  const sentences = text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (!sentences.length) return "## Recommendation\n- No answer generated.";
  return ["## Recommendation", ...sentences.map((s) => `- ${s}`)].join("\n");
}

export async function answerWithRag(question: string, startup: Startup, report: AIReport) {
  const evidence = await retrieveEvidence(startup, question, 3);
  const client = getClient();
  if (!client) {
    return [
      "## Quick View",
      `- AI key is missing, so this is a fallback summary.`,
      `- Score: ${report.score}/100`,
      `- Risk score: ${report.riskScore}/100`,
      `- Evidence used: ${evidence.map((e) => e.title).join(", ")}`,
    ].join("\n");
  }

  const provider = getProvider();
  const response = await client.chat.completions.create({
    model: provider === "groq" ? (process.env.GROQ_MODEL ?? "llama-3.1-8b-instant") : "gpt-4.1-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          [
            "You are a startup investment analyst for an India-focused platform.",
            "Use only the provided evidence and report values. Do not invent data.",
            "IMPORTANT CURRENCY RULES:",
            "- All monetary values are in Indian Rupees (INR).",
            "- Never convert to USD or any other currency.",
            "- Always display currency with the rupee symbol, e.g. ₹50,00,000.",
            "IMPORTANT FORMAT RULES:",
            "- Keep output easy to scan with short sections and bullet points.",
            "- Do not write one long paragraph.",
            "- Every insight must be written as bullet points only.",
            "- Use this exact structure:",
            "## Recommendation",
            "- <2 to 4 bullets>",
            "## Key Metrics (INR)",
            "- <valuation, revenue, turnover, burn, investment required>",
            "## 3-Year Projection (INR)",
            "- Year 1: <short bullet>",
            "- Year 2: <short bullet>",
            "- Year 3: <short bullet>",
            "## Risks & Next Steps",
            "- <2 to 4 bullets>",
            "Keep each bullet concise and practical.",
          ].join("\n"),
      },
      {
        role: "user",
        content: `Question: ${question}\n\nStartup: ${startup.name}\nReport score: ${report.score}, riskScore: ${report.riskScore}, recommendation: ${report.recommendation}\n\nEvidence:\n${evidence
          .map((e) => `- ${e.title}: ${e.text}`)
          .join("\n")}`,
      },
    ],
  });
  const raw = response.choices[0]?.message?.content ?? "No answer generated.";
  return normalizeToPointWise(raw);
}

export function analyze(startup: Startup) {
  return analyzeStartup(startup);
}
