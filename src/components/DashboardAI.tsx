"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, Send } from "lucide-react";
import { analyzeStartup, answerBankAIQuestion } from "@/lib/ai";
import { api } from "@/lib/apiClient";
import { formatINR } from "@/lib/utils";
import type { Startup, UserRole } from "@/lib/types";

const QUICK_BY_ROLE: Record<UserRole, string[]> = {
  investor: ["Should I invest in this startup?", "Which startup is low-risk?", "Best investment opportunity?", "What to check before investing?"],
  startup: ["How to improve my pitch?", "What metrics matter to investors?", "Is my valuation fair?", "How to attract investors?"],
  bank: ["Which loan requests are low risk?", "What's the platform loan risk?", "Credit assessment guidelines?", "Approval criteria?"],
  admin: ["Platform health overview?", "Any high-risk startups?", "Investment trends?", "Compliance check?"],
};

async function getAIResponse(question: string, role: UserRole): Promise<string> {
  const q = question.toLowerCase();
  const startups = await api.startups.list("approved").then((res) => res.startups).catch(() => [] as Startup[]);
  const topStartup = startups.length ? startups[0] : null;
  const report = topStartup ? analyzeStartup(topStartup) : null;

  if (role === "investor") {
    if (topStartup && (q.includes("invest") || q.includes("risk-free") || q.includes("low-risk") || q.includes("opportunity"))) {
      return api.ai.ask(topStartup.id, q).then((res) => res.answer).catch(() => "AI service unavailable.");
    }
    if (q.includes("which") || q.includes("best")) {
      const sorted = startups.map((s) => ({ s, r: analyzeStartup(s) })).sort((a, b) => b.r.score - a.r.score);
      if (sorted.length === 0) return "No startups listed yet. Browse once startups are approved.";
      const top = sorted[0];
      return `Top pick: ${top.s.name}. Score: ${top.r.score}/100. ${top.r.riskFree ? "Low-risk zone. " : ""}${top.r.recommendation}`;
    }
    return "Ask about a specific startup on its page, or browse Startups for AI analysis. Key: check valuation, revenue, burn rate, and AI risk score.";
  }

  if (role === "startup") {
    if (q.includes("pitch") || q.includes("improve")) return "Focus on: clear problem, traction (revenue, users), unit economics, and use of funds. Add metrics, documents, and update regularly.";
    if (q.includes("valuation")) return "Valuation should align with revenue multiples, comparable deals, and growth stage. Add financials and let AI score guide you.";
    if (q.includes("attract")) return "Complete your profile: documents, revenue, growth metrics. Get admin approval. AI analysis helps investors trust your data.";
    return "Ensure documents, metrics, and description are complete. Admin approval required. Use AI analysis on your startup page to see investor view.";
  }

  if (role === "bank") {
      const loans = await api.loans.list().then((res) => res.loans.filter((l) => l.status === "pending"));
    if (loans.length && (q.includes("loan") || q.includes("risk") || q.includes("approval"))) {
      const loan = loans[0];
      const startup = startups.find((s) => s.id === loan.startupId);
      return answerBankAIQuestion(q, loan, startup ?? undefined);
    }
    if (q.includes("low risk") || q.includes("which")) {
      if (loans.length === 0) return "No pending loans.";
      const withStartup = loans.map((l) => ({ loan: l, s: startups.find((s) => s.id === l.startupId) })).filter((x) => x.s);
      const best = withStartup.filter((x) => x.s && x.s.revenue >= x.loan.amount)[0];
      return best ? `Lowest risk: ${best.loan.startupName}. Revenue covers loan. Review in Loan Requests.` : "Review each loan's revenue vs amount. Use AI on each request.";
    }
    return "Go to Loan Requests, expand a request, use AI Loan Analyst for risk and approval recommendations.";
  }

  if (role === "admin") {
    if (q.includes("health") || q.includes("overview")) {
      const approved = startups.length;
      const pending = await api.startups.list().then((res) => res.startups.filter((s) => s.status === "pending").length);
      const inv = await api.investments.listAll().then((res) => res.investments);
      const total = inv.reduce((s, i) => s + i.amount, 0);
      const allLoans = await api.loans.list().then((res) => res.loans);
      return `Platform: ${approved} approved, ${pending} pending startups. ${inv.length} investments (${formatINR(total)}). ${allLoans.length} loans.`;
    }
    if (q.includes("high-risk") || q.includes("risk")) {
      const withReport = startups.map((s) => ({ s, r: analyzeStartup(s) })).filter((x) => x.r.riskScore < 50);
      return withReport.length ? `High-risk: ${withReport.map((x) => x.s.name).join(", ")}. Review documents before issues.` : "No high-risk approved startups.";
    }
    return "Use expandable startup cards to review documents before approve/reject. Check Platform Overview for stats.";
  }

  return "Ask a question relevant to your role.";
}

interface DashboardAIProps {
  role: UserRole;
}

export default function DashboardAI({ role }: DashboardAIProps) {
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    setError("");
    setInput("");
    setMessages((m) => [...m, { role: "user" as const, text: t }]);
    const reply = await getAIResponse(t, role).catch((err: Error) => {
      setError(err.message || "Assistant request failed");
      return "Assistant is temporarily unavailable. Please retry.";
    });
    setMessages((m) => [...m, { role: "ai" as const, text: reply }]);
  };

  const quick = QUICK_BY_ROLE[role] || QUICK_BY_ROLE.investor;

  return (
    <div className="flex h-full min-h-[320px] flex-col overflow-hidden rounded-xl border border-[#d8cfc0] bg-[#fffdf7] shadow-lg shadow-[#16211d]/5">
      <div className="border-b border-[#d8cfc0] bg-[#16211d] px-4 py-3 text-[#fffdf7]">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-[#f6d365]" />
          <h3 className="font-semibold text-[#fffdf7]">Agentic AI Assistant</h3>
        </div>
        <p className="mt-1 text-xs text-[#b8c2bb]">Ask anything. Get evidence-backed recommendations.</p>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {error && <div className="rounded border border-amber-400 bg-amber-100 px-3 py-2 text-xs text-amber-800">{error}</div>}
        {messages.length === 0 ? (
          <div>
            <p className="mb-2 text-sm text-slate-400">Try:</p>
            <div className="flex flex-wrap gap-2">
              {quick.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="rounded-full border border-[#d8cfc0] bg-[#f8f4ec] px-3 py-1.5 text-xs font-semibold text-[#16211d] hover:border-[#0f766e] hover:bg-[#ece5d8]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-[#0f766e] text-[#fffdf7]"
                    : "whitespace-pre-line border border-[#d8cfc0] bg-[#f8f4ec] text-[#16211d]"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-[#d8cfc0] bg-[#f8f4ec] p-3">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Ask AI..."
            className="flex-1 rounded-lg border border-[#d8cfc0] bg-[#fffdf7] px-3 py-2 text-sm text-[#16211d] outline-none focus:border-[#0f766e]"
          />
          <button
            onClick={() => send(input)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f766e] px-4 py-2 text-sm font-semibold text-[#fffdf7] hover:bg-[#115e59]"
          >
            <Send size={15} />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
