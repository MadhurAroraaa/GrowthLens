import { NextResponse } from "next/server";
import type { LoanRequest } from "@/lib/types";
import { badRequest, parseBody, requireSession } from "@/lib/server/api";
import { createLoan, getStartupById, listLoans, listStartups } from "@/lib/server/db";
import { z } from "zod";

const createLoanSchema = z.object({
  startupId: z.string().min(1),
  amount: z.number().positive(),
  purpose: z.string().min(3),
});

export async function GET(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  if (auth.session.role === "bank") {
    return NextResponse.json({ loans: await listLoans() });
  }
  if (scope === "mine" && auth.session.role === "startup") {
    const myStartups = new Set((await listStartups({ ownerId: auth.session.sub })).map((s) => s.id));
    return NextResponse.json({ loans: (await listLoans()).filter((l) => myStartups.has(l.startupId)) });
  }
  return NextResponse.json({ loans: [] });
}

export async function POST(req: Request) {
  const auth = await requireSession(["startup"]);
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, createLoanSchema);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const startup = await getStartupById(body.startupId);
  const ownedStartup = startup && startup.ownerId === auth.session.sub ? startup : null;
  if (!ownedStartup) return badRequest("Invalid startup");

  const loan: LoanRequest = {
    id: crypto.randomUUID(),
    startupId: ownedStartup.id,
    startupName: ownedStartup.name,
    amount: Number(body.amount),
    purpose: body.purpose,
    status: "pending",
    revenue: ownedStartup.revenue,
    turnover: ownedStartup.turnover,
    createdAt: new Date().toISOString(),
  };
  await createLoan(loan);
  return NextResponse.json({ loan });
}
