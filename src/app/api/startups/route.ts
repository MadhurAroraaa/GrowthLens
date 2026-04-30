import { NextResponse } from "next/server";
import type { Startup } from "@/lib/types";
import { badRequest, parseBody, requireSession } from "@/lib/server/api";
import { createStartup, listStartups } from "@/lib/server/db";
import { z } from "zod";

const startupCreateSchema = z.object({
  name: z.string().min(2),
  industry: z.string().optional(),
  description: z.string().optional(),
  founderName: z.string().optional(),
  documents: z
    .array(
      z.object({
        name: z.string().min(1),
        url: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
});

export async function GET(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  if (scope === "approved") return NextResponse.json({ startups: await listStartups({ status: "approved" }) });
  if (scope === "mine") return NextResponse.json({ startups: await listStartups({ ownerId: auth.session.sub }) });
  if (auth.session.role !== "admin") return NextResponse.json({ startups: await listStartups({ status: "approved" }) });
  return NextResponse.json({ startups: await listStartups() });
}

export async function POST(req: Request) {
  const auth = await requireSession(["startup"]);
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, startupCreateSchema);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const startup: Startup = {
    id: crypto.randomUUID(),
    name: body.name,
    industry: body.industry ?? "General",
    description: body.description ?? "",
    founderName: body.founderName ?? auth.session.name,
    ownerId: auth.session.sub,
    status: "pending",
    valuation: 0,
    fundingRound: "Seed",
    investmentRequired: 0,
    equityOffered: 0,
    revenue: 0,
    turnover: 0,
    profitMargin: 0,
    burnRate: 0,
    customerGrowth: 0,
    fundingRaised: 0,
    revenueHistory: [],
    documents: body.documents ?? [],
    createdAt: new Date().toISOString(),
  };
  await createStartup(startup);
  return NextResponse.json({ startup });
}
