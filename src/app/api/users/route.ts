import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/api";
import { listUsers } from "@/lib/server/db";

export async function GET() {
  const auth = await requireSession(["admin"]);
  if (!auth.ok) return auth.response;
  const users = (await listUsers()).map(({ passwordHash, ...u }) => u);
  return NextResponse.json({ users });
}
