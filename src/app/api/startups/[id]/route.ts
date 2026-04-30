import { NextResponse } from "next/server";
import type { Startup } from "@/lib/types";
import { badRequest, forbidden, parseBody, requireSession } from "@/lib/server/api";
import { getStartupById, updateStartup } from "@/lib/server/db";
import { z } from "zod";

const startupPatchSchema = z
  .object({
    status: z.enum(["pending", "approved", "rejected"]).optional(),
    valuation: z.number().optional(),
    fundingRound: z.string().optional(),
    investmentRequired: z.number().optional(),
    equityOffered: z.number().optional(),
    revenue: z.number().optional(),
    turnover: z.number().optional(),
    profitMargin: z.number().optional(),
    burnRate: z.number().optional(),
    customerGrowth: z.number().optional(),
    fundingRaised: z.number().optional(),
    revenueHistory: z.array(z.object({ month: z.string(), value: z.number() })).optional(),
    description: z.string().optional(),
    industry: z.string().optional(),
    founderName: z.string().optional(),
    documents: z.array(z.object({ name: z.string(), url: z.string().optional(), description: z.string().optional() })).optional(),
  })
  .strict();

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const startup = await getStartupById(params.id);
  if (!startup) return badRequest("Startup not found");
  const canView = startup.status === "approved" || auth.session.role === "admin" || startup.ownerId === auth.session.sub;
  if (!canView) return forbidden();
  return NextResponse.json({ startup });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, startupPatchSchema);
  if (!parsed.ok) return parsed.response;
  const updates = parsed.data as Partial<Startup>;
  const startup = await getStartupById(params.id);
  if (!startup) return badRequest("Startup not found");

  const isOwner = startup.ownerId === auth.session.sub;
  const isAdmin = auth.session.role === "admin";
  if (!isOwner && !isAdmin) return forbidden();

  const safeUpdates: Partial<Startup> = { ...updates };
  if (isOwner) delete safeUpdates.status;

  await updateStartup(params.id, safeUpdates);
  return NextResponse.json({ ok: true });
}
