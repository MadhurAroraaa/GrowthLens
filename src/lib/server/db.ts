import type { ChatMessage, Investment, LoanRequest, Startup, User } from "@/lib/types";
import { getSupabase } from "./supabase";

export type StoredUser = Omit<User, "password"> & { passwordHash: string };

export async function listUsers(): Promise<StoredUser[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("users").select("*");
  if (error) throw new Error(error.message);
  return (data ?? []).map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    passwordHash: u.password_hash,
  }));
}

export async function getUserByEmail(email: string): Promise<StoredUser | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("users").select("*").eq("email", email).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return { id: data.id, email: data.email, name: data.name, role: data.role, passwordHash: data.password_hash };
}

export async function createUser(user: StoredUser) {
  const supabase = getSupabase();
  const { error } = await supabase.from("users").insert({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    password_hash: user.passwordHash,
  });
  if (error) throw new Error(error.message);
}

export async function deleteUserCascade(userId: string) {
  const supabase = getSupabase();
  const { error: usersError } = await supabase.from("users").delete().eq("id", userId);
  if (usersError) throw new Error(usersError.message);
  await supabase.from("investments").delete().eq("investor_id", userId);
  await supabase.from("chats").delete().or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
  await supabase.from("startups").update({ status: "rejected" }).eq("owner_id", userId);
}

function mapStartup(row: any): Startup {
  return {
    id: row.id,
    name: row.name,
    image: row.image ?? undefined,
    industry: row.industry,
    description: row.description,
    founderName: row.founder_name,
    ownerId: row.owner_id,
    status: row.status,
    valuation: row.valuation,
    fundingRound: row.funding_round,
    investmentRequired: row.investment_required,
    equityOffered: row.equity_offered,
    revenue: row.revenue,
    turnover: row.turnover,
    profitMargin: row.profit_margin,
    burnRate: row.burn_rate,
    customerGrowth: row.customer_growth,
    fundingRaised: row.funding_raised,
    revenueHistory: row.revenue_history ?? [],
    documents: row.documents ?? [],
    createdAt: row.created_at,
  };
}

export async function listStartups(filters?: { status?: Startup["status"]; ownerId?: string }) {
  const supabase = getSupabase();
  let query = supabase.from("startups").select("*");
  if (filters?.status) query = query.eq("status", filters.status);
  if (filters?.ownerId) query = query.eq("owner_id", filters.ownerId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapStartup);
}

export async function getStartupById(id: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("startups").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapStartup(data) : null;
}

export async function createStartup(startup: Startup) {
  const supabase = getSupabase();
  const { error } = await supabase.from("startups").insert({
    id: startup.id,
    name: startup.name,
    image: startup.image ?? null,
    industry: startup.industry,
    description: startup.description,
    founder_name: startup.founderName,
    owner_id: startup.ownerId,
    status: startup.status,
    valuation: startup.valuation,
    funding_round: startup.fundingRound,
    investment_required: startup.investmentRequired,
    equity_offered: startup.equityOffered,
    revenue: startup.revenue,
    turnover: startup.turnover,
    profit_margin: startup.profitMargin,
    burn_rate: startup.burnRate,
    customer_growth: startup.customerGrowth,
    funding_raised: startup.fundingRaised,
    revenue_history: startup.revenueHistory,
    documents: startup.documents ?? [],
    created_at: startup.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function updateStartup(id: string, updates: Partial<Startup>) {
  const supabase = getSupabase();
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.image !== undefined) payload.image = updates.image;
  if (updates.industry !== undefined) payload.industry = updates.industry;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.founderName !== undefined) payload.founder_name = updates.founderName;
  if (updates.ownerId !== undefined) payload.owner_id = updates.ownerId;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.valuation !== undefined) payload.valuation = updates.valuation;
  if (updates.fundingRound !== undefined) payload.funding_round = updates.fundingRound;
  if (updates.investmentRequired !== undefined) payload.investment_required = updates.investmentRequired;
  if (updates.equityOffered !== undefined) payload.equity_offered = updates.equityOffered;
  if (updates.revenue !== undefined) payload.revenue = updates.revenue;
  if (updates.turnover !== undefined) payload.turnover = updates.turnover;
  if (updates.profitMargin !== undefined) payload.profit_margin = updates.profitMargin;
  if (updates.burnRate !== undefined) payload.burn_rate = updates.burnRate;
  if (updates.customerGrowth !== undefined) payload.customer_growth = updates.customerGrowth;
  if (updates.fundingRaised !== undefined) payload.funding_raised = updates.fundingRaised;
  if (updates.revenueHistory !== undefined) payload.revenue_history = updates.revenueHistory;
  if (updates.documents !== undefined) payload.documents = updates.documents;
  const { error } = await supabase.from("startups").update(payload).eq("id", id);
  if (error) throw new Error(error.message);
}

function mapLoan(row: any): LoanRequest {
  return {
    id: row.id,
    startupId: row.startup_id,
    startupName: row.startup_name,
    amount: row.amount,
    purpose: row.purpose,
    status: row.status,
    revenue: row.revenue,
    turnover: row.turnover,
    createdAt: row.created_at,
  };
}

export async function listLoans() {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("loans").select("*");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapLoan);
}

export async function createLoan(loan: LoanRequest) {
  const supabase = getSupabase();
  const { error } = await supabase.from("loans").insert({
    id: loan.id,
    startup_id: loan.startupId,
    startup_name: loan.startupName,
    amount: loan.amount,
    purpose: loan.purpose,
    status: loan.status,
    revenue: loan.revenue,
    turnover: loan.turnover,
    created_at: loan.createdAt,
  });
  if (error) throw new Error(error.message);
}

export async function updateLoanStatus(id: string, status: "approved" | "rejected") {
  const supabase = getSupabase();
  const { error } = await supabase.from("loans").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

function mapInvestment(row: any): Investment {
  return {
    id: row.id,
    startupId: row.startup_id,
    investorId: row.investor_id,
    amount: row.amount,
    equity: row.equity,
    createdAt: row.created_at,
  };
}

export async function listInvestments() {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("investments").select("*");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapInvestment);
}

export async function createInvestment(investment: Investment) {
  const supabase = getSupabase();
  const { error } = await supabase.from("investments").insert({
    id: investment.id,
    startup_id: investment.startupId,
    investor_id: investment.investorId,
    amount: investment.amount,
    equity: investment.equity,
    created_at: investment.createdAt,
  });
  if (error) throw new Error(error.message);
}

function mapChat(row: any): ChatMessage {
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    content: row.content,
    timestamp: row.timestamp,
  };
}

export async function listChatsBetween(a: string, b: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("chats")
    .select("*")
    .or(`and(sender_id.eq.${a},receiver_id.eq.${b}),and(sender_id.eq.${b},receiver_id.eq.${a})`)
    .order("timestamp", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapChat);
}

export async function createChat(msg: ChatMessage) {
  const supabase = getSupabase();
  const { error } = await supabase.from("chats").insert({
    id: msg.id,
    sender_id: msg.senderId,
    receiver_id: msg.receiverId,
    content: msg.content,
    timestamp: msg.timestamp,
    created_at: msg.timestamp,
  });
  if (error) throw new Error(error.message);
}
