import { NextResponse } from "next/server";
import type { Investment } from "@/lib/types";
import { parseBody, requireSession } from "@/lib/server/api";
import { createInvestment, listInvestments } from "@/lib/server/db";
import { z } from "zod";

const createInvestmentSchema = z.object({
  startupId: z.string().min(1),
  amount: z.number().positive(),
  equity: z.number().positive(),
});

export async function GET(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");
  if (scope === "mine" && auth.session.role === "investor") {
    return NextResponse.json({ investments: (await listInvestments()).filter((i) => i.investorId === auth.session.sub) });
  }
  if (auth.session.role === "admin") return NextResponse.json({ investments: await listInvestments() });
  return NextResponse.json({ investments: [] });
}

export async function POST(req: Request) {
  const auth = await requireSession(["investor"]);
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, createInvestmentSchema);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const inv: Investment = {
    id: crypto.randomUUID(),
    startupId: body.startupId,
    investorId: auth.session.sub,
    amount: Number(body.amount),
    equity: Number(body.equity),
    createdAt: new Date().toISOString(),
  };
  await createInvestment(inv);
  return NextResponse.json({ investment: inv });
}
