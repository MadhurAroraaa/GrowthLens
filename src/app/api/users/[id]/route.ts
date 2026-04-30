import { NextResponse } from "next/server";
import { badRequest, requireSession } from "@/lib/server/api";
import { deleteUserCascade } from "@/lib/server/db";

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const auth = await requireSession(["admin"]);
  if (!auth.ok) return auth.response;
  if (auth.session.sub === params.id) return badRequest("Admin cannot remove self");

  await deleteUserCascade(params.id);

  return NextResponse.json({ ok: true });
}
