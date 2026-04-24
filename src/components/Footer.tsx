"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#d8cfc0] bg-[#16211d] text-[#fffdf7]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#fffdf7] text-sm font-black text-[#16211d]">
                GL
              </span>
              <div>
                <h4 className="font-black">GrowthLens</h4>
                <p className="text-xs uppercase tracking-[0.22em] text-[#b8c2bb]">AI deal room</p>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-6 text-[#b8c2bb]">
              Startup investment analysis with agentic RAG, explainable scores, and SEBI-aware risk disclosures.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-[#f6d365]">Platform</h4>
            <ul className="space-y-2 text-sm text-[#dce3df]">
              <li><Link href="/startups" className="hover:text-[#f6d365]">Browse Deals</Link></li>
              <li><Link href="/signup?role=investor" className="hover:text-[#f6d365]">Investor Access</Link></li>
              <li><Link href="/signup?role=startup" className="hover:text-[#f6d365]">Startup Workspace</Link></li>
              <li><Link href="/signup?role=bank" className="hover:text-[#f6d365]">Credit Desk</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-[#f6d365]">Legal</h4>
            <ul className="space-y-2 text-sm text-[#dce3df]">
              <li><Link href="/legal/sebi" className="hover:text-[#f6d365]">SEBI Disclosures</Link></li>
              <li><Link href="/legal/terms" className="hover:text-[#f6d365]">Terms of Use</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-[#f6d365]">Privacy Policy</Link></li>
              <li><Link href="/legal/risk" className="hover:text-[#f6d365]">Risk Disclosure</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-[#f6d365]">Submission Note</h4>
            <p className="text-sm leading-6 text-[#dce3df]">
              Demo the startup page to show retrieval evidence, AI agent trace, confidence, and counterfactual suggestions.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#31423b] pt-5 text-sm text-[#b8c2bb]">
          © {new Date().getFullYear()} GrowthLens AI. Educational project, not financial advice.
        </div>
      </div>
    </footer>
  );
}
