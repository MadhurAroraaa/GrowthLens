import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Landmark,
  LineChart,
  ShieldCheck,
  Users,
} from "lucide-react";
import Footer from "@/components/Footer";

const features = [
  {
    title: "RAG Evidence",
    desc: "Every answer is grounded in startup metrics, documents, and profile data.",
    icon: Bot,
  },
  {
    title: "Risk Engine",
    desc: "Weighted scoring explains burn, margin, runway, growth, and confidence.",
    icon: ShieldCheck,
  },
  {
    title: "Deal Analytics",
    desc: "Charts make revenue, valuation, and investor allocation easy to compare.",
    icon: BarChart3,
  },
];

const roles = [
  {
    title: "Investor",
    desc: "Compare startups, review AI evidence, and track portfolio exposure.",
    href: "/signup?role=investor",
    icon: Users,
  },
  {
    title: "Startup",
    desc: "Register the venture, submit metrics, and improve AI confidence.",
    href: "/signup?role=startup",
    icon: Building2,
  },
  {
    title: "Bank",
    desc: "Review loan requests with credit and repayment risk assistance.",
    href: "/signup?role=bank",
    icon: Landmark,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f4f0e8] text-[#16211d]">
      <nav className="sticky top-0 z-30 border-b border-[#d8cfc0] bg-[#f4f0e8]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#16211d] text-sm font-black text-[#fffdf7]">
              GL
            </span>
            <span className="hidden sm:block">
              <span className="block text-lg font-bold leading-none">GrowthLens</span>
              <span className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.22em] text-[#647069]">AI deal room</span>
            </span>
          </Link>
          <div className="flex min-w-0 items-center justify-end gap-1 overflow-x-auto sm:gap-2">
            <Link href="/legal" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-[#647069] hover:bg-[#ece5d8] sm:inline-flex">
              Legal
            </Link>
            <Link href="/startups" className="rounded-lg px-3 py-2 text-sm font-medium text-[#16211d] hover:bg-[#ece5d8]">
              Startups
            </Link>
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-[#16211d] hover:bg-[#ece5d8]">
              Login
            </Link>
            <Link
              href="/signup?role=investor"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0f766e] px-3 py-2 text-sm font-semibold text-[#fffdf7] shadow-lg shadow-[#0f766e]/20 hover:bg-[#115e59]"
            >
              Join
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="mx-auto grid min-h-[calc(100vh-74px)] max-w-7xl content-center gap-10 px-4 py-12">
          <div className="max-w-4xl">
            <p className="mb-4 inline-flex rounded-full border border-[#d8cfc0] bg-[#fffdf7] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#0f766e]">
              Agentic RAG for startup due diligence
            </p>
            <h1 className="max-w-5xl text-4xl font-black leading-[0.98] tracking-tight text-[#16211d] md:text-7xl">
              A cleaner way to judge startup risk before capital moves.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#647069]">
              GrowthLens turns startup profiles into evidence-backed AI reports, agent traces,
              risk scores, confidence signals, and investor-ready charts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/startups"
                className="inline-flex items-center gap-2 rounded-lg bg-[#16211d] px-6 py-3 font-semibold text-[#fffdf7] hover:bg-[#24332e]"
              >
                Open Deal Room
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/signup?role=startup"
                className="rounded-lg border border-[#d8cfc0] bg-[#fffdf7] px-6 py-3 font-semibold text-[#16211d] hover:bg-[#ece5d8]"
              >
                List a Startup
              </Link>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="border border-[#d8cfc0] bg-[#fffdf7] p-5 shadow-xl shadow-[#16211d]/5">
              <div className="mb-5 flex items-center justify-between border-b border-[#d8cfc0] pb-4">
                <div>
                  <p className="text-sm font-semibold text-[#647069]">AI Investment Memo</p>
                  <h2 className="text-2xl font-black">NovaPay Analytics</h2>
                </div>
                <span className="rounded-lg bg-[#0f766e]/10 px-3 py-1 text-sm font-bold text-[#0f766e]">
                  Low-risk zone
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  ["Score", "86/100", "#0f766e"],
                  ["Confidence", "78/100", "#b45309"],
                  ["Risk", "Low", "#2563eb"],
                ].map(([label, value, color]) => (
                  <div key={label} className="border border-[#d8cfc0] bg-[#f8f4ec] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#647069]">{label}</p>
                    <p className="mt-2 text-3xl font-black" style={{ color }}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1.2fr]">
                <div className="border border-[#d8cfc0] bg-[#f8f4ec] p-4">
                  <p className="mb-3 text-sm font-bold">Agent trace</p>
                  {["Retriever", "Risk Agent", "Valuation", "Generator"].map((step) => (
                    <div key={step} className="mb-2 flex items-center gap-2 text-sm text-[#647069]">
                      <span className="h-2 w-2 rounded-full bg-[#0f766e]" />
                      {step}
                    </div>
                  ))}
                </div>
                <div className="border border-[#d8cfc0] bg-[#f8f4ec] p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <LineChart size={18} className="text-[#0f766e]" />
                    <p className="text-sm font-bold">Revenue signal</p>
                  </div>
                  <div className="flex h-28 items-end gap-2">
                    {[38, 48, 44, 62, 70, 86, 78, 94].map((height, index) => (
                      <span
                        key={index}
                        className="flex-1 rounded-t bg-[#0f766e]"
                        style={{ height: `${height}%`, opacity: 0.45 + index * 0.06 }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="border border-[#d8cfc0] bg-[#fffdf7] p-5 shadow-lg shadow-[#16211d]/5">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[#ece5d8] text-[#0f766e]">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-black">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#647069]">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-[#d8cfc0] bg-[#fffdf7]">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-12 md:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <Link key={role.title} href={role.href} className="group border border-[#d8cfc0] bg-[#f8f4ec] p-5 hover:border-[#0f766e]">
                  <Icon size={22} className="mb-8 text-[#0f766e]" />
                  <h3 className="text-xl font-black">{role.title}</h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-[#647069]">{role.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#0f766e]">
                    Continue
                    <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
