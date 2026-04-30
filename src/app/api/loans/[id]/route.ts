import { NextResponse } from "next/server";
import { parseBody, requireSession } from "@/lib/server/api";
import { updateLoanStatus } from "@/lib/server/db";
import { z } from "zod";

const loanPatchSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await requireSession(["bank"]);
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, loanPatchSchema);
  if (!parsed.ok) return parsed.response;
  const { status } = parsed.data;
  await updateLoanStatus(params.id, status);
  return NextResponse.json({ ok: true });
}
