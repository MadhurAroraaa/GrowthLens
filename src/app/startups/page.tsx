"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StartupImage from "@/components/StartupImage";
import { api } from "@/lib/apiClient";
import { formatINR } from "@/lib/utils";
import { analyzeStartup } from "@/lib/ai";
import type { Startup } from "@/lib/types";

export default function StartupsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);

  useEffect(() => {
    api.startups.list("approved").then((res) => setStartups(res.startups)).catch(() => setStartups([]));
  }, []);

  const withScores = startups.map((s) => ({ ...s, report: analyzeStartup(s) }));

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d8cfc0] pb-6">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#0f766e]">Deal marketplace</p>
            <h1 className="text-4xl font-black tracking-tight text-[#16211d]">Explore Startups</h1>
            <p className="mt-3 max-w-2xl text-[#647069]">
              Agentic AI-analyzed deals with RAG evidence, risk assessment, confidence, and chatbot support.
            </p>
          </div>
          <div className="rounded-lg border border-[#d8cfc0] bg-[#fffdf7] px-4 py-3 text-sm">
            <span className="font-black text-[#16211d]">{withScores.length}</span>
            <span className="ml-2 text-[#647069]">approved startups</span>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {withScores.length === 0 ? (
            <p className="col-span-full rounded-lg border border-[#d8cfc0] bg-[#fffdf7] p-8 text-center text-[#647069]">
              No startups listed yet. Register your startup to appear here.
            </p>
          ) : (
            withScores.map((s) => (
              <Link
                key={s.id}
                href={`/startups/${s.id}`}
                className="group border border-[#d8cfc0] bg-[#fffdf7] p-5 shadow-lg shadow-[#16211d]/5 transition hover:-translate-y-0.5 hover:border-[#0f766e]"
              >
                <div className="mb-3 flex items-center gap-3">
                  <StartupImage name={s.name} size={56} />
                  <div className="flex-1">
                    <h3 className="font-black text-[#16211d] group-hover:text-[#0f766e]">{s.name}</h3>
                    {s.report.riskFree && (
                      <span className="inline-block rounded-full bg-[#0f766e]/10 px-2 py-0.5 text-xs font-bold text-[#0f766e]">
                        Low-Risk
                      </span>
                    )}
                  </div>
                </div>
                <p className="mb-4 text-sm font-medium text-[#647069]">{s.industry}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="rounded-lg bg-[#f8f4ec] px-3 py-2 font-bold text-[#0f766e]">Score {s.report.score}</span>
                  <span className="rounded-lg bg-[#f8f4ec] px-3 py-2 font-bold text-[#b45309]">Safety {s.report.riskScore}</span>
                </div>
                <div className="mt-4 flex justify-between border-t border-[#d8cfc0] pt-3 text-sm">
                  <span className="text-[#647069]">Valuation</span>
                  <span className="font-bold text-[#16211d]">{formatINR(s.valuation)}</span>
                </div>
                <div className="mt-1 flex justify-between text-sm">
                  <span className="text-[#647069]">Seeking</span>
                  <span className="font-bold">{formatINR(s.investmentRequired)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
        <p className="mt-12 text-center text-xs text-[#647069]">
          SEBI-aware platform. See{" "}
          <Link href="/legal" className="font-bold text-[#0f766e] hover:underline">
            Legal & Risk Disclosure
          </Link>{" "}
          before investing.
        </p>
      </div>
      <Footer />
    </div>
  );
}
