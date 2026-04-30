import { NextResponse } from "next/server";
import { requireSession } from "@/lib/server/api";

export async function GET() {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  return NextResponse.json({
    user: {
      id: auth.session.sub,
      email: auth.session.email,
      role: auth.session.role,
      name: auth.session.name,
    },
  });
}
