"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, Send } from "lucide-react";
import { QUICK_REPLIES } from "@/lib/ai";
import { api } from "@/lib/apiClient";
import type { Startup, AIReport } from "@/lib/types";

interface AIChatbotProps {
  startup: Startup;
  report: AIReport | null;
  className?: string;
}

interface ChatEntry {
  role: "user" | "ai";
  text: string;
}

export default function AIChatbot({ startup, report, className = "" }: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatEntry[]>([]);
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
    setMessages((m) => [...m, { role: "user", text: t }]);
    const reply = await api.ai
      .ask(startup.id, t)
      .then((res) => res.answer)
      .catch((err: Error) => {
        setError(err.message || "AI request failed.");
        return `Fallback: score ${report?.score ?? "N/A"}, risk ${report?.riskScore ?? "N/A"}.`;
      });
    setMessages((m) => [...m, { role: "ai", text: reply }]);
  };

  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-[#d8cfc0] bg-[#fffdf7] shadow-lg shadow-[#16211d]/5 ${className}`}>
      <div className="border-b border-[#d8cfc0] bg-[#16211d] px-4 py-3 text-[#fffdf7]">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-[#f6d365]" />
          <h3 className="font-semibold text-[#fffdf7]">Agentic RAG Investment Analyst</h3>
        </div>
        <p className="mt-1 text-xs text-[#b8c2bb]">Ask anything about this startup with retrieved evidence</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-80 min-h-64">
        {error && <div className="rounded border border-amber-400 bg-amber-100 px-3 py-2 text-xs text-amber-800">{error}</div>}
        {messages.length === 0 ? (
          <div>
            <p className="mb-3 text-sm text-slate-400">
              Try: &quot;Explain with evidence&quot; or &quot;How can this improve?&quot;
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_REPLIES.map((q) => (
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
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-[#0f766e] text-[#fffdf7]"
                    : "border border-[#d8cfc0] bg-[#f8f4ec] text-[#16211d]"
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
            placeholder="Ask the AI analyst..."
            className="flex-1 rounded-lg border border-[#d8cfc0] bg-[#fffdf7] px-3 py-2 text-sm text-[#16211d] placeholder-[#647069] outline-none focus:border-[#0f766e]"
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
