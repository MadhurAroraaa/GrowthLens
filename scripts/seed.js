const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required to seed.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function user(name, email, role, passwordHash) {
  return { id: crypto.randomUUID(), name, email, role, passwordHash };
}

function startup(ownerId, name, industry, status, metrics = {}) {
  return {
    id: crypto.randomUUID(),
    name,
    industry,
    description: `${name} is building in ${industry}.`,
    founderName: "Founder",
    ownerId,
    status,
    valuation: metrics.valuation ?? 50000000,
    fundingRound: "Seed",
    investmentRequired: metrics.investmentRequired ?? 5000000,
    equityOffered: metrics.equityOffered ?? 10,
    revenue: metrics.revenue ?? 2000000,
    turnover: metrics.turnover ?? 2200000,
    profitMargin: metrics.profitMargin ?? 12,
    burnRate: metrics.burnRate ?? 600000,
    customerGrowth: metrics.customerGrowth ?? 18,
    fundingRaised: metrics.fundingRaised ?? 10000000,
    revenueHistory: [
      { month: "Jan", value: 1300000 },
      { month: "Feb", value: 1700000 },
      { month: "Mar", value: metrics.revenue ?? 2000000 },
    ],
    documents: [{ name: "Pitch Deck", description: "v1" }, { name: "Financials", description: "Last quarter" }],
    createdAt: new Date().toISOString(),
  };
}

async function run() {
  const defaultPassword = "Pass@123";
  const passwordHash = await bcrypt.hash(defaultPassword, 10);
  const admin = user("Admin User", "admin@growthlens.ai", "admin", passwordHash);
  const investor = user("Investor User", "investor@growthlens.ai", "investor", passwordHash);
  const bank = user("Bank User", "bank@growthlens.ai", "bank", passwordHash);
  const founder = user("Startup User", "startup@growthlens.ai", "startup", passwordHash);

  const approvedStartup = startup(founder.id, "NovaPay", "Fintech", "approved");
  const pendingStartup = startup(founder.id, "AgriGrid", "AgriTech", "pending", {
    revenue: 400000,
    turnover: 550000,
    profitMargin: -8,
    customerGrowth: 7,
  });

  const usersRows = [admin, investor, bank, founder].map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    password_hash: u.passwordHash,
  }));
  const startupsRows = [approvedStartup, pendingStartup].map((s) => ({
    id: s.id,
    name: s.name,
    image: s.image ?? null,
    industry: s.industry,
    description: s.description,
    founder_name: s.founderName,
    owner_id: s.ownerId,
    status: s.status,
    valuation: s.valuation,
    funding_round: s.fundingRound,
    investment_required: s.investmentRequired,
    equity_offered: s.equityOffered,
    revenue: s.revenue,
    turnover: s.turnover,
    profit_margin: s.profitMargin,
    burn_rate: s.burnRate,
    customer_growth: s.customerGrowth,
    funding_raised: s.fundingRaised,
    revenue_history: s.revenueHistory,
    documents: s.documents ?? [],
    created_at: s.createdAt,
  }));
  const investmentsRows = [
    {
      id: crypto.randomUUID(),
      startup_id: approvedStartup.id,
      investor_id: investor.id,
      amount: 1000000,
      equity: 2,
      created_at: new Date().toISOString(),
    },
  ];
  const loansRows = [
    {
      id: crypto.randomUUID(),
      startup_id: approvedStartup.id,
      startup_name: approvedStartup.name,
      amount: 750000,
      purpose: "Expand sales team",
      status: "pending",
      revenue: approvedStartup.revenue,
      turnover: approvedStartup.turnover,
      created_at: new Date().toISOString(),
    },
  ];

  await supabase.from("chats").delete().not("id", "is", null);
  await supabase.from("investments").delete().not("id", "is", null);
  await supabase.from("loans").delete().not("id", "is", null);
  await supabase.from("startups").delete().not("id", "is", null);
  await supabase.from("users").delete().not("id", "is", null);

  await supabase.from("users").insert(usersRows);
  await supabase.from("startups").insert(startupsRows);
  await supabase.from("investments").insert(investmentsRows);
  await supabase.from("loans").insert(loansRows);
  console.log("Seed complete.");
  console.log("Demo password for all users:", defaultPassword);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
